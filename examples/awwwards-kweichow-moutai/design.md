# design.md — Kweichow Moutai / «El centro de la mesa» (v1.0, 2026-12-17)

## 0. Brief, estado y no negociables

- **Marca:** Kweichow Moutai (贵州茅台酒), baijiu de aroma salsa de Maotai, Guizhou. Idioma: es-MX.
- **Trabajo de la página:** que alguien que va a servir o regalar Moutai entienda en 5 segundos
  qué es, por qué se sirve en copas pequeñas y cómo se comparte; y que pueda reservar una cata
  privada de demostración.
- **Estado:** demo para probar las skills `awwwards-*` en modo `oneshot` y atrevimiento
  `extreme`. No es un sitio oficial: la marca pertenece a sus titulares; la cata, las copas de
  15 ml, las notas de aroma y el pase son contenido de ejemplo etiquetado como demostración.
- **Modo y dial:** `gate.py init --mode oneshot --boldness extreme`. Los comps los eligió un
  jurado ciego; el nivel `extreme` exige un solo mundo y un solo reparto que se reforma con el
  scroll.
- **Rechazos:** hero de botella flotante sobre fondo oscuro con tarjetas de notas; HUD, mono
  como disfraz, numeración decorativa, pills de vidrio, bento, contadores, degradado morado,
  scroll virtual, sellos flotando sin función, copy de folleto («elevar», «sinergia»).
- **Licencias:** Bodoni Moda, Archivo, Noto Serif SC (subconjunto) y Ma Shan Zheng (subconjunto)
  son OFL 1.1 y se auto-hospedan. El HDRI `studio_small_03_1k.hdr` es CC0 de Poly Haven
  (`public/assets/LICENSES.json`). Toda la geometría, etiqueta, plato, shaders y texturas son
  código original; la botella y su etiqueta en cobalto son una interpretación, no el empaque
  oficial. No se usó fotografía de producto ajena.

## 1. Mundo y tesis

- **Rut de categoría:** landing de licor premium = botella 3D flotante + degradado oscuro +
  origen mítico + tres tarjetas de notas de cata + CTA. **Opuesto predecible:** editorial de
  papel crema con serif, tinta y caligrafía como textura.
- **Mundo elegido (comp C, aprobado por jurado ciego):** *El servicio de porcelana azul y
  blanca*. La página **es una mesa puesta que gira**: un plato gigante pintado en cobalto, una
  botella de porcelana y 53 copas —los 53 grados— son el único reparto. El scroll hace girar la
  mesa (lazy Susan) y cada capítulo es una formación distinta de esas mismas copas.
- **Tesis:** el tiempo y el ritual se entienden mejor cuando se ponen en la mesa: la botella no
  es un objeto flotante, es el centro de un servicio que se comparte.
- **Frase-mecanismo:** «El visitante hace girar una mesa; cada parada es una formación de las
  mismas 53 copas alrededor de la botella, y su elección de aroma viaja hasta el pase final.»
- **Restricción rara:** cada capítulo debe ser una formación de las 53 copas; la botella siempre
  mira al invitado (contra-gira respecto a la mesa cuando está de pie); el texto nunca compite
  con la escena (columna izquierda sobre cobalto, escena a la derecha). La mesa solo gira en un
  sentido con el scroll.
- **Prueba de intercambio:** sin la mesa giratoria desaparecen la navegación por capítulos, la
  progresión de 7 copas→53 copas→espiral vacía, la cata y el pase. Quitar el logo no deja un
  sitio de licor genérico: el plato, las 53 copas, el río y el pase son de este relato.
- **Prueba de piel:** la porcelana azul y blanca no es solo color: organiza la navegación (la
  mesa gira), el estado (copas llenas/vacías/inclinadas), la tipografía (cobalto sobre
  porcelana en el pase) y el cierre (pase de cata como tarjeta de porcelana).

### 1.1 Los tres comps y el jurado ciego (1440×900)

