export type DiffKind = "ctx" | "add" | "del";

export type DiffLineData = {
  /** Line number in the new file (or old file for removed lines). Omitted in suggestions. */
  n?: number;
  kind: DiffKind;
  code: string;
};

export const DEMO_PR = {
  title: "Verify webhook signatures",
  number: 142,
  repo: "acme/billing-api",
  file: "src/webhooks/verify.ts",
} as const;

export const DEMO_DIFF: readonly DiffLineData[] = [
  { n: 1, kind: "ctx", code: 'import crypto from "node:crypto";' },
  { n: 2, kind: "ctx", code: "" },
  { n: 3, kind: "del", code: "export function verify(req: Request) {" },
  { n: 3, kind: "add", code: "export function verify(body: string, sig: string) {" },
  { n: 4, kind: "add", code: "  const expected = crypto" },
  { n: 5, kind: "add", code: '    .createHmac("sha256", process.env.HOOK_SECRET!)' },
  { n: 6, kind: "add", code: "    .update(body)" },
  { n: 7, kind: "add", code: '    .digest("hex");' },
  { n: 8, kind: "add", code: "  return sig === expected;" },
];

/** New-file line the review flags, and the token the caret annotation underlines. */
export const FLAGGED_LINE = 8;
export const FLAGGED_TOKEN = "===";
export const FLAG_NOTE = "timing-unsafe comparison";

export const DEMO_SUGGESTION: readonly DiffLineData[] = [
  { kind: "del", code: "  return sig === expected;" },
  { kind: "add", code: '  const a = Buffer.from(sig, "hex");' },
  { kind: "add", code: "  return a.length === 32 &&" },
  { kind: "add", code: '    crypto.timingSafeEqual(a, Buffer.from(expected, "hex"));' },
];

export const DEMO_COMMENT = {
  title: "Signature compared with ===",
  where: `verify.ts:${FLAGGED_LINE}`,
  body: "String equality returns at the first differing byte, so response time leaks how much of the signature matched. Compare in constant time.",
  footer: "1 of 4 issues",
  model: "gemini-3.8-flash · 38s",
} as const;

export const diffStats = (lines: readonly DiffLineData[]) => ({
  added: lines.filter((l) => l.kind === "add").length,
  removed: lines.filter((l) => l.kind === "del").length,
});
