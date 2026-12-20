# Interaction Spec — «La balda y las peanas» (contacto del estudio de cerámica)

**Estado:** borrador de spec, listo para construir en cuanto el estudio confirme los datos marcados con ⚑.
**Alcance:** solo el flujo de contacto. Navegación, consentimiento/legal, confirmación y recuperación de errores se mantienen convencionales.
**Evidencia:** el repositorio estaba vacío (no hay página, código ni capturas que inspeccionar). El teardown asume el formulario de contacto por defecto de un estudio y debe contrastarse con la página real. Nada de esto se ha probado en navegador.

**Flow / section:** Contacto — elegir motivo y presupuesto, y dejar una vía de respuesta
**Job-to-be-done:** «Quiero decirle al estudio qué necesito y más o menos cuánto puedo gastar, sin redactar un brief, y que me contesten.»
**Success looks like:** el estudio recibe una ficha legible (motivo + banda de presupuesto + vía de respuesta [+ nota opcional]) y la persona sabe qué pasa después. Señal medible: fichas enviadas / inicios.
**Default being replaced:** formulario apilado Nombre / Email / Motivo (select) / Presupuesto (select o texto) / Mensaje / Enviar · **Nivel:** L2 (interacción nueva, mismo trabajo, con fallback completo). No se usa L3: no hay segundo mundo inventado.

## 0. Conflictos con la petición y cómo se resuelven

| Petición | Problema | Decisión |
| --- | --- | --- |
| «Solo gesto» | El arrastre no puede ser la única vía: WCAG 2.5.7 (alternativa sin arrastre), teclado, lectores de pantalla, móvil con una mano y sin JS. | El gesto es la vía principal y la única **visible por defecto**. Debajo hay un único modelo semántico (dos grupos de radios) que el arrastre solo acelera. Tocar-pieza → tocar-peana y teclado cuentan como gesto. |
| «Sin campos de texto visibles» | Un contacto necesita una vía de respuesta. Sin ella el estudio no puede contestar y el trabajo (job) se rompe. | Durante pieza → peana no hay ningún campo. Al final, **un** campo de correo con etiqueta real, o el botón «Enviar desde mi correo» (mailto) que no muestra ningún campo. El texto libre queda en un disclosure plegado («Prefiero escribir»). |
| «Muy original» | Dos variables (motivo, banda) no justifican por sí solas un arrastre; sin un artefacto real sería disfraz. | El valor está en la **ficha de encargo** que se va rellenando y que es, literalmente, el mensaje que recibe el estudio. |

## 1. Teardown (supuesto, a validar)

| Paso | Trabajo del usuario | Patrón por defecto | Fricción | Evidencia |
| --- | --- | --- | --- | --- |
| 1 | Decir por qué escribe | `<select>` «Motivo» o texto libre | Opciones genéricas; no enseña lo que hace el estudio | asumida |
| 2 | Decir presupuesto | Campo numérico o select | Pregunta incómoda sin contexto; da pie a precisión falsa | asumida |
| 3 | Dar vía de respuesta | Nombre + email | Necesario; se conserva | asumida |
| 4 | Enviar y esperar | Botón + toast | No dice quién contesta ni cuándo | asumida |

**Conservar:** el correo directo del estudio visible, el consentimiento de datos, la confirmación persistente.
**Convencionalidad:** contacto 1/4 (asumido) → alto apalancamiento. Navegación y envío: no tocar.

## 2. Tres conceptos (tácticas distintas)

| | A · La balda y las peanas | B · Levantar la pieza en el torno | C · Baraja de encargos |
| --- | --- | --- | --- |
| Táctica | Cambiar el medio + contenedor (arrastrar) | Cambiar el control (gesto continuo) | Cambiar el flujo (cartas) |
| Mecánica | Una pieza que representa el motivo se arrastra a una peana cuya altura/rótulo es una banda de presupuesto; un gesto fija **dos** respuestas y escribe la ficha. | Elegir el motivo girando una rueda y estirar la pared de barro hacia arriba para fijar el presupuesto. | Cartas por motivo con Aceptar/Saltar; al final, banda en un deslizador. |
| Encaje de mundo | Alto: balda, etiqueta de pieza, peana de exposición. | Alto, pero la altura no equivale a precio con exactitud. | Medio: baraja genérica. |
| Cobertura del trabajo | Motivo + banda + ficha | Motivo + banda continua (falsa precisión) | Motivo + banda |
| Descubribilidad | Buena si hay pista y toque-toque visibles | Baja (hay que descubrir el estirar) | Alta |
| Riesgo a11y / coste | Bajo-medio / M | Alto (canvas/WebGL, deslizador oculto) / L-XL | Bajo / M |
| Veredicto | **Recomendado** | Descartado: falsa precisión + coste + fragilidad | Descartado: es el formulario con otra piel |

