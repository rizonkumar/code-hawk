import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Caret",
    short_name: "Caret",
    description:
      "Pull request reviews on GitHub with the model you choose: Gemini, a local Ollama model, or your own API key.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#1a1714",
    theme_color: "#1a1714",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
