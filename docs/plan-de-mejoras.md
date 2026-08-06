# Plan de mejoras — post cierre de Fase 2

Este documento es un backlog de ideas, no una lista de decisiones tomadas.
Los ADRs en `docs/decisions/` registran decisiones ya adoptadas; este
documento registra candidatas a evaluar más adelante, muchas surgidas
directamente de la auditoría de integración de la minifase 2.8. No implica
compromiso de implementarlas ni orden de prioridad estricto — cada sección
está ordenada de más a menos inmediata dentro de su propio tema.

## 1. Testing y calidad

- **Tests visuales de regresión.** El bug real encontrado en esta fase (el
  gráfico de inercia de K-Means no dibujaba ningún punto tras la primera
  asignación) no lo detectó ningún test unitario — un `<polyline>` con un
  solo punto es sintácticamente válido y "pasa" cualquier aserción sobre el
  DOM. Solo lo detectó una captura de pantalla real. Playwright soporta
  `expect(page).toHaveScreenshot()` con baselines versionadas; añadir 5-6
  capturas (una por demo, en su estado por defecto y en un estado interesante
  como K-Means a mitad de ejecución) cerraría esta clase de bug con una
  inversión pequeña.
- **Playwright en Firefox y WebKit.** Hoy la suite corre solo en Chromium
  (ADR 0007) por una limitación de este entorno de desarrollo sin `sudo`. En
  CI (`ubuntu-latest`, con permisos de root) no hay ese impedimento; añadir
  los proyectos `firefox` y `webkit` a `playwright.config.ts` es un cambio de
  una línea una vez que se decida pagar el tiempo extra de CI.
- **Breakpoint de tablet.** La auditoría de esta fase verificó escritorio y
  móvil (375px) pero no un ancho intermedio (~768px), donde layouts en grid
  a veces rompen de formas que ni el layout de una columna ni el de
  desktop revelan.
- **Rendimiento como señal de CI, no solo medición puntual.** El benchmark de
  esta fase fue un script ad hoc, ejecutado y descartado. Vitest tiene modo
  `bench`; un archivo `*.bench.ts` con umbrales laxos (p. ej. "la frontera de
  KNN al máximo no debe superar 1000 ms") convertiría una regresión de
  rendimiento en un fallo de CI en vez de en algo que solo se nota mirando la
  demo.
- **Cobertura de líneas/branches.** Vitest no reporta cobertura hoy
  (`vitest run --coverage` no está en ningún script). No es necesario un
  umbral estricto, pero un reporte visible ayudaría a detectar ramas de error
  sin ejercitar — varias funciones tienen manejo de casos degenerados que los
  tests actuales podrían no estar cubriendo todos.

## 2. Accesibilidad

- **Auditoría con lector de pantalla real.** La revisión de esta fase fue
  código + Playwright (que no tiene voz); nunca sustituye pasar VoiceOver o
  NVDA por al menos una demo completa, sobre todo la máquina de estados de
  K-Means y la tabla editable de puntos.
- **Atajos de teclado para reproducción.** Iniciar/pausar una simulación hoy
  requiere hacer foco en el botón. Un atajo tipo barra espaciadora (con
  cuidado de no interferir con inputs de texto enfocados) es un patrón
  esperado en reproductores.
- **Toggle manual de tema.** El tema sigue `prefers-color-scheme` del
  sistema sin opción de forzarlo desde la UI; algunos visitantes prefieren
  anular la preferencia del SO solo para un sitio.

## 3. Rendimiento

- **Web Worker para la frontera de KNN si su resolución sube.**
  `MAX_BOUNDARY_RESOLUTION` (80) ya se eligió para mantenerse rápido en el
  hilo principal (~275 ms medidos en esta fase, ver `/engineering`). Si en el
  futuro se sube ese límite para mayor fidelidad visual, un Web Worker evita
  bloquear la interacción mientras se recalcula.
- **Presupuesto de bundle en CI.** No hay ningún chequeo de tamaño de bundle
  hoy; `next build` ya reporta tamaños por ruta en su salida, así que
  capturarlos y compararlos contra un umbral es barato de añadir.

## 4. Producto y experiencia

- **Modo comparación entre demos.** `PROJECT_IDEAS.md` ya prevé esto para una
  "Fase 3". Con KNN, árbol de decisión y K-Means compartiendo el mismo tipo
  de dataset sintético (blobs 2D), correr dos algoritmos lado a lado sobre el
  mismo dataset sería una extensión natural y con alto valor didáctico.
- **Deshacer en las ediciones manuales.** La tabla de puntos de regresión, la
  matriz de confusión de fundamentos y el editor de documentos de TF-IDF
  permiten editar pero no deshacer; un historial corto (últimos N estados)
  sería consistente entre las tres.
- **Exportar resultados.** Descargar la tabla de vecinos de KNN, el ranking
  de TF-IDF o las métricas de fundamentos como CSV/JSON — útil para quien
  quiera usar el playground como herramienta de exploración real, no solo
  demostrativa.
- **Glosario cruzado.** `relatedConcepts` en `src/data/demos.ts` ya lista
  términos por demo pero no enlazan a ninguna parte; una página de glosario
  con anclas por término, enlazada desde esos tags, conectaría las seis
  demos entre sí.
- **Datasets reales opcionales.** Todas las demos usan datasets sintéticos
  generados por seed. Ofrecer un dataset pequeño real y conocido (por
  ejemplo, Iris para clasificación) como alternativa cargable reforzaría que
  los algoritmos son reales, no solo una animación sobre números aleatorios.

## 5. Profundidad algorítmica (candidatas para una futura fase, no para ahora)

- **Curvas ROC/PR** en fundamentos, además de la matriz de confusión ya
  implementada — el módulo de métricas ya calcula precision/recall/F1 por
  umbral implícito; graficar esa curva es una extensión, no un algoritmo
  nuevo.
- **Regresión logística** como demo de clasificación lineal, complementando
  KNN (no paramétrico) y el árbol (basado en reglas) con un tercer enfoque.
- **Un ensamble simple** (bagging o un Random Forest pequeño) sobre la misma
  infraestructura del árbol de decisión existente, mostrando por qué reduce
  varianza frente a un único árbol.
- **`n_init` y elección de `k`** en K-Means (método del codo o silueta),
  hoy explícitamente fuera de alcance (ver `/engineering`, "Límites
  actuales").

## 6. Infraestructura y experiencia de contribución

- **`CONTRIBUTING.md`.** El README ya documenta "Cómo añadir una demo", pero
  un archivo dedicado con convenciones de commits, cómo correr la suite E2E
  localmente (incluida la limitación de Chromium-only) y cómo se decide un
  ADR bajaría la fricción para quien llegue al repo por primera vez.
- **Changelog visible.** No hay ningún registro legible de qué cambió entre
  fases más allá del historial de git; un `CHANGELOG.md` corto, actualizado
  por fase, sería útil para un visitante de portfolio que quiera ver
  progreso sin leer commits.

## Fuera de alcance por decisión explícita, no por olvido

Backend propio más allá de `/api/health`, autenticación, base de datos,
analytics, LLMs/embeddings/RAG e internacionalización completa están fuera
del alcance actual por decisión explícita del proyecto (ver ADR 0002 y los
prompts de fase). Se listan aquí solo para que quede constancia de que son
una decisión consciente, no una omisión — y como candidatas a revisar si el
objetivo del proyecto cambia (por ejemplo, si se quisiera mostrar además un
servicio Python real como pieza de portfolio, algo que `/engineering` ya
señala como el caso de uso natural para un backend separado).
