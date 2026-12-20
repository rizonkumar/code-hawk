<div align="center">

<img src="app/icon.svg" width="56" height="56" alt="" />

# caret

**Pull request reviews that point at the exact line.**

Open a pull request and, about a minute later, Caret comments on it: a walkthrough, issues ranked by
severity with a file and line for each, a fix you can paste, and a verdict. Use Gemini for free, run
a model on your own machine with Ollama, or bring your own OpenAI, Claude, Grok, Mistral, DeepSeek,
Groq or OpenRouter key.

[Features](#features) · [Models](#bring-your-own-model) · [Getting started](#getting-started) · [Architecture](#architecture) · [Scripts](#scripts)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/landing-dark.webp" />
  <img alt="Caret landing page" src="docs/screenshots/landing-light.webp" />
</picture>

## Features

- **Automatic reviews on GitHub.** Caret installs a signed webhook on the repositories you connect
  and reviews every pull request when it is opened, pushed to, reopened or marked ready. Draft PRs
  are skipped. Re-reviews update Caret's existing comment instead of adding a new one.
- **Structured findings.** Each review has a summary, a file-by-file walkthrough, severity-ranked
  issues (critical, major, minor, nit) pinned to `file:line` with a suggested fix, strengths, a
  verdict (approve, request changes, needs discussion) and a sequence diagram when it helps.
- **Context from your codebase.** Connected repositories are chunked, embedded and stored in
  Pinecone. The most relevant files are pulled into every review prompt. This part is optional:
  without Pinecone, Caret reviews the diff alone.
- **Your choice of model.** Pick a provider and model per account. API keys are encrypted at rest
  with AES-256-GCM and never sent back to the browser. Add your own review instructions
  ("we use Zod, flag missing validation") and they go into every prompt.
- **A dashboard that shows its work.** Review history with filters, a detail page for every review
  with findings, the posted comment, model, duration and commit, live status while a review runs,
  re-run on demand, repository index health, plan usage, and a ⌘K command palette.
- **Built to fail loudly and safely.** Reviews move through `pending → processing → completed |
  failed` and keep the error message. Webhook signatures are verified with a timing-safe compare.
  Failed reviews don't count against your plan.

<table>
  <tr>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.webp" />
        <img alt="Overview" src="docs/screenshots/overview-light.webp" />
      </picture>
    </td>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/review-detail-dark.webp" />
        <img alt="Review detail" src="docs/screenshots/review-detail-light.webp" />
      </picture>
    </td>
  </tr>
  <tr>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/reviews-dark.webp" />
        <img alt="Review history" src="docs/screenshots/reviews-light.webp" />
      </picture>
    </td>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/settings-ai-dark.webp" />
        <img alt="AI model settings" src="docs/screenshots/settings-ai-light.webp" />
      </picture>
    </td>
  </tr>
</table>

## Bring your own model

| Provider | Credentials | Good for |
| --- | --- | --- |
| **Google Gemini** (default) | Server key or your own | Free tier, long context, fast. Default model: `gemini-3.8-flash` |
| **Ollama** | None, runs locally | Private and free. Your code never leaves your machine. Installed models are detected automatically |
| **OpenAI** | Your key | Strong general reviews |
| **Anthropic Claude** | Your key | Careful, detailed reasoning about code |
| **xAI Grok** | Your key | Fast, large context |
| **Mistral** | Your key | European hosting |
| **DeepSeek** | Your key | Low cost |
| **Groq** | Your key | Very fast open models |
| **OpenRouter** | Your key | Any model behind one key |

Keys are resolved in this order: the user's saved key, then the server's environment key. Models
that can't return structured output (small local models) fall back to a plain markdown review, and
the verdict is still parsed from it.

> [!NOTE]
> Ollama runs where the **server** runs. That's perfect for local development and self-hosting; a
> hosted deployment can't reach `localhost:11434` on your laptop.

## Tech stack

| | |
| --- | --- |
| App | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| UI | Tailwind CSS 4, Radix primitives (shadcn/ui), TanStack Query, IBM Plex Sans + Mono |
| Data | PostgreSQL with Prisma 7 |
| Auth | Better Auth with GitHub OAuth |
| AI | Vercel AI SDK 7 with the Google, OpenAI, Anthropic, xAI, Mistral, DeepSeek, Groq and OpenAI-compatible (Ollama, OpenRouter) providers |
| Context | Gemini embeddings + Pinecone |
| Jobs | Inngest (review and indexing pipelines with retries) |
| GitHub | Octokit, signed webhooks |
| Monitoring | Sentry (optional, off unless a DSN is set) |

## Getting started

### Prerequisites

- [Bun](https://bun.sh) 1.4+ (or Node.js 20.9+)
- PostgreSQL
- A [GitHub OAuth app](https://github.com/settings/developers) with the callback
  `http://localhost:3000/api/auth/callback/github`
- A free [Gemini API key](https://aistudio.google.com/apikey), or [Ollama](https://ollama.com) running locally
- Optional: a [Pinecone](https://www.pinecone.io) index (cosine, 768 dimensions) for codebase context

### Setup

```bash
git clone https://github.com/rizonkumar/code-hawk.git caret
cd caret
bun install
cp .env.example .env      # fill in the values; every variable is documented
bun run db:migrate
```

Generate the two secrets with `openssl rand -base64 32` (use one for `BETTER_AUTH_SECRET` and one
for `ENCRYPTION_KEY`).

### Run

```bash
bun run dev               # http://localhost:3000
bun run inngest:dev       # in a second terminal: background jobs
```

GitHub has to reach your webhook. Locally, expose port 3000 with a tunnel (for example
`cloudflared tunnel --url http://localhost:3000`) and set `NEXT_PUBLIC_APP_BASE_URL` to the tunnel
URL before connecting a repository.

### Try it without GitHub

`bun run db:seed-demo` fills a **local** database with a demo account, four repositories and a
dozen reviews, and prints a session cookie so you can open the dashboard without signing in. It
refuses to run against a remote database.

## Architecture

```mermaid
sequenceDiagram
  participant GH as GitHub
  participant WH as Webhook route
  participant IN as Inngest
  participant RAG as Pinecone
  participant LLM as Model provider
  participant DB as Postgres
  GH->>WH: pull_request event (signed)
  WH->>WH: verify signature, check plan limit
  WH->>DB: create review (pending)
  WH->>IN: pr.review.requested
  WH-->>GH: 202 Accepted
  IN->>GH: fetch diff and PR details
  IN->>RAG: retrieve related files
  IN->>LLM: structured review prompt
  LLM-->>IN: summary, issues, verdict
  IN->>GH: create or update the Caret comment
  IN->>DB: save result (completed)
```

```
app/                 Routes: landing, login, dashboard, API (auth, inngest, GitHub webhook)
components/          brand (logo, theme toggle), marketing sections, app shell, ui primitives
inngest/             Client, typed events, review and indexing functions
lib/                 db, auth, session guard, crypto, Pinecone, shared queries, Sentry options
module/ai/           Provider registry, model resolution, prompt, diff budget, structured
                     generation, comment rendering, review and index pipelines, settings actions
module/github/       Octokit helpers and webhook signature verification
module/payment/      Plan limits and usage
module/{dashboard,repository,review,settings}/
                     Server actions, hooks and components per feature
prisma/              Schema and migrations
scripts/             seed-demo.ts
```

Design decisions are written down in [DESIGN.md](DESIGN.md).

## Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` | Generate the Prisma client and build for production |
| `bun run start` | Serve the production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | TypeScript, no emit |
| `bun run db:migrate` | Create and apply migrations in development |
| `bun run db:deploy` | Apply migrations in production |
| `bun run db:studio` | Open Prisma Studio |
| `bun run db:seed-demo` | Seed a local database with demo data |
| `bun run inngest:dev` | Run the Inngest dev server against the local app |

## Plans

The free plan allows 5 connected repositories and 50 completed reviews a month. Limits live in
[`module/payment/lib/subscription.ts`](module/payment/lib/subscription.ts).

## License

[MIT](LICENSE)
