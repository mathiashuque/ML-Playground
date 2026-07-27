# 0005 — Alcance de serialización del corpus de TF-IDF

## Estado

Aceptada.

## Contexto

La demo de TF-IDF combina una colección de documentos de ejemplo (curados por
idioma, ver `src/lib/ml/tfidf-examples.ts`) con una consulta de texto libre.
La persona puede editar, añadir o eliminar documentos dentro de límites
estrictos (`MIN_DOCUMENTS`, `MAX_DOCUMENTS`, `MAX_DOCUMENT_LENGTH` en
`src/lib/ml/tfidf.ts`). A diferencia del dataset numérico de regresión (ADR
0004), aquí el contenido editado es texto libre, lo que añade una
consideración adicional: exponerlo en la URL lo haría visible en historiales
de navegador, logs de servidores intermedios y capturas de pantalla del
enlace.

## Decisión

- La versión 1 de la URL guarda únicamente `example` (qué colección de
  ejemplo cargar) y `query` (la consulta de texto).
- Los documentos mostrados se derivan de `example`: abrir un enlace siempre
  recarga los documentos originales de ese ejemplo, nunca una edición manual
  posterior. Esto extiende el mismo razonamiento de ADR 0004 (ediciones
  manuales como estado de sesión) a una colección completa en vez de un solo
  dataset generado.
- `query` sí se serializa a pesar de ser texto libre, porque sincronizar la
  consulta es un requisito explícito de esta demo — sin ella, compartir un
  enlace no reproduce la comparación que la persona quería mostrar. A cambio,
  la interfaz muestra una advertencia de privacidad visible junto al campo de
  consulta y junto al botón de copiar enlace, no solo en esta decisión
  documentada.
- Los documentos editados nunca se serializan, sin importar cuán corta sea la
  edición: el límite estricto de longitud (`MAX_DOCUMENT_LENGTH`) haría
  técnicamente viable codificarlos en la URL, pero el contenido es texto libre
  sin la advertencia de privacidad aplicada a cada documento individualmente,
  y una edición de varios documentos multiplicaría la longitud de la query
  string.

## Consecuencias

- Abrir un enlace reproduce el ejemplo elegido y la consulta compartida, pero
  no ediciones manuales de los documentos hechas después de cargar ese
  ejemplo.
- La aclaración aparece junto al botón de copiar enlace, igual que en
  regresión (ADR 0004).
- Si compartir documentos editados se vuelve un requisito, se necesitará una
  nueva versión del schema, una decisión sobre tamaño máximo total de la
  query string, y una advertencia de privacidad aplicada a cada documento, no
  solo a la consulta.
