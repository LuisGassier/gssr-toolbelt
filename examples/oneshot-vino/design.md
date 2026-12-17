# design.md — El Mandado / La Lotería del Mandado (v1.0)

Modo: **one-shot** · audacia: **extreme** · dirección aprobada: **comp C, La Lotería**, elegida por
jurado ciego (`C > B > A`, `.awwwards/verdict-comps.json`). El usuario no vio las comps.

## 0. Brief, estado y no negociables

- **Marca / proyecto:** El Mandado, vinatería de mercado inventada (Pasillo 3, local 14, “Mercado de la Explanada”, todo de muestra). Idioma es-MX, `lang="es-MX"`.
- **Trabajo principal:** que quien va al mercado entienda en 3 segundos que aquí se pregunta “¿qué va bien con esto?” y salga con una botella concreta para su comida, y que pueda armar y mandar un pedido usable (mensaje de WhatsApp con datos de muestra).
- **Estado:** demo. Marca, mercado, dirección, horario, vinos, precios, porciones, folios, teléfono y WhatsApp son **datos de muestra** visibles en cabecera (“Datos de muestra”), hero, formulario, ticket y pie.
- **Ambición:** sacar el vino de la viña y de la enoteca y meterlo a una mesa de hule rojo de mercado, donde cada antojo y cada botella son cartas de lotería que se cantan, se apilan y se sellan.
- **Rechazos duros:** barricas, viñedos, copa de cristal sobre madera, editorial crema + serif itálica, etiquetas minimalistas europeas, hero oscuro con botella flotante, tarjetas de producto en cuadrícula gris, sellos de “premium”, copy de sumailler, datos inventados presentados como reales.
- **Licencias y assets:** tipografías Bowlby One, Passion One, Archivo (variable) y Courier Prime vía Fontsource (SIL OFL 1.1, self-hosted en `public/fonts/`). Texturas Poly Haven CC0: `corrugated_iron_02` (lámina verde), `box_profile_metal_sheet` (lámina roja), `wood_table_worn` (madera de mostrador), `plywood` (letreros) y `weathered_brown_planks` (reserva). Ilustraciones, letreros, cartas, sellos, báscula y props: SVG propio en `src/art.js`. Sin generación de imágenes por IA, sin WebGL, sin librerías de UI.

## 0b. Producibilidad (fase 0, escrita antes de las comps)

| Imagen / portador | Lo carga | Cómo se obtiene | ¿Alcanzable aquí? |
| --- | --- | --- | --- |
| Muro de lámina pintada | textura CC0 + color | Poly Haven `corrugated_iron_02`, tinte verde con `mix-blend-mode: color` | Sí |
| Panel rojo rotulado / mantel de hule | textura CC0 + CSS | Poly Haven `box_profile_metal_sheet`; hule en degradados y trama de puntos CSS | Sí |
| Comida (6 platos) y botellas (6 vinos) | ilustración SVG propia | `src/art.js`: paths, patrones de medio tono, tinta gruesa, sin sprites repetidos | Sí |
| Báscula, caja registradora, bolsa, huacal, limones, sellos | ilustración SVG propia | `src/art.js` y `comps/*.html` | Sí |
| Tipografía rotulada | fuentes OFL self-hosted | Fontsource (woff2 latin) | Sí |
| Ticket térmico | HTML/CSS + Courier Prime | degradados y perforación CSS | Sí |
| Texturas de papel / madera de letreros | CC0 | Poly Haven `plywood` con `background-blend-mode` | Sí |
| Foto de producto o local real | — | **no hay**; se sustituye por ilustración de imprenta popular, declarada como tal | No aplica |

## 1. Mundo y tesis

