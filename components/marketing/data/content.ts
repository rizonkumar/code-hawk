/** Static copy for the landing page sections. */

export type MetaTone = "muted" | "added" | "removed" | "critical" | "major" | "minor";

export type Step = {
  title: string;
  body: string;
  /** Mono "receipt" shown next to the step: rows of [label, value] segments. */
  receipt: readonly { label: string; parts: readonly { text: string; tone?: MetaTone }[] }[];
};

export const STEPS: readonly Step[] = [
  {
    title: "Connect a repository",
    body: "Sign in with GitHub and pick a repo. Caret adds a webhook for pull request events and indexes the codebase, so later reviews know what surrounds the lines you change.",
    receipt: [
      { label: "webhook", parts: [{ text: "pull_request" }] },
      { label: "indexed", parts: [{ text: "1,284 chunks · 212 files" }] },
    ],
  },
  {
    title: "Open a pull request",
    body: "Work the way you already do. When a PR is opened or new commits are pushed, the diff and the most relevant files go to the model you picked in settings.",
    receipt: [
      {
        label: "diff",
        parts: [
          { text: "+214", tone: "added" },
          { text: "−37", tone: "removed" },
          { text: "· 9 files" },
        ],
      },
      { label: "context", parts: [{ text: "6 related files" }] },
    ],
  },
  {
    title: "The review lands on the PR",
    body: "One comment appears in the conversation: a walkthrough, issues ranked by severity with suggested fixes, and a verdict. Every review is also kept in your dashboard.",
    receipt: [
      {
        label: "issues",
        parts: [
          { text: "1 critical", tone: "critical" },
          { text: "2 major", tone: "major" },
          { text: "3 minor", tone: "minor" },
        ],
      },
      { label: "verdict", parts: [{ text: "request changes" }] },
    ],
  },
];

export const RAG_PIPELINE = [
  { label: "PR diff", detail: "changed hunks" },
  { label: "Embed", detail: "query vector" },
  { label: "Pinecone", detail: "your repo's index" },
  { label: "Top matches", detail: "related files" },
  { label: "Model", detail: "diff + context" },
] as const;

export const FAQ = [
  {
    q: "Is it free?",
    a: "Caret is open source. Reviews with the default Gemini model run on Google's free tier, and Ollama runs on your own hardware at no cost. With OpenAI, Claude or the others you pay the provider directly for what you use, with your own key.",
  },
  {
    q: "What GitHub permissions does it ask for?",
    a: "Sign-in uses GitHub OAuth with the repo scope. Caret needs it to read pull request diffs, add a webhook to the repositories you connect, and post the review comment. It does not push code or change settings beyond that webhook.",
  },
  {
    q: "Does my code leave my machine?",
    a: "With a cloud provider, the diff and the related files are sent to that provider for the review. With Ollama the review runs locally. Codebase indexing uses Gemini embeddings and Pinecone; leave Pinecone unconfigured and reviews work from the diff alone, so nothing leaves your network.",
  },
  {
    q: "Where are my API keys stored?",
    a: "In the database, encrypted with AES-256-GCM. After you save a key, the app only ever shows its last four characters.",
  },
  {
    q: "When does a review run?",
    a: "When a pull request is opened and each time new commits are pushed to it. You can also re-run a review from the dashboard, for example after switching models.",
  },
  {
    q: "Can I self-host it?",
    a: "Yes. It is a Next.js app with Postgres, Inngest for background jobs and optional Pinecone. The README walks through the environment variables.",
  },
] as const;
