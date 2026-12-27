import type { Locale } from "./config";

export interface Dictionary {
  nav: {
    home: string;
    fundamentals: string;
    catalog: string;
    glossary: string;
    openMenu: string;
    closeMenu: string;
    ariaLabel: string;
  };
  languageSwitcher: {
    toEs: string;
    toEn: string;
  };
  footer: {
    tagline: string;
    ariaLabel: string;
    catalogLink: string;
  };
  skipLink: string;
  home: {
    eyebrow: string;
    subheadSuffix: string;
    cta: string;
    cycleHeading: string;
    cycleParagraph: string;
    cycle: { step: string; title: string; description: string }[];
    featuredHeading: string;
    featuredLink: string;
    featuredParagraph: string;
  };
  notFound: {
    title: string;
    eyebrow: string;
    heading: string;
    body: string;
    backHome: string;
    backCatalog: string;
  };
  demosCatalog: {
    title: string;
    description: string;
    pageIntro: string;
    filters: {
      area: string;
      level: string;
      allAreas: string;
      allLevels: string;
      reset: string;
    };
    countLabel: { singular: string; plural: string };
    empty: {
      eyebrow: string;
      title: string;
      description: string;
    };
  };
  glosario: {
    title: string;
    description: string;
    pageIntro: string;
    eyebrow: string;
    search: { label: string; placeholder: string };
    algorithm: { label: string; all: string };
    reset: string;
    seeAlso: string;
    countLabel: { singular: string; plural: string };
    empty: {
      eyebrow: string;
      title: string;
      description: string;
    };
  };
  demoShell: {
    sections: {
      description: string;
      playground: string;
      relatedConcepts: string;
      references: string;
    };
  };
  demoDetail: {
    notFoundTitle: string;
    pendingEyebrow: string;
    /** Placeholders: {section} */
    pendingTitleTemplate: string;
    /** Placeholders: {demoName} */
    pendingDescriptionTemplate: string;
    /** Placeholders: {status}, {shortDescription} */
    statusIntroTemplate: string;
  };
  learningPath: {
    ariaLabel: string;
    recommendedPath: string;
    nextStep: string;
    /** Placeholders: {name} */
    goToTemplate: string;
    pathCompleteEyebrow: string;
    pathCompleteTitle: string;
    pathCompleteBody: string;
    backToCatalog: string;
    /** Placeholders: {name} */
    backToTemplate: string;
  };
}

