import Link from "next/link";
import { glossaryAnchor } from "@/data/glossary";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";

interface RelatedConceptsListProps {
  concepts: string[];
  lang: Locale;
}

export function RelatedConceptsList({ concepts, lang }: RelatedConceptsListProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {concepts.map((concept) => (
        <li key={concept}>
          <Link
            href={`${localeHref(lang, "/glosario")}#${glossaryAnchor(concept, lang)}`}
            className="block border border-border px-3 py-1 text-sm text-muted-foreground hover:border-accent hover:text-foreground"
          >
            {concept}
          </Link>
        </li>
      ))}
    </ul>
  );
}