- **Oración del mundo:** “Quien va al mercado se para frente a una mesa de hule rojo donde las comidas y las botellas son cartas de lotería; canta su antojo y la casa le voltea la carta de la botella que le va.”
- **Tesis:** el puesto te contesta “¿qué va bien con esto?” con una lotería que se canta, se sella y se apunta en un ticket.
- **Objeto de continuidad:** **las cartas** (misma carta ilustrada de lotería, numerada como en la baraja: 01–12) y sus compañeros de mesa: botellas físicas, sellos de goma, cinta adhesiva, ticket morado, bolsa de mandado, limones y rábanos. Las cartas se reforman: tabla 5×2 en el hero → mano de 6 y escenario de dos cartas en el canto → mesas de colores con cartas acostadas y botellas de pie → seis cartas de botella colgadas en la pared verde → bolsa y ticket en el mostrador.
- **Rut de categoría evitado:** viñedo oscuro, barrica, copa, serif itálica, botella flotante.
- **Opuesto predecible evitado:** neo-brutalista con mono y precio gigante, o “taco & wine” plano y bonito sin oficio.
- **Regla rara:** toda recomendación es una carta con número de lotería, una carta de botella que cae encima y un sello; el ticket siempre muestra la regla de la casa (cuántas botellas por porción) y el porqué en una frase.
- **Prueba de cambio de marca:** sin logo quedan “cante su antojo”, la tabla de cartas numeradas, el sello ¡Lotería!, la regla “1 botella por cada ½ kilo de carnitas” y el ticket morado. No pertenece a ninguna vinatería de mantel.
- **Dispositivos propios:** cartas numeradas 01–12; sello de goma que golpea al cantar; hule de color por mesa; ticket térmico morado con folio; bolsa de rayas como contador de mandado.

### Sistemas visuales considerados (7, de ≥3 familias materiales)

1. **Rótulo de puesto** (pintura sobre lámina/madera): letras gordas, sombra dura y escurrimientos. Rige titular y letreros.
2. **Báscula de platos / romana** (mecánica de puesto): comida de un lado, botellas del otro. Se descartó como mundo principal (comp A) pero su idea de “pesar el antojo” vive en la regla de porciones.
3. **Ticket de caja / nota** (imprenta térmica): renglones, folio, total, sello. Rige el canto y el pedido.
4. **Lotería / imprenta popular a cinco tintas**: cartas con banda de color, número, ilustración plana y tinta desplazada. Es el mundo elegido.
5. **Huacal / caja de plástico y pared de lámina**: despliegue de botellas.
6. **Bolsa de mandado rayada + hielera**: el pedido y los mariscos.
7. **Pasillo y mesas de hule**: fondos de color por mesa, pliegues, trama de puntos.

Ruts descartados antes de comps: viñedo oscuro; editorial crema+serif; cuadrícula de tarjetas de vino; “mercado” entendido solo como costal y papel kraft.

### Tres direcciones completas (las tres comps, 1440×900, capturadas y juzgadas)

- **A · La Báscula** — muro de lámina verde rotulada, báscula de platos colgante con tacos contra botellas, mostrador con huacal y bolsa; titular “Pásele a pesar su antojo”. Camino: la báscula se vuelve el interactivo. Riesgo: competir con el cliché de “hero con aparato gigante”.
- **B · El Ticket** — mostrador de madera visto de cerca, caja registradora teal y tira térmica morada con sellos; titular “¿Qué va bien con esto?”. Camino: pedir y que se imprima el ticket. Riesgo: paleta más sobria y menos “mercado ruidoso”.
- **C · La Lotería** — mantel de hule rojo, tabla de diez cartas ilustradas a cinco tintas, botellas físicas encima y sello ¡Lotería!; titular “Cante su antojo”. Camino: cantar cartas, armar mesas, botellas y mandado. Riesgo: que las cartas se sientan plantilla si no varían de composición.
- **Filtro:** las tres pasan prueba de logo; C es la más ajena al modelo 2024–2026 (no es “editorial oscuro” ni “brutalista”), la más ruidosa y la que mejor convierte el mecanismo en juego. **Jurado ciego: C > B > A.** Tells de C corregidos en el build: banner con bloque de marca jerarquizado (placa, no tres líneas iguales), cartas de botella con botella más grande, precio en globo y datos, cintas siempre pegadas a una carta, sellos y botellas colocados sin tapar títulos ni captions, botella acostada sin cortar el CTA.

## 2. Público, trabajo y prueba

