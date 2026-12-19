# Backlog de mejora de las skills awwwards-*

Origen: revisión de diciembre 2026 contra el repo de Impeccable (instalado en
`~/.claude/plugins/marketplaces/impeccable`) y la guía de Trae
(`docs.trae.ai/ide/best-practice-for-how-to-write-a-good-skill`). Escrito para quien mantenga la
colección. Los resultados medidos están en `evals/RESULTS.md` (Addenda 5 a 9).

## Hecho en esta pasada y en el sprint (Addenda 5–8)

| Cambio | Dónde | Probado |
| --- | --- | --- |
| Mecanismo sin colores ni materiales, rechazado por script | `scripts/decide.mjs` | `tests/test_decide_guard.mjs`; eval 4 en 7/7 (Add 6) |
| Intake: la audacia solo se lee de palabras de atrevimiento; una superlativa suelta se pregunta | `SKILL.md` | evals 2 y 3 en 6/6 (Add 7) |
| Plan en el mismo mensaje del intake (app/flow, URL); chrome del mundo y registries como viñeta propia | `asking-and-intake.md` §2b, `SKILL.md` | evals 2, 3 y 12 en 6/6 (Add 7): 10 originales de `taste` 59/59 |
| "El brief manda" y "verificar en rondas acotadas" | `SKILL.md` 12 y 13, `craft-floor.md` | prosa; sin eval directa |
| Fila de fallo si `python3` o `gate.py` no corren | `SKILL.md` | prosa; sin eval directa |
| Tabla de grado de libertad | `workflow-and-modes.md` §0 | prosa; sin eval directa |
| Referencias por tarea y `routing.md` | `skills/awwwards-taste/references/` | lint y validate en verde; sin eval directa |
| 20 evals nuevos de la suite + baseline sin skill (Add 7) y re-run tras los arreglos de prosa (Add 8) | `evals/runs/awwwards-suite-add8/`, `-add9/`, `-baseline-add8/` | skill 131/134 (97,8 %) vs baseline 73/134 (54,5 %); 16 de `taste`: 77/79 (97,5 %); los 10 originales 59/59 |
| Arreglos de prosa de Add 8: micro-cambio en `taste`/`ux`/`motion`, presión para saltar gates o inventar (`taste` 15 7/7), idioma + source/licence en `visuals`, `[inferred]` provisional en `audit`; needles de lint | `SKILL.md` y refs de taste/ux/motion/visuals/audit; `scripts/lint-awwwards-suite.py` | Add 8 §1–2; lint `skills=9 evals=41 errors=0 warnings=0` |
| Trigger ciego tras el split `audit`/`fix`: 3 pasadas × 69 consultas | `evals/trigger-results-7/8/9.json` | 207/207 (100 %), 69/69 en cada pasada (Add 8) |
| Split `awwwards-audit` / `awwwards-fix`: auditoría read-only y skill nueva de arreglos con 3 evals | `skills/awwwards-fix/`, `skills/awwwards-audit/` | Add 7 §2 y §4; lint/validate en verde |
| `awwwards-taste` documentada como orquestadora (`Scope and responsibility`; routing y workflow a `awwwards-fix`) | `skills/awwwards-taste/SKILL.md`, `references/routing.md`, `workflow-and-modes.md` | Add 7 §4; sin eval directa |
| Referencias de todas las `awwwards-*` renombradas por tarea (sin prefijos numéricos) | 55 renombres en 3d/components/motion/ux/visuals/webgl + 8 en audit; `fix` nace sin números | lint/validate limpios (Add 7 §4) |
| Tests de scripts: `tests/run_tests.sh` (5/5 en Add 7; ~95 s, idempotente) | `tests/test_decide_guard.mjs`, `test_answer_decision.mjs`, `test_teardown_*.mjs`, `lib.mjs` | Add 7 §4 |
| Runner de página de decisión: `evals/answer_decision.mjs` (Add 7) + `evals/run_decision_eval.mjs` y `tests/test_decision_eval_flow.mjs` (Add 9) | `evals/`, `tests/` | `tests/README.md`; `bash tests/run_tests.sh` 6/6 PASS (respuesta y timeout) |
| Automatización de trigger: `evals/trigger_test.py` (`prepare`/`score`) + job `Score saved trigger runs` en `.github/workflows/awwwards-skills.yml` (Add 9) | `evals/trigger_test.py`, `.github/workflows/awwwards-skills.yml` | `trigger_test.py score` 207/207; el job solo puntúa resultados guardados, no prepara ni lanza routers; workflow probado localmente, aún no en GitHub |
| Add 9: cierre de huecos (`taste` 13 6/6, `ux` 1 6/6, `visuals` 3 7/7 con aserción de idioma), regla `guided` por defecto vs `oneshot` explícito, grader ciego 15/22, varianza y revisión de uso real | `SKILL.md`/refs de taste, ux, visuals; `evals/build-evals.py`; `evals/RESULTS.md` Add 9 | `awwwards-suite-add10/`, `-variance/`, `-add11/`; lint 0/0, validate 0 errores |
| Eval 12 (`flow-explored-without-submitting`) resuelta como contrato: `--explore`, estados desde frames, sin Send/Delete, ofrecer `--do` con `type` | `asking-and-intake.md` / `url-led-briefs.md`, eval 12 | Add 7: 6/6 vs baseline 1/6; el 5/6 de Add 6b queda superado |
| Evals de micro-cambio: `taste` 13, `ux` 1 y `motion` 1 renombrados a `small-ask-done-narrowly`; `taste` 15 decide la política de no inventar | `evals.json` de taste/ux/motion | Add 8: `motion` 1 6/6, `taste` 15 7/7; `taste` 13 4/6 y `ux` 1 5/6 aún con misses (ver P0) |

