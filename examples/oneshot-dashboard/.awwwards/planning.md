# Plan de dirección — Módulo de Riego Tepetlapa (one-shot, extreme, static)

## 0. Ruts evitados (escritos antes de mirar el build)

- **Rut de categoría:** dashboard SaaS con sidebar + tarjetas KPI iguales + tabla/dona/sparkline. También su gemelo «oscuro con HUD neón naranja/mint».
- **Opuesto predecible (y lo que rechazó el usuario):** el kit de calidez analógica — libro/cuaderno abierto sobre madera, papel crema, sello de goma, listón rojo, fuente manuscrita, croquis a mano alzada, pestañas de papel. Es un dashboard de dos columnas vestido de utilería.
- **Tercer cliché a evitar:** artesanía decorativa mexicana (papel picado, sarape, talavera, calaveras) como piel.

## 1. Mundo, mecanismo y escena

- **Mecanismo:** un tablero operativo que reparte tandas de riego, opera compuertas de un sistema comunitario de agua y deja registro de actas y cuotas.
- **Escena real:** la/el regidor(a) de aguas y la asamblea de usuarios en la caseta de la presa, en temporada de estiaje, con el nivel de la presa bajando y una fuga reportada en un ramal. Se usa de pie, con prisa, con el acuerdo de la asamblea en la mano; también desde el celular en el camino de terracería.
- **Lugar/marca inventados (demo):** Módulo de Riego 04 «Tepetlapa» — comunidad de San Marcos Tepetlapa, Oaxaca; Presa La Colorada (NAMO 6.20 m); acequia madre y tres ramales: Norte, Sur y de la Loma. Regidora de aguas: Herlinda Bautista.
- **Hogar cultural:** infraestructura hidráulica civil mexicana — concreto de presa, compuertas de acero pintadas de amarillo seguridad, reglas limnimétricas, señalización esmaltada de obra, planos parcelarios del ejido, relojes/roles de tandas y actas de asamblea.

## 2. Tabla de producibilidad (Fase 0)

| Imagen / portador | Lo carga | Cómo se obtiene | ¿Lograble aquí? |
| --- | --- | --- | --- |
| Sección hidráulica viva (presa, canal, compuertas, agua) | SVG/Canvas dibujado en código + animación de flujo | Código propio; sin fotos ni render externo | Sí |
| Señalización esmaltada / tablero de ruta | Tipografía variable self-hosted (Big Shoulders Display + Chivo) | @fontsource (OFL 1.1) copiada a `public/fonts` | Sí |
| Mapa parcelario vivo (mosaico de parcelas y acequias) | SVG/CSS dibujado en código + tipografía (Syne + Instrument Sans) | Código propio + @fontsource (OFL 1.1) | Sí |
| Sección de plano hidráulico (variante A, foco) | Anybody + Archivo (OFL 1.1) | @fontsource | Sí |
| Texto de interfaz, cifras, actas | HTML semántico real | Escrito a mano; datos demo coherentes | Sí |
| Texturas fotorrealistas / modelos 3D / fotos de campo | — | No disponibles (`generate_image` falla con credenciales; no se necesitan) | Se descartan como portadores |

Decisión: todo el arte es vectorial/code-generated (SVG/CSS/Canvas) + fuentes OFL self-hosted. Sin imágenes generadas por IA. Declarado con `gate.py asset` como `type` y `geometry`.

## 3. Siete sistemas visuales concretos (≥3 familias materiales)

1. **Plano de sección hidráulica** (técnico/diagramático): corte de presa de gravedad, compuerta, nivel como regla limnimétrica, canal que se bifurca hacia parcelas; concreto gris frío, agua turquesa profunda, amarillo seguridad, tierra oscura; Anybody + Archivo. Signo: el nivel 4.82 m como cifra monumental dentro del agua.
2. **Señalización esmaltada de obra hidráulica** (señalización cívica): placas de acero esmaltado azul cobalto, blanco, amarillo y rojo óxido; números de compuerta gigantes, diagrama de ruta tipo transporte para las tandas; Big Shoulders Display + Chivo.
3. **Cartografía parcelaria del ejido** (cartografía): mosaico de parcelas poligonales con color de cultivo, acequias como líneas de agua, contornos; verde botella, maíz, alfalfa, frijol, ultramar; Syne + Instrument Sans.
4. **Reloj de tandas / rol de riego** (instrumental/impreso): esfera de 24 h con arcos por ramal y parcela, aguja de hora de agua, nivel como anillo; tinta azul profunda y amarillo sobre acero esmaltado; Familjen Grotesk + mono para medidas.
5. **Boleto de tanda / recibo de cuota** (impreso/registro): folio, serie, talón, sello de «pagado» tipográfico (sin papel ni sello de goma), cifras tabulares; grotesk condensada + sans.
6. **Mira/estadal de nivel** (instrumental de medición): regla vertical graduada como columna vertebral de toda la interfaz, nivel y gasto colgados de la escala; números como arquitectura.
7. **Libro de actas como estructura tipográfica** (editorial/registro, nunca papel): folio, número de acuerdo, asistentes, quórum y estado al margen; serif de texto + grotesk de encabezado, sin texturas ni props.

