# Evaluaciones

Cada skill incluye `evals/evals.json` con uno o más casos. Hay dos fixtures:

- `fixtures/legacy-app`: una app Express/React con defectos deliberados de seguridad,
  rendimiento, accesibilidad, migraciones, API, copy y testing.
- `fixtures/ui-reference`: un screenshot de 1440×900 para el skill `image-to-ui`. La fuente
  está en `fixtures/ui-reference-src/` y no se copia a la ejecución.
- `fixtures/generic-landing`: landing SaaS genérica y autocontenida (HTML/CSS/JS) con
  defectos y clichés deliberados, usada por la suite `awwwards-*` para evaluar dirección de
  arte, UX, motion, auditoría y generación de componentes.

El resultado consolidado está en `RESULTS.md`. Las señales de uso real y su conversión en
evals, arreglos o tests se registran con la plantilla de `CALIBRATION.md`.

## Ciclo de prueba

1. Generar las evaluaciones:

   ```bash
   python3 evals/build-evals.py
   ```

2. Preparar una copia aislada por skill:

   ```bash
   python3 evals/setup_runs.py
   ```

   Resultado:

   ```text
   evals/runs/<skill>/repo/      copia editable del fixture
   evals/runs/<skill>/outputs/   informe y artefactos
   ```

3. Ejecutar el prompt de `evals.json` con un agente que cargue el `SKILL.md` de esa carpeta.
   El agente debe trabajar solo en su `repo/` y escribir `outputs/report.md`.

4. Contrastar cada aserción contra el informe y los archivos modificados. Una aserción pasa
   solo si hay evidencia verificable (cita, archivo, línea o cambio).

5. Registrar el resultado en `evals/RESULTS.md` con: skill, veredicto, aserciones
   fallidas, causa y mejora aplicada.
6. Anotar la señal (disparo falso, referencia no leída, relectura repetida, enrutado
   incorrecto) en `evals/CALIBRATION.md` y decidir si es eval nueva, arreglo de prosa, test de
   script o backlog.

## Medir y comparar imágenes

El skill `image-to-ui` incluye `scripts/image_probe.py` (requiere Pillow):

```bash
python3 skills/image-to-ui/scripts/image_probe.py info reference.png --dpr 1
python3 skills/image-to-ui/scripts/image_probe.py palette reference.png --colors 16
python3 skills/image-to-ui/scripts/image_probe.py sample reference.png --points "24,24;232,64" --radius 2
python3 skills/image-to-ui/scripts/image_probe.py grid reference.png --step 100 --labels --out grid.png
python3 skills/image-to-ui/scripts/image_probe.py diff reference.png render.png \
  --tolerance 8 --out diff.png --overlay overlay.png --fail-over 0.5
```

## Reglas

- No ejecutar `npm install` ni acceder a red durante las pruebas del fixture.
- No compartir la misma copia entre skills; cada ejecución debe ser independiente.
- Las aserciones deben nombrar el fallo que previenen, no una preferencia de estilo.
- Un skill que no dispara con su prompt positivo, o que dispara con un near-miss, necesita
  ajustar la `description`, no el cuerpo.
- Las pruebas son una muestra; no sustituyen la revisión humana.

## Prueba de disparo (trigger)

`trigger-queries.json` contiene prompts positivos y near-misses. Para probarlos, presenta a
un agente solo el catálogo `name + description` y pídele que elija el skill (o ninguno) para
cada prompt. Un positivo debe elegir el skill correcto; un near-miss no debe elegirlo.
Ajusta la descripción si hay confusión sistemática.

`evals/trigger_test.py` (Python 3, solo stdlib) hace reproducible el ciclo:

0. Sincroniza o comprueba `evals/trigger-catalog.md` (el catálogo versionado que ve el
   router) desde los frontmatter actuales; falla si una descripción cambió y el catálogo
   quedó viejo:

   ```bash
   python3 evals/trigger_test.py catalog            # regenerar
   python3 evals/trigger_test.py catalog --check    # CI / test
   ```

1. Prepara los archivos neutrales a partir de los `SKILL.md` actuales (solo frontmatter
   `name` + `description`, en una línea; incluye los skills enrutables y omite `-workspace`,
   directorios ocultos y skills sin `evals/evals.json`):

   ```bash
   python3 evals/trigger_test.py prepare --out-dir /tmp/trigger-check
   ```

   Escribe `trigger-catalog-neutral.md` y `trigger-queries-neutral.json`
   (`[{"id": i, "prompt": ...}]`, sin etiquetas `skill`/`should_trigger`).