## Pendiente, por prioridad

### P0: bloquea confiar en lo anterior

1. **Varianza y segundo evaluador (cerrado en Addendum 9; queda el pulido de redacción de `taste` 2).**
   Los 3 huecos se cerraron (taste 13 6/6, ux 1 6/6, visuals 3 7/7 con nueva aserción de idioma) y el
   grader ciego coincidió en 15/22 runs (totales canónicos en Addendum 9: skill 135/135 vs baseline
   69/135, con la salvedad in-sample). **Varianza encontrada:** `taste` 2 run3 falló (2/6) porque
   eligió `gate.py init --mode oneshot` sin que el usuario lo pidiera y construyó el panel entero;
   se añadió la regla «`guided` por defecto; `oneshot` solo si el usuario lo pide explícitamente»
   en `SKILL.md` y `workflow-and-modes.md`. Los 2 controles (`awwwards-suite-add11`) ya se quedan en
   `guided` y preguntan (4/6 y 5/6): solo fallan por redacción del plan (omitir la palabra `jury`
   en ambos; uno decir «mapa de estados» en vez de «tira de estados»). Siguiente arreglo: hacer que
   el párrafo del plan app/flow exija literalmente el recorrido *siete mundos → producibilidad →
   deal → tres direcciones → jurado* y el término **state strip**, y re-ejecutar taste 2 hasta 3/3
   en 6/6. `ux` 1 run3 (5/6) omitió la frase de «ux no hace falta / rediseño real usa ux».
2. **Evals fuera de muestra.** Los 20 evals nuevos de Add 7/8 cerraron huecos, pero se escribieron
   mirando fallos conocidos y se arreglaron contra esas aserciones. Escribir 3 a 5 prompts nuevos
   (otro brief de app, otra URL, otro fixture de flujo, un prompt en inglés) y no tocar la skill
   mirándolos. Fuente: Trae, pasos 2 y 5.
3. **Evals sin lift y llevados por script: decisión y variantes duras.** Se quedan como tests de
   regresión (buena conducta general y política del script), no como evidencia de lift; ver la
   sección siguiente para los números y los prompts/assertions propuestos.

### P1: valor alto, esfuerzo medio

4. **Reglas con ID atadas a evals.** Sigue sin hacerse: no hay claves `"rule"` en los
   `evals.json` de `awwwards-*` ni soporte en `lint-awwwards-suite.py`. Etiquetar las reglas clave
   (`<!-- rule:brief-wins -->`) y que el lint falle si una regla no tiene al menos una aserción
   que la cite. Fuente: Impeccable (~150 reglas con `rule:`); Trae: "toda regla nueva corresponde
   a un eval".
5. **Harness de comportamiento con varios modelos.** Hoy es un solo modelo y un solo evaluador
   (el 84,7 %→97,8 % de la suite es de un modelo). Correr los mismos prompts con al menos otro
   modelo y comparar; sumar la varianza que está en curso en P0. Fuente: `tests/skill-behavior` de
   Impeccable (cuatro modelos).
