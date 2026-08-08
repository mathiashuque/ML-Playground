import { ImageResponse } from "next/og";
import { getSiteCopy, siteConfig } from "@/lib/site-config";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, defaultLocale } from "@/i18n/config";

export const alt = siteConfig.name;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const copy = getSiteCopy(lang);
  const eyebrow = getDictionary(lang).home.eyebrow;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
          padding: "80px 96px",
          background: "#0b0d0d",
          color: "#eef1ee",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#4fd1b8",
          }}
        >
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 600, lineHeight: 1.1 }}>
          {siteConfig.name}
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#a2aba6", maxWidth: 900 }}>
          {copy.tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