const es: Dictionary = {
  nav: {
    home: "Inicio",
    fundamentals: "Fundamentos",
    catalog: "Catálogo",
    glossary: "Glosario",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    ariaLabel: "Navegación principal",
  },
  languageSwitcher: {
    toEs: "Cambiar a español",
    toEn: "Switch to English",
  },
  footer: {
    tagline: "ML Playground · showcase de portfolio, en construcción activa.",
    ariaLabel: "Enlaces del pie de página",
    catalogLink: "Catálogo",
  },
  skipLink: "Saltar al contenido principal",
  home: {
    eyebrow: "Showcase interactivo de Machine Learning",
    subheadSuffix:
      "Cada demo es interactiva: no son capturas de pantalla ni notebooks estáticos, son experimentos que puedes tocar.",
    cta: "Explorar el catálogo",
    cycleHeading: "Un ciclo simple: explorar, experimentar, entender",
    cycleParagraph:
      "No hay una única forma correcta de aprender un algoritmo. Este sitio propone un recorrido de ida y vuelta entre la teoría y la práctica, pensado para que cada concepto quede anclado a algo que tocaste con tus propias manos.",
    cycle: [
      {
        step: "01",
        title: "Explorar",
        description:
          "Recorre el catálogo de demos organizadas por categoría, nivel y modalidad de aprendizaje.",
      },
      {
        step: "02",
        title: "Experimentar",
        description:
          "Modifica hiperparámetros, semillas y datos de entrada, y observa el resultado en tiempo real.",
      },
      {
        step: "03",
        title: "Entender",
        description:
          "Lee cómo funciona cada algoritmo, sus métricas, sus límites y sus consideraciones en producción.",
      },
    ],
    featuredHeading: "Demos destacadas",
    featuredLink: "Ver catálogo completo →",
    featuredParagraph:
      "Una selección de demos representativas del catálogo: aprendizaje supervisado, no supervisado y procesamiento de texto, todas ejecutándose por completo en el navegador.",
  },
  notFound: {
    title: "Página no encontrada",
    eyebrow: "Error 404",
    heading: "No encontramos esta página",
    body: "La ruta que buscas no existe o todavía no se ha implementado. Puedes volver al catálogo de demos o a la portada.",
    backHome: "Volver a la portada",
    backCatalog: "Ir al catálogo",
  },
  demosCatalog: {
    title: "Catálogo de demos",
    description:
      "Explora el catálogo de demos de ML Playground filtrando por categoría y nivel de dificultad.",
    pageIntro:
      "Filtra por categoría y nivel para encontrar la demo adecuada. Cada demo disponible ejecuta un algoritmo de ML real en el navegador, con su propio playground interactivo. Las demos marcadas como planificadas o próximamente todavía no implementan un algoritmo real y se añadirán en fases posteriores.",
    filters: {
      area: "Área",
      level: "Nivel",
      allAreas: "Todas las áreas",
      allLevels: "Todos",
      reset: "Restablecer filtros",
    },
    countLabel: { singular: "demo encontrada", plural: "demos encontradas" },
    empty: {
      eyebrow: "Sin resultados",
      title: "No hay demos con esta combinación de filtros",
      description:
        "Prueba a cambiar la categoría o el nivel, o restablece los filtros para ver el catálogo completo.",
    },
  },
  glosario: {
    title: "Glosario",
    description:
      "Definiciones breves de los conceptos que aparecen en las demos de ML Playground.",
    pageIntro:
      "Una entrada por cada concepto listado en «Conceptos relacionados» a través de las demos y la sección de fundamentos. Busca por término o filtra por contenido; cada término enlaza de vuelta al lugar donde aparece.",
    eyebrow: "Referencia",
    search: { label: "Buscar", placeholder: "Término o definición…" },
    algorithm: { label: "Algoritmo", all: "Todos" },
    reset: "Restablecer filtros",
    seeAlso: "Ver también",
    countLabel: { singular: "término encontrado", plural: "términos encontrados" },
    empty: {
      eyebrow: "Sin resultados",
      title: "No hay términos con esta combinación de filtros",
      description:
        "Prueba otra búsqueda o algoritmo, o restablece los filtros para ver el glosario completo.",
    },
  },
  demoShell: {
    sections: {
      description: "Descripción",
      playground: "Playground",
      relatedConcepts: "Conceptos relacionados",
      references: "Referencias",
    },
  },
  demoDetail: {
    notFoundTitle: "Demo no encontrada",
    pendingEyebrow: "Pendiente",
    pendingTitleTemplate: "{section}: contenido pendiente",
    pendingDescriptionTemplate:
      'Esta sección se completará cuando la demo "{demoName}" se implemente en una fase posterior del roadmap.',
    statusIntroTemplate:
      "Esta demo está {status} y todavía no implementa un algoritmo real. {shortDescription} Se desarrollará siguiendo la estructura reusable de página de demo definida en esta fase.",
  },
  learningPath: {
    ariaLabel: "Recorrido de aprendizaje",
    recommendedPath: "Recorrido recomendado",
    nextStep: "Siguiente paso",
    goToTemplate: "Ir a {name}",
    pathCompleteEyebrow: "Recorrido completado",
    pathCompleteTitle: "Ya recorriste todos los algoritmos",
    pathCompleteBody:
      "Puedes volver al catálogo para repetir una demo, comparar modelos o explorar por categoría.",
    backToCatalog: "Volver al catálogo",
    backToTemplate: "Volver a {name}",
  },
};

