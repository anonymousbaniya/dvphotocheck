import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const allowAll = { allow: "/" };
  return {
    rules: [
      { userAgent: "*", ...allowAll },
      { userAgent: "Googlebot", ...allowAll },
      { userAgent: "Google-Extended", ...allowAll },
      { userAgent: "Bingbot", ...allowAll },
      { userAgent: "OAI-SearchBot", ...allowAll },
      { userAgent: "ChatGPT-User", ...allowAll },
      { userAgent: "GPTBot", ...allowAll },
      { userAgent: "PerplexityBot", ...allowAll },
      { userAgent: "Perplexity-User", ...allowAll },
      { userAgent: "ClaudeBot", ...allowAll },
      { userAgent: "anthropic-ai", ...allowAll },
      { userAgent: "Applebot-Extended", ...allowAll },
      { userAgent: "DuckAssistBot", ...allowAll },
    ],
    sitemap: "https://dvphotocheck.tech/sitemap.xml",
    host: "https://dvphotocheck.tech",
  };
}