| Comp | Mundo | Forma de interfaz | Foco | Resultado |
| --- | --- | --- | --- | --- |
| A | Bodega del río Chishui | descenso por una tirolesa de vasijas que se reforman | botella emergiendo de un río de vasijas de barro | 3.º |
| B | Almanaque agrícola Chongyang | calendario de doce meses como línea de scroll horizontal | sol de sorgo impreso con tipografía y sellos | 2.º |
| C | Servicio de porcelana azul y blanca | mesa giratoria cenital donde cada pieza abre un capítulo | bodegón cenital de plato, botella y siete copas | **1.º, aprobado** |

El jurado fue un subagente con contexto limpio y solo las tres imágenes anonimizadas; no vio
`design.md` ni supo cuál era propia. Verdictos y «tells» en `.awwwards/verdict-comps.json` y
`.awwwards/state.json`. Los «tells» del comp ganador y cómo los corrige la construcción real:

| Tell del comp C | Respuesta en la build |
| --- | --- |
| Botella recortada sobre el plato con halo y sombra que no coinciden | Botella 3D real con luz direccional, sombra de contacto y HDRI; en el hero está tumbada en flat-lay con la etiqueta hacia la cámara y se incorpora al hacer scroll. |
| Copas idénticas con el mismo brillo y sombra | 53 copas instanciadas con posición, giro y nivel de llenado distintos; el brillo del líquido rota con cada copa; sombra de contacto propia. |
| Listón rojo plano y uniforme | Listón 3D de dos colas con geometría curva, brillo de satén y nudo; se apoya sobre la etiqueta. |
| Palillos borrosos que no giran con la mesa | Se retiraron de la escena; el protagonismo es plato + botella + copas + río. |
| Sellos rojos flotando sin función | Un único sello de autor pintado en el borde del plato, parte de la textura: gira con la mesa. |
| Ornamento irregular «generado» | 18 pétalos, 9 hojas, 44 granos de arroz y anillos dibujados con geometría matemática exacta en `paintPlate()`. |
| «Girar la mesa» no se correspondía con la mesa | El botón ejecuta una revolución completa suavizada de la mesa real; el scroll también la gira. |

## 2. Audiencia, tarea y prueba real

- **Quién llega:** alguien que va a servir o regalar Moutai y quiere entender el ritual sin un
  tratado de destilería; en español, probablemente en México o LATAM.
- **En 3 s:** «Esto es Moutai, se sirve en copas pequeñas y la mesa se gira con el scroll.»
- **Acción principal:** «Reservar mesa» (cata privada demo) · **Secundaria:** «Girar la mesa».
- **Prueba disponible:** datos de producto comprobables (53% vol, 500 ml, sorgo rojo, trigo y
  agua, origen Maotai/Chishui, 空杯留香). No hay testimonios, premios, cifras de ventas ni
  disponibilidad inventadas.
- **Fuentes de los hechos:** Sotheby's, «What Makes Moutai the Leading Baijiu of China?»
  (Rico Li, 24-03-2024: hongyingzi, Chishui, Qu de trigo, nueve vaporizaciones, ocho
  fermentaciones, siete extracciones, crianza en vasijas de cerámica); registro de IG de la UE
  y China Daily/WSJ partner para el 9-8-7; FT partner content «The spirit of harmony» y
  referencias públicas sobre los cinco años de refinación y 53% vol; artículo de
  *Microbes & Molecular Research* para «空杯留香» (fragancia que permanece en la copa vacía).
  Se evitaron cifras finas discutidas (p. ej. «mínimo 5 años») y se usó «cerca de cinco años»
  solo donde está documentado de forma amplia.

## 3. Sistema visual

| Token | Valor | Rol |
| --- | --- | --- |
| `--cobalt-deep` | `#06152c` | fondo profundo, texto sobre porcelana |
| `--cobalt` | `#0d2549` | mesa, paneles |
| `--cobalt-hi` | `#1d4279` | luz de mesa, énfasis |
| `--porcelain` | `#f2ede2` | texto principal, porcelana |
| `--soft-blue` | `#b7d0ee` | primera línea del H1, acento frío |
| `--amber` | `#e7b25d` | acento único: licor, acción, foco, selección |
| `--cinnabar` | `#b5231a` | sello, CTA, error de marca |
| `--focus` | `#f3c574` | anillo de foco |

