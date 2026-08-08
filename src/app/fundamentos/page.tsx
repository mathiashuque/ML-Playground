import type { Metadata } from "next";
import { FundamentalsDemoPage } from "@/components/demos/fundamentals/fundamentals-demo-page";
import { fundamentals } from "@/data/fundamentals";

export const metadata: Metadata = {
  title: fundamentals.name,
  description: fundamentals.shortDescription,
  keywords: fundamentals.relatedConcepts,
  alternates: {
    canonical: "/fundamentos",
  },
  openGraph: {
    title: fundamentals.name,
    description: fundamentals.shortDescription,
    url: "/fundamentos",
  },
  twitter: {
    card: "summary_large_image",
    title: fundamentals.name,
    description: fundamentals.shortDescription,
  },
};

interface FundamentalsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function FundamentalsPage({ searchParams }: FundamentalsPageProps) {
  const resolvedSearchParams = await searchParams;
  const urlSearchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    urlSearchParams.set(key, Array.isArray(value) ? value[0] : value);
  }

  return <FundamentalsDemoPage demo={fundamentals} searchParams={urlSearchParams} />;
}
