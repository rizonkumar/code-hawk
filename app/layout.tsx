import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-providers";
import { QueryProviders } from "@/components/providers/query-providers";
import { Toaster } from "@/components/ui/sonner";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_BASE_URL || "http://localhost:3000";

const description =
  "Caret reviews your GitHub pull requests with the model you choose — Gemini, a local Ollama model, or your own OpenAI, Claude, Grok or Mistral key — and posts the review on the PR.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Caret · Reviews that point at the exact line",
    template: "%s · Caret",
  },
  description,
  applicationName: "Caret",
  keywords: [
    "code review",
    "AI code review",
    "pull request review",
    "GitHub app",
    "Ollama",
    "Gemini",
    "developer tools",
  ],
  authors: [{ name: "Rizon Kumar Rahi", url: "https://github.com/rizonkumar" }],
  creator: "Rizon Kumar Rahi",
  openGraph: {
    title: "Caret",
    description,
    siteName: "Caret",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Caret",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1714" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable}`}
    >
      <body className="min-h-dvh font-sans antialiased">
        <QueryProviders>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster position="bottom-right" />
          </ThemeProvider>
        </QueryProviders>
      </body>
    </html>
  );
}
