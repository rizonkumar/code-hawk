import { Eye, MessageSquare, Webhook } from "lucide-react";

const PERMISSIONS = [
  {
    icon: Eye,
    title: "Read pull request diffs",
    body: "and the files around them, to write the review.",
  },
  {
    icon: Webhook,
    title: "Add a webhook",
    body: "only to repositories you connect, so a review runs on each push.",
  },
  {
    icon: MessageSquare,
    title: "Post the review comment",
    body: "on the pull request. Caret never pushes code.",
  },
] as const;

/** Explains the GitHub `repo` OAuth scope before the user sees GitHub's consent screen. */
export function PermissionList() {
  return (
    <section aria-labelledby="permissions-title" className="mt-10 border-t border-border pt-6">
      <h2 id="permissions-title" className="text-sm font-medium">
        GitHub will ask for the{" "}
        <code className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[12px]">
          repo
        </code>{" "}
        scope. Caret uses it to:
      </h2>
      <ul className="mt-4 space-y-3">
        {PERMISSIONS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3 text-sm">
            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
            <p>
              <span className="font-medium">{title}</span>{" "}
              <span className="text-muted-foreground">{body}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
