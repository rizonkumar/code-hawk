"use client";

import { isValidElement, useState, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={copied ? "Copied" : "Copy code"}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

function DiffBody({ code }: { code: string }) {
  return (
    <code className="block min-w-fit">
      {code.split("\n").map((line, i) => {
        const added = line.startsWith("+") && !line.startsWith("+++");
        const removed = line.startsWith("-") && !line.startsWith("---");
        return (
          <span
            key={i}
            className={cn(
              "flex",
              added && "bg-added/10",
              removed && "bg-removed/10"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "w-6 shrink-0 select-none pl-2 text-muted-foreground",
                added && "text-added",
                removed && "text-removed"
              )}
            >
              {added ? "+" : removed ? "−" : " "}
            </span>
            <span className="pr-4 whitespace-pre">
              {added || removed ? line.slice(1) : line || " "}
            </span>
          </span>
        );
      })}
    </code>
  );
}

function CodeBlock({ language, code }: { language: string | null; code: string }) {
  const isMermaid = language === "mermaid";
  const isDiff = language === "diff";
  return (
    <figure className="not-prose my-5 overflow-hidden rounded-lg border bg-muted/50">
      <figcaption className="flex h-9 items-center justify-between border-b bg-muted/60 pl-3 pr-1">
        <span className="eyebrow">
          {isMermaid ? "mermaid · diagram source" : (language ?? "code")}
        </span>
        <CopyButton value={code} />
      </figcaption>
      <pre className="overflow-x-auto py-3 font-mono text-[13px] leading-relaxed text-foreground">
        {isDiff ? (
          <DiffBody code={code} />
        ) : (
          <code className="block px-4 whitespace-pre">{code}</code>
        )}
      </pre>
    </figure>
  );
}

const components: Components = {
  pre({ children }) {
    const child = Array.isArray(children) ? children[0] : children;
    const className = isValidElement<{ className?: string }>(child)
      ? (child as ReactElement<{ className?: string }>).props.className ?? ""
      : "";
    const language = /language-([\w-]+)/.exec(className)?.[1] ?? null;
    return <CodeBlock language={language} code={textOf(children).replace(/\n$/, "")} />;
  },
  a({ href, children, ...props }) {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
  table({ children }) {
    return (
      <div className="not-prose my-5 overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm [&_td]:border-t [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:px-3 [&_th]:py-2 [&_th]:font-mono [&_th]:text-[11px] [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-[0.08em] [&_th]:text-muted-foreground">
          {children}
        </table>
      </div>
    );
  },
};

export function ReviewMarkdown({ content, className }: { content: string; className?: string }) {
  return (
    <div className={cn("prose dark:prose-invert max-w-none", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
