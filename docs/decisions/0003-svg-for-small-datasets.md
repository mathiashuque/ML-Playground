# 0003 — SVG para visualizaciones de datasets pequeños

## Estado

Aceptada.

## Contexto

Las demos del MVP muestran decenas de puntos y un número acotado de líneas,
marcas o celdas. Las visualizaciones necesitan ejes, texto seleccionable, un
resumen visible y series distinguibles por forma además de color.

Canvas podría manejar muchas más marcas con menor coste de DOM, pero haría más
manual la semántica accesible, la inspección y la interacción por elemento. Una
librería completa de gráficos añadiría abstracciones y peso innecesarios para
estas escenas pequeñas.

## Decisión

- Las visualizaciones del MVP se renderizan con SVG declarativo en React.
- `src/components/viz/` contiene el marco responsive, leyendas y marcadores;
  `src/lib/viz/` conserva los cálculos puros de dominio, escala y ticks.
- Cada gráfico incluye título accesible y un resumen textual visible.
- Las categorías se diferencian mediante forma, color y leyenda. Solo las tres
  primeras posiciones de la paleta están validadas para separación por color
  entre todos los pares; por encima de ese límite, forma, numeración y etiquetas
  son los canales principales.
- Los dominios y escalas filtran o neutralizan valores no finitos antes de
  producir atributos SVG.

## Consecuencias

- Los gráficos permanecen nítidos y responsive, y su estructura puede probarse
  con las mismas herramientas que el resto de la interfaz.
- Un SVG con miles de marcas dejaría de ser apropiado. Si una demo futura supera
  ese orden de magnitud, deberá medir el coste y considerar Canvas, agregación o
  muestreo como una decisión nueva.
- SVG no vuelve accesible un gráfico por sí solo: el resumen, las leyendas y los
  controles alternativos siguen siendo obligatorios.
