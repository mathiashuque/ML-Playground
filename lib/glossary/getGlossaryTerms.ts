// src/lib/glossary/getGlossaryTerms.ts
import "server-only";
import { getTranslations } from "next-intl/server";
import { GlossaryTerm } from "@/lib/glossary/types";

export async function getGlossaryTerms(): Promise<GlossaryTerm[]> {
  const t = await getTranslations();
  const data = t.raw("glossaryTerms") as { terms?: GlossaryTerm[] } | undefined;

  return data?.terms ?? [];
}
