import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          {siteConfig.name} · showcase de portfolio, en construcción activa.
        </p>
        <nav aria-label="Enlaces del pie de página" className="flex gap-6">
          <Link href="/demos" className="hover:text-accent">
            Catálogo
          </Link>
          <Link href="/engineering" className="hover:text-accent">
            Engineering
          </Link>
          <a
            href={siteConfig.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent"
          >
            Repositorio (placeholder)
          </a>
        </nav>
      </div>
    </footer>
  );
}
