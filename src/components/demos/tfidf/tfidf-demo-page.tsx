import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseTfidfParams } from "@/lib/params/tfidf-params";
import { TFIDF_EXAMPLES } from "@/lib/ml/tfidf-examples";
import { TfidfPlayground } from "./tfidf-playground";

export function TfidfDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseTfidfParams(searchParams);
  const initialDocuments = [...TFIDF_EXAMPLES[initialParams.example].documents];

  return (
    <DemoShell
      demo={demo}
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          TF-IDF representa cada texto como un vector: una coordenada por cada palabra distinta del corpus, con un
          peso que combina qué tan frecuente es esa palabra <em>en ese texto</em> y qué tan rara es{" "}
          <em>en el resto del corpus</em>. Comparar dos vectores con similitud del coseno mide cuánto vocabulario
          comparten, ponderado por relevancia. Esta demo es un pipeline{" "}
          <strong>puramente léxico y determinista</strong>: no usa modelos, embeddings ni búsqueda semántica, y
          todo el cálculo ocurre en tu navegador.
        </p>
      }
      playground={<TfidfPlayground initialParams={initialParams} initialDocuments={initialDocuments} />}
      howItWorks={
        <ExplainerBlock title="Tokenización, TF, IDF y similitud del coseno">
          <p>
            El texto se normaliza (Unicode NFC y minúsculas) y se <strong>tokeniza</strong> extrayendo secuencias
            de letras y números; la puntuación y los espacios siempre separan tokens.
            <HelpTooltip
              label="Por qué NFC antes de tokenizar"
              text="Un acento puede representarse como un solo carácter compuesto o como una letra base más un acento combinante (dos códigos Unicode distintos con la misma apariencia). Normalizar a NFC los unifica en el carácter compuesto antes de tokenizar, para que 'árbol' tokenice igual sin importar cómo se escribió."
            />
          </p>
          <p>
            <strong>TF</strong> (term frequency) de un término en un documento es su conteo dividido por la
            cantidad de tokens del documento: qué proporción del documento es esa palabra.{" "}
            <strong>IDF</strong> (inverse document frequency) usa la variante suavizada{" "}
            <code>ln((1 + N) / (1 + df)) + 1</code>, donde <code>N</code> es la cantidad de documentos y{" "}
            <code>df</code> cuántos de ellos contienen el término — la misma fórmula que usa scikit-learn por
            defecto. El <code>+1</code> dentro del logaritmo evita dividir por cero y garantiza que IDF nunca
            llegue a 0 ni a infinito, incluso si un término aparece en todos los documentos.
          </p>
          <p>
            El peso TF-IDF de cada término es <code>TF × IDF</code>: alto cuando una palabra es frecuente en ese
            documento pero rara en el corpus. La <strong>similitud del coseno</strong> entre dos vectores mide el
            ángulo entre ellos — 1 si apuntan igual, 0 si no comparten ningún término con peso. Un vector con norma
            cero (texto vacío o solo con signos de puntuación) se define con similitud 0 frente a cualquier otro,
            en vez de producir una división 0/0.
          </p>
          <p>
            No se aplica stemming, lematización ni eliminación de stopwords: cada token cuenta exactamente como se
            escribió. Eso es intencional — ver «Trade-offs» y el ejemplo «Coincidencia léxica frente a
            significado».
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Qué muestra cada tabla">
          <p>
            El <strong>vector de la consulta</strong> lista solo los términos de la consulta que existen en el
            vocabulario del corpus, con su conteo, TF, IDF y peso, ordenados de mayor a menor peso.
          </p>
          <p>
            El <strong>ranking</strong> ordena los documentos por similitud del coseno descendente, con desempate
            determinista por índice original cuando dos documentos empatan (por ejemplo, con una consulta vacía,
            donde todos empatan en similitud 0). Los{" "}
            <strong>términos compartidos</strong> son las palabras con peso positivo tanto en la consulta como en
            ese documento — lo que la puntuación de similitud está midiendo, no solo el número final.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Coincidencia léxica frente a significado">
          <p>
            TF-IDF solo compara palabras exactas: dos textos que hablan de lo mismo con sinónimos distintos
            obtienen una similitud baja, y dos textos que comparten palabras comunes pero tratan temas distintos
            pueden obtener una similitud mayor de la esperada. El ejemplo{" "}
            <strong>«Coincidencia léxica frente a significado»</strong> lo muestra: la consulta y su reescritura
            con sinónimos («médico» → «doctora», «recetó» → «prescribió», «medicamento» → «fármacos») no comparten
            ningún término, así que ese documento no puntúa mejor que uno completamente ajeno al tema, aunque una
            persona reconocería de inmediato que describen el mismo hecho.
          </p>
          <p>
            Esa es la diferencia con los <strong>embeddings</strong> (representaciones densas entrenadas para
            capturar significado, no solo vocabulario): un modelo de embeddings sí podría acercar «médico» y
            «doctora». Esta demo no implementa embeddings — ver «Fuera de alcance» en la página Engineering.
          </p>
          <p>
            La ventaja de TF-IDF es que es completamente transparente: cada número de la tabla es trazable a un
            conteo de palabras, no a pesos aprendidos dentro de una red neuronal. Es barato de calcular y funciona
            bien para búsqueda por palabras clave, pero no reconoce sinónimos, paráfrasis, orden de las palabras
            más allá de la coocurrencia, ni relaciones entre conceptos.
          </p>
        </ExplainerBlock>
      }
      production={
        <ExplainerBlock title="De experimento a producción">
          <p>
            Construir el corpus cuesta <code>O(documentos × longitud)</code> para tokenizar más{" "}
            <code>O(vocabulario × documentos)</code> para vectorizar; con los límites de esta demo (hasta{" "}
            <code>MAX_DOCUMENTS</code> documentos cortos) el cálculo es instantáneo. Un buscador de producción
            sobre miles o millones de documentos no recalcula esto en cada consulta: precalcula un índice invertido
            (término → lista de documentos) para no comparar la consulta contra todo el corpus, y suele combinar
            TF-IDF con ranking adicional (BM25, señales de popularidad o de negocio).
          </p>
          <p>
            Para búsqueda semántica real — encontrar documentos relacionados en significado aunque no compartan
            vocabulario, el límite que el ejemplo de esta demo hace visible — la alternativa habitual es un motor
            de embeddings con un índice vectorial aproximado (HNSW, IVF), no una extensión de este pipeline
            léxico. Ver la página{" "}
            <a className="text-accent" href="/engineering">
              Engineering
            </a>{" "}
            para más detalle.
          </p>
        </ExplainerBlock>
      }
      relatedConcepts={
        <ul className="flex flex-wrap gap-2">
          {demo.relatedConcepts.map((concept) => (
            <li key={concept} className="border border-border px-3 py-1 text-sm text-muted-foreground">
              {concept}
            </li>
          ))}
        </ul>
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Tf%E2%80%93idf"
              target="_blank"
              rel="noopener noreferrer"
            >
              tf–idf — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — TF-IDF term weighting
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://nlp.stanford.edu/IR-book/html/htmledition/queries-as-vectors-1.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Introduction to Information Retrieval — queries as vectors (Manning, Raghavan &amp; Schütze)
            </a>
          </li>
        </ul>
      }
    />
  );
}
