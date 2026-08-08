import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { demos, getDemoBySlug } from "@/data/demos";
import { categoryLabels, difficultyLabels, statusLabels } from "@/data/taxonomy";
import { DemoShell } from "@/components/demos/demo-shell";
import { demoPageRegistry } from "@/components/demos/registry";
import { EmptyState } from "@/components/ui/empty-state";
import { absoluteUrl } from "@/lib/site-config";
import type { Demo } from "@/types/demo";

interface DemoPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export function generateStaticParams() {
  return demos.map((demo) => ({ slug: demo.slug }));
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemoBySlug(slug);

  if (!demo) {
    return { title: "Demo no encontrada" };
  }

  const url = `/demos/${demo.slug}`;

  return {
    title: demo.name,
    description: demo.shortDescription,
    keywords: [
      ...demo.relatedConcepts,
      categoryLabels[demo.category],
      difficultyLabels[demo.difficulty],
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: demo.name,
      description: demo.shortDescription,
      url,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: demo.name,
      description: demo.shortDescription,
    },
  };
}

function demoJsonLd(demo: Demo) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: demo.name,
    description: demo.shortDescription,
    url: absoluteUrl(`/demos/${demo.slug}`),
    educationalLevel: difficultyLabels[demo.difficulty],
    about: categoryLabels[demo.category],
    teaches: demo.relatedConcepts,
    isAccessibleForFree: true,
    learningResourceType: "Interactive demo",
  };
}

function PendingSection({ demoName, section }: { demoName: string; section: string }) {
  return (
    <EmptyState
      title={`${section}: contenido pendiente`}
      description={`Esta sección se completará cuando la demo "${demoName}" se implemente en una fase posterior del roadmap.`}
    />
  );
}

export default async function DemoDetailPage({ params, searchParams }: DemoPageProps) {
  const { slug } = await params;

  if (slug === "fundamentos") {
    redirect("/fundamentos");
  }

  const demo = getDemoBySlug(slug);

  if (!demo) {
    notFound();
  }

  if (demo.status !== "disponible") {
    return (
      <DemoShell
        demo={demo}
        description={
          <>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Esta demo está <strong>{statusLabels[demo.status].toLowerCase()}</strong>{" "}
              y todavía no implementa un algoritmo real. {demo.shortDescription} Se
              desarrollará siguiendo la estructura reusable de página de demo
              definida en esta fase.
            </p>
            <PendingSection demoName={demo.name} section="Descripción" />
          </>
        }
        playground={<PendingSection demoName={demo.name} section="Playground" />}
        relatedConcepts={
          demo.relatedConcepts.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {demo.relatedConcepts.map((concept) => (
                <li
                  key={concept}
                  className="border border-border px-3 py-1 text-sm text-muted-foreground"
                >
                  {concept}
                </li>
              ))}
            </ul>
          )
        }
        references={<PendingSection demoName={demo.name} section="Referencias" />}
      />
    );
  }

  const DemoPageComponent = demoPageRegistry[demo.slug];
  if (!DemoPageComponent) {
    // A demo marked "disponible" in src/data/demos.ts without a matching
    // registry entry is a data/registry mismatch, not a valid content state.
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const urlSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    urlSearchParams.set(key, Array.isArray(value) ? value[0] : value);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(demoJsonLd(demo)) }}
      />
      <DemoPageComponent demo={demo} searchParams={urlSearchParams} />
    </>
  );
}