## 4. Tres direcciones completas

### A. «Corte vivo» — Sección hidráulica operativa
- **Tesis:** la operación es un corte de la presa y su red que se ve como se ve el agua: un solo plano continuo donde el nivel, las compuertas, la tanda en curso y las parcelas están en el mismo espacio.
- **Primer viewport:** 1440×900 a sangre: presa y embalse a la izquierda con el nivel 4.82 m como cifra dentro del agua; al centro el canal madre que se bifurca en tres ramales con compuertas amarillas; a la derecha el mosaico de 8 parcelas, P14 encendida por riego; al pie una banca de compuertas con porcentaje, gasto (l/s) y botones de abrir/cerrar, además de la tanda en curso.
- **Recorrido:** no hay scroll de narrativa; la app es un tablero de estados (static). Vistas: Operación (corte), Red y compuertas, Tandas, Padrón, Actas. El detalle se abre al seleccionar una compuerta/parcela/tanda en el mismo plano.
- **Momento firma:** al cerrar/abrir una compuerta, el agua que recorre su ramal se recorta o crece en tiempo real, el gasto y el nivel se recalculan, las parcelas aguas abajo cambian de estado y la cola de tandas se reordena/avisa.
- **Movimiento de interacción:** portadores del mundo: válvula de compuerta (confirmación en el mismo plano con consecuencia aguas abajo), etiquetas de parcela que se inundan, banca de compuertas.
- **3D/WebGL:** no hace falta; el craft va en SVG/Canvas animado, tipografía y composición.
- **Restricción rara:** nada flota: todo dato vive sobre concreto, agua o tierra; las cifras de nivel y gasto son parte de la sección, no tarjetas.
- **Rechazos:** sin tarjetas KPI, sin sidebar, sin libro/madera/papel, sin dark-neón, sin iconos emoji, sin scrollstory.
- **Riesgo/costo:** la sección SVG es costosa de afinar; riesgo de leerse como infografía si los controles no son reales. Se mitiga con banca de compuertas operable y detalle en contexto.

### B. «Tablero de estaciones» — Señalización esmaltada de compuertas
- **Tesis:** el reparto del agua se lee como un tablero de señalización cívica: cada compuerta es una estación de una ruta y la tanda en curso es el tren que avanza.
- **Primer viewport:** placas de esmalte a sangre: azul cobalto dominante, una placa amarilla gigante con el número de compuerta activa «C1» y su apertura «55 %», una regla limnimétrica vertical monumental con 4.82 m, diagrama de ruta horizontal con las 5 tandas como estaciones, y controles de placa (abrir/cerrar, asentar acta).
- **Recorrido:** tablero de estados; la ruta se recorre por teclado y clic; detalle en placa lateral.
- **Momento firma:** el diagrama de ruta se redibuja al operar una compuerta: la estación se marca, el tramo cambia de color y el gauge de nivel baja.
- **Movimiento de interacción:** placas que giran/voltean como señalización, aguja de nivel.
- **3D/WebGL:** no.
- **Restricción rara:** todo texto funcional vive en placas esmaltadas con bordes rectos y remaches tipográficos; sin radios ni sombras suaves.
- **Rechazos:** sin metro de ciudad real copiado, sin terminal, sin textura de óxido falso, sin tarjetas.
- **Riesgo/costo:** puede leerse como póster y no como app; exige controles muy claros y jerarquía de datos.

### C. «Parcelario vivo» — Mosaico de parcelas y acequias
- **Tesis:** el tablero es el plano del ejido: cada parcela es un campo de color de cultivo y el agua es una lámina azul que avanza por las acequias y llena la parcela cuando le toca.
- **Primer viewport:** mapa parcelario a sangre sobre verde botella profundo; 8 parcelas poligonales en pigmentos de cultivo; acequia madre y tres ramales en ultramar; P14 en riego con lámina de agua animada; a la izquierda el borde de la acequia madre con la compuerta seleccionada y el nivel; abajo la banda horaria de tandas del día.
- **Recorrido:** tablero de estados; clic en parcela abre su ficha en el borde; la banda horaria filtra/selecciona tanda.
- **Momento firma:** al asignar tanda o abrir compuerta, la lámina de agua recorre las acequias y «inunda» la parcela con animación de clip-path/Canvas, cambiando color y estado.
- **Movimiento de interacción:** agua que avanza, parcelas que se pintan.
- **3D/WebGL:** no; SVG/Canvas + clip-path.
- **Restricción rara:** las etiquetas de parcela están dentro del polígono y giran/escalan con él; nunca hay lista de tarjetas.
- **Rechazos:** sin papel/crema, sin textura de papel, sin satélite falso, sin HUD.
- **Riesgo/costo:** el contraste de texto sobre pigmentos y la densidad de 8 etiquetas; se resuelve con tipografía grande y placas de texto integradas.

## 5. Referencias vivas (regla fijada antes del build)

Se usarán 3 sitios premiados (Awwwards SOTD/HM 2025–2026) de producto/tecnología/datos/utilitario con ambición visual, capturados a 1440×900 con `shoot.mjs --clean --settle 1800`. Se registrarán URL, fecha y capturas en `design.md` y `.awwwards/refs/`.