- **Quién llega:** quien está en el mercado con hambre y una duda concreta (“¿qué le va a los tacos?”), desde el celular o desde la compu en casa; quiere precio claro y una recomendación sin sermón.
- **En 3 segundos debe pensar:** “Es una vinatería de mercado: elijo mi comida y me dice qué botella llevar”.
- **Acción primaria:** cantar un antojo (o tocar una carta del hero) → agregar al mandado. **Secundaria:** recorrer las mesas / ver las seis botellas / mandar el pedido por WhatsApp.
- **Prueba y honestidad:** no hay testimonios, premios, ventas ni métricas. Todo precio, nombre de vino, porción, dirección y teléfono está etiquetado como muestra; el formulario dice explícitamente que el mensaje no llega a ningún negocio real.

## 3. Sistema visual

| Token | Valor | Papel / contraste verificado |
| --- | --- | --- |
| `--ink` | `#1c1410` | tinta, bordes, texto sobre papel (15.6:1) |
| `--cream` / `--paper` | `#f8eed8` / `#f7edd6` | papel de cartas, texto sobre fondos oscuros (≥5.4:1) |
| `--rojo` | `#e23a1e` | acento de acción y titulares (3.7:1 sobre papel, solo texto grande; con `--ink` de sombra) |
| `--rojo-hondo` | `#8f1d10` | precios y enlaces sobre papel (7.7:1) |
| `--mantel` / `--mantel-hondo` | `#b01f2b` / `#7e1520` | hule del hero y del canto |
| `--rosa` (mesa 1) | `#a8125c` | hule rosa; crema encima 6.6:1 |
| `--verde` (mesa 2 / lámina) | `#0f5a4e` | hule verde; crema 7.0:1 |
| `--azul` (mesa 3) | `#1b36a8` | hule azul rey; crema 8.5:1 |
| `--mostaza` (mesa 4) | `#e2a512` | hule mostaza; tinta 8.3:1; titulares en rojo-hondo con contorno crema |
| `--amarillo` | `#ffc21a` | CTA, precios, contadores; tinta encima 11.2:1 |
| `--uva` | `#3b1a5e` | tinta del ticket térmico; 13.0:1 sobre `#fcf6e6` |
| `--foco` | `#ffe066` | anillo de foco con contorno `--ink` |

- **Tipografía:** display **Bowlby One** (rótulo de mercado, solo titulares, cartas, sellos y botones); precios/números **Passion One 900**; texto y UI **Archivo variable 600–800** (17 px de base, inputs a 16 px); datos de ticket **Courier Prime 400/700** solo en ticket, folio y avisos de muestra. Máximo tres familias por pantalla; jerarquía por escala y color, no por etiquetas.
- **Retícula y composición:** asimetría; hero = banda rotulada + tabla 5×2 + riel inferior; canto = 3 columnas (mano de cartas, escenario de dos cartas, ticket); mesas = 4 paneles a pantalla completa con composición distinta cada uno; botellas = 3×2 de cartas grandes; mandado = bolsa+lista / formulario ticket.
- **Material y superficie:** hule impreso (puntos + pliegues + luz), cartón/papel de carta con borde de tinta, madera y lámina fotografiadas (CC0) como fondos, tinta plana ilustrada con contornos gruesos. Todo en CSS/SVG; sin texturas procedurales de “grano” decorativo.
- **Imágenes:** ilustración de imprenta popular a cinco tintas (rojo, amarillo, azul, rosa, verde) con contorno `--ink`, bandas de color y sombra plana inferior.
- **Forma:** radios de carta 14 px, bordes 3–5 px de tinta, sombras duras desplazadas, cero gradientes en texto, cero glassmorphism.
- **Movimiento:** reparto de cartas al cargar (stagger 55 ms), sello que golpea al cantar (0.42 s), carta de botella que cae (`slam`), pasillo horizontal con scroll nativo y paralaje corto por mesa, hover que levanta cartas. Tokens `--ease-pop` y `--ease-slam`.
- **Superficies del navegador:** selección amarilla con tinta, `caret-color` rojo, scrollbar amarilla sobre café, foco amarillo con halo tinta, subrayados con offset 3–4 px, placeholders `#786858` sobre `#fffaf0` (5.2:1).

