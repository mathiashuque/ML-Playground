# 0011 — Deshacer (Ctrl/Cmd+Z) para ediciones manuales

## Estado

Aceptada.

## Contexto

La minifase 3.4 (`docs/plan-de-mejoras.md`, sección 4) pidió deshacer en las
tres superficies con edición manual: la tabla de puntos de regresión, la
matriz de confusión de fundamentos y el editor de documentos de TF-IDF —
con el mismo atajo, el mismo límite de historial y el mismo criterio de "qué
cuenta como un paso" en las tres.

Las tres superficies ya tenían onChange controlados que se disparaban en
cada pulsación de tecla (ver ADR 0004/0005/0006: las ediciones manuales son
estado de sesión, nunca se serializan en la URL). Grabar un paso de historial
por pulsación habría hecho que un solo Ctrl+Z deshiciera un carácter, no una
edición — inútil en la práctica.

## Decisión

- `src/lib/hooks/use-undoable-state.ts` centraliza la lógica en un hook
  genérico (`useUndoableState<T>`) reutilizado por los tres componentes en
  vez de tres implementaciones independientes. Expone dos niveles de
  cambio: `setLive` (cada pulsación, no genera un paso de historial) y
  `commit`/`setCommitted` (una edición confirmada = un paso). Los inputs de
  texto/número llaman `onChange` en cada pulsación (para que la UI responda
  al instante) y `onBlur` dispara `commit()`; las acciones atómicas
  (añadir/eliminar una fila) llaman `setCommitted` directamente, sin esperar
  un blur.
- Límite de historial: `UNDO_HISTORY_LIMIT = 20` pasos, igual en las tres
  superficies.
- `src/lib/hooks/use-undo-shortcut.ts` centraliza el atajo Ctrl/Cmd+Z, con
  el mismo patrón de exclusión por foco ya usado para la barra espaciadora
  de reproducción (minifase 3.2): si el foco está en un `input`/`textarea`/
  elemento `contentEditable`, el atajo no hace nada — el undo nativo del
  navegador dentro de ese campo tiene prioridad sobre deshacer toda la
  edición de la superficie. Fuera de un campo de texto (un botón, el body,
  un `select`), Ctrl+Z deshace el último paso confirmado.
- `src/components/ui/undo-button.tsx` es el botón "Deshacer" visible,
  compartido por las tres superficies, deshabilitado cuando no hay historial
  (`canUndo`).
- El historial nunca toca la URL ni se serializa: `reset()` lo vacía cada
  vez que la superficie se reemplaza por completo (regenerar el dataset de
  regresión, cambiar de preset/orientación en la matriz de confusión, cargar
  un ejemplo distinto de TF-IDF) — deshacer después de eso no tendría un
  estado "antes" con sentido.

## Consecuencias

- Un edit-then-blur (o un add/remove) es exactamente un paso de deshacer,
  consistente entre las tres demos.
- El hook es genérico sobre `T`, así que regresión lo usa con
  `{ points, outlierFlags }` combinados (se resetean juntos en cada edición,
  igual que antes de esta minifase) mientras fundamentos y TF-IDF lo usan
  con su propio tipo (`ConfusionCounts`, `string[]`).
- Un `Ctrl+Z` con foco en un campo de texto no hace nada visible en la
  superficie — puede sorprender a quien espere que funcione en cualquier
  parte de la página, pero evita pisar el undo nativo del campo mientras se
  escribe.
