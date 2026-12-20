import { headers } from "next/headers";
import { Octokit } from "octokit";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { isNoiseFile } from "@/module/ai/lib/diff";
import { KNOWN_COMMENT_MARKERS } from "@/module/ai/lib/render";
import {
  ContributionCalendar,
  ContributionData,
} from "../types/contributionData";

/* ------------------------------------------------------------------------ */
/* Clients                                                                   */
/* ------------------------------------------------------------------------ */

/** GitHub OAuth token stored by Better Auth for a user (server-side use). */
export const getGithubAccessToken = async (userId: string): Promise<string> => {
  const account = await prisma.account.findFirst({
    where: { userId, providerId: "github" },
    select: { accessToken: true },
  });
  if (!account?.accessToken) {
    throw new Error(
      "No GitHub access token found. Sign out and sign in with GitHub again."
    );
  }
  return account.accessToken;
};

export const getAuthenticatedGithubClient = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    throw new Error("You must be logged in to access this resource");
  }

  const token = await getGithubAccessToken(session.user.id);
  const octokit = new Octokit({ auth: token });
  const { data: user } = await octokit.rest.users.getAuthenticated();

  return { octokit, user, token, userId: session.user.id };
};

/* ------------------------------------------------------------------------ */
/* Profile data                                                              */
/* ------------------------------------------------------------------------ */

export const fetchUserContributions = async (
  octokit: Octokit,
  username: string,
  from?: string,
  to?: string
): Promise<ContributionCalendar | ContributionCalendar[] | undefined> => {
  const hasDateRange = from && to;
  const query = `
    query(${
      hasDateRange
        ? "$username: String!, $from: DateTime, $to: DateTime"
        : "$username: String!"
    }) {
      user(login: $username) {
        contributionsCollection${hasDateRange ? "(from: $from, to: $to)" : ""} {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                color
              }
            }
          }
        }
      }
    }
  `;

  try {
    const variables = hasDateRange ? { username, from, to } : { username };
    const response = await octokit.graphql<ContributionData>(query, variables);
    const result = response.user?.contributionsCollection?.contributionCalendar;

    if (!result || (Array.isArray(result) && result.length === 0)) {
      throw new Error("No contribution calendar data found in response");
    }

    return result;
  } catch (error) {
    console.error("Error fetching user contributions:", error);
    throw new Error("Failed to fetch user contributions");
  }
};

export const getUserRepositories = async (
  page: number = 1,
  perPage: number = 10
) => {
  const { octokit } = await getAuthenticatedGithubClient();
  const { data } = await octokit.rest.repos.listForAuthenticatedUser({
    sort: "updated",
    direction: "desc",
    visibility: "all",
    per_page: perPage,
    page,
  });
  return data;
};

/* ------------------------------------------------------------------------ */
/* Webhooks                                                                  */
/* ------------------------------------------------------------------------ */

const webhookUrl = () =>
  `${(process.env.NEXT_PUBLIC_APP_BASE_URL ?? "").replace(/\/+$/, "")}/api/webhooks/github`;

function webhookConfig() {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error(
      "GITHUB_WEBHOOK_SECRET is not set; refusing to create an unsigned webhook"
    );
  }
  if (!process.env.NEXT_PUBLIC_APP_BASE_URL) {
    throw new Error("NEXT_PUBLIC_APP_BASE_URL is not set");
  }
  return {
    url: webhookUrl(),
    content_type: "json" as const,
    secret,
    insecure_ssl: "0" as const,
  };
}

const WEBHOOK_EVENTS = ["pull_request"];

/** Creates the Caret webhook, or refreshes the secret on an existing one. */
export const createWebHooks = async (owner: string, repo: string) => {
  const { octokit } = await getAuthenticatedGithubClient();
  const config = webhookConfig();

  const hooks = await octokit.paginate(octokit.rest.repos.listWebhooks, {
    owner,
    repo,
    per_page: 100,
  });
  const existing = hooks.find((hook) => hook.config.url === config.url);

  if (existing) {
    const { data } = await octokit.rest.repos.updateWebhook({
      owner,
      repo,
      hook_id: existing.id,
      config,
      events: WEBHOOK_EVENTS,
      active: true,
    });
    return data;
  }

  const { data } = await octokit.rest.repos.createWebhook({
    owner,
    repo,
    config,
    events: WEBHOOK_EVENTS,
    active: true,
  });
  return data;
};

export const deleteWebHooks = async (owner: string, repo: string) => {
  const { octokit } = await getAuthenticatedGithubClient();
  const url = webhookUrl();
  const hooks = await octokit.paginate(octokit.rest.repos.listWebhooks, {
    owner,
    repo,
    per_page: 100,
  });
  const hook = hooks.find((h) => h.config.url === url);
  if (!hook) return false;

  await octokit.rest.repos.deleteWebhook({ owner, repo, hook_id: hook.id });
  return true;
};

/* ------------------------------------------------------------------------ */
/* Repository contents (for RAG indexing)                                    */
/* ------------------------------------------------------------------------ */

const MAX_INDEXED_FILE_BYTES = 100_000;
const MAX_INDEXED_FILES = 1_500;