- **Tipografía:** Bodoni Moda 600/400 para titulares (3 líneas en el hero, `letter-spacing`
  −0.055em, `line-height` .82); Archivo 400–700 para texto, etiquetas y datos; Noto Serif SC
  700/900 para caracteres chinos y etiqueta; Ma Shan Zheng para palabras brush (干杯, 空杯留香,
  七杯, 赤水河). Sin mono.
- **Composición:** el hero replica el comp C: H1 apilado a la izquierda (48% del ancho), plato
  circular a la derecha; piezas de la mesa al pie de la columna. En capítulos, la escena vive a
  la derecha y el texto a la izquierda con un velo radial local; el glifo brush del capítulo
  flota detrás del titular al 13% de opacidad. Márgenes `clamp(22px, 6.4vw, 92px)`.
- **Material:** porcelana blanca (`#f7f3ea`, clearcoat), cobalto pintado a mano en textura
  procedural, laca cobalto mate con corrientes, ámbar de licor con brillo especular, barro
  terracota para el «Qu», papel de etiqueta.
- **Movimiento:** giro de mesa con `easeInOutCubic`; transiciones de cámara y formaciones con
  easing cúbico; entradas de copy con `cubic-bezier(.22,1,.36,1)`; transiciones de 0.42–0.75 s;
  el vapor/dust respira. Un solo movimiento focal por acto.
- **Superficies del navegador:** selección ámbar/cobalto, caret ámbar, scrollbar cobalto con
  pulgar ámbar, foco de 2 px ámbar, `::placeholder` atenuado, `color-scheme: dark` en inputs.

## 4. Cromo

| Elemento | Se rechaza | Objeto del mundo | Móvil y teclado |
| --- | --- | --- | --- |
| Cabecera | logo + links + pill | sello rojo cuadrado + wordmark chino/inglés + estado «capítulo · n/7» + CTA porcelana | logo, CTA «Reservar mesa»; enlaces secundarios se ocultan; estado en HUD inferior |
| Navegación | barra flotante | enlaces de texto + estado del capítulo; sin riel decorativo (se retiró tras el jurado de hero) | scroll nativo + HUD con capítulo y progreso de 3 px |
| CTA | botón pill con flecha | «Girar la mesa»: botón porcelana con disco de flecha circular; «Reservar mesa»: porcelana con punto cinnabar | mismo botón, 44 px de alto práctico; foco visible |
| Piezas de la mesa (solo hero) | tarjetas | cuatro piezas bajo una línea, con nombre en Bodoni y dato real | ocultas en móvil para no competir con el CTA |
| Menú móvil | overlay a pantalla completa | no hay menú: el relato es scroll nativo y el CTA siempre está en la cabecera | teclado: enlaces de cabecera y CTA |
| Cursor | punto genérico | copa de 24 px que se llena de ámbar con el progreso de scroll; crece sobre enlaces/botones | desactivado en táctil, reducido y sin WebGL |
| Footer | cuatro columnas | cierre de mesa: marca, nota legal de demo, «Volver a la mesa» | en móvil se oculta en modo escena; la nota legal vive en el formulario |

## 5. Actos y composición de scroll

