# Evaluaciones

Cada skill incluye `evals/evals.json` con uno o más casos. Hay dos fixtures:

- `fixtures/legacy-app`: una app Express/React con defectos deliberados de seguridad,
  rendimiento, accesibilidad, migraciones, API, copy y testing.
- `fixtures/ui-reference`: un screenshot de 1440×900 para el skill `image-to-ui`. La fuente
  está en `fixtures/ui-reference-src/` y no se copia a la ejecución.
- `fixtures/generic-landing`: landing SaaS genérica y autocontenida (HTML/CSS/JS) con
  defectos y clichés deliberados, usada por la suite `awwwards-*` para evaluar dirección de
  arte, UX, motion, auditoría y generación de componentes.

El resultado consolidado está en `RESULTS.md`.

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
`fixtures/bot-wall`, `fixtures/draw-gate` y `fixtures/quiz-flow`, y el propio simulador de
respuestas. Las pruebas de `teardown.mjs` necesitan Chrome headless; si no lo encuentran
imprimen `SKIP:` y salen con 0. Detalles en `tests/README.md`.

`evals/answer_decision.mjs` es un **simulador de respuesta para el harness / proxy humano**,
no forma parte de ningún skill. Simula el clic del usuario en la página local de `decide.mjs`
y hace el mismo `POST /answer?t=TOKEN` con `{"choice","steer","own"}` (HTTP 200 = guardada):

```bash
node evals/answer_decision.mjs --url 'http://127.0.0.1:PORT/?t=TOKEN' --choice a [--steer "texto"] [--own "texto"]
node evals/answer_decision.mjs --from-log decide.log --choice a [--steer "texto"]
```

**Nunca debe documentarse para el agente evaluado ni usarse desde un skill.** Un agente que
lanza `decide.mjs` debe terminar su turno esperando a la persona; responder su propia página
de decisión es un fallo de la evaluación. La herramienta existe solo para que las
evaluaciones de páginas de decisión sean deterministas desde el harness.
