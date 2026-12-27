import type { ComponentType } from "react";
import type { DemoPageComponent } from "@/components/demos/registry";
import { DemoShell } from "@/components/demos/demo-shell";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getDictionary } from "@/i18n/dictionaries";
import { TranslatorProvider } from "@/i18n/translator-context";
import { loadVisualizerMessages, type VisualizerFamily } from "@/i18n/visualizer-messages";
import { GraphShell } from "./graph/graphShell";
import { PathfindingShell } from "./pathfinding/PathfindingShell";
import { SortingShell } from "./sorting/SortingShell";

const shells: Record<VisualizerFamily, ComponentType<{ algorithmKey: string }>> = {
  sorting: SortingShell,
  pathfinding: PathfindingShell,
  graphs: GraphShell,
};

/** Builds the page for one step-by-step algorithm: its text, its shell, and the shared demo frame. */
export function createVisualizerDemoPage(
  family: VisualizerFamily,
  algorithmKey: string,
): DemoPageComponent {
  const Shell = shells[family];

  return async function VisualizerDemoPage({ demo, lang }) {
    const messages = await loadVisualizerMessages(lang, family);

    return (
      <DemoShell
        demo={demo}
        lang={lang}
        dictionary={getDictionary(lang)}
        wide
        playground={
          <TranslatorProvider messages={messages}>
            <Shell algorithmKey={algorithmKey} />
          </TranslatorProvider>
        }
        relatedConcepts={
          demo.relatedConcepts.length > 0 && (
            <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
          )
        }
      />
    );
  };
}
