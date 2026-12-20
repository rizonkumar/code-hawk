import type { Severity } from "@/components/marketing/severity-pill";

export const REVIEW_PARTS = [
  {
    title: "Summary and walkthrough",
    body: "What the PR does in two sentences, then a file-by-file account of the change.",
  },
  {
    title: "Issues, ranked",
    body: "Critical, major, minor, nit. Each one points to a file and line and says why it matters.",
  },
  {
    title: "Suggested fixes",
    body: "Concrete code, not advice. Small enough to paste or commit as is.",
  },
  {
    title: "Sequence diagram",
    body: "For changes that cross modules, a diagram of the new flow, drawn from Mermaid.",
  },
  {
    title: "Verdict",
    body: "Approve, request changes, or needs discussion, with the one thing to fix first.",
  },
] as const;

export const SAMPLE_SUMMARY =
  "Adds HMAC verification for incoming webhooks and rejects unsigned requests. The approach is right; the comparison is not constant-time and the body is parsed before it is checked.";

export const SAMPLE_WALKTHROUGH = [
  { file: "src/webhooks/verify.ts", change: "New verify() computes an HMAC-SHA256 of the raw body." },
  { file: "src/routes/hooks.ts", change: "Calls verify() and returns 401 when it fails." },
  { file: "test/verify.test.ts", change: "Covers a valid and a tampered signature." },
] as const;

export const SAMPLE_ISSUES: readonly {
  severity: Severity;
  where: string;
  title: string;
}[] = [
  { severity: "critical", where: "verify.ts:8", title: "Signature compared with ===" },
  { severity: "major", where: "hooks.ts:21", title: "JSON parsed before the signature is checked" },
  { severity: "minor", where: "verify.ts:5", title: "Non-null assertion on HOOK_SECRET; fail at startup instead" },
  { severity: "nit", where: "verify.test.ts:3", title: "Test name says sha1, code uses sha256" },
];

export const SEQUENCE_ACTORS = ["GitHub", "hooks.ts", "verify.ts", "handler"] as const;

/** Messages between actors, by index into SEQUENCE_ACTORS. */
export const SEQUENCE_MESSAGES: readonly { from: number; to: number; label: string }[] = [
  { from: 0, to: 1, label: "POST /hooks" },
  { from: 1, to: 2, label: "verify(body, sig)" },
  { from: 2, to: 1, label: "true | false" },
  { from: 1, to: 3, label: "handle(event)" },
];
