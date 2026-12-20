# Teardown del flujo `booking-flow` — superficie `flow`

Ejecuté el comando indicado y, al ser un **flow sin scroll**, lo completé con `--explore 12` para que el teardown pudiera clickear y capturar estados:

```bash
node skills/awwwards-taste/scripts/teardown.mjs \
  --dir evals/fixtures/booking-flow --page index.html --no-strip --explore 12
```

Artefactos: `repo/.awwwards/refs/127.0.0.1/teardown.md`, `teardown.json` y `explore/00–03-*.png`.

## Estados que tiene (según los frames de `--explore`, en orden)

| # | Frame | Estado | Qué se ve |
|---|---|---|---|
| 0 | `explore/00-start.png` | **Inicio** | «Reserve your chair.» · «Book now» · «Clear my bookings (delete all)» aparte |
| 1 | `explore/01-book-now.png` | **Paso 1 de 3 — Choose a service** | Haircut · 45 min · 60 USD / Colour · 90 min · 120 USD |
| 2 | `explore/02-haircut-45-min-60-usd.png` | **Paso 2 de 3 — Pick a day and time** | Mon 10:00 · Tue 14:30 · Thu 11:15 · Sat 09:45 |
| 3 | `explore/03-mon-10-00.png` | **Paso 3 de 3 — Your contact details** | Campo de email (placeholder `you@example.com`) y «Confirm booking» |

**Lo que no se vio:** ningún estado de campo relleno, validación o error, carga/envío, éxito o confirmación, ni estado vacío de horarios. Tampoco se pulsó la rama «Colour», ni «Clear my bookings» (los controles de borrado se saltan a propósito), ni hay paso atrás o resumen visible en los frames. La exploración se detuvo porque solo quedaba un submit de formulario; **no se pulsó ningún submit**. Los estados a 390px tampoco se exploraron.

Para ver el paso final con el formulario relleno, el siguiente paso sería un `--do` con `type` sobre tu copia; el envío lo decides tú, yo no relleno ni envío formularios.

## Ficha para la biblioteca (borrador `flow`)

- **id:** `site-willow-booking-flow` · **kind:** site (fixture local) · **captured:** 2026-12-20 · **surface:** `flow`
- **axes:** papel editorial con serif · realism 1 · One stage · intercambio instantáneo de estado
- **Mecanismo:** una sola pantalla se sustituye en el sitio a lo largo de tres pasos encadenados (inicio → elegir servicio → elegir horario → datos de contacto) y cada elección avanza directamente al paso siguiente, sin navegación, sin scroll y sin volver atrás.
- **Primer viewport:** columna centrada sobre papel cálido con kicker «Willow & Co. Hair Studio», H1 «Reserve your chair.», CTA «Book now» y, separado, un botón destructivo «Clear my bookings (delete all)». Sin nav, sin footer, sin scroll.
- **Layout:** una columna; posición indicada solo por «Step N of 3»; sin fijos/sticky; a 390px no hay desbordamiento horizontal ni botón de menú.
- **Tipo y color medidos:** Georgia (H1 40px, cuerpo 18px, nota 14px) + system-ui 600 en botones/labels; tokens `--ink #1d1b16`, `--paper #f4efe6`, `--accent #7a3e2b`, `--line #d8cfc0`, destructivo `#a33a2b`; sin imágenes, sombras ni fuentes cargadas.
- **Cómo está hecho:** HTML estático con CSS/JS inline; 2 peticiones, 6 KB; sin librerías, canvas, WebGL ni vídeo; sin JavaScript queda vacío (0 caracteres).
- **Movimiento e interacción:** sin transiciones ni animaciones CSS; ambiente 0% de cambio de píxeles; hover de color instantáneo (`all 0s ease`); cursor nativo; foco visible por outline del navegador (7/7 paradas alcanzadas comprobadas por píxeles); reduced motion: calmado.
- **Take:** una pantalla que se intercambia en el sitio con una sola decisión por paso; «Step N of 3» como único indicador de progreso; avance inmediato al elegir; acción destructiva separada del camino principal.
- **Do not take:** marca, copy, paleta, tipografías, precios, layout ni markup del fixture.
- **Debilidades medidas:** LCP 56ms, CLS 0, contraste 5.23–15.02; sin skip link; sin estados de error/carga/éxito vistos; sin camino de vuelta; estados a 390px y teclado dentro de los pasos sin medir.

Nota de biblioteca: las fichas `flow` actuales son `site-design-quiz` y `site-pokepal-bowl-builder`; el hueco pendiente («multi-step form with validation and error states») sigue abierto porque este fixture solo mostró el camino feliz.

Borrador guardado en `repo/.awwwards/library-draft-site-willow-booking-flow.md`. No escribí en `skills/awwwards-taste/references/library/` porque esta ejecución aislada prohíbe modificar archivos del skill: la ficha queda lista para copiar allí y añadir su fila a `INDEX.md` cuando corresponda.
