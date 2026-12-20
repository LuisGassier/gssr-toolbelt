# Panel de operaciones — El Tamiz

He construido el panel completo de la cooperativa de tostadores en `repo/index.html`, con dos archivos nuevos que faltaban para que funcionara: `repo/styles.css` y `repo/app.js`.

## Dirección visual
Editorial de imprenta y taller: papel cálido con grano, tinta casi negra y acentos de ascuas naranjas. Tipografía serif de alto contraste para titulares y cifras, monoespaciada para etiquetas y microtexto, y retículas estrictas con aire. Nada de tarjetas redondeadas ni gradientes morados de dashboard genérico.

## Qué incluye
- **Resumen (00):** hero editorial animado, monitor en directo del Tambor 01 con curva de tueste, temperatura, fase, progreso y luz que sigue al puntero; cuatro KPIs y avisos operativos.
- **Pedidos (01):** 14 pedidos reales de ejemplo, filtros por estado con contadores, búsqueda combinada, ordenación con urgentes arriba, y drawer lateral con ficha completa, stepper de progreso y avance de estado que actualiza KPIs y listas al instante.
- **Nuevo pedido:** modal con validación accesible, resumen dinámico, cálculo de importe, entrega y creación real en la lista con resaltado y toast.
- **Tueste (02):** escena oscura con gráfica SVG de curva BT + ΔT + primer crack + proyección, lectura en vivo y selector entre tres tambores activos.
- **Bodega (03):** composición interactiva por origen (1.284 kg), filtros por proceso, tabla de seis lotes con humedad, puntaje, existencias y alerta de stock crítico.
- **Detalles:** reloj de Madrid, cinta de noticias, cinta manifiesto, navegación con sección activa, scroll suave, revelados al hacer scroll, estados vacíos, toasts y foco/Escape gestionados en drawer y modal.

## Verificación
- `node --check app.js` pasa sin errores.
- Todos los IDs que consume JavaScript existen en `index.html`.
- CSS sin llaves descompensadas y con soporte responsive y `prefers-reduced-motion`.