**Prueba anti-gimmick sobre A.** Si se quita la piel (madera, arcilla, sombras), queda «arrastrar un elemento a una zona = marcar dos radios a la vez», más una ficha que se escribe sola. Es un mecanismo distinto, pero **no** es más rápido que dos radios; la honestidad exige reconocerlo. Lo que lo justifica: (1) un gesto cubre dos respuestas, (2) la ficha es un artefacto real que sustituye a redactar un mensaje, (3) la pieza y la peana vienen del mundo del estudio. Si el estudio no puede aportar piezas reales ni bandas reales, **no se construye** y se entrega el formulario calmado (L1) con la ficha como resumen.

**Barra de frontera (estimación por razonamiento, no medida):** mundo 2 · mecanismo 1 · aprendizaje 1 (pasa a 2 con pista animada y toque-toque visibles) · estados 2 · parity a11y 2 · rendimiento 2 = **10/12, sin ceros**.

## 3. Concepto elegido: anatomía

- **Mecánica en una frase:** eliges una pieza de la balda (el motivo), la dejas sobre la peana de la banda de presupuesto que te encaje, y una ficha de encargo atada a la pieza se escribe sola; la envías con una vía de respuesta.
- **Balda (arriba):** 6–7 piezas, cada una un radio del grupo «Motivo» con rótulo visible. ⚑ Lista y piezas reales (propuesta a confirmar: Encargo a medida · Vajilla para restaurante o tienda · Taller o clase · Reparación · Venta / mayorista · Prensa o colaboración · Otra cosa).
- **Peanas (abajo):** 4–5 peanas de altura creciente, cada una un radio del grupo «Presupuesto» con rótulo visible de rango. ⚑ Bandas y moneda reales; siempre incluye «Aún no lo sé». Nunca cifras exactas.
- **Ficha de encargo (lateral en escritorio, barra plegable en móvil):** dos líneas (Motivo, Presupuesto) más Responder a. Cada línea es un enlace-botón para volver a cambiarla.
- **Progreso en texto:** «Paso 1 de 3 · Elige una pieza» → «2 de 3 · Colócala en una peana» → «3 de 3 · ¿Dónde te respondemos?».
- **Pista de afinidad:** al cargar, la primera pieza hace un balanceo de 600 ms hacia una peana (solo sin reduced-motion) y se lee la pista escrita; no hay pistas solo por hover.

### Estados
| Estado | Pieza | Peana | Ficha |
| --- | --- | --- | --- |
| idle | en la balda, con rótulo | atenuada con «elige primero una pieza» | vacía, con título «Tu ficha» |
| hover (solo `hover:hover`) | se eleva 4 px, sombra | resalta | — |
| focus-visible | anillo 3 px token + rótulo | anillo | anillo en línea editable |
| active / arrastrando | seguida al puntero, balda con hueco; Esc cancela | peanas válidas se iluminan; la más cercana con borde sólido | línea Motivo se previsualiza |
| selected | «levantada» (aria-checked), borde + icono ✓ (no solo color) | tras colocar: marcada con ✓ | línea rellenada |
| disabled | — | peana no disponible solo si el estudio lo marca; texto explica | — |
| loading (enviando) | congeladas | congeladas | botón bloqueado + «Enviando la ficha…» |
| error | — | — | resumen de errores con foco |
| success | se queda sobre la peana | idem | ficha persistente + copia |
| empty | todas en la balda | atenuadas | marcador vacío |

Estado omitido: *read-only* (no aplica).

## 4. Entradas y alternativas (sin vía única)

