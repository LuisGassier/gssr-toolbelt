# Calibración con uso real

Plantilla y procedimiento para convertir señales de uso real (y de corridas de evals) en
cambios concretos: una eval nueva, un arreglo de prosa, un test de script o una entrada en
`docs/backlog.md`. El objetivo es que cada fallo observado deje una huella verificable y no se
quede en una impresión.

## Qué registrar

Una fila por señal. Si una tarea produce varias señales, van en filas separadas para poder
contarlas.

| Campo | Qué poner |
| --- | --- |
| **Fecha** | `YYYY-MM-DD` de la corrida o del brief real |
| **Tarea / fuente del brief** | Una línea: qué pidió la persona y de dónde salió (brief real, eval `skill#id`, muestra multi-modelo, trigger) |
| **Disparo falso** | El skill se activó cuando no tocaba, o no se activó cuando tocaba (`—` si no hubo) |
| **Referencia no leída** | La referencia que hacía falta y el agente no abrió (`—` si no hubo) |
| **Relectura repetida** | Archivo o sección leída más de una vez sin motivo, o bucle de relectura (`—` si no hubo) |
| **Enrutado incorrecto** | Se fue a otra skill, a otro modo (`oneshot`/`guided`) o a otra superficie (`landing`/`read`/`app`…) (`—` si no hubo) |
| **Decisión** | `eval nueva` · `arreglo de prosa` · `test de script` · `backlog` (uno por fila; si hay dos, dos filas) |
| **Estado / enlace** | Dónde quedó: `evals/build-evals.py` + id, archivo y commit, `tests/test_*.mjs`, o número del punto en `docs/backlog.md` |

## Plantilla para copiar

```markdown
| Fecha | Tarea / fuente del brief | Disparo falso | Referencia no leída | Relectura repetida | Enrutado incorrecto | Decisión | Estado / enlace |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-19 | Ej.: archivo de ensayos, brief real | — | `surfaces` §read | — | `guided` eligió `oneshot` | test de script | `tests/test_gate_oneshot_guard.mjs` |
```

## Procedimiento

1. **Recoger la señal.** Después de cada brief real o corrida de eval, revisar:
   - el brief y el handoff (qué pidió la persona, qué se entregó);
   - el transcript o informe de la corrida (qué referencias abrió y cuáles no);
   - `.awwwards/commands.log` cuando exista: `gate.py` anota cada comando con hora UTC, útil
     para ver fases repetidas, `init` en modo equivocado y relecturas de estado;
   - `evals/RESULTS.md` y las muestras multi-modelo (`evals/run_model_sample.py`) para los
     fallos de aserciones;
   - `evals/trigger-results-*.json` si la señal es de enrutado/disparo.
2. **Anotar sin interpretar.** Primero la fila con hechos observables (archivo, cita, comando).
   No inventar causas ni métricas que no estén en el transcript o en los archivos.
3. **Elegir una sola decisión por señal.**
   - `eval nueva`: el fallo es de conducta del modelo y se puede escribir una aserción
     observable en `evals/build-evals.py` (regenerar `evals.json` después).
   - `arreglo de prosa`: la regla ya existe pero es ambigua, está enterrada o falta el término
     exacto; editar el `SKILL.md` o la referencia mínima y conservar los needles del lint.
   - `test de script`: la política se puede hacer mecánica en `gate.py`, `decide.mjs`,
     `teardown.mjs` o un escáner; añadir test en `tests/test_*.mjs`.
   - `backlog`: no es accionable aún o necesita más muestras; añadir o actualizar el punto en
     `docs/backlog.md` con el número de filas iguales acumuladas.
4. **Verificar.** Correr `bash tests/run_tests.sh`, `python3 scripts/lint-awwwards-suite.py` y
   `python3 scripts/validate-skills.py` si se tocó código, prosa o evals. Si se añadió una
   eval, regenerar con `python3 evals/build-evals.py`.
5. **Cerrar el bucle.** Anotar en la fila el enlace o id final, y en `docs/backlog.md` mover el
   punto a hecho o a pendiente con la medición. Las señales repetidas (tres o más filas con la
   misma causa) suben de prioridad; una sola fila no justifica reescribir la skill.

## Ejemplos de decisión rápida

| Señal | Decisión típica |
| --- | --- |
| `gate.py init --mode oneshot` sin palabras del usuario | `test de script` (`test_gate_oneshot_guard.mjs`) |
| No hay criterio para docs/ensayos y lo trata como landing | `arreglo de prosa` (`surfaces.md` §read) + `eval nueva` |
| El agente abre tres referencias encadenadas para una decisión | `arreglo de prosa` (resumen en una línea) o `backlog` si es la estructura de `routing.md` |
| Un trigger elige otra skill en una consulta positiva | `backlog` + revisar `description`, no el cuerpo |
