# 0009 — Toggle manual de tema con localStorage

## Estado

Aceptada.

## Contexto

El tema seguía únicamente `prefers-color-scheme` (`src/app/globals.css`), sin
forma de que un visitante lo anule. La minifase 3.2 (`docs/plan-de-mejoras.md`,
sección 2) pidió un control visible de tres estados (claro/oscuro/seguir al
sistema, por defecto) persistente entre visitas y sin parpadeo de tema
incorrecto en la primera pintura.

Esto es la primera vez que el proyecto usa `localStorage`. Hasta ahora todo
el estado reproducible de las demos vive en la URL (ADR 0001) precisamente
para que un enlace reproduzca el experimento completo sin depender de
almacenamiento local del visitante. El tema es distinto a propósito: es una
preferencia de la interfaz del visitante, no parte del experimento — nadie
espera que compartir el enlace de una demo fuerce el tema de quien lo abre,
así que no pertenece a los parámetros de URL de ninguna demo.

## Decisión

- `src/lib/theme.ts` concentra la lógica: `Theme = "light" | "dark" |
  "system"`, clave de `localStorage` (`ml-playground-theme`), y una API de
  `useSyncExternalStore` (`subscribeToTheme`/`getThemeSnapshot`/
  `getThemeServerSnapshot`) en vez de un `useEffect` que llama `setState`
  directamente — la regla de ESLint `react-hooks/set-state-in-effect` (parte
  de `eslint-config-next` en esta versión) lo marca como error, y
  `useSyncExternalStore` es además la primitiva correcta para sincronizar
  React con una fuente externa (aquí, `localStorage`) sin arriesgar un
  mismatch de hidratación: el snapshot de servidor es siempre `"system"`.
- `ThemeToggle` (`src/components/layout/theme-toggle.tsx`) es un grupo de
  tres botones (`role="group"`, cada uno con `aria-pressed`) en el header,
  dentro del mismo `<nav>` que los enlaces principales — así aparece también
  en el menú móvil sin duplicar layout.
- Para evitar el parpadeo de hidratación, `themeInitScript()` genera un
  string mínimo que se inyecta vía `next/script` con
  `strategy="beforeInteractive"` en `app/layout.tsx`: lee `localStorage`
  y aplica `data-theme` a `<html>` sincrónicamente, antes de que el
  navegador pinte el primer frame. Este script es una **duplicación
  deliberada** de `readStoredTheme`/`applyTheme` — no puede importar el
  módulo real porque corre antes de que exista cualquier bundle de JS — y
  debe mantenerse en sync manualmente si cambia la clave o el contrato.
- `globals.css` añade `:root[data-theme="light"]` y `:root[data-theme="dark"]`
  como bloques nuevos que repiten (no referencian) los valores de variables
  ya definidos para `:root` y `@media (prefers-color-scheme: dark)` — un
  selector de atributo siempre gana en especificidad sobre `:root` a secas,
  así que una elección explícita anula la preferencia del sistema sin
  depender de `:not()` ni del orden de las reglas.

## Consecuencias

- `localStorage` deja de ser inexistente en el proyecto; es exclusivamente
  para esta preferencia de UI, no para estado de ninguna demo — las seis
  siguen siendo 100% reproducibles por URL.
- Cualquier cambio a `THEME_STORAGE_KEY` o al contrato de valores válidos en
  `src/lib/theme.ts` debe reflejarse a mano en `themeInitScript()`; no hay
  chequeo automático de que ambos coincidan más allá de la revisión de
  código.
- El entorno de test de Vitest necesitó un stub de `localStorage`
  (`src/test/setup.ts`): Node 26 expone un `localStorage` global
  experimental que requiere `--localstorage-file` para funcionar, y jsdom lo
  detecta como ya definido y no instala el suyo propio. Sin el stub, calls a
  `window.localStorage` fallan. Esto es una particularidad del entorno de
  test, no del navegador real.