- **Puntero/ratón:** arrastrar pieza → peana (umbral 8 px). Suelta fuera de peana: la pieza vuelve a su sitio y se dice por qué. El compromiso ocurre al soltar (`pointerup`), nunca al pulsar; arrastrar fuera y soltar aborta.
- **Táctil (390×844):** vía principal **toque-toque**: toca pieza (queda «levantada») y toca peana. El arrastre solo tras pulsación larga de 200 ms para no pelear con el scroll horizontal de la balda (`touch-action: manipulation`). Objetivos ≥ 44 px.
- **Teclado:** `Tab` a la balda → ←/→ entre piezas → `Espacio/Enter` levanta («Pieza levantada: Vajilla. Usa ↓ para ir a las peanas») → ↑/↓ entre peanas → `Enter` coloca → `Esc` cancela → `Ctrl/Cmd+Z` deshace. Foco vuelve a la pieza/peana colocada.
- **Alternativa directa:** cada pieza y cada peana **es** un radio con etiqueta (un único modelo semántico, no hay campos ocultos tras una piel). Marcar los radios con cualquier método da el mismo resultado que arrastrar.
- **Semántica SR:** `<form>` con dos `<fieldset><legend>` («Motivo del encargo», «Presupuesto aproximado»); al elegir, `role="status"` anuncia «Vajilla para restaurante sobre la peana de 2.000–5.000 [⚑]. Ficha actualizada.» El visual de la pieza sobre la peana es `aria-hidden` porque duplica los radios.
- **Reduced motion:** sin balanceo, sin vuelo ni rebote; la pieza salta a su sitio, el estado se lee por borde + ✓ + texto.
- **Sin JS:** los dos grupos de radios + correo + (opcional) nota + «Enviar» funcionan como formulario nativo; se ve como lista de opciones etiquetadas con imágenes.
- **Móvil:** balda = carril horizontal con snap; peanas = escalera vertical bajo la balda; ficha = barra inferior plegable («Ver ficha, 2 de 3») que respeta `safe-area-inset-bottom`.

## 5. Paso 3 — vía de respuesta (convencional a propósito)

Dos botones de igual peso:
1. **«Enviar desde mi correo»** — abre `mailto:` con asunto y cuerpo (la ficha). No hay campo. *Riesgo:* no sirve sin cliente de correo configurado; por eso existe la segunda vía.
2. **«Que me respondáis a…»** — muestra **un** campo con etiqueta real: «Tu correo», `type="email"`, `autocomplete="email"`, `spellcheck="false"`, hint «Solo lo usamos para contestarte.».

Debajo, el disclosure plegado **«Prefiero escribir»** con Nombre (opcional) y «Nota» (opcional, textarea). Plegado por defecto → ningún campo de texto visible hasta que se pide. Casilla/aviso de privacidad con enlace ⚑ (texto legal y URL los aporta el estudio; no se inventan).

## 6. Validación y errores

- Falta pieza o peana: «Falta elegir el motivo» / «Falta una peana (puedes elegir «Aún no lo sé»)». El resumen de errores recibe foco y enlaza a cada grupo.
- Correo: se valida al salir del campo; copy «Ese correo no tiene la parte después de la @. ¿Quisiste decir ana@gmail.com?» con botones «Usar sugerencia» / «Mantener el mío». Nunca reescribe en silencio.
- Fallo de red: la ficha, la selección y la nota se conservan en memoria; «No hemos podido enviar la ficha. Sigue aquí; no has perdido nada.» + «Reintentar» + enlace directo al correo del estudio ⚑.
- Doble envío bloqueado (botón desactivado + estado de carga).

## 7. Microcopy (cadenas finales, ES)

- Título: «Elige una pieza. Ponla en su peana.»
- Pista: «Arrastra una pieza hasta la peana que se parezca a lo que quieres gastar. También vale tocar la pieza y luego la peana.»
- Progreso: «Paso 1 de 3 · Elige una pieza» · «2 de 3 · Colócala en una peana» · «3 de 3 · ¿Dónde te respondemos?»
- Rótulo ficha: «Tu ficha de encargo — cada línea se puede cambiar.»
- Drop inválido: «Eso no es una peana. La pieza ha vuelto a la balda; suéltala sobre una peana o tócala.»
- Deshacer: «Quitar pieza» · «Cambiar peana»
- Primario: «Enviar ficha» · Secundario: «Prefiero escribir»
- Éxito (persistente): «Ficha enviada. Respondemos en ⚑[plazo]. Aquí tienes una copia por si quieres guardarla.» + «Copiar ficha»
- Vacío: «Todavía no has elegido nada. Empieza por una pieza de la balda.»

## 8. Movimiento (tokens)

