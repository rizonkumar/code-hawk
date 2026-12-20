"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ReviewStatus } from "../hooks/types";

export type StatusFilter = ReviewStatus | "all";

export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "processing", label: "Reviewing" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

export function StatusFilterBar({
  value,
  counts,
  loading,
  onChange,
}: {
  value: StatusFilter;
  counts: Partial<Record<StatusFilter, number>>;
  loading: boolean;
  onChange: (value: StatusFilter) => void;
}) {
  return (
    <div role="group" aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1">
      {STATUS_FILTERS.map((f) => {
        const active = value === f.value;
        return (
          <button
            key={f.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(f.value)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-2 rounded-md border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-foreground/20 bg-accent text-foreground"
                : "border-transparent text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            )}
          >
            {f.label}
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {loading ? "·" : (counts[f.value] ?? 0)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function RepositoryFilter({
  value,
  repositories,
  onChange,
}: {
  value: string;
  repositories: [id: string, fullName: string][];
  onChange: (value: string) => void;
}) {
  const unknownSelection = value !== "all" && !repositories.some(([id]) => id === value);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full sm:w-56" aria-label="Filter by repository">
        <SelectValue placeholder="All repositories" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All repositories</SelectItem>
        {repositories.map(([id, name]) => (
          <SelectItem key={id} value={id}>
            <span className="font-mono text-[13px]">{name}</span>
          </SelectItem>
        ))}
        {unknownSelection && <SelectItem value={value}>Selected repository</SelectItem>}
      </SelectContent>
    </Select>
  );
}

export function SearchField({
  value,
  onChange,
  label,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-9 pl-8"
      />
    </div>
  );
}
