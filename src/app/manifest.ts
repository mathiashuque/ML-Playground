import type { MetadataRoute } from "next";
import { getSiteCopy, siteConfig } from "@/lib/site-config";
import { defaultLocale } from "@/i18n/config";

export default function manifest(): MetadataRoute.Manifest {
  const copy = getSiteCopy(defaultLocale);

  return {
    id: "/",
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: copy.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f5f2",
    theme_color: "#146356",
    icons: [
      {
        src: siteConfig.brand.icon192,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: siteConfig.brand.icon512,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: siteConfig.brand.maskableIcon512,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