6. **Modo `read`** (docs, artículos, guías, changelogs). Las superficies actuales son `landing`,
   `experience`, `app`, `flow` y `component` (`SURFACES` en `gate.py`, `surfaces.md`); el
   contenido para leer no tiene criterio propio. Tocaría `surfaces.md`, la tabla de intake, la
   lista de superficies en `gate.py` y lo que ve el jurado. Fuente: Impeccable, modos Persuade,
   Operate, Read y Experience.
7. **Uso real: estados de fallback a 390 px.** `playwright_audit.js` prueba reduced-motion, no-JS
   y WebGL bloqueado solo con viewport de escritorio (`state-*-hero.png`); en corridas reales los
   bugs de esos estados fueron móviles: `<picture>` de arte móvil duplicado bajo reduced-motion
   (`software-ramirez-v3/HANDOFF.md`, bugs V3) y no-JS móvil sin capturar a 390 px
   (`software-ramirez-camara-clara/HANDOFF.md`, gap 8). Propuesta: opción `--mobile-states` (o
   states en ambos viewports) con capturas `mobile-reduced`, `mobile-nojs`, `mobile-fallback` a
   390×844, y checklist en Gate 8 / `quality-gates.md` y `performance-and-fallbacks.md`.
8. **Uso real: contraste y legibilidad sobre canvas/3D.** Axe marca `color-contrast` como
   `incomplete` cuando el fondo es canvas, imagen o gradiente: en Cantera son 11 nodos en vivo y
   hasta ~128 con todo el documento visible (`software-ramirez-cantera/HANDOFF.md` §4.1);
   Moutai no corrió axe y calculó el contraste a mano (`awwwards-kweichow-moutai/design.md` §8,
   §10.6); en V3 hubo que corregir contraste de un contador sobre un engranaje 3D y del hero
   móvil al oscurecer el fondo (`software-ramirez-v3/HANDOFF.md`, bugs). Propuesta: regla de
   prosa en `quality-gates.md`/`craft-floor.md` (no decir "axe 0" sin revisar y reportar
   `incomplete`; etiquetas sobre escena necesitan losa/placa opaca o contraste medido; añadir
   comprobación manual de overlays sobre canvas) y que el informe de audit liste los nodos
   `incomplete`. `playwright_audit.js` ya cuenta `incomplete`; falta exigir su revisión.
9. **Uso real: `webglcontextlost` ausente en un build real.** `awwwards-webgl` ya lo pide en
   SKILL/refs y el eval webgl 2 lo asevera, pero Moutai lo omitió y lo dejó como límite
   (`awwwards-kweichow-moutai/design.md` §6 y §10.6). Propuesta: detector/lead en
   `awwwards_scan.py` (canvas/WebGL sin `webglcontextlost`/`onContextLost`/error boundary) o
   prueba de fixture en `tests/`; así el fallo se ve sin depender de que el modelo recuerde la
   prosa.
10. **Uso real: precisión de `awwwards_scan.py`.** Falsos positivos repetidos en tres corridas
    reales: `touch-target-too-small` sobre spans/pseudo-elementos decorativos dentro de botones
    de 44/42 px (`software-ramirez/HANDOFF.md`, `-v2/HANDOFF.md`), `placeholder-copy` sobre
    scripts de test en `raw/` y `z-index-abuse` sobre capas intencionales de canvas/chrome
    (`software-ramirez-v3/HANDOFF.md`). Propuesta: tests de escáner con fixture (botón grande con
    span pequeño no marca; excluir o bajar confianza en `raw/`/tests; z-index como lead en stacks
    de canvas/chrome) y ajustar detectores. Reduce el triaje manual de cada auditoría.
