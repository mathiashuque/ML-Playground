export function withLocale(locale: string, href: string) {
  const normalized = href.startsWith("/") ? href : `/${href}`;
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}
