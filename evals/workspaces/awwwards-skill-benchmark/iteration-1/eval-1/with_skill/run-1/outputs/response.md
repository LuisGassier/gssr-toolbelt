Perfecto: lo tomo como un **app** de operaciones (panel para pedidos, lotes en tueste e inventario de café verde) y el estilo queda delegado a mi criterio. El repositorio está vacío, así que partimos de cero. Para que la dirección sea de verdad vuestra y no invente nada sobre el negocio, necesito que me respondas estas cinco cosas (en un solo mensaje vale):

**1. El negocio y quién lo usa**
¿Qué cooperativa es (nombre, ciudad/país, tamaño aproximado), quiénes entran al panel (tostadores, compras, ventas, administración…) y para qué lo usan en el día a día? De momento asumo que lo usa el equipo operativo de la propia cooperativa; corrígeme si no.

**2. La acción principal**
¿Qué es lo primero que alguien tiene que resolver o hacer aquí: programar un tueste, confirmar un pedido, cuadrar el inventario de café verde…?

**3. Datos reales (o permiso para usar datos SAMPLE)**
¿Qué datos reales puedes compartir o describir? Me sirven los tipos de pedidos y sus estados, cómo nombráis los lotes y orígenes del café verde, y cifras aproximadas si las tienes. Si todavía no hay datos, dímelo y trabajaré con datos sintéticos claramente etiquetados como `SAMPLE` en las pantallas, sin presentarlos como reales.

**4. Material y límites**
¿Tienes logo, fotos, colores o identidad de marca, o algún dato de ejemplo real? ¿Y algo que deba respetar sí o sí (marca, stack, plazo)? Si no hay nada, también me sirve saberlo.

**5. Nivel de atrevimiento**
Me pediste que se vea extraordinario y nada de dashboard típico; el estilo ya lo decido yo, pero el nivel de atrevimiento lo eliges tú:
- **Sober**: riguroso y con carácter, un sistema propio y un solo momento firma. Ej.: una herramienta seria, bellísima y muy densa, con un detalle inolvidable.
- **Expressive**: una metáfora que cambia los controles y la forma de mirar los datos. Ej.: el panel se organiza como una mesa de tueste o de catación, no como tarjetas y barras laterales.
- **Extreme**: la interfaz es un mundo entero: chrome, estados y datos pertenecen a él. Ej.: usar el panel se siente como estar dentro de la planta de tueste o del cuaderno vivo de la cooperativa.

**El plan**
Este es un **app**. El plan: **metáfora de interfaz** (sin efectos de scroll; ahí vive el atrevimiento), **datos como objeto protagonista**, **mapa de estados** (vacío, cargando, error, éxito) y **tira de estados** (comps como working screens con datos sintéticos etiquetados, no un póster), **chrome del mundo** (navegación, command palette, paneles, toasts, diálogos, pestañas, focus ring y color de selección son objetos del mismo mundo, no un shell de stock) y **registries** (React Bits, 21st.dev, shadcn) solo como referencia de comportamiento —leo cómo se comporta el patrón y lo reconstruyo con los tokens del proyecto—. El camino: *siete mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado***.

Con tus respuestas sigo ese camino: te llevo tres direcciones distintas a una página de decisión para que elijas (o delegues también ahí), las convertimos en pantallas de trabajo y después construyo y verifico accesibilidad, 390px y rendimiento.
