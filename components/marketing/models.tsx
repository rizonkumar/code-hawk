import { Section } from "@/components/marketing/section";
import { PROVIDERS, type ProviderRow } from "@/components/marketing/data/providers";
import { cn } from "@/lib/utils";

const COLUMNS = ["Provider", "Runs on", "Cost", "Good for"] as const;
const OLLAMA_COMMANDS = ["ollama pull qwen2.5-coder", "ollama serve"] as const;

export function Models() {
  return (
    <Section
      id="models"
      index="02"
      label="Models"
      title="Bring your own model, or keep it on your machine."
      lede="Pick a provider and a model in settings and change it any time. Your API keys are encrypted at rest with AES-256-GCM and never shown again after you save them."
    >
      <div className="grid gap-6">
        <div
          role="region"
          aria-labelledby="models-caption"
          tabIndex={0}
          className="@container rounded-lg border border-border"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="models-caption" className="sr-only">
              Supported model providers
            </caption>
            <thead className="@max-[40rem]:hidden">
              <tr className="border-b border-border">
                {COLUMNS.map((c) => (
                  <th key={c} scope="col" className="eyebrow px-4 py-3 font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PROVIDERS.map((p) => (
                <ProviderTableRow key={p.name} provider={p} />
              ))}
            </tbody>
          </table>
        </div>

        <LocalCallout />
      </div>
    </Section>
  );
}

function ProviderTableRow({ provider: p }: { provider: ProviderRow }) {
  return (
    <tr className="grid grid-cols-2 gap-x-4 gap-y-1 border-b border-border px-4 py-4 last:border-b-0 @min-[40rem]:table-row @min-[40rem]:p-0">
      <th
        scope="row"
        className="col-span-2 font-medium @min-[40rem]:px-4 @min-[40rem]:py-3.5 @min-[40rem]:whitespace-nowrap"
      >
        <span className="inline-flex items-center gap-2">
          {p.name}
          {p.highlight ? (
            <span
              className={cn(
                "rounded border px-1.5 font-mono text-[10px] uppercase leading-4 tracking-[0.06em]",
                p.highlight === "local"
                  ? "border-primary/40 text-primary"
                  : "border-border text-muted-foreground",
              )}
            >
              {p.highlight}
            </span>
          ) : null}
        </span>
      </th>
      <td className="font-mono text-[12px] text-muted-foreground @min-[40rem]:px-4 @min-[40rem]:py-3.5 @min-[40rem]:whitespace-nowrap">
        {p.runs}
      </td>
      <td className="text-right font-mono text-[12px] text-muted-foreground @min-[40rem]:px-4 @min-[40rem]:py-3.5 @min-[40rem]:text-left @min-[40rem]:whitespace-nowrap">
        {p.cost}
      </td>
      <td className="col-span-2 pt-1 leading-relaxed text-muted-foreground @min-[40rem]:px-4 @min-[40rem]:py-3.5">
        {p.goodFor}
      </td>
    </tr>
  );
}

function LocalCallout() {
  return (
    <aside
      aria-labelledby="local-title"
      className="grid gap-5 rounded-lg border border-primary/30 bg-primary/5 p-5 md:grid-cols-2 md:items-center md:gap-8 md:p-6"
    >
      <div>
        <h3 id="local-title" className="font-semibold tracking-[-0.01em]">
          Your code can stay on your machine.
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Self-host Caret next to Ollama and the review model runs on your
          hardware. Skip the Pinecone index too and the diff never leaves your
          network. Then pick Ollama in Caret&rsquo;s settings.
        </p>
      </div>
      <pre className="overflow-x-auto rounded-md border border-border bg-background px-4 py-3 font-mono text-[12.5px] leading-6">
        <code>
          {OLLAMA_COMMANDS.map((cmd) => (
            <span key={cmd} className="block">
              <span className="select-none text-muted-foreground">$ </span>
              {cmd}
            </span>
          ))}
        </code>
      </pre>
    </aside>
  );
}
