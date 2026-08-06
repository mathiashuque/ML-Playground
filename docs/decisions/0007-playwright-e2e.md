# 0007 — Playwright para pruebas end-to-end

## Estado

Aceptada.

## Contexto

Hasta la minifase 2.8 (integración y cierre del MVP), el proyecto documentaba
explícitamente que Playwright quedaba diferido a una fase E2E posterior:
Vitest + Testing Library cubrían unit e interaction testing sin necesidad de
descargar navegadores, y las seis demos aún estaban en construcción. Con las
seis demos completas y registradas, cerrar el MVP requiere al menos una
comprobación de extremo a extremo: que un usuario real, en un navegador real,
pueda entrar al catálogo, abrir una demo, ejecutarla y compartir su estado por
URL.

## Decisión

- Se añade Playwright (`@playwright/test`) con `playwright.config.ts` en la
  raíz. Seleccionar los tests en `tests/e2e/`, fuera del árbol que Vitest ya
  excluye (`vitest.config.mts` ya ignoraba `tests/e2e/**`).
- Los tests corren contra una build de producción (`next build && next
  start`) vía la opción `webServer`, siguiendo la guía local de Next.js en
  `node_modules/next/dist/docs/01-app/02-guides/testing/playwright.md`, para
  que los tiempos y la hidratación reflejen lo que ve un visitante real.
- Solo se configura el proyecto `chromium`. Este entorno de desarrollo no
  tiene `sudo` para instalar las dependencias de sistema de Firefox/WebKit
  (`playwright install --with-deps` falla localmente por eso); Chromium sí se
  instala y ejecuta sin dependencias adicionales. En CI (`ubuntu-latest` con
  permisos de root) `--with-deps` funciona sin restricciones, pero se
  mantiene un único proyecto para no introducir asimetría entre lo que se
  ejecuta localmente y en CI.
- La suite se mantiene deliberadamente pequeña (cuatro specs) y determinista:
  catálogo → demo disponible → acción principal; cambiar un control → abrir
  la URL resultante → recuperar el estado; iniciar y pausar una simulación
  (K-Means); navegación por el menú móvil. Ninguna depende de servicios
  externos ni de temporizadores no deterministas.
- Se añade el job `e2e` a `.github/workflows/ci.yml`, después de
  lint/typecheck/test, con `playwright install --with-deps chromium` y
  subida del reporte HTML como artefacto.

## Consecuencias

- El MVP tiene una comprobación real de extremo a extremo además de la
  cobertura unit/interaction existente; una regresión en la navegación, el
  estado de URL o el ciclo de reproducción de una demo falla en CI, no solo
  en revisión manual.
- La suite no cubre Firefox ni WebKit. Si en el futuro se necesita esa
  cobertura cruzada, CI puede añadir esos proyectos sin cambios en los tests
  (ya usan `page`/`expect` de Playwright, no APIs específicas de Chromium);
  solo hace falta que el entorno de CI pueda instalar sus dependencias de
  sistema.
- README y `/engineering` se actualizan para reflejar que Playwright ya no
  está diferido, sino integrado y ejecutándose en CI.

**Actualización (ADR 0008):** la limitación de Firefox/WebKit se mantiene
localmente, pero CI ya corre los tres proyectos — ver ADR 0008 para la
decisión de aceptar esa asimetría en vez de esperar a que el entorno de
desarrollo pueda instalar sus dependencias de sistema.