Pieza elevada 140 ms ease-out · colocación 220 ms con asentamiento suave (sin rebote exagerado) · ficha: línea entra 160 ms. Con `prefers-reduced-motion` (comprobado también en JS): 0 ms, sin pista animada. Ningún movimiento bloquea la entrada ni el scroll; el estado se aplica de inmediato y la transición solo es visual (no depender de `transitionend`).

## 9. Contrato de accesibilidad (debe pasar)

- [ ] Todo con nombre accesible visible; el propósito no depende de placeholder (no hay).
- [ ] Teclado completo; foco visible y no tapado por la barra inferior móvil; sin trampas.
- [ ] Dos `radiogroup` nativos (fieldset/legend); `aria-checked` coherente; mensajes por `role="status"` en el DOM desde la carga.
- [ ] 2.5.7 (arrastre) cubierto por toque-toque, teclado y radios directos; 2.5.2 (cancelación) cubierto por `pointerup` y abortar arrastrando fuera.
- [ ] Objetivos ≥ 44 px (mínimo 24); contraste AA en todos los estados, también sobre el fondo de madera/arcilla; estado nunca solo por color.
- [ ] Reflujo a 320 px / 200 % zoom; sin desbordamiento horizontal.

## 10. Criterios de aceptación

- [ ] Dado el estado idle, cuando una persona nueva mira 5 s, entiende que debe llevar una pieza a una peana (pista escrita + progreso visibles sin hover).
- [ ] Dado teclado solo, cuando completa pieza → peana → correo → enviar, no hay trampas y la ficha se actualiza y se anuncia.
- [ ] Dado móvil 390×844, cuando completa con un pulgar usando toque-toque, no hay scroll horizontal accidental ni arrastre forzado.
- [ ] Dado reduced motion, cuando completa el flujo, no se pierde información.
- [ ] Dado fallo de red, cuando reintenta, la ficha, selección y nota se conservan.
- [ ] Dado JS desactivado, cuando envía el formulario nativo, el estudio recibe motivo + banda + vía de respuesta.
- [ ] Ningún campo de texto es visible hasta el paso 3 o hasta abrir «Prefiero escribir».

## 11. Analítica (solo si hay herramienta real)

`contact_start`, `piece_placed` {método: drag|tap|keyboard|radio}, `step3_reached`, `reply_path` {mailto|email}, `fallback_typed_opened`, `send_error`, `send_success`. Métrica a vigilar: ¿cae la conversión frente al formulario clásico? Si cae, el concepto A vuelve a L1.

## 12. Plan de pruebas (por hacer; nada ejecutado todavía)

1. **Banco de estados** `?__state=` sobre el componente real: idle, hover, focus, dragging, selected-motivo, selected-peana, completo, loading, error-correo, error-red, success, empty, reduced-motion. Fixtures reales (rótulos largos, «Vajilla para restaurante o tienda», correo largo, emoji).
2. **Estrés adversarial** (Scenario / Observed / Owner): arrastre cancelado con Esc; soltar fuera; deshacer tras enviar; doble envío; red caída; 390 px con carril horizontal; zoom 200 %; teclado solo; sin JS; reduced motion; IME en la nota; rótulo largo en peana.
3. **No probado aún:** lectores de pantalla reales (VoiceOver/NVDA), dispositivos táctiles reales, navegadores no Chromium.

## 13. Notas de construcción / traspaso

Entregar a `awwwards-components` con los tokens del estudio (⚑ no hay direction card); si hay choreography 3D, a `awwwards-motion`. Piezas: fotografías recortadas de piezas reales del estudio (mejor) o ilustraciones consistentes; **no** emoji ni stock. Re-render por movimiento del puntero: usar `transform` y rAF, sin re-render de componentes por frame. Sin librería de drag con a11y deficiente: el teclado y el toque-toque se implementan por separado, y el arrastre es mejora.

## 14. Qué no se ha decidido (⚑ preguntas al estudio)

1. Motivos reales de contacto y qué pieza real representa cada uno.
2. Bandas de presupuesto y moneda (nunca se inventan cifras).
3. Correo de entrada, quién lo lee y plazo de respuesta real.
4. Texto/URL de privacidad y consentimiento.
5. ¿Hay web, direction card o tokens ya definidos? (repo vacío).
6. ¿Fotos propias de las piezas, o hay que ilustrarlas?
7. ¿Aceptáis mailto como vía sin campo, sabiendo que falla sin cliente de correo?
8. ¿Queréis también «plazo» o «referencias»? Se descartaron por defecto: cada campo debe ganarse su sitio.
