# Prototipo: el muro que se rearma

Banco de pruebas de las reglas de recorrido de `awwwards-taste` (`boldness-and-scrollytelling`): los mismos 198
azulejos forman todos los capítulos (muro, estallido, túnel, murales, tibor, piso, tu pieza).
No es un sitio terminado y no ha pasado por jurado.

```bash
npm install && npm run dev
```

`src/journey.js` es copia de `skills/awwwards-3d/assets/cast/journey.js`. `build-html.py`
escribe `index.html`. Recorrido grabado en `shots/recorrido.png`.

Pendiente: en vertical el túnel queda hueco en el centro y el formulario tapa la pieza del
visitante; faltan pósters para movimiento reducido y sin WebGL (hoy se muestra solo el texto);
los murales son ilustraciones, no pantallas reales de los proyectos.
