import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://dvphotocheck.tech";
  const lastModified = new Date().toISOString().split("T")[0];

  const routes: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" }> = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/crop", priority: 0.9, changeFrequency: "weekly" },
    { path: "/checker", priority: 0.9, changeFrequency: "weekly" },
    { path: "/eligibility", priority: 0.9, changeFrequency: "weekly" },
    { path: "/checklist", priority: 0.85, changeFrequency: "weekly" },
    { path: "/vault", priority: 0.85, changeFrequency: "weekly" },
    { path: "/guides", priority: 0.85, changeFrequency: "monthly" },
    { path: "/guides/photo-requirements", priority: 0.85, changeFrequency: "monthly" },
    { path: "/guides/how-to-apply", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/check-results", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/ds-260", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/documents", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/interview", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/visa-bulletin", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guides/scam-warning", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
