import type { MetadataRoute } from "next";
import { demos } from "@/data/demos";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/demos`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/fundamentos`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/glosario`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const demoRoutes: MetadataRoute.Sitemap = demos
    .filter((demo) => demo.status === "disponible")
    .map((demo) => ({
      url: `${siteConfig.url}/demos/${demo.slug}`,
      changeFrequency: "monthly",
      priority: demo.featured ? 0.9 : 0.8,
    }));

  return [...staticRoutes, ...demoRoutes];
}
