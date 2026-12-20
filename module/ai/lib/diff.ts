/**
 * Splits a unified diff into per-file sections, drops noise (lockfiles,
 * generated and binary files) and fits the rest into a character budget.
 */

export interface PreparedDiff {
  diff: string;
  files: string[];
  /** Files left out on purpose (lockfiles, generated, binary) */
  skipped: string[];
  /** Files cut or dropped because the diff exceeded the budget */
  truncated: string[];
}

const LOCKFILES = new Set([
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lock",
  "bun.lockb",
  "npm-shrinkwrap.json",
  "Cargo.lock",
  "poetry.lock",
  "Pipfile.lock",
  "uv.lock",
  "Gemfile.lock",
  "composer.lock",
  "go.sum",
  "mix.lock",
  "pubspec.lock",
  "Podfile.lock",
]);

const GENERATED_PATTERNS = [
  /(^|\/)(node_modules|dist|build|out|coverage|vendor|\.next|\.turbo|\.vercel)\//,
  /(^|\/)generated\//,
  /\.min\.(js|css)$/,
  /\.(map|snap|lock)$/,
  /\.(png|jpe?g|gif|webp|avif|ico|bmp|pdf|zip|gz|tgz|tar|woff2?|ttf|otf|eot|mp[34]|mov|wasm|jar|exe|dll|so|dylib)$/i,
];

const PER_FILE_LIMIT = 24_000;

export function isNoiseFile(path: string): boolean {
  const name = path.split("/").pop() ?? path;
  return LOCKFILES.has(name) || GENERATED_PATTERNS.some((re) => re.test(path));
}

interface FileSection {
  path: string;
  text: string;
  binary: boolean;
}

function splitDiff(diff: string): FileSection[] {
  const sections: FileSection[] = [];
  const parts = diff.split(/^(?=diff --git )/m).filter((p) => p.trim());
  for (const text of parts) {
    const header = text.match(/^diff --git a\/(.+?) b\/(.+)$/m);
    const path = header?.[2] ?? "unknown";
    const binary = /^Binary files .* differ$/m.test(text);
    sections.push({ path, text, binary });
  }
  return sections;
}

export function prepareDiff(rawDiff: string, budgetChars: number): PreparedDiff {
  const result: PreparedDiff = { diff: "", files: [], skipped: [], truncated: [] };
  const kept: string[] = [];
  let used = 0;

  for (const section of splitDiff(rawDiff)) {
    if (section.binary || isNoiseFile(section.path)) {
      result.skipped.push(section.path);
      continue;
    }
    result.files.push(section.path);

    let text = section.text;
    if (text.length > PER_FILE_LIMIT) {
      text = `${text.slice(0, PER_FILE_LIMIT)}\n… [diff for this file truncated]\n`;
      result.truncated.push(section.path);
    }

    if (used + text.length > budgetChars) {
      const remaining = budgetChars - used;
      if (remaining > 2_000) {
        kept.push(`${text.slice(0, remaining)}\n… [diff truncated]\n`);
        used = budgetChars;
      }
      if (!result.truncated.includes(section.path)) {
        result.truncated.push(section.path);
      }
      continue;
    }

    kept.push(text);
    used += text.length;
  }

  result.diff = kept.join("");
  return result;
}