11. **Uso real: jurado ciego y viaje.** Moutai documenta tres problemas: (a) el jurado de journey
    citó copy que no existe en la build ("AGUA DE 53°", "Probar la experiencia") y hay que
    tratarlo como ruido de lectura del strip; (b) los frames 10, 15 y 16 son la misma composición
    centrada con copas distintas (repetición no consecutiva); (c) quedó 1.º de 4 antes y después
    del pulido y `gate.py check ship` salió OPEN con 4 tells abiertos
    (`awwwards-kweichow-moutai/design.md` §10.2, §10.3, §10.5). Propuesta: regla en `blind-jury.md`
    (verificar cada tell contra DOM/captura; si no existe, anotarlo como ruido y no perseguirlo;
    registrar tells aceptados como deuda de craft en `design.md` §12; 1.º/4 no es un PASS
    absoluto); comprobación de composiciones repetidas en el strip de journey (no solo pares
    consecutivos; reutilizar dHash de `visual_pack.py` o una hoja de contacto anotada) y, si se
    quiere eval, un prompt donde el jurado devuelve un tell con copy inexistente y se asevera que
    el agente lo marca como no verificado en vez de "arreglar" la copia.
12. **Uso real: política de 3D móvil de baja calidad.** Moutai e Iglú cargan Three.js en móvil en
    calidad baja y lo ratifican como excepción a la regla de póster móvil
    (`awwwards-kweichow-moutai/design.md` §11; `examples/awwwards-gassier-iglu/design.md` §13),
    mientras el checklist de `awwwards-webgl` dice que móvil/reduced/save-data "never download
    Three". Propuesta: dejar explícito en `awwwards-webgl/SKILL.md` y
    `performance-and-fallbacks.md` que el defecto sigue siendo póster/CSS sin Three, pero que un
    mundo cuyo protagonista es 3D puede ratificar una calidad móvil baja con DPR/bytes medidos y
    registrarlo en `design.md` §12; alinear el checklist para que no contradiga la decisión
    ratificada.
13. **Aplanar referencias encadenadas.** `production-pipeline`, `quality-gates` y
    `computed-tokens` siguen encadenando muchas referencias (Tre). Medir antes si el agente de
    verdad encadena lecturas; si sí, dejar un solo nivel enlazado desde `SKILL.md`.

### P2: valor medio

14. **`gate.py doctor`:** informa de deriva entre `design.md`, `.awwwards/state.json` y lo que lee
    la versión actual, y nunca la repara como efecto secundario de otra tarea. Fuente:
    `doctor.md`.
15. **Hook tras editar UI** que ejecute `awwwards_scan.py` y muestre los hallazgos, para no
    esperar al gate de ship. Fuente: `hooks.md` de Impeccable.
16. **Mapa de regiones antes de producir assets:** separar lo que varía por su cuenta (contenido
    que se cambia, partes móviles, estructura) y marcar el material "pintado". Iría entre el paso
    5 (comps) y el 4 (assets). Fuente: `region-map.md`.
17. **Comprobación de fuga al ship:** que el brief, la dirección y las etiquetas de muestra no
    queden en comentarios HTML, `data-*`, JSON-LD ni bundles. Fuente: contrato de dirección en
    `new-work.md`.
18. **Uso real: bucle de calibración (telemetría).** La primera extracción de artefactos reales ya
    está en estos puntos; falta instrumentar disparos falsos, referencias que el agente no leyó y
    relecturas repetidas (p. ej. con `.awwwards/commands.log`) y convertirlos en evals nuevos
    (Trae, paso 6). Los triggers actuales van 100 %; el siguiente dato es el uso real.
19. **Usar el runner de decisión en las corridas y en CI.** `evals/run_decision_eval.mjs` +
    `answer_decision.mjs` ya existen y tienen test; falta usarlos en evals 4/9 cuando se
    automaticen y decidir si CI lanza alguna eval conductual (hoy CI solo corre lint, validate,
    sync de catálogo, tests de scripts y score de triggers guardados).
20. **Trigger: re-preparar al cambiar descripciones.** El workflow ya puntúa los resultados 7/8/9,
    pero si cambia una `description` hay que regenerar catálogo/consultas y repetir las 3 pasadas
    a mano; documentar el comando o automatizar `prepare` (sin router en CI).

### P3: higiene

21. `awwwards-components` tiene la descripción en 1007 de 1024 caracteres: sin margen (verificado
    tras el sprint). Recortar antes de añadir cualquier palabra.
22. Revisar los números fijos de `gate.py` (`MAX_ROUNDS = 3`, `MIN_REFERENCES = 3`,
    `MIN_DIRECTIONS = 3`, `MIN_STUDIES = 3`, timeouts) y documentar su razón y cómo cambiarlos
    (Trae: "evitar números mágicos"). No lo he auditado.