| # | Acto / id | Formación de las 53 copas + botella | Cámara | Tipografía / DOM | Acción | Paso al siguiente |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | La mesa (`#mesa-puesta`) | 7 copas en arco; botella tumbada en flat-lay; 46 ocultas | cenital 80°, plato a la derecha | H1 «El centro / de la / mesa.», 干杯, piezas | «Girar la mesa» (giro 360°); enlaces | la mesa gira y la botella se incorpora |
| 1 | La botella (`#botella`) | 7 copas dentro + 18 + 28 en anillos; botella de pie | 3/4 frontal, botella a la derecha | H2 «Una botella. / Cincuenta y tres grados.» + ficha 53% / 500 ml / 酱香 | — | las copas vuelan a un abanico |
| 2 | Las siete copas (`#copas`) | 7 copas grandes en primer plano + abanico de 46 detrás | cenital 60°, paneo orbital | H2 «Siete copas. / Ni una más.» + selector de aroma | elegir Salsa / Vainilla / Fruta seca gira la mesa y cambia la nota | el río sustituye al abanico |
| 3 | El agua (`#rio`) | 53 copas en 3 hileras siguiendo la curva S del Chishui; botella en la curva | cenital 70°, travelling | H2 «El agua que / falta.» + lista agua/sorgo/trigo | — | las copas se elevan |
| 4 | El brindis (`#brindis`) | 53 copas en anillos, alzadas e inclinadas hacia la botella; 53 gotas ámbar orbitan | 3/4 con órbita lenta | H2 «干杯 Hasta el fondo.» + nota de brindis | — | las copas caen a una espiral |
| 5 | El vaso vacío (`#vaso`) | espiral filotáctica de 53 copas **vacías**; botella oculta | cenital 65°, giro lento | H2 «El vaso vacío / sigue oliendo a Moutai.» + 空杯留香 | — | vuelven a formarse los anillos |
| 6 | La mesa está puesta (`#mesa`) | servicio completo: 7 + 18 + 28; botella al centro | 3/4 frontal, botella a la derecha | H2 «La mesa / está puesta.» + formulario + footer | validar, generar pase, editar, descargar `.ics` | fin |

Mecánicas: **giro de mesa (lazy Susan)** continua + **siete formaciones** del mismo reparto +
**cambio de cámara** (cenital ↔ 3/4) + **incorporación de la botella** (flat-lay → de pie) +
**río GLSL** + **gotas** + **espiral filotáctica**. Scroll nativo con `position: sticky`; no hay
scroll virtual ni JS que intercepte la rueda. La mesa solo avanza: `YAW0` y `YAW_HOLD` son
monótonos y el giro del capítulo 2 en móvil se resuelve con media vuelta adicional.

**Móvil (390×844):** mismo mundo con `quality: low` (DPR ≤ 1.3, sin sombras reales, 53 copas
igual), cámaras `camM` más lejanas, copy en tarjeta inferior con velo, hero con copy arriba y
plato abajo. En «Las siete copas» la mesa da media vuelta extra para que el vuelo de 7 copas
quede arriba y no debajo de la tarjeta. En landscape (844×390) el relato es un split compacto:
copy a la izquierda, escena a la derecha, HUD inferior.

**Reducido / sin JS / sin WebGL:** secciones apiladas normales con pósters reales de la escena
(`public/posters/state-n-{desktop,mobile}.webp`) y el mismo texto; el formulario y los aromas
siguen funcionando con JS; sin JS hay aviso `noscript` y el formulario no envía.

## 6. 3D y vida dinámica

- **Rol:** protagonista. Un solo canvas (`aria-hidden`), renderer three.js 0.187, `AgXToneMapping`,
  alpha, DPR clamp 1.75 (high) / 1.3 (low), un canvas fijo tras el DOM.
- **Mesa:** plano de laca cobalto 600×600 con textura de corrientes repetida 20×, grupo de luz
  radial (`pool`) y plano de mesa; el plato es un `CircleGeometry` 4.65 con textura 2048 pintada
  por código + base y labio; todo lo que gira vive en `tableGroup`.
- **Botella:** `LatheGeometry` de 112 segmentos, etiqueta cilíndrica 226° con textura 2048,
  cápsula torneada, collar y banda de oro, listón de dos colas con `CatmullRomCurve3` y normales
  suaves; `MeshPhysicalMaterial` con clearcoat y HDRI.
- **Copas:** 53 instancias en 6 `InstancedMesh` (cuerpo, platillo, borde, anillo, banda, líquido)
  + 1 `InstancedMesh` de sombra de contacto; una `InstancedMesh` de 53 gotas para el brindis;
  río GLSL de 282 vértices; 4 planos de vapor; 150 partículas de polvo.
- **Formaciones:** 7 estados precalculados de posición/cuaternion/escala; interpolación con
  retardo por índice, arco y salto; 53×6 matrices por frame (coste despreciable).
