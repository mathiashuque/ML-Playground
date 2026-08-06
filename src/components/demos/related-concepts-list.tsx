import Link from "next/link";
import { glossarySlug } from "@/data/glossary";

interface RelatedConceptsListProps {
  concepts: string[];
}

export function RelatedConceptsList({ concepts }: RelatedConceptsListProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {concepts.map((concept) => (
        <li key={concept}>
          <Link
            href={`/glosario#${glossarySlug(concept)}`}
            className="block border border-border px-3 py-1 text-sm text-muted-foreground hover:border-accent hover:text-foreground"
          >
            {concept}
          </Link>
        </li>
      ))}
    </ul>
  );
}
