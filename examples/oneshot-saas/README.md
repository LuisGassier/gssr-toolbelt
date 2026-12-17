# Cuadro Chico — ejemplo `oneshot-saas`

Sitio de demostración (one-shot, `boldness extreme`) para **Cuadro Chico**, un SaaS inventado para
radios comunitarias, indígenas y escolares de México: reloj de programación semanal, patrocinios
locales con menciones contadas, guiones/boletines y bitácora de transmisión.

> **Todo es de muestra.** La marca, Radio Huizache 92.5, sus locutores, patrocinadores, guiones,
> cifras, planes, precios y contacto son inventados y están etiquetados como demo en la UI. No es una
> oferta real. El sitio no tiene backend, cookies ni rastreadores.

## Cómo correr y construir

```bash
npm install
npm run dev        # http://localhost:4322
npm run build      # genera dist/
npm run preview    # sirve dist/ en http://localhost:4322 (servir desde la raíz del sitio)
```

Probado con Node 24, Vite 7 y Google Chrome headless (macOS).

## Qué hay dentro

Un recorrido de 8 actos sobre una misma pared de la estación. El elenco son **9 tiras de
programación** (360×64 px, con anverso de bloque y reverso de recibo) que se re-forman en cada acto:

| Acto | Pared | Qué pasa | UI real |
| --- | --- | --- | --- |
| 00 `#inicio` | ladrillo | Cartel serigrafiado "Tu radio, AL AIRE y en orden." + cartel rosa de patrocinador + tira 06:00 en la pared. | CTA "Arma tu reloj" / "Pedir prueba". |
| 01 `#dolor` | ladrillo de noche | El dolor: parrilla en Excel impresa, patrocinios a ciegas, guion en nota de voz, bitácora que no cuadra. | — |
| 02 `#reloj` | limón | Rueda de 24 h pintada; las tiras son los rayos de los bloques del día. | Pestañas de día (Lun–Sáb), lista de bloques, ficha con locutor/patrocinador/menciones; clic en tiras de la rueda. |
| 03 `#patrocinios` | rosa | Recibo térmico; las tiras se voltean a su reverso de recibo (menciones/mes, monto, estado). | Cotizador "Arma tu patrocinio" que agrega/cambia un patrocinador en el recibo y recalcula totales (localStorage); "Restaurar recibo de muestra". |
| 04 `#guiones` | cobalto | Fajo de guiones engrapados; las tiras son pestañas del índice del día. | 3 guiones de muestra con pestañas (teclado ←→/Home/End). |
| 05 `#bitácora` | noche | Sábana cuadriculada de la semana; tiras como pestañas superiores; sello "CUADRA". | Tabla accesible + descarga real de `bitacora-muestra.csv`. |
| 06 `#al-aire` | ladrillo con luz dorada | Momento firma: mural "AL AIRE", torre y las 9 tiras convertidas en ondas. | CTA a la boleta. |
| 07 `#planes` | crema | Tres boletas de plan ($0 / $349 / $799, precios de muestra). | Boleta de solicitud validada: errores concretos + resumen, carga, éxito con folio, localStorage, copiar, WhatsApp de muestra. |

**Modos diseñados**

- **Escritorio ≥1100 px sin reduced-motion:** recorrido con scroll nativo y secciones `sticky`; una
  capa fija (`#cast`, DOM + CSS 3D, sin WebGL ni canvas) mueve las 9 tiras entre formaciones.
- **Móvil/tablet <1100 px y `prefers-reduced-motion: reduce`:** las mismas secciones apiladas como
  paneles completos con sus visuales propios (sin pin ni cast); toda la UI funciona.
- **Sin JavaScript:** todo el contenido es HTML; la rueda trae la mañana del lunes dibujada, los 3
  guiones se muestran apilados, el recibo y la bitácora son DOM, el CSV es un archivo estático y la
  boleta muestra un aviso con contacto de muestra.

## Mapa de archivos

```
index.html                 HTML semántico de los 8 actos, pie, boleta y SVG estático de la rueda/torre
src/style.css              tokens, paredes, componentes, modo recorrido y modo apilado
src/main.js                entrada (CSS + init)
src/data.js                datos de muestra coherentes (shows, patrocinadores, guiones, bitácora, planes)
src/ui.js                  reloj, recibo + cotizador, pestañas de guion, boleta, menú talonario
src/journey.js             capa #cast, formaciones por acto, scroll → progreso, medición de slots
public/fonts/              Bowlby One, Karla Variable, Caveat Variable (woff2, OFL) + OFL.txt
public/tex/                ladrillo.jpg (Poly Haven red_brick_03, CC0), madera.jpg (Poly Haven plywood, CC0)
public/bitacora-muestra.csv reporte CSV de muestra (descarga real)
comps/                     NOTAS-DIRECCION.md y los 3 comps HTML (a/b/c) + fuentes/texturas copiadas
design.md                  contrato de diseño (mundo, tokens, chrome, actos, a11y, presupuestos, kill list)
.awwwards/                 estado de gates, comps PNG, capturas del build, veredictos JSON
```

## Real vs. muestra

- **Real / funcional:** el sitio, el recorrido, el reloj (días/bloques/ficha), el cotizador que
  reescribe el recibo y guarda en `localStorage`, las pestañas de guion, la descarga CSV, la boleta
  con validación/folio/almacenamiento local/copia/WhatsApp, el menú móvil con foco atrapado.