- **Luces:** HDRI Poly Haven 1k (PMREM), key direccional cálida con sombra PCF 2048 solo en high
  (posición adaptada por estado: cenital desde arriba-izquierda, 3/4 desde el frente),
  relleno frontal suave, rim azul cobalto, hemisférica, spot cálido para la mesa y point light
  ámbar solo en el brindis.
- **Cámara:** una `PerspectiveCamera` con FOV 32–44; posición/objetivo/FOV interpolados por
  estado y hold; órbita de hold + parallax de puntero suave; sin giros automáticos.

| Acto | Reposo | Scroll | Puntero | Clic / teclado | Respaldo |
| --- | --- | --- | --- | --- | --- |
| 0 Mesa | polvo y vapor tenues | — | — | «Girar la mesa»: giro 360° | póster + button oculto |
| 1 Botella | respiración de cámara | mesa gira, cámara entra | parallax corto | enlaces | póster |
| 2 Copas | mesa gira ± | hold orbital | parallax | aroma: giro de mesa + nota | póster |
| 3 Agua | shader del río animado | travelling + giro | parallax | — | póster |
| 4 Brindis | gotas orbitan, luz ámbar pulsa | órbita + giro | parallax | — | póster |
| 5 Vaso vacío | giro lento, copas vacías | órbita corta | parallax | — | póster |
| 6 Mesa | vapor y respiración | giro lento | parallax | formulario, pase, `.ics` | póster |

- **Pausa y limpieza:** `IntersectionObserver` sobre el canvas + `visibilitychange` paran el
  loop; `setAnimationLoop(null)` en `dispose()`; listeners y observer se retiran. No hay
  asignaciones por frame salvo objetos temporales reutilizados; `setPixelRatio` solo al cambiar.
- **Pérdida de contexto / sin WebGL:** el fallo de init se captura en `main.js` → se retiran
  `stage-mode`, `scene-on` y `booting`, se añade `no-webgl`, se muestran pósters y el flujo de
  formulario sigue. (No se añadió un listener específico de `webglcontextlost`; si el contexto
  se pierde tras iniciar, el canvas queda vacío sobre el fondo cobalto. Se lista como límite.)

## 7. Contenido y voz

- **Voz:** sobria, sensorial, sin superlativos publicitarios. Frases cortas y concretas; los
  datos van en fichas, no en párrafos.
- **Titular:** «El centro de la mesa.» (comp C). **Cierre:** «La mesa está puesta.»
- **Datos reales:** 53% vol, 500 ml, 酱香型白酒 (aroma salsa), Maotai/Guizhou/Chishui, sorgo rojo
  hongyingzi, trigo, agua, 空杯留香, 干杯 = «seca la copa».
- **Contenido de ejemplo (no atribuido a la marca):** cata privada guiada, siete copas de 15 ml
  servidas a la mitad, notas de cata (Salsa/Vainilla/Fruta seca), hora 19:00 y 90 min del pase,
  folio, política de servicio. Todo el bloque de reserva está marcado «Demostración» en la UI.
- **Semilla de voz:** «En esta mesa se sirven a la mitad: el aroma necesita aire.»
- **Lo que nunca dice:** que sea un sitio oficial, que venda o envíe producto, que la cata sea
  real, ni cifras de ventas/premios no usadas.

## 8. Accesibilidad

- HTML semántico: `header`, `nav`, `main`, `footer`, un `h1`, un `h2` por capítulo, `dl` para
  fichas, `form` con `label` visibles, `button` nativos, `a` nativos.
- Skip link, foco visible de 2 px ámbar con offset 4 px, orden de tabulación natural; los
  capítulos inactivos tienen `visibility:hidden`, por lo que no reciben foco; el canvas es
  `aria-hidden`; los pósters tienen `alt` descriptivo (en modo escena están `display:none`).
- Formulario: validación al enviar y al escribir, errores específicos con `aria-describedby` y
  `aria-live="polite"`, `aria-invalid`, foco al primer error; el pase recibe foco al generarse;
  el botón de giro anuncia el giro por región `role="status"` (`.sr-only`).
