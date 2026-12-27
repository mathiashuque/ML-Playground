import type { Locale } from "./config";
import type { MessageTree } from "./translator";

export type VisualizerFamily = "sorting" | "pathfinding" | "graphs";

type Loader = () => Promise<{ default: MessageTree }>;

const loaders: Record<Locale, Record<VisualizerFamily, Loader>> = {
  es: {
    sorting: () => import("./messages/es/sorting.json"),
    pathfinding: () => import("./messages/es/pathfinding.json"),
    graphs: () => import("./messages/es/graphs.json"),
  },
  en: {
    sorting: () => import("./messages/en/sorting.json"),
    pathfinding: () => import("./messages/en/pathfinding.json"),
    graphs: () => import("./messages/en/graphs.json"),
  },
};

/** Loads one family's text, so a page never ships the other families' messages. */
export async function loadVisualizerMessages(
  locale: Locale,
  family: VisualizerFamily,
): Promise<MessageTree> {
  return (await loaders[locale][family]()).default;
}