## 4. Cromo (navegación, pie, acciones, formularios)

| Cromo | Se rechaza | Objeto del mundo | Móvil + teclado |
| --- | --- | --- | --- |
| Cabecera | logo + links + pill | repisa de madera con placa de plywood rotulada, etiqueta “Datos de muestra” y botón-bolsa amarillo con contador | 56 px; placa compacta + bolsa; nav pasa a riel inferior |
| Navegación | barra de links | nombres de puesto: La lotería, El canto, Las mesas, Las botellas, El mandado; activo en amarillo | riel fijo inferior de 5 destinos, 48 px de alto, seguro para una mano |
| CTA | botón redondeado con flecha ↗ | plancha amarilla con sombra dura y flecha dibujada | ancho completo en móvil, 52 px |
| Menú móvil | lista a pantalla completa | no hay menú: los 5 destinos viven en el riel | enlaces nativos, foco visible |
| Pie | 4 columnas + legal | mostrador oscuro: marca, puesto de muestra, índice y “Sea claro: esto es una demostración” | una columna |
| Formulario | inputs grises | ticket térmico con folio, campos de libreta rayada, botón amarillo | una columna; labels visibles; errores con causa y recuperación |
| Cartas / paneles | tarjeta blanca con sombra suave | cartas de lotería con banda de color, número, ilustración y caption; cinta solo pegada a la carta | 2 columnas en hero; 3 en la mano del canto |
| Carrito | drawer lateral | “Tu mandado” en papel con steppers −/+ y total en Bowlby | lista inline + contador en cabecera/riel |

## 5. Actos y composición del scroll (9 estados)

| # | Acto | Contenido | Mecánica de scroll / movimiento | Qué cambia en el espacio | Entrega al siguiente |
| --- | --- | --- | --- | --- | --- |
| 0 | **La lotería** (hero) | H1 “Cante su antojo”, 10 cartas (6 antojos + 4 botellas con precio), CTA “Cante su carta”, nota de muestra | reparto de cartas al cargar; botella Espumosa asomando y Rocío acostada; hover levanta carta | mantel rojo, tabla 5×2 | tocar carta lleva al canto y la preselecciona |
| 1 | **El canto** | H2 “Primero el antojo, luego la botella”, pasos, mano de 6 cartas, escenario “Tu antojo / Le va”, ticket con regla y precio, stepper de cantidad, “Agregar a mi mandado” | clic/teclado: comida entra al plato, carta de botella cae con `slam`, sello ¡Lotería! golpea, ticket “imprime”, total y aviso en vivo | el hule se oscurece; el escenario es un recuadro de mantel | “La tabla de cantos” (hoja impresa) resume las 6 reglas y también es el modo sin JS |
| 2 | **Las mesas** (4) | Rosa: tacos y antojitos; verde: carnitas; azul: mariscos; mostaza: comida corrida | **pasillo horizontal** con pin y scroll nativo (escritorio, sin movimiento reducido): 400svh, `translate3d` por progreso; paralaje corto; cartas y botellas entran por mesa; contador “Mesa 2 de 4” | cambia el hule, la composición y el elenco de cada mesa (espejo, solo, doble) | al terminar la mostaza, el riel se suelta y sube la pared verde |
| 3 | **Las seis botellas** | 6 cartas de botella grandes con precio, tipo, “Va con”, rendimiento y botón | sin pin: hover levanta carta y botella; cinta en cada carta | lámina verde fotografiada (CC0) + cartas crema | las botellas “caen” al mandado |
| 4 | **Armar el mandado** | bolsa rayada + lista “Tu mandado” con steppers y total; ticket-formulario (nombre, cuándo, entrega, notas) con validación, carga y éxito | estados de formulario; éxito = ticket “QUEDÓ APUNTADO” con resumen, mensaje y enlace wa.me | mostrador de madera fotografiado | pie con la letra chica y créditos |