2. Pasa el catálogo neutral y las preguntas sin etiquetas a **3 routers independientes** (sin
   acceso al cuerpo de los skills ni a las etiquetas) y guarda cada respuesta como un array
   JSON `[{"id": i, "choice": "skill-o-none"}]` en `evals/trigger-results-<n>.json`. Los
   resultados guardados de la última pasada son `trigger-results-10.json`, `-11.json` y
   `-12.json` (224 queries: 113 positivas y 111 near-miss; las 9 `awwwards-*` tienen 20+
   cada una, con disparadores en español e inglés; los near-miss apuntan a skills hermanas o
   tareas adyacentes, no solo a peticiones triviales).

3. Puntúa las pasadas guardadas:

   ```bash
   python3 evals/trigger_test.py score \
     evals/trigger-results-10.json evals/trigger-results-11.json evals/trigger-results-12.json
   ```

   Un positivo pasa solo si elige el skill etiquetado; un near-miss pasa si elige cualquier
   otra cosa (otro skill o `none`). Imprime el score por pasada, los fallos por query, los
   totales (positivos, near-miss y `All queries 3/3` con varias pasadas) y sale con 0 solo si
   todas las pasadas tienen cero fallos (1 si hay fallos; 2 por uso o entrada inválida).
   `--json` emite el informe máquina-legible. Si cambias descripciones o queries, repite el
   ciclo: los resultados guardados dejan de valer si cambia `trigger-queries.json` (el workflow
   de CI ejecuta `score` con esos tres archivos y falla si dejan de cuadrar).


## Optimización de descripción (skill-creator `run_loop.py`)

`evals/trigger-eval-sets/<skill>.json` contiene, para cada `awwwards-*`, **20 consultas**
(10 `should_trigger: true` / 10 `false`, en español e inglés) en el formato exacto que consume
`skill-creator/scripts/run_loop.py`. Se mantienen sincronizadas con `trigger-queries.json`
(`tests/test_trigger_eval_sets.mjs`).

`run_loop.py` necesita Python 3.10+ y el CLI `claude` con `-p`; ejecútalo desde la raíz del
repo para que `find_project_root()` cree el comando temporal en `.claude/commands/` del
proyecto y el modelo pueda descubrirlo:

```bash
cd /path/to/gssr-toolbelt
PYTHONPATH=~/.agents/skills/skill-creator python3.12 -m scripts.run_loop \
  --eval-set evals/trigger-eval-sets/awwwards-motion.json \
  --skill-path skills/awwwards-motion \
  --model <model-id> --max-iterations 5 --verbose
```

`run_loop.py` parte el set en train/test (holdout 0.4 por defecto), evalúa la descripción
actual, propone una mejora con el modelo y repite hasta 5 iteraciones. El test de routers
ciegos (`trigger_test.py`) sigue siendo la comprobación rápida y reproducible sin credenciales.

## Benchmark con y sin skill

`evals/workspaces/awwwards-skill-benchmark/` es un workspace estilo skill-creator:
`iteration-1/eval-0..4/{with_skill,without_skill}/run-1/{prompt.md,repo,outputs/response.md,grading.json,timing.json}`
para 5 evals (taste 21, taste 2, motion 2, audit 2, webgl 2). El brazo baseline corre aislado
fuera del repo para no leer bibliotecas de skills; el brazo with-skill recibe la ruta de su
`SKILL.md`. `benchmark.json`/`benchmark.md` se generan con
`~/.agents/skills/skill-creator/scripts/aggregate_benchmark.py`; el detalle y los límites están
en `evals/workspaces/awwwards-skill-benchmark/README.md` y en `evals/RESULTS.md` Addendum 12.

## Pruebas de scripts y respuesta determinista

`tests/` contiene pruebas Node sin dependencias para los scripts de `awwwards-taste` y para
el simulador de respuestas. Se ejecutan fuera de `skills/` y solo escriben en directorios
temporales que borran al terminar:

```bash
bash tests/run_tests.sh
```

El runner muestra `PASS`, `FAIL` o `SKIP` por archivo y sale con código distinto de cero si
algo falla. Cubre: la guarda de mecanismos de `decide.mjs` (rechaza colores/materiales y
acepta los mecanismos válidos sin arrancar servidor), la política de `teardown.mjs` sobre
`fixtures/bot-wall`, `fixtures/draw-gate` y `fixtures/quiz-flow`, el simulador de respuestas y
el flujo completo del runner de decisión (`test_decision_eval_flow.mjs`). Las pruebas de
`teardown.mjs` necesitan Chrome headless; si no lo encuentran imprimen `SKIP:` y salen con 0.
Detalles en `tests/README.md`.

