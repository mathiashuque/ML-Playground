import Link from "next/link";
import Image from "next/image";
import { cn } from "./utils";
import { APP_VERSION } from "@/lib/version";
import { useLocale } from "next-intl";
import { withLocale } from "@/i18n/path";

export function Brand() {
  const version = APP_VERSION;
  const locale = useLocale();

  return (
    <Link
      href={withLocale(locale, "/")}
      className={cn(
        "group flex items-center gap-2 sm:gap-3",
        "font-mono tracking-tight",
      )}
    >
      <Image
        src="/logo.png"
        alt="Algorithm Visualizer logo"
        width={24}
        height={24}
        className="object-contain"
        priority
      />

      <span className="text-base md:text-lg font-semibold">
        <span className="text-accent">Algo</span>
        <span className="text-slate-900 dark:text-slate-100">Viz</span>

        <span className="hidden md:inline ml-2 text-xs text-accent/70 group-hover:text-accent transition-colors">
          v{version}
        </span>
      </span>
    </Link>
  );
}
