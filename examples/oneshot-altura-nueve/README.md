# Altura Nueve · El patio (demo one-shot)

Sitio de muestra para un tostador inventado de Coatepec. La marca, los precios, el número de
WhatsApp (+52 000 000 0000) y los datos son de muestra.

```bash
npm install
npm run dev        # desarrollo
npm run build && npm run preview   # producción en dist/
```

- `index.html`: todo el texto (se lee sin JavaScript ni WebGL).
- `src/beans.js`: renderer WebGL2 (granos, pisos, rastrillo, tambor, grano macro).
- `src/formations.js`: dónde se para el café en cada capítulo.
- `src/main.js`: scroll → formación, cortes, cursor-rastrillo, navegación.
- `comps/`: las tres comps (`a`, `b`, `c`); `.awwwards/`: estado de los gates, veredictos y capturas.
- `design.md`: dirección y storyboard.

Las capturas de sitios de referencia (`.awwwards/jury/`, `captures/ref-*`) y las texturas grandes de
las comps están en `.gitignore`. Sin ellas, las comps no se vuelven a renderizar, pero sus PNG están
en `.awwwards/comps/`.
