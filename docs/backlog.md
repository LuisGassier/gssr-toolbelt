# Backlog de mejora de las skills awwwards-*

Origen: revisión de diciembre 2026 contra el repo de Impeccable (instalado en
`~/.claude/plugins/marketplaces/impeccable`) y la guía de Trae
(`docs.trae.ai/ide/best-practice-for-how-to-write-a-good-skill`). Escrito para quien mantenga la
colección. Los resultados medidos están en `evals/RESULTS.md` (Addendum 5, 6, 6b y 7).

## Hecho en esta pasada (solo `awwwards-taste`)

| Cambio | Dónde | Probado |
| --- | --- | --- |
| Mecanismo sin colores ni materiales, rechazado por script | `scripts/decide.mjs` | a mano; el eval 4 lo pasó |
| Intake: la audacia solo se lee de palabras de atrevimiento; una superlativa suelta se pregunta | `SKILL.md` | evals 2 y 3 |
| Plan en el mismo mensaje del intake (app/flow, URL) | `references/asking-and-intake.md` §2b | **sin re-ejecutar tras moverlo** |
| Chrome del mundo y registries como viñeta propia | `asking-and-intake.md` §2b | **sin re-ejecutar** |
| "El brief manda" y "verificar en rondas acotadas" | `SKILL.md` 12 y 13, `craft-floor.md` | sin eval |
| Fila de fallo si `python3` o `gate.py` no corren | `SKILL.md` | sin eval |
| Tabla de grado de libertad | `workflow-and-modes.md` §0 | sin eval |
| Referencias por tarea y `routing.md` | `skills/awwwards-taste/references/` | lint y validate en verde; sin eval |

## Pendiente, por prioridad

### P0: bloquea confiar en lo anterior

1. **Re-ejecutar los evals 2, 3 y 12** (y el 4 si hay tiempo). El plan del intake salió de `SKILL.md`
   a una referencia; el eval 2 es el que más riesgo tiene de volver a fallar. Criterio: no baja de
   lo medido en el Addendum 7 (opencode: 6/6 en los evals 2, 3 y 12).
2. **Evals fuera de muestra.** Los arreglos se escribieron mirando las aserciones de los evals 2, 3, 4
   y 12, así que su mejora está parcialmente en muestra. Escribir 3 a 5 prompts nuevos (otro brief de
   app, otra URL, otro fixture de flujo) y no tocar la skill mirándolos. Fuente: Trae, pasos 2 y 5.

### P1: valor alto, esfuerzo medio

3. **Reglas con ID atadas a evals.** Etiquetar las reglas clave (`<!-- rule:brief-wins -->`) y que
   `lint-awwwards-suite.py` falle si una regla no tiene al menos una aserción que la cite
   (`"rule": "…"` en `evals.json`). Fuente: Impeccable (~150 reglas con `rule:` y
   `tests/skill-reference.test.mjs`); Trae: "toda regla nueva corresponde a un eval".
4. **Harness de comportamiento con varios modelos.** Hoy el 84,7 % o 94,9 % es de un solo modelo, con
   un evaluador. Correr los mismos prompts con al menos otro modelo (p. ej. el que usa opencode) y
   comparar. Fuente: `tests/skill-behavior` de Impeccable (cuatro modelos).
5. **Renombrar las referencias de las otras siete skills** (`awwwards-audit` 00–08, `-motion`, `-ux`,
   `-visuals`, `-webgl`, `-components`, `-3d`) por tarea, con su `routing.md` si pasan de ~8 archivos.
   Hay que actualizar los `ref NN` internos, los enlaces cruzados y cualquier mención en `evals/`.
   Cuidado: un reemplazo automático confundió `ref 11` de `awwwards-webgl` con el de `awwwards-taste`;
   revisar el diff a mano.
6. **Modo `read`** (docs, artículos, guías, changelogs). Las superficies actuales son `landing`,
   `experience`, `app`, `flow` y `component`; el contenido para leer no tiene criterio propio. Tocaría
   `surfaces.md`, la tabla de intake, la lista de superficies en `gate.py` y lo que ve el jurado.
   Fuente: Impeccable, modos Persuade, Operate, Read y Experience.

### P2: valor medio

7. **`gate.py doctor`:** informa de deriva entre `design.md`, `.awwwards/state.json` y lo que lee la
   versión actual, y nunca la repara como efecto secundario de otra tarea. Fuente: `doctor.md`.
8. **Hook tras editar UI** que ejecute `awwwards_scan.py` y muestre los hallazgos, para no esperar al
   gate de ship. Fuente: `hooks.md` de Impeccable.
9. **Mapa de regiones antes de producir assets:** separar lo que varía por su cuenta (contenido que
   se cambia, partes móviles, estructura) y marcar el material "pintado". Iría entre el paso 5
   (comps) y el 4 (assets). Fuente: `region-map.md`.
10. **Comprobación de fuga al ship:** que el brief, la dirección y las etiquetas de muestra no queden
    en comentarios HTML, `data-*`, JSON-LD ni bundles. Fuente: contrato de dirección en `new-work.md`.