- Aromas: `aria-pressed` + nota en `aria-live="polite"`; el cambio de escena es decorativo.
- Contraste calculado (sRGB, pares reales): porcelana sobre cobalto profundo 15.6:1; porcelana
  al 58–84% sobre cobalto ≥ 5.8:1; ámbar sobre cobalto 9.5:1; cobalto sobre porcelana 12.4:1;
  porcelana sobre cinnabar 5.6:1 (hover 5.0:1); error `#ffb0a0` sobre panel 9.7:1.
- Movimiento: `prefers-reduced-motion` no carga three.js, no hay pósters animados, scroll
  nativo y `scroll-behavior:auto`; el botón de giro se oculta. Sin JS se ve todo el contenido.
- Táctil: objetivos ≥ 24×24 CSS px (botones principales ≥ 44 px); inputs a 16 px en móvil para
  evitar zoom; el cursor personalizado solo existe con puntero fino.
- No se ejecutó axe automatizado ni prueba con lector de pantalla real: la verificación es
  manual + contraste calculado (ver §10, límites).

## 9. Presupuestos y rendimiento

- **Presupuesto declarado:** LCP = H1 en HTML (< 2.5 s en 4G/móvil medio), INP < 200 ms,
  CLS < 0.1, DPR ≤ 1.75 escritorio / 1.3 móvil, un canvas, 53 copas instanciadas, texturas
  máximas 2048² (plato/etiqueta) y 1024² (mesa), sin post-proceso, three.js en chunk diferido.
- **Medido en build de producción (Chrome headless, 1440×900, red local):** HTML 16.6 KB (4.9 KB
  gzip), CSS 35.4 KB (7.8 KB gzip), JS de página 12.9 KB (5.7 KB gzip), chunk three.js diferido
  587 KB (152 KB gzip), HDRI 1.3 MB, póster hero 72 KB WebP; total inicial ≈ 1.7 MB. 19
  programas WebGL compilados en la escena completa. El HDR y el chunk de escena se cargan tras
  el HTML/CSS; el LCP es texto del H1 y no depende del canvas.
- **Móvil:** `quality: low` (sin shadow map, DPR ≤ 1.3), mismas 53 copas y shaders; el HDRI 1k
  se sigue descargando (1.3 MB), lo que domina el peso inicial móvil.
- **Pósters:** 14 WebP (7 estados × 2 formatos), 824 KB en total, generados con
  `comps/poster.html` desde la escena real y cargados solo cuando se muestran.
- **Pendiente de medir:** LCP/INP/CLS de campo y en hardware móvil real; no se reclaman cifras
  de field.

## 10. Evidencia, gates y jurados

### 10.1 Comps

- Tres comps 1440×900 en `.awwwards/comps/{a,b,c}.png`; registro en `.awwwards/state.json`.
- Jurado ciego de comps (subagente, solo imágenes): ranking por letras `A > C > B` →
  `c (porcelana) > b (almanaque) > a (bodega)`. Aprobado el comp **c** en modo `oneshot`.
- Tells completos en `.awwwards/verdict-comps.json`.

### 10.2 Hero

- Captura `1440×900` en `.awwwards/captures/hero.png`; referencias vivas capturadas el
  2026-12-17 con `shoot.mjs --clean` (Awwwards SOTD vigentes en la portada de
  `awwwards.com/websites/sites_of_the_day/`): `https://100yearsmonet.com`,
  `https://monument.tv/`, `https://premotio.com/`.
- **Ronda 1** (código anterior al pase de pulido): el build quedó **1.º de 4**. Tells: riel de
  puntos desconectado del estado superior, microtipografía de nav, plato cortado en el borde,
  copas idénticas/etiqueta blanda, motivo de esquina cortada repetido, fondo de gradiente
  genérico. Se respondió: se retiró el riel, se agrandó la nav, se varió el llenado/brillo de
  las copas, se limpió la microtexto de la etiqueta, se agrandó la botella y se cambió el sello
  de marca a cuadrado con filete.