const INDEXABLE_EXTENSIONS = new Set([
  "ts", "tsx", "js", "jsx", "mjs", "cjs", "py", "rb", "go", "rs", "java",
  "kt", "kts", "swift", "c", "h", "cc", "cpp", "hpp", "cs", "php", "scala",
  "sql", "prisma", "graphql", "gql", "vue", "svelte", "astro", "css", "scss",
  "html", "md", "mdx", "json", "yaml", "yml", "toml", "sh", "dart", "ex",
  "exs", "lua", "tf",
]);

function isIndexable(path: string, size: number | undefined): boolean {
  if (isNoiseFile(path) || (size ?? 0) > MAX_INDEXED_FILE_BYTES) return false;
  if (/(^|\/)\.[^/]+\//.test(path)) return false; // dot-directories
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return INDEXABLE_EXTENSIONS.has(ext);
}

export interface RepositoryTree {
  ref: string;
  paths: string[];
  truncated: boolean;
}

/** Lists indexable source files on the default branch using the git tree API. */
export const listRepositoryFiles = async (
  token: string,
  owner: string,
  repo: string
): Promise<RepositoryTree> => {
  const octokit = new Octokit({ auth: token });
  const { data: repository } = await octokit.rest.repos.get({ owner, repo });
  const ref = repository.default_branch;

  const { data: tree } = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: ref,
    recursive: "true",
  });

  const paths = tree.tree
    .filter(
      (entry) =>
        entry.type === "blob" && entry.path && isIndexable(entry.path, entry.size)
    )
    .map((entry) => entry.path as string);

  return {
    ref,
    paths: paths.slice(0, MAX_INDEXED_FILES),
    truncated: tree.truncated || paths.length > MAX_INDEXED_FILES,
  };
};

/** Fetches raw text for a set of files, a few at a time. Unreadable files are skipped. */
export const getFileContents = async (
  token: string,
  owner: string,
  repo: string,
  ref: string,
  paths: string[],
  concurrency = 8
): Promise<{ path: string; content: string }[]> => {
  const octokit = new Octokit({ auth: token });
  const results: { path: string; content: string }[] = [];

  for (let i = 0; i < paths.length; i += concurrency) {
    const batch = paths.slice(i, i + concurrency);
    const settled = await Promise.allSettled(
      batch.map(async (path) => {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path,
          ref,
        });
        if (Array.isArray(data) || data.type !== "file" || !data.content) {
          return null;
        }
        const content = Buffer.from(data.content, "base64").toString("utf-8");
        // Treat files with NUL bytes as binary.
        return content.includes("\u0000") ? null : { path, content };
      })
    );
    for (const result of settled) {
      if (result.status === "fulfilled" && result.value) results.push(result.value);
    }
  }

  return results;
};

/* ------------------------------------------------------------------------ */
/* Pull requests                                                             */
/* ------------------------------------------------------------------------ */

export interface PullRequestDetails {
  title: string;
  description: string;
  url: string;
  headSha: string;
  draft: boolean;
  state: string;
}

export const getPullRequest = async (
  token: string,
  owner: string,
  repo: string,
  pullRequestNumber: number
): Promise<PullRequestDetails> => {
  const octokit = new Octokit({ auth: token });
  const { data: pr } = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number: pullRequestNumber,
  });
  return {
    title: pr.title,
    description: pr.body ?? "",
    url: pr.html_url,
    headSha: pr.head.sha,
    draft: Boolean(pr.draft),
    state: pr.state,
  };
};

export const getPullRequestDiff = async (
  token: string,
  owner: string,
  repo: string,
  pullRequestNumber: number
): Promise<string> => {
  const octokit = new Octokit({ auth: token });
  const { data } = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number: pullRequestNumber,
    mediaType: { format: "diff" },
  });
  // With the diff media type GitHub returns the raw diff as a string.
  return data as unknown as string;
};

/**
 * Posts the review, or edits the previous Caret comment on the PR (found
 * via the hidden marker) so re-reviews don't spam the thread.
 */
export const upsertReviewComment = async (
  token: string,
  owner: string,
  repo: string,
  pullRequestNumber: number,
  body: string
): Promise<{ url: string; updated: boolean }> => {
  const octokit = new Octokit({ auth: token });

  const comments = await octokit.paginate(octokit.rest.issues.listComments, {
    owner,
    repo,
    issue_number: pullRequestNumber,
    per_page: 100,
  });
  const previous = comments.find((comment) =>
    KNOWN_COMMENT_MARKERS.some((marker) => comment.body?.includes(marker))
  );

  if (previous) {
    try {
      const { data } = await octokit.rest.issues.updateComment({
        owner,
        repo,
        comment_id: previous.id,
        body,
      });
      return { url: data.html_url, updated: true };
    } catch (error) {
      // The marker comment may belong to another account; post a fresh one.
      console.error("[github] Could not update previous review comment:", error);
    }
  }

  const { data } = await octokit.rest.issues.createComment({
    owner,
    repo,
    issue_number: pullRequestNumber,
    body,
  });
  return { url: data.html_url, updated: false };
};