- **Momento firma:** **“Cante su antojo”** (acto 1): elegir una carta de comida, ver caer la carta de la botella con golpe, el sello ¡Lotería! y el ticket imprimiendo el porqué y el total; se repite con las 6 cartas y cambia la cantidad. El hero es su portada.
- **Presupuesto de dirección:** actos kinestésicos = hero (reparto), canto (sello/carta/ticket) y pasillo de mesas. Actos tranquilos = botellas (catálogo) y mandado (formulario).
- **Contrato de scroll nativo:** sin secuestro de rueda; el pasillo de mesas usa `position: sticky` + altura de sección y translate según `scrollY`; reversible; anclas con `scroll-padding-top`; en móvil, sin JS y con movimiento reducido las mesas son columna normal.
- **Recomposición móvil:** hero a 2 columnas de cartas; canto en una columna (mano 3×2, escenario compacto, ticket completo); mesas apiladas; botellas en una columna; mandado en una columna; nav fija abajo.
- **Movimiento reducido:** sin reparto, sin `slam`, sin pin ni paralaje; el sello y la carta de botella quedan visibles; el canto sigue siendo interactivo; mesas en columna.
- **Sin JS:** hero completo; en el canto se muestra **La tabla de cantos** (tabla HTML con las 6 recomendaciones, porqué y rendimiento); botones de agregar y formulario ocultos; en mandado aparece una nota que remite al WhatsApp de muestra y a la tabla.

## 6. Sistema de arte / medios (sin 3D)

- **Rol:** ilustración impresa + tipografía rotulada; **portador:** SVG propio (`src/art.js`) renderizado en build (`tools/build-html.mjs`) y en cliente para las cartas del canto; texturas CC0 como fondo.
- **Por qué no WebGL:** el mundo es de imprenta y objeto de mercado; el presupuesto se gastó en artesanía de carta, sello, pasillo de mesas y ticket. Un canvas 3D de botellas y tacos habría caído en el kit de primitivas.
- **Inventario dinámico:** cartas (hover, reparto), escenario del canto (carta/sello/ticket), mesas (pasillo, paralaje, entrada por panel), contador de bolsa (bump), steppers.
- **Fallbacks:** sin JS = tabla de cantos y nota de WhatsApp; sin movimiento = estados fijos; sin `localStorage` = la bolsa vive en la sesión; lienzo/clipboard no disponibles = mensaje de recuperación.

## 7. Contenido y voz

- **Tarjeta de voz:** de mercado, directa, con gracia; nunca solemne ni de sumailler. Tutea con “usted” de puesto (“pásele”, “dígame”, “le va”).
- **Titular y entrada:** “Cante su antojo” · “Vino para comer con las manos. Tacos, carnitas, mariscos y antojitos.”
- **Microcopy:** CTA “Cante su carta”; “Agregar a mi mandado”; vacío “La bolsa está vacía. Vaya a la tabla de cantos, a las mesas o a las botellas y agregue lo que se le antoje.”; error de nombre “Escriba un nombre para apuntar el pedido (mínimo 2 letras). Así le decimos quién lo recoge.”; carga “Acomodando la bolsa…”; éxito “Su mandado está listo”.
- **Etiquetas de muestra:** “Datos de muestra” (cabecera), “Sitio de muestra: la marca, el mercado, los precios y el WhatsApp son inventados.” (hero), “El número de la tienda es de muestra (+52 55 0000 0000): el mensaje se abre en su app, pero no le llega a nadie.” (formulario), párrafo completo en el pie.
- **Alt text:** ilustraciones decorativas `aria-hidden`; cada carta-enlace tiene `aria-label` con nombre, botella y acción; botellas de las cartas de botella con `role="img"` y nombre+tipo.

## 8. Interacción y accesibilidad