const en: Dictionary = {
  nav: {
    home: "Home",
    fundamentals: "Fundamentals",
    catalog: "Catalog",
    glossary: "Glossary",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    ariaLabel: "Main navigation",
  },
  languageSwitcher: {
    toEs: "Cambiar a español",
    toEn: "Switch to English",
  },
  footer: {
    tagline: "ML Playground · portfolio showcase, actively under construction.",
    ariaLabel: "Footer links",
    catalogLink: "Catalog",
  },
  skipLink: "Skip to main content",
  home: {
    eyebrow: "Interactive Machine Learning showcase",
    subheadSuffix:
      "Every demo is interactive: not screenshots or static notebooks, but experiments you can actually touch.",
    cta: "Explore the catalog",
    cycleHeading: "A simple loop: explore, experiment, understand",
    cycleParagraph:
      "There's no single right way to learn an algorithm. This site proposes a back-and-forth journey between theory and practice, designed so every concept sticks to something you touched with your own hands.",
    cycle: [
      {
        step: "01",
        title: "Explore",
        description:
          "Browse the demo catalog, organized by category, level, and learning style.",
      },
      {
        step: "02",
        title: "Experiment",
        description:
          "Tweak hyperparameters, seeds, and input data, and watch the result update in real time.",
      },
      {
        step: "03",
        title: "Understand",
        description:
          "Read how each algorithm works, its metrics, its limits, and its production considerations.",
      },
    ],
    featuredHeading: "Featured demos",
    featuredLink: "View full catalog →",
    featuredParagraph:
      "A selection of demos representative of the catalog: supervised learning, unsupervised learning, and text processing, all running entirely in the browser.",
  },
  notFound: {
    title: "Page not found",
    eyebrow: "Error 404",
    heading: "We couldn't find this page",
    body: "The page you're looking for doesn't exist or hasn't been built yet. You can go back to the demo catalog or the home page.",
    backHome: "Back to home",
    backCatalog: "Go to catalog",
  },
  demosCatalog: {
    title: "Demo catalog",
    description:
      "Explore the ML Playground demo catalog, filtering by category and difficulty level.",
    pageIntro:
      "Filter by category and level to find the right demo. Each available demo runs a real ML algorithm in the browser, with its own interactive playground. Demos marked as planned or coming soon don't implement a real algorithm yet and will be added in later phases.",
    filters: {
      area: "Area",
      level: "Level",
      allAreas: "All areas",
      allLevels: "All",
      reset: "Reset filters",
    },
    countLabel: { singular: "demo found", plural: "demos found" },
    empty: {
      eyebrow: "No results",
      title: "No demos match this filter combination",
      description:
        "Try changing the category or level, or reset the filters to see the full catalog.",
    },
  },
  glosario: {
    title: "Glossary",
    description: "Short definitions of the concepts that appear across ML Playground demos.",
    pageIntro:
      "One entry per concept listed under “Related concepts” across the demos and the fundamentals section. Search by term or filter by content; each term links back to where it appears.",
    eyebrow: "Reference",
    search: { label: "Search", placeholder: "Term or definition…" },
    algorithm: { label: "Algorithm", all: "All" },
    reset: "Reset filters",
    seeAlso: "See also",
    countLabel: { singular: "term found", plural: "terms found" },
    empty: {
      eyebrow: "No results",
      title: "No terms match this filter combination",
      description:
        "Try a different search or algorithm, or reset the filters to see the full glossary.",
    },
  },
  demoShell: {
    sections: {
      description: "Description",
      playground: "Playground",
      relatedConcepts: "Related concepts",
      references: "References",
    },
  },
  demoDetail: {
    notFoundTitle: "Demo not found",
    pendingEyebrow: "Pending",
    pendingTitleTemplate: "{section}: pending content",
    pendingDescriptionTemplate:
      'This section will be completed once the "{demoName}" demo is implemented in a later phase of the roadmap.',
    statusIntroTemplate:
      "This demo is {status} and doesn't implement a real algorithm yet. {shortDescription} It will be built following the reusable demo page structure defined in this phase.",
  },
  learningPath: {
    ariaLabel: "Learning path",
    recommendedPath: "Recommended path",
    nextStep: "Next step",
    goToTemplate: "Go to {name}",
    pathCompleteEyebrow: "Path completed",
    pathCompleteTitle: "You've gone through every algorithm",
    pathCompleteBody:
      "You can go back to the catalog to redo a demo, compare models, or explore by category.",
    backToCatalog: "Back to catalog",
    backToTemplate: "Back to {name}",
  },
};

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
