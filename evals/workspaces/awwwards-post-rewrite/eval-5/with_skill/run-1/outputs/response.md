# Contacto del estudio de cerámica: «La balda y las peanas»

He aplicado `awwwards-ux` y he dejado un **spec completo, sin código**, en `repo/docs/ux/contacto-ceramica-spec.md`. No hay nada que probar todavía: el repositorio estaba vacío (sin página, código ni capturas) y no he ejecutado nada en navegador.

**Dónde está esta respuesta:** `outputs/response.md` no contiene mi respuesta. Ya existía cuando fui a escribirlo (33 KB) y su tamaño cambió mientras trabajaba (27 KB). El proceso que lanza esta evaluación (`claude -p … > claude_stdout.txt; cp … response.md`) parece estar escribiéndolo. Esa versión propone otro concepto, «La bandeja del encargo». No lo sobrescribí para no pisar a ese proceso. Mi respuesta está en `outputs/response-balda-y-peanas.md` y en este mensaje.

## Dos puntos de tu petición que no puedo cumplir al pie de la letra

1. **«Solo gesto» no puede ser literal.** El arrastre necesita una alternativa sin arrastre (WCAG 2.5.7), además de teclado, lector de pantalla, móvil con una mano y sin JS. Por eso el gesto es la vía principal y la única visible. Debajo hay un solo modelo semántico, dos grupos de radios con etiqueta, y el arrastre solo lo acelera. Tocar la pieza y luego la peana también cuenta como gesto.
2. **«Sin campos de texto visibles» se cumple en la parte de elegir, no en toda la pantalla.** Un contacto necesita una vía para que el estudio responda. En el último paso hay dos opciones:
   - **«Enviar desde mi correo»** abre un `mailto:` con la ficha ya escrita y no muestra ningún campo. Falla si la persona no tiene cliente de correo.
   - **«Que me respondáis a…»** muestra **un** campo de correo con etiqueta real.

   El texto libre queda en un disclosure plegado («Prefiero escribir»), así que no se ve ningún campo hasta que se pide.

## Teardown (supuesto)

Como no había página, asumo el formulario habitual: Nombre, Email, Motivo, Presupuesto, Mensaje y Enviar. Lo puntúo 1/4 en convencionalidad, así que el contacto es la superficie de mayor apalancamiento. Hay que contrastarlo con tu página real. Navegación, privacidad, confirmación y errores se quedan convencionales.

## Tres conceptos

| | Mecánica | Veredicto |
| --- | --- | --- |
| **A · La balda y las peanas** | Una pieza que representa el motivo se arrastra a una peana cuyo rótulo es una banda de presupuesto. Un gesto fija las dos respuestas y escribe una *ficha de encargo*. | **Recomendado** |
| B · Levantar la pieza en el torno | Se elige el motivo girando una rueda y se estira la pared de barro para fijar el presupuesto. | Descartado: falsa precisión (la altura no equivale a precio), frágil (canvas/WebGL) y caro. |
| C · Baraja de encargos | Cartas con Aceptar/Saltar y un deslizador para la banda. | Descartado: es el formulario con otra piel. |

## Concepto A en breve

- **Balda:** de 6 a 7 piezas, cada una un radio de «Motivo» con rótulo visible.
- **Peanas:** de 4 a 5, de altura creciente, cada una un radio de «Presupuesto» con rango en texto. Siempre incluye «Aún no lo sé» y nunca hay cifras exactas.
- **Ficha de encargo:** se escribe sola con cada gesto y cada línea se puede cambiar. Es el mensaje que recibe el estudio, y es lo que evita que el arrastre sea decoración.
- **Progreso en texto:** «Paso 1 de 3 · Elige una pieza» → «2 de 3 · Colócala en una peana» → «3 de 3 · ¿Dónde te respondemos?».
- **Vías de entrada:**
  - Ratón: arrastrar, con umbral de 8 px. Se confirma al soltar y soltar fuera aborta.
  - Táctil: toque-toque como vía principal. El arrastre solo llega tras una pulsación larga de 200 ms, para no pelear con el scroll del carril.
  - Teclado: ←/→ elige pieza, Espacio/Enter la levanta, ↑/↓ elige peana, Enter la coloca, Esc cancela y Ctrl/Cmd+Z deshace.
- **Estados, microcopy en español, reduced motion, sin JS, móvil 390×844, criterios de aceptación y plan de pruebas:** completos en el spec.

**Prueba anti-gimmick.** Sin la piel, queda «arrastrar a una zona = marcar dos radios a la vez». Eso **no es más rápido** que dos radios y lo digo sin rodeos. Lo justifican tres cosas: un gesto cubre dos respuestas, la ficha reemplaza a redactar un brief, y la pieza y la peana salen del mundo del estudio. La barra de frontera, estimada por razonamiento y no medida, da 10/12 sin ceros. Si no hay piezas reales ni bandas reales, **no lo construiría**: entregaría un formulario calmado con la ficha como resumen y pondría la originalidad en el mundo visual y de scroll.

## Lo que necesito de ti (no lo he inventado)

1. Los motivos de contacto reales y qué pieza real representa cada uno. Mi lista es solo una propuesta: encargo a medida, vajilla para restaurante o tienda, taller o clase, reparación, venta o mayorista, prensa o colaboración, otra cosa.
2. Las bandas de presupuesto y la moneda.
3. El correo de entrada, quién lo lee y el plazo de respuesta real.
4. El texto o la URL de privacidad.
5. Si ya hay web, direction card o tokens.
6. Si tienes fotos propias de las piezas o hay que ilustrarlas.
7. Si aceptas `mailto:` como vía sin campo, sabiendo que falla sin cliente de correo.

## Qué no está verificado

- No he inspeccionado ninguna página real: el teardown es un supuesto.
- No he probado nada con teclado, lector de pantalla (VoiceOver o NVDA), dispositivos táctiles ni reduced motion. Todo está razonado, no ejecutado.
- El banco de estados `?__state=` y la batería de estrés (`Scenario / Observed / Owner`) están descritos en el spec, pero **no se han ejecutado**.

## Siguiente paso

Cuando confirmes los puntos anteriores, paso el spec a `awwwards-components` para construirlo con los tokens del estudio. Si hace falta coreografía, intervendría `awwwards-motion`.
