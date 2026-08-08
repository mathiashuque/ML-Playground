import Link from "next/link";
import { getFeaturedDemos } from "@/data/demos";
import { DemoCard } from "@/components/ui/demo-card";
import { siteConfig, getSiteCopy } from "@/lib/site-config";
import { HoverLift, MountReveal, Reveal, RevealListItem } from "@/components/motion/reveal";
import { IntroBarChart } from "@/components/motion/intro-bar-chart";
import { ScrollSnapSections } from "@/components/motion/scroll-snap-sections";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, defaultLocale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";

const sectionClass = "min-h-dvh flex flex-col justify-center snap-start";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const dictionary = getDictionary(lang);
  const copy = getSiteCopy(lang);
  const featuredDemos = getFeaturedDemos(lang);

  return (
    <div className="flex flex-col">
      <ScrollSnapSections />
      <section data-snap-section className={`lab-grid ${sectionClass}`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-6">
          <div className="flex flex-col gap-6">
            <MountReveal>
              <p className="font-mono text-sm uppercase tracking-wide text-muted-foreground">
                {dictionary.home.eyebrow}
              </p>
            </MountReveal>
            <MountReveal delay={0.08}>
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
                {siteConfig.name}
              </h1>
            </MountReveal>
            <MountReveal delay={0.16}>
              <p className="max-w-2xl text-xl leading-relaxed text-muted-foreground">
                {copy.description} {dictionary.home.subheadSuffix}
              </p>
            </MountReveal>
          </div>

          <MountReveal delay={0.4} className="flex flex-wrap gap-4">
            <HoverLift>
              <Link
                href={localeHref(lang, "/demos")}
                className="block border border-accent bg-accent px-6 py-3 text-base font-medium text-accent-foreground"
              >
                {dictionary.home.cta}
              </Link>
            </HoverLift>
          </MountReveal>

          <IntroBarChart heights={[18, 34, 22, 40, 28, 46, 32]} />
        </div>
      </section>

      <section data-snap-section className={`section-glow ${sectionClass}`}>
        <div className="mx-auto max-w-6xl px-6 py-6">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground">
            {dictionary.home.cycleHeading}
          </h2>
          <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {dictionary.home.cycleParagraph}
          </p>
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {dictionary.home.cycle.map((item, index) => (
              <RevealListItem
                key={item.step}
                delay={index * 0.16}
                className="flex flex-col gap-2"
              >
                <span className="font-mono text-base text-accent">{item.step}</span>
                <h3 className="text-xl font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </RevealListItem>
            ))}
          </ol>
        </div>
      </section>

      <section data-snap-section className={`section-glow ${sectionClass}`}>
        <div className="mx-auto max-w-6xl px-6 py-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              {dictionary.home.featuredHeading}
            </h2>
            <Link href={localeHref(lang, "/demos")} className="text-base font-medium text-accent">
              {dictionary.home.featuredLink}
            </Link>
          </div>
          <Reveal className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            <p>{dictionary.home.featuredParagraph}</p>
          </Reveal>
          <Reveal>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredDemos.map((demo) => (
                <DemoCard key={demo.slug} demo={demo} lang={lang} />
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
