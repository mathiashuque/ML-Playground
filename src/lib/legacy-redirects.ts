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
    ["/:lang(es|en)/algorithms", "/:lang/demos"],
    ["/:lang(es|en)/algorithms/sorting/:name", "/:lang/demos/:name-sort"],
    ["/:lang(es|en)/algorithms/pathfinding/:name", "/:lang/demos/:name"],
    ["/:lang(es|en)/algorithms/graph/:name", "/:lang/demos/:name"],
    ["/:lang(es|en)/glossary", "/:lang/glosario"],
    ["/:path*", "/:path*"],
  ]),
];