- **Muestra (inventado y etiquetado):** marca Cuadro Chico; Radio Huizache 92.5; Doña Cande, Tere,
  Chelo, Rosa, Kevin, Lupe y Beto; 7 patrocinadores y sus montos/menciones (40+12+40+8+20+12+32 = 164
  menciones; $5,230/mes, incluido $700 en canje); guiones; bitácora (98 h 40 min, 78 anuncios, 57
  contenidos); planes $0/$349/$799; tarifa de $30 por mención; contacto `+52 55 0000 0000` y
  `hola@cuadrochico.mx`; el enlace de WhatsApp apunta a un número inexistente de muestra y no envía
  nada hasta que la persona lo abre.
- **Assets:** fuentes OFL self-hosted; texturas CC0 de Poly Haven (reescaladas a 1200 px, JPEG q82);
  todo lo demás es HTML/CSS/SVG escrito para este ejemplo. Sin imágenes generadas por IA.

## Gates, jurado y verificación

- **Comps (one-shot):** jurado ciego con `claude -p` en carpeta neutral → **b > a > c**; aprueba el
  comp **b** ("Cartel de serigrafía engrudado en la pared de ladrillo"). `.awwwards/verdict-comps.json`.
- **Hero (código final):** ronda 7, revisor ciego en carpeta neutral fuera del repo (`--reviewer
  subagent`) → **build 1/4** (build > Sweet Tape > Monument > SERIOUS.BUSINESS).
  `.awwwards/verdict-hero-3.json`.
- **Journey (código final):** ronda 6, mismo esquema → **build 1/4** (build > Sweet Tape > Monument >
  SERIOUS.BUSINESS). `.awwwards/verdict-journey.json`.
- **Evidencias:** `nojs` (página completa sin JS, 1440 px) y `reduced` (filmstrip de 12 frames con
  `prefers-reduced-motion`), capturadas y revisadas sobre el mismo código.
- **`python3 ../../skills/awwwards-taste/scripts/gate.py check ship` → `OPEN: ship`.**

Notas de proceso (detalle en `design.md` §14): `claude -p` agotó su límite de 5 h durante la ronda
hero; las rondas restantes se corrieron con subagentes aislados que solo leyeron las imágenes del pack
copiadas a una carpeta neutral. La ronda hero 3 la produjo un revisor que describió sitios que no
estaban en las imágenes (ronda inválida). La ronda hero 5 (4/4) fue una lectura exploratoria de una
versión previa que no se registró; sus señalamientos se usaron para rehacer el hero (sangrado del
cartel, sin pila de tiras, un solo sello de demo, navegación más legible, torre más grande) y la
tercera ronda registrada (7) es la del código final.

Comprobaciones locales hechas con Chrome headless vía CDP (scripts fuera del repo):

- Sin overflow horizontal en 360, 390, 430, 768, 1024, 1280, 1440 y 1920 (arriba y al final); consola
  sin errores.
- axe-core: 0 violaciones en móvil 390 y en escritorio 1440 con `prefers-reduced-motion`. En modo
  recorrido axe marca falsos positivos de contraste porque las paredes viven en una capa fija de fondo
  detrás de secciones transparentes; los pares texto/fondo se calcularon aparte (texto blanco sobre
  rosa/cobalto en tono profundo, limón/papel sobre rosa profundo, tinta sobre limón/naranja/turquesa/
  morado/amarillo/verde).
- Teclado: skip link, cabecera, pestañas de día, bloques, pestañas de guion con flechas, cotizador,
  boleta (foco al resumen de errores y al éxito), menú móvil (Esc cierra y devuelve foco).
- Flujos probados: reloj (día/bloque/ficha), cotizador (3×4×4 = 48 menciones, $1,440; recibo pasa a
  8 patrocinadores, 212 menciones, $6,670; restaurar vuelve a 7/164/$5,230), pestañas de guion,
  boleta (3 errores → error de contacto → carga → éxito con folio → persistencia y restauración),
  descarga CSV (`bitacora-muestra.csv`, 565 bytes).
- Capturas: `hero.png` (1440×900), filmstrip `strip-build.png` (24 frames), `nojs.png`, `reduced.png`;
  referencias en `ref-*.png` y `strip-ref-*.png` (ignoradas por git, solo locales).

## Límites conocidos

- Los comps y el jurado son de una sola pasada; el jurado ciego es un modelo (ver `.awwwards/`).
  La ronda `hero` se revisó con un subagente aislado porque `claude -p` agotó su límite de 5 horas.
- El texto de las tiras en el acto "Al aire" es pequeño (0.74–0.8×) y funciona como textura/onda; el
  contenido legible está en el titular y en los actos anteriores.
- La boleta no envía nada a ningún servidor (por diseño): el folio y el guardado viven en
  `localStorage`; el enlace de WhatsApp usa un número de muestra.
- El sitio se sirve desde la raíz del dominio (`/fonts`, `/tex`); no está probado bajo subruta.
- En escritorio sin JavaScript, la sección de guiones apila los paneles con `<noscript>`, pero el
  tercer guion (Cocina de Casa) queda recortado por la altura del panel; en móvil sin JS se ven los tres.
- Tells abiertos del jurado final (no corregidos tras congelar el código para no invalidar veredictos):
  la tira 06:00 de la pared repite en micro-tipografía al patrocinador del cartel rosa; la cabecera
  mezcla contenedores; la torre repite arcos muy simétricos; el acto "Al aire" ocupa tres frames casi
  iguales en el filmstrip y los actos 3–5 comparten esqueleto (titular a la izquierda, hoja a la
  derecha).
- No se probó en Safari/Firefox reales ni con lector de pantalla; se verificó con Chrome + axe-core y
  recorrido de teclado.