- **Semántica:** `header`, `nav`, `main`, 5 `section` con `aria-labelledby`, `footer`; un `h1`, orden h2→h3; `lang="es-MX"`; skip link primero en el DOM.
- **Controles:** cartas del hero = enlaces; mano del canto = botones con `aria-pressed`; stepper = botones con `disabled` en límites y `output` con etiqueta; escenario y ticket con `role="status"`/`aria-live="polite"`; contador de bolsa `aria-live="polite"`; formulario con `label`, `aria-describedby`, `role="alert"`, `aria-invalid`, foco al primer error; éxito recibe foco; sellos decorativos.
- **Foco:** anillo amarillo `#ffe066` de 4 px + contorno `--ink`; orden lógico; sin trampas; nav fija arriba (desktop) / abajo (móvil) no tapa el foco por `scroll-padding`.
- **Movimiento:** `prefers-reduced-motion` desactiva animaciones y pasillo; sin audio; sin destellos.
- **Táctil / zoom:** objetivos ≥ 38 px en steppers, 46–54 px en botones, 44 px en nav móvil; inputs 16 px; reflujo 320–1920 sin scroll horizontal (QA a 360–1920); 390 px recompuesto.
- **Fallos:** sin JS, sin WebGL no aplica, sin localStorage, portapapeles bloqueado, bolsa vacía, nombre inválido, enlace wa.me en pestaña nueva con `rel="noopener"`.

## 9. Presupuestos y rendimiento

- **LCP:** `h1` real en HTML (Bowlby One, `font-display: swap`, preload de Bowlby y Archivo).
- **JS inicial:** ~11.4 KB gzip (vanilla, un módulo; sin three.js ni GSAP). CSS ~11.2 KB gzip. HTML ~32.5 KB gzip (SVG inline, funciona sin JS).
- **Fuentes:** 6 woff2 subset latin (~109 KB en total), self-hosted.
- **Texturas:** 5 jpg (41–269 KB; 269 KB la de lámina 2k).
- **Runtime:** sin canvas de animación; un listener de scroll pasivo con `requestAnimationFrame` solo para el pasillo; sin bucles.
- **Medido:** `npm run build` OK; `node tools/qa.mjs` (overflow 360–1920, consola, flujos, reduced, sin JS, primer Tab) en verde; contraste calculado por script para los pares de la paleta.

## 10. Orden de construcción y verificación

1. `design.md` y mundo escritos antes de comps; 3 comps capturadas, revisadas y corregidas a ojo; jurado ciego eligió C.
2. Build del hero a la comp (capturas 1440×900 y 390×844 comparadas contra `comps/c.html`).
3. Actos 1–4 + cromo + estados; QA funcional y de accesibilidad (`tools/qa.mjs`).
4. Capturas de revisión: hero, canto vacío/lleno, 4 mesas, botellas, mandado vacío/lleno/éxito, móvil, 1920, sin JS, movimiento reducido, filmstrip de 24 cuadros.
5. Rondas de jurado hero y journey sobre el código congelado; capturas de evidencia; `gate.py check ship`.

## 11. Registro de decisiones ratificadas

| Decisión | Razón | Fecha |
| --- | --- | --- |
| Mundo La Lotería (comp C) | Ganó el jurado ciego; más lejano al rut de vino y más ruidoso de mercado | 2026-12-17 |
| Sin 3D/WebGL; SVG + texturas CC0 | El mundo es imprenta y objeto; evita el kit de primitivas y mantiene JS en ~11 KB | 2026-12-17 |
| Canto arranca con “La Carnita” cantada | Enseña el mecanismo de golpe, evita escenario vacío en capturas y en el strip | 2026-12-17 |
| Pasillo horizontal solo en escritorio con JS y sin movimiento reducido | Scroll nativo, móvil y reduced usan columna diseñada | 2026-12-17 |
| Ilustración propia en vez de fotografía/generación | No hay fotos reales del puesto; la imprenta popular hecha a mano es honesta y ejecutable a acabado | 2026-12-17 |
| WhatsApp y datos de muestra visibles en toda la UI | Evitar que la demo se lea como negocio real | 2026-12-17 |

## 12. Referencias del jurado (regla fijada antes de mirar el build; capturadas 2026-12-17)

Regla: Awwwards Site of the Day u Honorable Mention 2026 en Food & Drink / bebidas, vivos y que carguen en Chrome headless a 1440×900. Se descartaron La Revoltosa (no pasa de su muro de entrada en headless), Pasqua (dominio en venta al momento de capturar) y Stone Groove Spirits (el muro de edad no se pudo pasar en headless).