11. **Aplanar referencias encadenadas.** `production-pipeline` tiene 13 menciones a otras referencias;
    `quality-gates` y `computed-tokens`, 7 y 6. Trae pide un solo nivel enlazado desde `SKILL.md`. Medir antes si el
    agente de verdad encadena lecturas.
12. **Bucle de calibración con uso real** (Trae, paso 6): anotar disparos falsos, referencias que el
    agente no leyó y relecturas repetidas, y convertirlos en evals nuevos.

### P3: higiene

13. `awwwards-components` tiene la descripción en 1007 de 1024 caracteres: sin margen.
14. Revisar los números fijos de `gate.py` (p. ej. `MAX_ROUNDS`) y documentar su razón y cómo
    cambiarlos (Trae: "evitar números mágicos"). No lo he auditado.
15. ~~Eval 12: decir que `--explore` salta los controles destructivos.~~ Resuelto: la corrida del
    Addendum 7 ya lo dice ("se omite a propósito"); mi 5/6 del Addendum 6b queda superado.
16. Evals de enrutado de micro-cambios (`taste` 13 ya reescrito como `small-ask-done-narrowly`;
    `ux` 1 y `motion` 1 tienen la misma forma): revisar sus aserciones contra el paso 0 de cada
    skill antes de añadir reglas de rechazo, y re-ejecutarlos. `taste` 15 (inventar un negocio) sí es
    un fallo real y falta decidir la política: pedir al menos el tipo de negocio y ofrecer un caso
    sintético etiquetado como muestra.
17. `skills-lock.json` solo bloquea `skill-creator`; valorar uno para las skills propias.

## Velocidad de `awwwards-taste`

Medido el 2026-12-19. **Herramientas:** `gate.py` 0,1 s; `shoot.mjs` con 16 fotogramas 24 s en una página
local; `teardown.mjs` 37 s en una página local (casi todo esperas: 4 s de CPU). **Una corrida real
(eval 4):** init 04:01, tres estudios hechos a las 04:04, primera página de decisión hacia las 04:12,
reroll a las 04:14, dos estudios nuevos 04:15-04:17 (no los exige el gate), direcciones nuevas 04:21.
Lo que no se puede separar con esos datos es cuánto es razonamiento del modelo, lectura de archivos y
espera humana.

- **Hecho:** estudios en paralelo, sin estudios nuevos tras un reroll, campos de texto del payload
  cortos, y `gate.py` anota cada llamada en `.awwwards/commands.log` para poder medir por fases.
- **Por medir:** con `commands.log` y la hora de la página de decisión, repartir una corrida entre
  estudios, payload, espera humana y build. No optimizar antes de eso.
- **Opciones si el tiempo sigue alto:** (a) perfilar `teardown.mjs` (cargas repetidas, `settle`
  fijos) y añadir un modo rápido; (b) modo de intake corto con un solo estudio en vivo y el resto
  desde la biblioteca; (c) recortar lo que se lee al arrancar (`SKILL.md` 20 KB, `production-pipeline`
  10 KB, `asking-and-intake` 10 KB).

## Propuesta abierta: oficio vs decisión en `awwwards-taste`

Medido el 2026-12-19 sobre `skills/awwwards-taste/references/` (3973 líneas).

- **Decisión y proceso (~2180 líneas, se queda):** `asking-and-intake`, `url-led-briefs`, `art-axes`,
  `surfaces`, `world-building`, `boldness-and-scrollytelling`, `production-pipeline`, `blind-jury`,
  `design-md-and-teardown`, `computed-tokens`, `quality-gates`, `craft-floor`, `workflow-and-modes`,
  `routing`.
- **Oficio (~1790 líneas, el 45 %):** `typography` 188, `color-and-surface` 167,
  `composition-and-layout` 190, `copy-and-content` 223, `style-atlas` 278, `mechanism-bank` 370,
  `visual-lock` 122, `stack-and-scaffold` 256.
- **No hay copia literal entre skills:** el mayor solapamiento de frases de 7 palabras es
  `computed-tokens` con `awwwards-components/design-system-artifacts-and-token-consumption` (90
  frases, 3 %). El solapamiento es de tema, no de texto. Tipografía, color, composición y copy solo
  existen en `awwwards-taste`; ninguna hermana los tiene.
- **Ningún eval ejercita el oficio:** de 20 informes de la rama con skill, `typography` aparece 1 vez,
  `style-atlas` 1, y `color-and-surface`, `composition-and-layout`, `copy-and-content`,
  `mechanism-bank`, `stack-and-scaffold` y `visual-lock` 0. Los evals paran en intake, dirección y
  comps; no miden si el oficio funciona. No se puede concluir que sobre, solo que no está medido.
- **Opciones:** (a) dejarlo; (b) mover el oficio a una skill nueva `awwwards-craft` que lean
  `awwwards-taste`, `-components`, `-visuals` y `-fix`; (c) añadir una skill `awwwards` solo de
  enrutado. Recomendada: (a) ahora, y (b) solo cuando existan evals de oficio que lo justifiquen. (c)
  no, salvo que los triggers midan confusión entre skills.

## Decidido no adoptar

- Distribución multiplataforma (carpetas por harness, build desde `SKILL.src.md`): otro problema y otro
  tamaño.
- Motor binario (Rust) y extensión de navegador de Impeccable.