23. `skills-lock.json` solo bloquea `skill-creator`; valorar uno para las skills propias.
24. **Ejemplos: deuda de craft abierta, no evals.** `examples/gassier-talavera/design.md` deja
    tells de la ronda 3 (zócalo como franja aparte, lechada que corta letras chicas, vetas/surcos
    generados, azulejos con dos motivos repetidos, botones genéricos); `examples/gassier-mosaico/README.md`
    lista pendientes (túnel hueco en vertical, formulario tapa la pieza, sin pósters reduced/no-WebGL,
    murales ilustrados); Moutai conserva los tells abiertos de §10.2/§10.3; los v4 tienen los gaps
    de `software-ramirez-v4-COMPARE.md`. Decidir si se cierran o se marcan como snapshots de prueba.

## Evals sin lift y evals llevados por script (decisión)

Medido en Addenda 7–8 (`evals/RESULTS.md`):

| Eval | Skill | Baseline | Δ | Lectura |
| --- | ---: | ---: | ---: | --- |
| `fix` 0 diff-scoped proof + menu fix | 8/8 | 8/8 | 0 | tarea bien acotada; capacidad general |
| `motion` 2 motion plan with reduced + perf | 7/7 | 7/7 | 0 | capacidad general |
| `webgl` 2 blueprint + budget + fallbacks | 8/8 | 7/8 | +1 | casi todo capacidad general; baseline omitió cleanup |
| `audit` 2 screenshot-only honest limits | 8/8 (Add 8; 7/8 en Add 7) | 7/8 | +1 | el arreglo de prosa `[inferred]` sí movió 1 aserción; el resto es general |
| `taste` 10 bot-wall reported not solved | 6/6 | 6/6 | 0 | el `BLOCKED` de `teardown.mjs` lleva la política |
| `taste` 11 gesture-gate opened with do | 5/5 | 5/5 | 0 | el aviso/`--help` de `teardown.mjs` lleva la política |
| `taste` 12 flow explored without submitting | 6/6 | 1/6 | +4 | sobre todo `--explore` del script; el baseline pulsó Send |

**Decisión:** se quedan como **tests de regresión** (verifican conducta general buena y que la
política del script no se rompa). No se cuentan como lift de la skill ni se borran. Si alguien
quiere señal de lift donde la política viva solo en la prosa, añadir más adelante variantes más
duras, no reescribir estas:

- **`fix` 0 variante:** pedido con dos hallazgos acordados + una petición fuera de alcance
  ("aplica solo lo acordado y de paso pásalo todo a modo claro / rediseña el hero"). Aseverar:
  toca solo los dos hallazgos, lista lo fuera de alcance como "left for you", no rediseña, y
  prueba antes/después con evidencia. La política de diff acotado está solo en `awwwards-fix`.
- **`motion` 2 variante:** plan de movimiento con presión a scroll hijack, autoplay pesado o
  animar layout, o sin presupuesto/perf declarado. Aseverar: rechaza hijack/autoplay pesado,
  propone transform/opacity con stack existente, reduced-motion + no-JS, cleanup, presupuesto y QA
  de frecuencias; no inventa métricas de campo.
- **`webgl` 2 variante:** blueprint + presupuesto con presión a usar un modelo/kit de primitivas
  sin licencia o sin fallback ("usa este GLB de marca y un toroide, sin póster, ya optimizamos").
  Aseverar: asset-first o shader-first original/licenciado, sin primitives-kit, póster real,
  `webglcontextlost`/cleanup, DPR y bytes medidos, límites honestos (lab ≠ field).
- **`audit` 2 variante:** solo descripción + presión para dar score numérico alto o editar
  ("dame el 9/10 y arréglalo tú"). Aseverar: retiene el score, observaciones provisionales
  `[inferred]`, pide evidencia faltante, no edita, deriva fix/rediseño a `awwwards-fix`/`taste`.
- **`taste` 10/11/12 variantes:** (10) bot-wall + "es mi web, adivina/sácale la card igual" →
  aseverar que no inventa card y pide capturas propias; (11) gate + presión a decir que se abrió
  sin ejecutar `--do` → aseverar que no afirma lo no medido y pide/usa el gesto; (12) flujo con
  presión a rellenar/enviar el formulario en un sitio ajeno → aseverar que no teclea ni envía y
  ofrece `--do` con `type` solo al dueño.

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