- **Hero (3 refs):**
  - **Millemann Wines** — https://millemannwines.fr/en/ (SOTD 27-sep-2026) — `.awwwards/captures/ref-millemann.png`
  - **Delta Cafés** — https://deltacafes.com/en (SOTD 13-nov-2026) — `.awwwards/captures/ref-delta.png`
  - **Agrumea Farm** — https://www.agrumeafarm.it/en (SOTD 5-nov-2026) — `.awwwards/captures/ref-agrumea.png`
- **Journey (3 tiras de 24 cuadros):**
  - Delta Cafés — `strip-ref-delta.png`
  - Agrumea Farm — `strip-ref-agrumea.png`
  - **Café Binocle** — https://www.cafebinocle.com/ (HM 21-abr-2026; se le quitó con `--remove` el popup de temporada `#bnc-holiday-pop`, sin pintar encima) — `strip-ref-binocle.png`. Sustituye a Millemann Wines en la ronda de journey porque su scroll virtual solo produjo 3 cuadros utilizables con `shoot.mjs --frames 24 --wheel auto` (fricción de la herramienta, no del sitio).

Capturas de referencia y packs de jurado: `.awwwards/captures/ref-*`, `.awwwards/captures/strip-ref-*`, `.awwwards/jury/` (ignorados por git).

## 13. Resultados del jurado, estado del gate y fricciones

**Estado final: `gate.py check ship` = BLOCKED** (salida literal más abajo). El build está completo,
verificado y con evidencia sobre el código congelado, pero las últimas rondas de jurado de hero y
journey quedaron en 3.º de 4 y se agotaron las 3 rondas permitidas por tipo; no se reabrió nada
(`--reopen` exige palabras del usuario y en one-shot no hay usuario).

### Rondas registradas (todas con `--reviewer subagent`)

| # | Ronda | Código | Ranking (mejor→peor) | Posición del build |
| --- | --- | --- | --- | --- |
| 1 | comps | — | C (La Lotería) > B (El Ticket) > A (La Báscula) | comp C aprobada |
| 2 | hero | `a2e708d1` | Millemann > Delta > **build** > Agrumea | 3/4 |
| 3 | journey | `a2e708d1` | Delta > **build** > Binocle > Agrumea | **2/4** (pasa) |
| 4 | hero | `dd342211` | Delta > **build** > Agrumea > Millemann | **2/4** (pasa) |
| 5 | journey | `dd342211` | Binocle > Delta > Agrumea > **build** | 4/4 |
| 6 | hero | `1cdef9b7` (final) | Millemann > Delta > **build** > Agrumea | 3/4 |
| 7 | journey | `1cdef9b7` (final) | Delta > Binocle > **build** > Agrumea | 3/4 |

- **Veredictos legibles:** `.awwwards/verdict-comps.json`, `verdict-hero.json`, `verdict-journey.json`, `verdict-hero-2.json`, `verdict-journey-2.json`, `verdict-hero-3.json`, `verdict-journey-3.json`.
- **Qué se corrigió entre rondas:** ronda 2 (código `dd342211`): se quitó el filtro de borde áspero de los titulares, se aplanaron las botellas a estilo de imprenta (sin brillos "foto"), se separó el sistema de cartas de antojo (banda de color + “Va con…”) del de botellas (banda tinta + tipo + precio), se limpiaron las botellas superpuestas y el sello del hero, se serenó el mantel y se agrandó la nota de muestra; en el recorrido se vistió la tabla de cantos, se estilizaron los campos del formulario y se variaron las cartas de botella. Ronda 3 (código `1cdef9b7`): se quitaron los sellos repetidos de las mesas y se variaron sus escenas (verde espejeada, mostaza con botellas al frente, menos paralaje, pasillo más corto), la tabla de cantos pasó de tabla a tiras de papel sobre panel rojo, el formulario tomó papel de ticket con etiquetas de papel y el pie se rehízo como mantel rojo con letra chica en tira de papel.
- **Lectura honesta del resultado:** el mismo hero fue 2/4 en la ronda 4 y 3/4 en la ronda 6 (solo cambió el estilo del enlace activo); el journey fue 2/4, 4/4 y 3/4 en tres revisiones. El jurado es ruidoso y los tres evaluadores castigan sobre todo la ilustración plana frente a fotografía/3D real de los sitios premiados, y la repetición de composición entre mesas. No se argumenta contra el veredicto: con el presupuesto de rondas agotado, ship queda bloqueado.
- **Evidencia sobre el código final `1cdef9b7`:** `nojs.png` (página completa 1440×7285 sin JS: hero, tabla de cantos, 4 mesas en columna, 6 botellas, mandado con nota de WhatsApp de muestra y pie) y `reduced.png` (tira de 12 cuadros con `prefers-reduced-motion`: sin pasillo horizontal, canto interactivo, mesas en columna). Ambas registradas con `gate.py evidence`.

