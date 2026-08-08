import type { MetadataRoute } from "next";
import { getDemos } from "@/data/demos";
import { siteConfig } from "@/lib/site-config";
import { locales } from "@/i18n/config";

function alternates(path: string) {
  return {
    languages: Object.fromEntries(
      locales.map((locale) => [locale, `${siteConfig.url}/${locale}${path}`]),
    ),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "", changeFrequency: "monthly", priority: 1 },
    { path: "/demos", changeFrequency: "weekly", priority: 0.9 },
    { path: "/fundamentos", changeFrequency: "monthly", priority: 0.7 },
    { path: "/glosario", changeFrequency: "monthly", priority: 0.6 },
  ];

  const demoPaths = getDemos("es")
    .filter((demo) => demo.status === "disponible")
    .map((demo) => ({
      path: `/demos/${demo.slug}`,
      changeFrequency: "monthly" as const,
      priority: demo.featured ? 0.9 : 0.8,
    }));

  const allPaths = [...staticPaths, ...demoPaths];

  return locales.flatMap((locale) =>
    allPaths.map(({ path, changeFrequency, priority }) => ({
      url: `${siteConfig.url}/${locale}${path}`,
      changeFrequency,
      priority,
      alternates: alternates(path),
    })),
  );
}
