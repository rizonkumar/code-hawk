import { cn } from "@/lib/utils";

/**
 * Caret mark: a sharp, slightly asymmetric caret (^) pointing up at an amber square,
 * the proofreader's "something belongs here" aimed at the exact spot.
 * The caret uses currentColor; the square uses the accent (var(--primary)).
 * Geometry is shared with app/icon.svg, the apple icon and the OG image.
 */
export const CARET_PATHS = {
  caret: "M2 21L10.5 8.75L22 21H17.6L10.5 13.9L6.4 21Z",
  /** The spot: x, y, size on the 24-unit grid. */
  spot: { x: 8.6, y: 2.5, size: 3.8 },
} as const;

export function LogoMark({ className }: { className?: string }) {
  const { spot } = CARET_PATHS;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6 shrink-0", className)}
    >
      <path d={CARET_PATHS.caret} fill="currentColor" />
      <rect
        x={spot.x}
        y={spot.y}
        width={spot.size}
        height={spot.size}
        fill="var(--primary)"
      />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <LogoMark className="size-5" />
      {showWordmark ? (
        <span className="text-[19px] font-medium leading-none tracking-[-0.045em]">
          caret
        </span>
      ) : (
        <span className="sr-only">Caret</span>
      )}
    </span>
  );
}
