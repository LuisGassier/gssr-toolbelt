Ya está registrado lo que la petición sí responde: es un **app** (panel de gestión de clínica veterinaria, con citas, historiales y stock de vacunas) y el estilo queda delegado en mí («El estilo decídelo tú»). El repositorio está vacío y no hay ningún `design.md`, así que no hay que decidir si se reutiliza o se reemplaza. Todavía no he escrito código ni he elegido mundo: en modo guiado necesito tus respuestas para no inventar el negocio ni los datos.

Me faltan estos datos (respóndeme en un solo mensaje):

1. **Negocio y audiencia.** ¿Cómo se llama la clínica y dónde está? ¿Quién usa el panel (recepción, veterinarios, auxiliares) y cuál de ellos es el usuario principal? ¿Lo usan solo ellos o también tutores? Mi lectura provisional es que es una herramienta interna para el equipo de la clínica; confírmame o corrígeme.
2. **La acción principal.** ¿Qué debe resolver el panel de un vistazo: la agenda del día y confirmar citas, abrir un historial durante la consulta, o vigilar y reponer el stock de vacunas? Si hay una tarea que manda sobre las demás, dime cuál.
3. **Datos reales.** ¿Tienes datos reales (nombres de veterinarios, servicios, precios, vacunas, horarios) o me das permiso explícito para usar datos sintéticos etiquetados como `SAMPLE` / inventados para demo? Sin eso no escribiré cifras ni pruebas que parezcan reales.
4. **Material.** ¿Aportas logo, colores, tipografías, capturas del sistema actual o algún export de datos? Si no hay nada, también vale decirlo.
5. **Atrevimiento.** «Extraordinario» y «nada de dashboard típico» marcan intención, pero no son un nivel de atrevimiento; elige uno (y dime si quieres cambiarlo):
   - **`sober`** — riguroso y con sistema propio, sin artilugios: agenda, historial y stock impecables con un solo gesto de firma.
   - **`expressive`** — una metáfora que cambia los controles y la vista de datos: por ejemplo, el panel vivido como la pizarra de consulta y la nevera de vacunas con sus caducidades.
   - **`extreme`** — la interfaz *es* un mundo entero: chrome, estados y datos pertenecen al mismo lugar, como si el panel fuera el propio hospital veterinario en funcionamiento.

   Por «nada de dashboard típico» lo leería como `expressive`; si quieres `extreme` dímelo y subo un nivel, o `sober` si prefieres bajarlo.

Este es un app. El plan: **metáfora de interfaz** (no efectos de scroll; ahí vive el atrevimiento), **datos como objeto protagonista**, **mapa de estados** (vacío, cargando, error, éxito) y **tira de estados** (comps como working screens con datos sintéticos etiquetados, no un póster), **chrome del mundo** (navegación, paneles, toasts, diálogos, pestañas, focus ring y color de selección son objetos del mismo mundo, no un shell de stock) y **registries** (React Bits, 21st.dev, shadcn) solo como referencia de comportamiento, reconstruidos con los tokens del proyecto. El camino: *siete mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado***. Delegar el estilo no es licencia para saltarlo: cuando tengas las respuestas, estudio las referencias, te presento las tres direcciones en una página de decisión y, con tu elección, construyo los comps y paso el jurado.