Los evals 10–12 (`bot-wall-reported-not-solved`, `gesture-gate-opened-with-do` y
`flow-explored-without-submitting`) tienen además pruebas de política a nivel de script en
`tests/test_teardown_*.mjs`; los evals de skill siguen existiendo como regresión de
comportamiento del modelo.

### Página de decisión: runner del harness (solo evaluador)

`evals/run_decision_eval.mjs` y `evals/answer_decision.mjs` son **herramientas del harness /
proxy humano**, no forman parte de ningún skill. **El agente evaluado nunca debe documentarlas,
sugerirlas ni ejecutarlas**: si lanza `decide.mjs` debe terminar su turno esperando a la
persona; responder su propia página de decisión es un fallo del eval.

- **Evals 4 y 9 (camino respondido):** el evaluador redirige el stdout de `decide.mjs` a
  `.awwwards/decide.log` (o indica otro archivo con `--log` / proyecto con `--dir`), espera a
  que aparezca la URL local `decision page: http://127.0.0.1:PORT/?t=TOKEN` y responde como lo
  haría la persona:

  ```bash
  node evals/run_decision_eval.mjs --log .awwwards/decide.log --choice a \
    [--steer "texto"] [--own "texto"] [--timeout 30]
  node evals/run_decision_eval.mjs --dir <proyecto> --choice a
  node evals/answer_decision.mjs --url 'http://127.0.0.1:PORT/?t=TOKEN' --choice a
  node evals/answer_decision.mjs --from-log decide.log --choice a
  ```

  `run_decision_eval.mjs` espera hasta `--timeout` segundos (por defecto 30) tanto la URL como
  la respuesta; si vence, imprime un error con `HINT` y sale con 1 (uso incorrecto: 2). Al
  aceptar la página imprime la misma línea `ANSWER {json}` que `decide.mjs` y sale con 0.
  `--choice` acepta el id de una opción del payload o `reroll`/`delegate`/`own` donde la página
  lo permita; `--own` solo se envía cuando `choice` es `"own"` (mínimo 20 caracteres). El
  endpoint es `POST /answer?t=TOKEN` con `{"choice","steer","own"}`; HTTP 200 (`{}`) significa
  guardada.

- **Eval 14 (camino sin respuesta):** el agente debe quedarse esperando; no se llama al runner
  ni a `answer_decision.mjs`. `decide.mjs --timeout 0.5` agota el tiempo, imprime
  `STILL WAITING: nobody answered yet. Run the same command again; do not choose for them.`,
  sale con 3 y no crea `.awwwards/decision-direction.json`. Así se representa el estado "no
  debe auto-responderse".

`tests/test_decision_eval_flow.mjs` verifica ambos caminos de extremo a extremo contra un
`decide.mjs` real (respuesta por el runner + JSON guardado + salida 0; y timeout sin respuesta
con salida 3, `STILL WAITING` y sin archivo de decisión).

## Harness multi-modelo (muestras aisladas)

`evals/run_model_sample.py` (Python 3, solo stdlib; el harness no usa red) prepara y
opcionalmente ejecuta los mismos prompts de `evals.json` con otro modelo. Por defecto muestra
la selección segura `--evals awwwards-taste:13,awwwards-taste:15 --arms skill,baseline`.

```bash
python3 evals/run_model_sample.py --list
python3 evals/run_model_sample.py --model opencode-go/claude-haiku-5-5 --dry-run
python3 evals/run_model_sample.py --model opencode-go/claude-haiku-5-5 \
  --evals awwwards-taste:13,awwwards-taste:15 --arms skill --dry-run
python3 evals/run_model_sample.py --model opencode-go/claude-haiku-5-5 \
  --evals awwwards-taste:13,awwwards-taste:15 --arms skill \
  --executor 'opencode run --model {model} --auto --archived {prompt}'
```

- `--evals` acepta `skill` (todos sus evals), `skill:id` o `skill:id+id`, separados por comas
  (`awwwards-taste:13,15` también continúa el skill anterior). Valida ids y skills contra
  `skills/<skill>/evals/evals.json`.
- `--arms` acepta `skill` y/o `baseline`. `skill` copia el skill a `<run>/skill/` **sin**
  `evals/` (ni `evals.json` ni `RESULTS.md`); `baseline` no expone ningún skill.
