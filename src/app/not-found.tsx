import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-24 text-center">
      <p className="font-mono text-sm text-muted-foreground">Error 404</p>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        No encontramos esta página
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        La ruta que buscas no existe o todavía no se ha implementado. Puedes
        volver al catálogo de demos o a la portada.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent"
        >
          Volver a la portada
        </Link>
        <Link
          href="/demos"
          className="border border-accent bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
        >
          Ir al catálogo
        </Link>
      </div>
    </div>
  );
}