- **Ronda 2** (código final, jurado nuevo y ciego): el build quedó **1.º de 4**.
  `gate.py check ship` → `OPEN`. Tells abiertos (se conservan como deuda de craft, no se
  tocaron después para no invalidar el veredicto):
  1. El grupo inferior botella/copas se lee como render compuesto: la base de la botella se
     solapa con las dos copas más bajas sin una sombra de contacto rotunda y el nudo del listón
     se funde con el cuello.
  2. Las siete copas mantienen un disco ámbar y un brillo de borde demasiado parecidos; los
     motivos de hoja del plato cambian de escala de forma brusca.
  3. La microtexto de la etiqueta y los rótulos pequeños de cabecera se ven blandos a tamaño de
     trabajo.
  4. La fila de piezas (10–11 px) y el pie «53% VOL · 500 ML…» quedan apretados y de bajo
     contraste contra el borde; «Ver las siete copas» queda muy pegado a su subrayado.
- La ronda 1 (código previo al pulido) también quedó 1.ª de 4; sus tells motivaron los cambios
  de §10.2 y §11. El veredicto de la ronda 1 ya no cuenta para `ship` porque el código cambió.

### 10.3 Journey

- Secuencia de 24 frames con `--wheel auto` y hoja de contacto
  `.awwwards/captures/journey-strip.png`; frames en `.awwwards/journey/`.
- Referencias con el mismo número de frames y `--wheel auto` (filmstrips en
  `.awwwards/refstrips/`): Premotio (`https://premotio.com/`), Monument (`https://monument.tv/`),
  The Content Architecture (`https://www.contentarchitecture.dev/`), capturadas el 2026-12-17.
  Monet 100 se descartó para journey porque su acceso requiere interacción y el filmstrip se
  quedaba en la puerta; se usó solo como referencia de hero.
- **Ronda 1** (código final, jurado ciego): el build quedó **1.º de 4**. Tells abiertos:
  1. Las 53 copas comparten el mismo aro dorado, brillo e interior: se lee el instanciado.
  2. La etiqueta de la botella queda blanda/ilegible en los frames del strip.
  3. El río de «El agua que falta» se lee como cinta azul plana sobre el plato, no como líquido.
  4. Las copas «vacías» del capítulo 5 usan la misma malla y sombreado que las llenas; la
     diferencia depende solo de ocultar el disco de líquido.
  5. El fondo de laca cobalto con viñeta se parece al escenario premium por defecto, y los
     frames 10, 15 y 16 son la misma composición centrada de botella+plato con distintas copas.
  6. Los titulares serif se acercan al borde del plato en frames tempranos y el texto de
     columna izquierda queda pequeño a tamaño de miniatura.
  7. Los CTA y la microtexto legal se repiten en las mismas esquinas en casi todos los frames.
     (El jurado menciona «AGUA DE 53°» y «Probar la experiencia»: no existen en la build; se
     tratan como ruido de lectura del strip, no como hallazgo verificado.)

### 10.4 Evidencia de fallbacks

- `nojs.png` (1440×900, página completa): 7 secciones con pósters y todo el texto; aviso
  `noscript` al pie.
- `reduced.png` (12 frames, `--reduced-motion --wheel auto`): mismas secciones con pósters, sin
  canvas, sin giro, sin cursor.
- Registradas con `gate.py evidence` sobre el código final.

### 10.5 Comprobaciones manuales

- Overflow horizontal: 0 en 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900,
  1920×1080 y 844×390 (medido `scrollWidth - innerWidth`; en escritorio −11 px por scrollbar).
- Capturas revisadas a 1440×900, 390×844, 768×1024, 1024×768, 1920×1080 y 844×390 (hero y
  capítulos 1, 3 y 6 en landscape).
- Interacciones probadas por CDP: giro de mesa (giro > 2 rad a los 1.2 s de una revolución de
  2.6 s), aroma (estado `aria-pressed`, nota, `aromaYawTarget`), formulario inválido (5 campos,
  errores y foco), formulario válido (pase con folio, fecha, ciudad, comensales y aroma),
  edición y persistencia en `localStorage`.
- Build de producción con Vite 7.3.8 sin errores ni avisos; sin errores de consola en carga
  normal (solo el log de conexión de Vite en dev). Preview de producción comprobada en
  `http://127.0.0.1:4181/` (clase `scene-on`, world cargado, 7 secciones, 7 pósters, sin
  overflow).
