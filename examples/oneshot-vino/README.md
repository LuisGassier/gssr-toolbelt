# El Mandado · Cante su antojo (demo one-shot)

Sitio de muestra para una vinatería de mercado **inventada**: vino para la comida de todos los
días (tacos, quesadillas, carnitas, mariscos, birria, pozole). La marca, el mercado, la dirección,
el horario, los vinos, los precios, las porciones, los folios, el teléfono y el WhatsApp
(+52 55 0000 0000) son **datos de muestra** y así se etiquetan en la interfaz.

Hecho como prueba real del flujo `awwwards-taste` en modo one-shot (`--boldness extreme`): tres
comps, jurado ciego de comps (ganó **C · La Lotería**), `design.md`, build completo, rondas de
jurado de hero y journey contra sitios premiados 2026 y evidencia final.

## Cómo correr

```bash
npm install
npm run dev                 # http://127.0.0.1:4311 (regenera index.html y levanta Vite)
npm run build && npm run preview   # producción en dist/ (mismo puerto 4311)
node tools/qa.mjs http://127.0.0.1:4311/   # QA: overflow 360–1920, flujos, consola, reduced, sin JS
```

`index.html` se genera con `node tools/build-html.mjs` a partir de `src/page.html` + `src/art.js`
(las ilustraciones SVG quedan inline: el contenido se lee sin JavaScript). `npm run dev` y
`npm run build` ya lo regeneran.

## Qué hay

- **Hero “La lotería”**: mesa de hule rojo, 10 cartas ilustradas (6 antojos y 4 botellas con precio), sello ¡Lotería!, botellas físicas y CTA “Cante su carta”.
- **“El canto”** (interactivo firma): elija una carta, diga cuánto y la casa le canta la botella que le va: la carta de la botella cae, el sello golpea, el ticket imprime el porqué, el rendimiento y el total; se agrega al mandado. Debajo, **La tabla de cantos** (hoja impresa con las 6 reglas) también es el modo sin JavaScript.
- **“Las mesas”**: pasillo horizontal con scroll nativo (escritorio) por cuatro mesas de colores —rosa, verde, azul y mostaza—, cada una con su composición y sus botones para agregar; en móvil y con movimiento reducido son columna.
- **“Las seis botellas”**: cartas de botella con tipo, precio, “va con”, rendimiento y agregar.
- **“Armar el mandado”**: bolsa y lista con steppers y total (persistente en `localStorage`), formulario tipo ticket con validación, estado de carga y éxito; genera el mensaje y abre `wa.me/525500000000` (número de muestra, no recibe mensajes) + copiar mensaje.
- **Sin JS / movimiento reducido**: tabla de cantos estática, nota con WhatsApp de muestra, mesas en columna, sin animaciones; todo el contenido legible.

## Mapa de archivos

| Ruta | Qué es |
| --- | --- |
| `index.html` | página generada (SVG inline + JSON de datos de muestra) |
| `src/art.js` | ilustración SVG propia: 6 platos, 6 botellas, bolsa, limones, reverso de carta, báscula (comp A) |
| `src/page.html`, `src/style.css`, `src/main.js` | plantilla, estilos y lógica (canto, bolsa, mesas, formulario) |
| `tools/build-html.mjs` | ensambla `index.html` (art + datos) |
| `tools/qa.mjs`, `tools/snap.mjs` | QA funcional/overflow/consola y capturas con acciones |
| `comps/a.html`, `b.html`, `c.html` + `.awwwards/comps/` | las tres comps y sus capturas 1440×900 |
| `public/fonts/`, `public/tex/` | fuentes OFL self-hosted y texturas Poly Haven CC0 |
| `design.md` | mundo, tokens, actos, contratos, kill list, referencias y resultados |
| `.awwwards/` | `state.json`, veredictos JSON, capturas del build (`captures/`), comps; `jury/` y refs de terceros van en `.gitignore` |

## Real vs muestra

- **Real:** todo el código, la ilustración SVG, la tipografía (OFL), las texturas (Poly Haven CC0) y el funcionamiento (canto, bolsa persistente, validación, mensaje de WhatsApp).
- **Muestra:** “El Mandado”, “Mercado de la Explanada”, Pasillo 3, los seis vinos y sus etiquetas, precios, la regla de porciones, folios, horario y el número +52 55 0000 0000. Ningún pedido llega a un negocio real; no hay cookies ni rastreadores.

## Resultados

- **Comps:** 3 comps 1440×900 (`a` La Báscula, `b` El Ticket, `c` La Lotería); jurado ciego: **C > B > A**, aprobada C en one-shot.
- **Rondas de jurado (subagentes aislados con el pack en carpeta neutral; `claude -p` chocó con su límite de 5 horas):**
  - Hero: 3/4 → **2/4** → 3/4.
  - Journey: **2/4** → 4/4 → 3/4.
  - Se agotaron las 3 rondas por tipo (`MAX_ROUNDS=3`); el último código congelado quedó en 3.º de 4 en ambas rondas finales.
- **Evidencia final** sobre el mismo código: `nojs.png` (sin JS, página completa) y `reduced.png` (tira con movimiento reducido), registradas con `gate.py evidence`.
- **`gate.py check ship` (salida literal):**

```
BLOCKED: ship
  - jury ranked the hero 3/4; it needs the top half (2 or better): stop and tell the user
  - jury ranked the journey 3/4; it needs the top half (2 or better): stop and tell the user
```

No se maquilló el resultado: el sitio funciona, pasa QA propio y evidencia, pero el jurado final no lo puso en la mitad superior y ya no había rondas disponibles sin palabras del usuario. Detalle completo en `design.md` §13 y en `.awwwards/verdict-*.json`.

## Límites conocidos

- No hay fotos reales del puesto ni de los vinos: la dirección de arte es ilustración de imprenta popular hecha en SVG; el jurado lo compara contra sitios con fotografía/3D reales.
- El enlace de WhatsApp apunta a un número de muestra; en producción habría que cambiarlo y decidir si se sube el catálogo real.
- El pasillo horizontal solo se activa en escritorio (≥960 px) con JS y sin `prefers-reduced-motion`; en el resto es columna.
- `localStorage` guarda solo la bolsa; si el navegador lo bloquea, la bolsa vive en la sesión.
- Las capturas de referencia y los packs de jurado no se versionan (`.gitignore`); los veredictos y capturas del build sí.
- `prueba de flujo`: la compuerta `ship` queda bloqueada por el resultado de las rondas finales de jurado (ver arriba), no por falta de evidencia.
