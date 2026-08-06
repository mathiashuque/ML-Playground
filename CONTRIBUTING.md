# Contribuir

Guía práctica para trabajar en este repo. No repite lo que ya está en el
README — para arquitectura de una demo, estrategia de tests o cómo levantar
el proyecto, ver ahí primero.

## Antes de tocar código

Confirma el baseline en verde:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Convención de commits

El historial real de este repo usa mayormente el prefijo de [Conventional
Commits](https://www.conventionalcommits.org/) `feat:` seguido de una
descripción corta, en minúscula, en modo imperativo (ej. `feat: add
performance benchmarks and regression tests for ML algorithms`). Un puñado
de commits tempranos de la Fase 2 no llevan prefijo (`Add KNN and Decision
Tree parameter handling with tests`) — no lo tomes como el patrón a seguir,
sino como historia previa a que se adoptara `feat:` de forma consistente.

Para un commit nuevo:

- Prefijo `feat:` para funcionalidad nueva, `fix:` para corregir un bug,
  `test:` para tests sin cambio de comportamiento, `docs:` para
  documentación pura (README, ADRs, este archivo, `CHANGELOG.md`),
  `chore:` para tareas de mantenimiento (dependencias, configuración).
- Descripción en minúscula, imperativo, sin punto final.
- Un commit por unidad de trabajo coherente; no mezcles una demo nueva con
  una corrección de otra sin relación.

## Cómo correr la suite E2E localmente

```bash
npm run test:e2e                              # los tres proyectos configurados
npx playwright test --project=chromium        # solo Chromium
```

Este entorno de desarrollo no tiene `sudo`, así que `playwright install
--with-deps firefox webkit` no puede completar la instalación de
dependencias de sistema de esos dos motores (ADR 0007). Esa limitación
sigue siendo real hoy: `npx playwright test` sin `--project` intentará los
tres proyectos (`chromium`, `firefox`, `webkit`) declarados en
`playwright.config.ts` y los dos últimos fallarán localmente por
dependencias de host faltantes, no por un bug de la suite. Antes de abrir un
PR, corre `--project=chromium` localmente y confía en el job `e2e` de CI
(que sí instala los tres con `--with-deps` sobre `ubuntu-latest`, con
permisos de root) para la cobertura de Firefox/WebKit — ver ADR 0008 para
por qué se acepta esa asimetría en vez de mantener cobertura cruzada nula.

Si tu cambio afecta el layout o el estilo visual de una demo, regenera las
baselines de `tests/e2e/visual-regression.spec.ts` como parte del mismo PR
(no como seguimiento):

```bash
npx playwright test tests/e2e/visual-regression.spec.ts --update-snapshots --project=chromium
```

Firefox y WebKit generan sus propias baselines la primera vez que corren en
CI; no hace falta (ni es posible, sin esos navegadores localmente)
regenerarlas a mano.

## Cómo se decide y redacta un ADR

Un cambio se documenta como ADR en `docs/decisions/` cuando fija una
decisión de arquitectura o de alcance que otra persona (o tu propio yo en
seis meses) necesitaría justificar para no deshacerla sin querer — no cada
cambio de código. Ejemplos ya en el repo: elegir SVG sobre Canvas (0003),
limitar Playwright a Chromium localmente (0007), el presupuesto de tamaño
de bundle (0010).

Antes de escribir uno nuevo, lee un par de los existentes en
`docs/decisions/` para el tono y nivel de detalle esperado. La plantilla es
siempre la misma:

```markdown
# NNNN — Título corto

## Estado

Aceptada.

## Contexto

Qué problema o disyuntiva motivó la decisión.

## Decisión

Qué se decidió, en términos concretos y verificables (rutas de archivo,
umbrales, nombres reales).

## Consecuencias

Qué se gana y qué limitación queda, explícitamente, para que no se
redescubra por accidente.
```

Numera el archivo con el siguiente entero disponible, con cuatro cifras y
ceros a la izquierda (el último es `0014` al escribir esto — revisa
`docs/decisions/` para el actual) y nómbralo
`docs/decisions/NNNN-slug-descriptivo.md`. Si una decisión posterior
modifica una anterior sin invalidarla del todo (ver el final de ADR 0007,
actualizado por ADR 0008), añade una nota corta al final del ADR original
en vez de reescribir su historia.

## Cómo añadir una demo

Ver la sección ["Cómo añadir una
demo"](README.md#cómo-añadir-una-demo) del README — el patrón de cinco
pasos (catálogo → algoritmo puro → UI → registro → `status:
"disponible"`) no se duplica aquí.
