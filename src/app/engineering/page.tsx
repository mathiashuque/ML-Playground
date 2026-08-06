import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering",
  description: "Arquitectura, decisiones técnicas y límites actuales de ML Playground.",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-t border-border py-10">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function EngineeringPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <header className="flex flex-col gap-3 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Ingeniería
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Engineering
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Esta página describe el código que existe hoy y separa sus límites de
          la evolución futura en <code>PROJECT_IDEAS.md</code>.
        </p>
      </header>

      <Section title="Arquitectura actual">
        <p>
          La aplicación es un proyecto Next.js App Router con TypeScript y
          Tailwind CSS 4. Las rutas usan Server Components por defecto; filtros,
          controles, reproducción y edición son límites cliente explícitos.
        </p>
        <p>
          <code>src/data/demos.ts</code> describe el catálogo. Las experiencias
          disponibles se conectan por slug en{" "}
          <code>src/components/demos/registry.tsx</code>: una demo no puede
          marcarse disponible sin una página real registrada.
        </p>
        <p>
          La matemática y los datasets puros viven en <code>src/lib/ml/</code>,
          los schemas reproducibles en <code>src/lib/params/</code>, los
          cálculos visuales en <code>src/lib/viz/</code> y la presentación SVG
          compartida en <code>src/components/viz/</code>.
        </p>
      </Section>

      <Section title="Qué se ejecuta en el navegador">
        <p>
          Los filtros, la regresión lineal, KNN, el árbol de decisión,
          K-Means y TF-IDF se ejecutan en el cliente. Regresión calcula OLS y permite
          recorrer descenso de gradiente hasta convergencia, divergencia o el
          límite de 500 pasos. Sus métricas usan todo el dataset visible.
        </p>
        <p>
          KNN clasifica por fuerza bruta: cada consulta calcula su distancia a
          todo el dataset de entrenamiento y ordena el resultado, sin índice
          espacial. La frontera de decisión se pinta clasificando una
          cuadrícula acotada por <code>MAX_BOUNDARY_RESOLUTION</code>; el
          escalador de estandarización se ajusta una sola vez por
          configuración (dataset, k, métrica, escalado), no por celda de esa
          cuadrícula ni por vecino consultado.
        </p>
        <p>
          El árbol de decisión reconstruye el árbol completo (CART, impureza
          Gini) en cada cambio de hiperparámetro. Cada nodo ordena su propio
          subconjunto de puntos por cada feature para buscar el mejor split,
          con coste aproximado <code>O(profundidad × n log n)</code>; la
          profundidad está acotada por <code>MAX_TREE_DEPTH</code>. Sus
          regiones de clasificación son rectángulos exactos obtenidos
          recortando una caja delimitadora en cada split
          (<code>computeLeafRegions</code>), no una cuadrícula muestreada como
          la frontera de KNN, así que no hay resolución que ajustar.
        </p>
        <p>
          K-Means alterna dos fases puras y observables por separado:{" "}
          <code>assignPoints</code> asigna cada punto al centroide más cercano
          y <code>updateCentroids</code> recalcula cada centroide como la
          media de sus puntos, reubicando de forma determinista cualquier
          cluster que quede vacío. El playground avanza medio paso (una fase),
          una iteración completa (ambas fases) o corre hasta que{" "}
          <code>maxCentroidShift</code> caiga bajo <code>CONVERGENCE_THRESHOLD</code>{" "}
          o se alcance <code>MAX_ITERATIONS</code>. Si <code>k</code> supera la
          cantidad de puntos del dataset, la demo entra en un estado de error
          recuperable en vez de ejecutar un clustering degenerado. Costo por
          iteración: <code>O(k · n)</code> distancias.
        </p>
        <p>
          TF-IDF (<code>src/lib/ml/tfidf.ts</code>) tokeniza cada documento con
          una expresión regular Unicode sobre letras y números tras normalizar
          a NFC y minúsculas, cuenta términos, calcula TF (conteo entre
          longitud del documento) e IDF suavizado (
          <code>ln((1+N)/(1+df))+1</code>, la misma fórmula que scikit-learn
          con <code>smooth_idf=True</code>), y compara vectores con similitud
          del coseno, definida como 0 en vez de <code>NaN</code> cuando algún
          vector tiene norma cero. No aplica stemming, lematización ni
          eliminación de stopwords — ver «Trade-offs» en la página de la demo
          para el porqué. Costo: <code>O(documentos × longitud)</code> para
          tokenizar más <code>O(vocabulario × documentos)</code> para
          vectorizar, sin índice invertido.
        </p>
        <p>
          El servidor parsea la URL y genera una sola vez el dataset sintético
          (o, en TF-IDF, la colección de documentos de ejemplo) inicial de
          cada demo. Esto evita diferencias de hidratación entre motores
          JavaScript sin mover el entrenamiento a un backend.
        </p>
      </Section>

      <Section title="Cuándo tendría sentido un servicio Python">
        <p>
          Un servicio separado tendría sentido para modelos pesados, inferencia
          ligada al ecosistema Python, procesamiento de documentos,
          almacenamiento de experimentos, colas, un índice espacial (KD-tree,
          ball tree, HNSW) cuando el dataset de KNN deje de ser pequeño, poda
          con validación cruzada y ensambles (Random Forest, boosting) para el
          árbol de decisión, o ejecuciones de K-Means con múltiples
          inicializaciones en paralelo (<code>n_init</code>) y elección
          automática de <code>k</code> (codo, silueta), o un índice invertido y
          embeddings para búsqueda de texto sobre un corpus grande en vez del
          escaneo lineal de TF-IDF. Las demos educativas pequeñas están
          diseñadas para navegador; hoy regresión, KNN, árbol de decisión,
          K-Means, TF-IDF y fundamentos están disponibles.
        </p>
      </Section>

      <Section title="Visualización y accesibilidad">
        <p>
          SVG mantiene nítidos y comprobables los gráficos pequeños. Cada uno
          incluye título y resumen textual visible; las series combinan color,
          forma y leyenda. Los dominios neutralizan valores no finitos antes de
          producir coordenadas.
        </p>
        <p>
          La tabla permite editar todos los puntos con teclado y usa la misma
          precisión de dos decimales que recibe el modelo. La reproducción
          automática de regresión y de K-Means respeta{" "}
          <code>prefers-reduced-motion</code>: ambas deshabilitan «Iniciar» y
          explican la alternativa manual (avanzar paso a paso) en vez de
          animar igual y silenciar la preferencia.
        </p>
      </Section>

      <Section title="Testing y CI">
        <p>
          Vitest cubre algoritmos, datasets, escalas y schemas; React Testing
          Library cubre catálogo, registry, edición, estados, timers y movimiento
          reducido. Playwright (<code>tests/e2e/</code>) añade cuatro flujos de
          extremo a extremo contra una build de producción: catálogo → demo
          disponible → acción principal; cambiar un control → abrir la URL
          resultante → recuperar el estado; iniciar y pausar una simulación
          (K-Means); navegación por el menú móvil. Corre solo con el proyecto{" "}
          <code>chromium</code> — ADR 0007 documenta por qué.
        </p>
        <p>
          CI ejecuta auditoría de dependencias, lint, typecheck, tests, build de
          producción y la suite E2E.
        </p>
      </Section>

      <Section title="Rendimiento">
        <p>
          Medido con <code>performance.now()</code> alrededor de cada función
          pura, en Node 26 sobre un Intel Core i5-13600KF (entorno de
          desarrollo, no el hardware de un visitante), con cada configuración
          en su límite máximo alcanzable desde la UI:
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            Frontera de decisión de KNN — 360 puntos de entrenamiento,
            resolución <code>MAX_BOUNDARY_RESOLUTION</code> (80×80 celdas):
            ≈275 ms.
          </li>
          <li>
            Construcción del árbol de decisión — 360 puntos,{" "}
            <code>MAX_TREE_DEPTH</code> (10): ≈8 ms.
          </li>
          <li>
            K-Means completo — 360 puntos, <code>k</code> máximo (6),{" "}
            <code>MAX_ITERATIONS</code> (100) como tope: ≈2 ms hasta
            converger.
          </li>
          <li>
            Descenso de gradiente de regresión — 60 puntos,{" "}
            <code>GRADIENT_DESCENT_MAX_ITERATIONS</code> (500): menos de 1 ms.
          </li>
          <li>
            Matriz TF-IDF y ranking — <code>MAX_DOCUMENTS</code> (6)
            documentos de <code>MAX_DOCUMENT_LENGTH</code> (240) caracteres:
            ≈5 ms.
          </li>
        </ul>
        <p>
          Todo se mantiene muy por debajo de un frame (16&nbsp;ms) salvo la
          frontera de KNN, que es intencionalmente la operación más cara del
          proyecto: clasifica hasta 6&nbsp;400 celdas por fuerza bruta contra
          todo el dataset de entrenamiento. Sigue percibiéndose instantánea
          porque solo se recalcula al cambiar un hiperparámetro, no en cada
          frame de una animación, y el propio código documenta esta medición
          junto a <code>MAX_BOUNDARY_RESOLUTION</code> en{" "}
          <code>src/lib/ml/knn.ts</code>. Ninguna de las cinco operaciones
          justificó memoización adicional ni moverse a un Web Worker.
        </p>
      </Section>

      <Section title="Reproducibilidad mediante URL">
        <p>
          Regresión sincroniza <code>seed</code>, <code>pointCount</code>,{" "}
          <code>noise</code>, <code>outliers</code> y{" "}
          <code>learningRate</code>. KNN sincroniza <code>seed</code>,{" "}
          <code>preset</code>, <code>pointsPerGroup</code>, <code>spread</code>,{" "}
          <code>xScale</code>, <code>k</code>, <code>metric</code>,{" "}
          <code>scaled</code>, <code>queryX</code> y <code>queryY</code>. El
          árbol de decisión sincroniza <code>seed</code>, <code>preset</code>,{" "}
          <code>pointsPerGroup</code>, <code>spread</code>,{" "}
          <code>maxDepth</code>, <code>minSamplesSplit</code>,{" "}
          <code>queryX</code>, <code>queryY</code> y <code>compare</code> — sin{" "}
          <code>xScale</code>, porque CART elige su propio umbral por feature
          de forma independiente, así que estirar un eje no cambia qué lado de
          ningún split queda cada punto. A diferencia de regresión, ninguna de
          estas dos demos tiene edición manual que quede fuera de la URL, así
          que el enlace reproduce el experimento completo. Los{" "}
          <code>searchParams</code> asíncronos se leen en el servidor y el
          cliente usa <code>history.replaceState</code> preservando claves
          ajenas. K-Means sincroniza <code>seed</code>, <code>preset</code>,{" "}
          <code>pointsPerGroup</code>, <code>spread</code>, <code>k</code> e{" "}
          <code>init</code> (método de inicialización) — nunca la fase, la
          iteración ni el frame de animación en curso, que son la salida
          determinista de reproducir esa configuración, no una entrada: un
          enlace siempre abre en «Listo» y se puede reproducir desde el
          principio. TF-IDF sincroniza <code>example</code> (qué colección de
          documentos cargar) y <code>query</code> (la consulta de texto libre,
          con advertencia de privacidad visible porque viaja en la URL); los
          documentos editados manualmente son session-only y no se
          serializan.
        </p>
        <p>
          Las ediciones manuales de regresión son session-only y la interfaz lo
          aclara junto al enlace. ADR 0001 describe el patrón, ADR 0004 el
          alcance de serialización de esa demo, ADR 0005 el mismo alcance
          aplicado al corpus de documentos de TF-IDF, y ADR 0006 el de
          fundamentos: la matriz de confusión editada a mano es session-only,
          pero el preset elegido, la orientación de la clase positiva y el
          grado del ajuste polinómico sí se serializan, y los tres
          porcentajes de partición se hacen cumplir estrictamente en 100% en
          vez de normalizarse en silencio.
        </p>
      </Section>

      <Section title="Límites actuales">
        <ul className="list-inside list-disc space-y-1">
          <li>Regresión lineal, KNN, árbol de decisión, K-Means, TF-IDF y fundamentos están disponibles.</li>
          <li>Los algoritmos son implementaciones educativas para datasets pequeños.</li>
          <li>KNN clasifica por fuerza bruta; un dataset grande necesitaría un índice espacial.</li>
          <li>El árbol de decisión no tiene poda ni ensambles (Random Forest, boosting): es CART de un solo árbol, acotado en profundidad.</li>
          <li>K-Means es Lloyd&apos;s algorithm de una sola corrida (sin <code>n_init</code>) y sin elección automática de <code>k</code>: método del codo, silueta, mini-batch, DBSCAN y clustering espectral quedan fuera de alcance.</li>
          <li>TF-IDF es puramente léxico (sin stemming, lematización ni stopwords), sin índice invertido, y limitado a <code>MAX_DOCUMENTS</code> documentos cortos: embeddings, búsqueda semántica y RAG quedan fuera de alcance.</li>
          <li>El ajuste polinómico de fundamentos usa las ecuaciones normales (educativo, no numéricamente robusto), acotado a grado <code>MAX_POLYNOMIAL_DEGREE</code>; no hay validación cruzada, búsqueda de hiperparámetros ni clasificación multiclase.</li>
          <li>SVG deberá reevaluarse si una experiencia futura requiere miles de marcas.</li>
          <li>Los filtros del catálogo permanecen como estado local.</li>
          <li>No hay backend propio más allá de <code>/api/health</code>.</li>
          <li>La suite E2E de Playwright corre solo en Chromium (ADR 0007); Firefox y WebKit no están cubiertos.</li>
        </ul>
      </Section>
    </div>
  );
}