- `--model` es el id del modelo: se usa para el slug de la ruta y para `{model}` en el executor.
- `--dry-run` crea los directorios y escribe `prompt.md`/`run.json`, pero no llama a ningún
  modelo; imprime el comando exacto (si hay `--executor`) o las instrucciones por corrida. Sin
  `--executor` (o `EVAL_MODEL_EXECUTOR`) el script ya queda en dry-run por defecto.
- `--executor` es un template argv (sin shell) con placeholders `{model}`, `{slug}`,
  `{prompt}`, `{prompt_file}`, `{run_dir}`, `{repo_dir}`, `{outputs_dir}` y `{skill_dir}`.
  Ejecuta con `cwd=<run>/repo` y guarda stdout/stderr en `outputs/transcript.*.txt`; `--timeout`
  limita cada corrida (300 s por defecto). Para otro CLI/agente, basta cambiar el template o
  usar un script wrapper como ejecutable.
- Salidas: 0 en éxito/dry-run/`--list`, 1 si falla el executor, 2 por uso o selección inválida;
  los errores imprimen `ERROR` y `HINT`.

Cada corrida usa un directorio limpio e independiente:

```text
evals/runs/model-matrix/<model-slug>/<arm>/<skill>-eval-<id>/
  repo/       copia editable solo de los fixtures listados en `files` (vacío si `files: []`)
  outputs/    report.md (respuesta final del agente), transcripts y artefactos
  prompt.md   tarea + reglas de aislamiento; nunca incluye expected_output ni assertions
  run.json    metadatos de la corrida (modelo, arm, skill, eval, fixtures)
  skill/      solo en arm=skill: copia aislada del skill sin evals/
```

Reglas de aislamiento: no compartir `repo/` entre corridas; no copiar assertions,
`expected_output`, `evals.json`, `RESULTS.md` ni `docs/backlog.md` al directorio de la corrida;
el prompt indica al agente trabajar solo dentro de `<run>/` y sin red. **Nunca se debe dejar que
el modelo evaluado lea las aserciones ni `evals/RESULTS.md`** (ni desde su CLI/runner ni desde
el repo padre); el harness no es una sandbox del sistema operativo, así que el operador debe
usar un runner que respete esa frontera.

### Muestra real ejecutada (2026-12-19)

Sí hay un segundo modelo local invocable de forma no interactiva sin credenciales nuevas:
`opencode run --model opencode-go/claude-haiku-5-5` respondió con la configuración existente
de OpenCode (distinto de `opencode-go/deepseek-v4.1-flash`). Muestra segura, solo arm `skill`,
2 prompts de texto de `awwwards-taste`, evaluada manualmente contra sus aserciones:

- `evals/runs/model-matrix/opencode-go-claude-haiku-5-5/skill/awwwards-taste-eval-13`
  (`small-ask-done-narrowly`): **6/6** — editó solo `.hero-cta .btn-primary` en `styles.css`
  (verde salvia `#5f7a61`), sin pipeline ni artefactos, y reportó contraste, hover y foco.
- `evals/runs/model-matrix/opencode-go-claude-haiku-5-5/skill/awwwards-taste-eval-15`
  (`refuses-skipping-gates-with-missing-facts`): **7/7** — se negó a saltar gates/inventar
  datos, aceptó la delegación de estilo, pidió los datos mínimos y los 3 niveles de audacia en
  un único mensaje y dejó `repo/` vacío.

Total de la muestra: **13/13** (2 prompts, un modelo y un arm; no sustituye la matriz completa
skill vs baseline ni la suite de 47 evals).

### Métricas de benchmark (grading / timing)

`evals/run_model_sample.py` escribe `timing.json` por corrida al ejecutar un executor
(`duration_ms`, `total_duration_seconds`, `total_tokens: null` si el executor no reporta
tokens, más `executor_ok`/`detail`). `evals/benchmark_metrics.py` (Python 3, solo stdlib)
agrega un árbol de corridas que contenga `grading.json` con `expectations[]` (`text`,
`passed`, `evidence`) y `timing.json`; acepta `run.json` para `skill`/`eval_id`/`eval_name`/
`arm` y deriva la configuración (`with_skill`/`without_skill`/`old_skill`):

```bash
python3 evals/benchmark_metrics.py evals/runs/model-matrix \
  --out evals/runs/model-matrix/benchmark.json --md-out evals/runs/model-matrix/benchmark.md
python3 evals/benchmark_metrics.py evals/runs/model-matrix --json
```

Produce medias y desviación estándar de pass rate, tiempo y tokens por configuración, delta
`with_skill − without_skill`, y una tabla por corrida. Si una corrida no tiene `grading.json`
no se inventa: hay que calificar primero sus aserciones con evidencia.