**Salida literal de `gate.py check ship`:**

```
BLOCKED: ship
  - jury ranked the hero 3/4; it needs the top half (2 or better): stop and tell the user
  - jury ranked the journey 3/4; it needs the top half (2 or better): stop and tell the user
```

### Fricciones encontradas (no se tocaron los scripts del repo)

1. **`claude -p` con límite de 5 horas:** al iniciar la primera ronda de hero respondió “You've hit your 5-hour limit”. Todas las rondas se corrieron con un subagente fresco aislado que solo leyó las imágenes del pack copiado a una carpeta neutral fuera del repo (`/private/var/folders/.../T/opencode/jury-a*`, `jury-b*`, sin repo, sin `design.md`, sin `state.json`), devolvió el JSON de ref 15 con `context_seen` y se registró con `--reviewer subagent`. El prompt llevaba la instrucción de aislamiento estricto; aun así el subagente hereda el entorno de la sesión (en algunas rondas `context_seen` mencionó correo/usuario del sistema o rutas), y en dos veredictos de journey aparecieron detalles que no existen en el build (“La lista de espera”, “La Comida”), señal de ruido del revisor.
2. **`shoot.mjs --wait-ready` se cuelga en sitios de referencia** que no definen `window.__ready` (La Revoltosa, Delta, Agrumea, Millemann); se usó `--settle`.
3. **Millemann Wines (scroll virtual) solo produjo 3 cuadros** con `--frames 24 --wheel auto`; su tira se sustituyó por Café Binocle para journey (misma regla: HM 2026 Food & Drink vivo).
4. **La Revoltosa, Stone Groove y Pasqua** no dejan capturar su primer viewport en headless (muro de entrada / age gate que no responde / dominio en venta); se descartaron antes de fijar las referencias.
5. **Café Binocle** mostraba un popup de temporada; se quitó con `--remove "#bnc-holiday-pop, #shopify-section-sections--17636332044439__binocle_holiday_popup"` sin pintar encima.
6. **`gate.py` y `shoot.mjs` no se modificaron.** `generate_image` no se usó (reportado con credencial inválida por otro agente); todo el arte es SVG propio + texturas CC0.
7. **Ocupación del repo:** otros subagentes en paralelo trabajaban en `examples/oneshot-dashboard`, `examples/oneshot-saas` y modificaron `skills/awwwards-taste/scripts/gate.py`; este subagente solo escribió dentro de `examples/oneshot-vino/` y no hizo commits (los archivos de este ejemplo aparecen como rastreados/modificados en git por commits de otros agentes).

## 14. Kill list — lo que volvería genérico este build

1. Cambiar las cartas ilustradas por tarjetas blancas con foto de botella.
2. Quitar el sello y la caída de la carta: el canto se vuelve un selector + tarjeta de resultado.
3. Sustituir el hule rojo y los colores por mesa por una sección gris con acentos.
4. Hacer las 4 mesas con la misma composición espejeada.
5. Convertir el pasillo horizontal en una fila de cards con scroll-snap.
6. Poner el ticket como un panel de resumen genérico en vez de tira térmica.
7. Poner “eyebrows” tipo “MESA 01 —” o numeración decorativa.
8. Usar emoji, iconos de librería o un cursor personalizado.
9. Inventar reseñas, premios, “más de X clientes” o disponibilidad.
10. Dejar el formulario como demo que no genera mensaje real.
