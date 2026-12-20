import type { DiffKind, DiffLineData } from "@/components/marketing/data/demo-diff";
import { cn } from "@/lib/utils";

const ROW_BG: Record<DiffKind, string> = {
  add: "bg-added/10",
  del: "bg-removed/10",
  ctx: "",
};

const SIGN_COLOR: Record<DiffKind, string> = {
  add: "text-added",
  del: "text-removed",
  ctx: "",
};

const SIGN: Record<DiffKind, string> = { add: "+", del: "−", ctx: "" };
const SR_LABEL: Record<DiffKind, string> = { add: "Added: ", del: "Removed: ", ctx: "" };

/** One line of a unified diff: optional line number, +/− gutter, code. */
export function DiffLine({
  line,
  flagged = false,
  showNumber = true,
  className,
}: {
  line: DiffLineData;
  flagged?: boolean;
  showNumber?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid font-mono",
        showNumber ? "grid-cols-[2.25rem_1.25rem_1fr]" : "grid-cols-[1.25rem_1fr]",
        ROW_BG[line.kind],
        flagged && "bg-primary/15",
        className,
      )}
    >
      {showNumber ? (
        <span className="select-none pr-2 text-right tabular-nums text-muted-foreground/70">
          {line.n}
        </span>
      ) : null}
      <span aria-hidden="true" className={cn("select-none text-center", SIGN_COLOR[line.kind])}>
        {SIGN[line.kind]}
      </span>
      <span className="overflow-hidden text-ellipsis whitespace-pre pr-4">
        <span className="sr-only">{SR_LABEL[line.kind]}</span>
        {line.code || " "}
      </span>
    </div>
  );
}