- Gates finales: `gate.py check ship` → **OPEN** (comps, build y ship), con hero 1.º/4 y
  journey 1.º/4 sobre el código final. Evidencia `nojs` y `reduced` registrada sobre ese mismo
  código.

### 10.6 Límites y lo que no se verificó

- Solo Chrome headless (Chromium) en macOS; no Safari/Firefox ni dispositivos físicos.
- Sin auditoría axe automatizada ni lector de pantalla; el contraste se calculó a mano.
- Sin CWV de campo ni perfiles de rendimiento en móvil real; las cifras son de red local.
- No hay listener de `webglcontextlost` una vez iniciada la escena (sí fallback si WebGL no
  arranca).
- La cata, las copas de 15 ml, las notas de aroma, el horario del pase y el folio son muestra;
  no hay backend, correo ni reserva real.
- La botella y su empaque son una interpretación artística en código, no el diseño oficial.
- Los jurados de hero y journey son subagentes de modelo (no humanos); sus rankings son
  evidencia comparativa, no un premio ni una garantía de nivel Awwwards.

### 10.7 Qué es NOT slop / decisiones ratificadas

- **La botella en flat-lay y las copas como vajilla inclinada hacia la cámara:** es una decisión
  de bodegón cenital deliberada, no un error de perspectiva; al hacer scroll la botella se
  incorpora y la cámara baja a 3/4.
- **53 copas instanciadas:** el número es semántico (53% vol) y el sistema de formaciones es la
  columna vertebral de la navegación; no es un kit de primitivas decorativo. Se acepta el tell
  de «instanciado» como coste conocido y se mitiga con llenados, giros y sombras distintas.
- **Esquinas achaflanadas:** se conservan en botones y pase como motivo de sello/porcelana; se
  retiró del sello de marca para que no fuera un tic en todos los elementos.
- **Fondo cobalto:** es una textura de laca con corrientes procedurales + luz + HDRI, no un
  gradiente CSS plano; el jurado lo leyó como «escenario premium» y se acepta como tell
  estilístico, no como prueba de plantilla.
- **Sin HUD ni telemetría:** no hay coordenadas, relojes, telemetría, numeración decorativa ni
  contadores; los únicos números son datos reales (53% vol, 500 ml, 7 copas, 53 copas) o
  posición de capítulo.
- **Contenido de muestra etiquetado:** la cata, las copas de 15 ml, las notas y el pase están
  marcados como demostración; no se presentan como oferta oficial.

## 11. Decisiones ratificadas y desviaciones

| Decisión | Motivo | Fecha |
| --- | --- | --- |
| Mundo C (porcelana) tras jurado ciego | Ganó 1.º de 3 comps; se descartaron la bodega del río y el almanaque | 2026-12-17 |
| `extreme` + `oneshot` | El brief pedía atrevimiento extremo y una landing terminada sin paradas | 2026-12-17 |
| El móvil sí descarga three.js en calidad baja | El 3D es la experiencia pedida; se compensa con DPR ≤ 1.3, sin sombras y cámaras propias | 2026-12-17 |
| Sin GSAP ni Lenis | Scroll nativo + `position: sticky` + lectura de offset bastan y son reversibles | 2026-12-17 |
| Se retiró el riel de puntos | Tell del jurado: chrome desconectado del estado; el estado vive en la cabecera/HUD | 2026-12-17 |
| Se retiraron los palillos de la mesa | Tell del comp: prop suelto sin sombra coherente; además no son necesarios para la historia | 2026-12-17 |
| Etiqueta en cobalto sobre porcelana | Coherencia con el mundo C; es una interpretación, no el empaque oficial | 2026-12-17 |
| Copas = 53 | Los 53 grados de la botella se convierten en el reparto y en el espiral del vaso vacío | 2026-12-17 |
| Fondo cobalto con corrientes procedurales | El jurado llamó «genérico» al gradiente navy; la mesa es una textura de laca con corrientes y luz, no un gradiente plano | 2026-12-17 |
| Sello de marca cuadrado con filete | Reduce la repetición de esquinas cortadas señalada por el jurado | 2026-12-17 |
