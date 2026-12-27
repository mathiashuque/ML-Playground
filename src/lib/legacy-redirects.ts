import type { Redirect } from "next/dist/lib/load-custom-routes";

const NEW_ORIGIN = "https://algorithms-playground.mathiashuque.dev";

function fromHost(host: string, rules: [source: string, destination: string][]): Redirect[] {
  return rules.map(([source, destination]) => ({
    source,
    destination: `${NEW_ORIGIN}${destination}`,
    has: [{ type: "host", value: host }],
    permanent: true,
  }));
}

/** Keeps links to the two sites this one replaced working. First match wins. */
export const legacyRedirects: Redirect[] = [
  ...fromHost("ml-playground.mathiashuque.dev", [["/:path*", "/:path*"]]),
  ...fromHost("algoviz.mathiashuque.dev", [
    // With a language, then without one.
    ...["/:lang(es|en)", ""].flatMap((source): [string, string][] => {
      const lang = source && "/:lang";
      return [
        [`${source}/algorithms`, `${lang}/demos`],
        [`${source}/algorithms/sorting/:name`, `${lang}/demos/:name-sort`],
        [`${source}/algorithms/pathfinding/:name`, `${lang}/demos/:name`],
        [`${source}/algorithms/graph/:name`, `${lang}/demos/:name`],
        [`${source}/glossary`, `${lang}/glosario`],
      ];
    }),
    ["/:path*", "/:path*"],
  ]),
];
