# Cuadro Chico — notas de dirección (previas a los comps)

## Ruts evitados

- **La página de categoría (SaaS vertical):** hero centrado con mockup de laptop flotando, tarjetas de
  features con iconos de línea, logo cloud, testimoniales con foto de stock, gradiente morado/índigo,
  navbar con píldora "Empezar gratis", sección de precios con tres tarjetas redondeadas.
- **El opuesto predecible ("edgy" de IA):** paper editorial crema + serif + grano + café, o brutalismo
  neo-con mono y bordes duros, o terminal falsa / consola con tipografía mono y "SYS.LOG". También
  "radio" como onda de audio de barras verticales sobre fondo oscuro.
- **El cliché retro falso:** cassette decorativo, vinilo, estética vaporwave o "vintage" sepia.

## Mecanismo, escena y casa cultural

- **Mecanismo:** un cuaderno de programación semanal (reloj), con patrocinadores, guiones y bitácora, que
  mantiene a una radio comunitaria en orden del lunes al informe de fin de mes.
- **Escena real:** la cabina y la mesa de la dirección de una radio comunitaria, indígena o escolar en
  México: una hoja de cuadro chico pegada con cinta canela en la pared, hojas de Excel impresas y
  subrayadas, un grupo de WhatsApp donde cambian horarios, un cuaderno de raya con la bitácora, un
  recibo de la tienda de la esquina, un guion engrapado y un cartel de serigrafía en el ladrillo.
- **Casa cultural:** papelería mexicana (cuaderno de cuadro chico, marcadores fluorescentes, cinta
  canela, tinta de sello, papel de fotocopia), rótulos pintados a mano, serigrafía de taller y
  carteles engrudados en la pared de ladrillo de la estación.

## Tabla de producibilidad (fase 0)

| Imagen / pieza | Carrier | Cómo se obtiene | ¿Alcanzable aquí? |
| --- | --- | --- | --- |
| Hoja de cuadro chico (cuadrícula, margen rojo, perforaciones, fibra de papel) | código + tipografía | CSS/SVG procedural (gradientes de línea, máscara de fibra, sombras) | Sí, ejecutable y nítido a cualquier DPR |
| Cast de 9 tiras de programación (frente/anverso) | código (DOM + CSS 3D) | Un solo componente `.strip` con dos caras; el recorrido las re-forma con transformaciones 3D | Sí, sin assets externos |
| Tipografía de rótulo y letrero | fuentes OFL self-hosted | Bowlby One (display), Karla variable (texto/datos), Caveat variable (anotación a mano) vía `@fontsource` | Sí, licencia OFL, ~130 KB en woff2 |
| Reloj de 24 h, torre y ondas de radio | SVG en código | Trazo tipo marcador/linterna con `stroke-dasharray`, arcos y sectores calculados | Sí |
| Cartel de serigrafía (comp B y acto "Al aire") | tipografía + SVG + textura CC0 | Dos/ tres tintas planas con mezcla `multiply`, semitono SVG, papel engrudado | Sí |
| Pared de ladrillo (comp B; acto "Al aire") | textura CC0 | Poly Haven `red_brick_03`, reescalada a 1200 px y JPEG q82 | Sí, CC0 |
| Madera contrachapada de la cabina (comp C) | textura CC0 | Poly Haven `plywood`, reescalada a 1200 px y JPEG q82 | Sí, CC0 |
| Recibo de patrocinios, guion engrapado, bitácora, boleta de solicitud | código (DOM + impresión CSS) | Componentes HTML/CSS reales con datos de muestra | Sí |
| Capturas de producto | no se usan capturas inventadas | La UI del producto se construye en el sitio (reloj interactivo, recibo, guion, bitácora) | Sí |

**Descartados por no ser producibles con honestidad:** fotografía real de radios comunitarias (no hay
archivo con licencia disponible), voces/audio de locutores reales, modelos 3D fotorealistas de cabina.

## Siete sistemas visuales concretos (≥3 familias materiales)

1. **Cuaderno de cuadro chico (papel / escolar).** La hoja de cuadrícula azul con margen rojo, título
   escrito encima con marcador fluorescente, tiras recortadas y pegadas con cinta canela. Encaja porque
   el producto *es* el reloj semanal en cuadrícula. Look: papel hueso frío, cuadrícula azul, tinta
   azul-negro, rosa mexicano y amarillo limón; Bowlby One gordo + Caveat en márgenes.
2. **Reloj de 24 horas pintado en la cabina (técnico / diagramático).** Rueda de 24 sectores pintada a
   mano sobre madera contrachapada, con bloques de color, horas en números gordos y una aguja de
   "al aire". Encaja porque el reloj de programación es el objeto central. Look: madera clara, pintura
   blanca, marcadores de color, tornillos y cinta.
3. **Cartel de serigrafía engrudado en el ladrillo (impresión / calle).** Cartel a dos tintas (rosa
   mexicano y azul cobalto sobre papel) con tipografía de rótulo enorme, semitono grueso y engrudo
   escurriendo sobre ladrillo rojo. Encaja porque la radio comunitaria se anuncia en la pared. Look:
   ladrillo CC0, papel con arrugas, tinta plana, bordes de registro.
4. **Recibo de la tienda y tarjetas de patrocinador (comercio / mostrador).** Papel térmico con líneas
   de puntos, perforación, sellos de "PAGADO" y marcas de conteo (tally) en marcador. Encaja porque los
   patrocinios son de la tienda de la esquina y se comprueban con papel. Look: rosa mexicano de fondo,
   recibo blanco, tinta negra, sello rojo.
5. **Guion engrapado y boletín (oficina / editorial).** Hojas carta con tablas de tiempo-quién-qué,
   engrapadas, con esquinas dobladas, notas en Caveat y pestañas de colores por bloque. Encaja porque
   guiones y boletines son el texto que se lee al aire. Look: papel blanco, cobalto, resaltador limón.
6. **Bitácora de transmisión (contabilidad / cuaderno de raya).** Sábana cuadriculada con columnas,
   horas, conteos, firmas y sellos; vistas como libro de contabilidad de la estación de noche. Encaja
   porque la bitácora es la prueba de la operación. Look: tinta nocturna, papel hueso, sellos rosa,
   números tabulares.
7. **Barra de la estación y boletas de convocatoria (civic infrastructure / papelería de trámite).**
   Talonarios de "boleta de solicitud" con folio, oficina de la estación, engrapados al cancelador.
   Encaja porque pedir prueba es dejar una boleta. Look: papel, folios, sello de recibido.

## Tres direcciones completas

### Dirección A — "Cuaderno abierto en la mesa" (la ganadora en el comp A)
1. **Mundo:** el cuaderno de cuadro chico de la dirección de la radio, abierto a la semana entera.
2. **Tesis:** el sitio *es* el cuaderno: una hoja de cuadrícula que se llena de tiras de programación y
   que, al recorrerla, se convierte en reloj, recibo, guion, bitácora y finalmente en señal al aire.
3. **Primer viewport:** hoja de cuadro chico a sangre con margen rojo; H1 gordo en Bowlby One sobre
   resaltadores rosa y limón ("Tu radio entera, en cuadro chico."); a la derecha, la hoja semanal con las
   9 tiras reales (hora, programa, locutor, patrocinador); la tira de las 06:00 se despega en 3D con
   sombra y tres ondas de marcador rosa; cinta canela, sello "AL AIRE" y nota en Caveat.
4. **Camino del visitante:** cuaderno (0) → hojas sueltas (1, el dolor en fotocopias revueltas) → el
   reloj de la semana (2, rueda de 24 h que gira con el día) → el recibo de patrocinios (3, fondo rosa,
   las tiras se voltean a su anverso de recibo) → el guion engrapado (4, cobalto, tiras como pestañas)
   → la bitácora (5, noche de tinta, tiras como renglones con marcas de conteo) → AL AIRE (6, limón,
   las tiras despegan en ondas concéntricas alrededor de la torre y del título) → planes y boleta (7,
   papel otra vez). Scroll nativo con un escenario fijo y transiciones de cast entre actos.
5. **Momento firma:** las 9 tiras del cuaderno se despegan todas juntas y forman las ondas de radio
   alrededor de "AL AIRE": el papel se vuelve señal. Sin WebGL; 3D CSS real sobre DOM.
6. **Movimiento de interacción:** el reloj de la semana es UI real (días y bloques clicables que
   actualizan el detalle); el cotizador de patrocinio actualiza un recibo; el guion tiene pestañas; la
   bitácora exporta CSV; la boleta valida y guarda folio en localStorage.
7. **Restricción rara:** todas las piezas gráficas son la *misma* tira de 360×64 px que cambia de
   formación y de cara; ningún otro "asset" entra a escena salvo papel, tinta y los objetos impresos.
8. **Rechazos:** sin capturas de dashboards ajenos, sin iconos de línea, sin gradientes, sin laptop
   flotando, sin glassmorphism, sin secciones apiladas idénticas.
9. **Riesgo/costo:** el mayor riesgo es la legibilidad del texto sobre fondos de color y el rendimiento
   del pin con 9 nodos 3D; se controla con pocos nodos, `will-change` puntual y modo reducido estático.

### Dirección B — "Cartel engrudado en el ladrillo" (comp B)
1. **Mundo:** la pared de ladrillo de la estación con carteles de serigrafía pegados con engrudo.
2. **Tesis:** la radio se anuncia como siempre: un cartel enorme a dos tintas que promete orden y aire.
3. **Primer viewport:** ladrillo CC0 a sangre con luz lateral, cartel rosa/limón/cobalto rotado -1.5°,
   headline de rótulo "Se acabó el cuaderno suelto." y una tira de programación gigante medio despegada,
   con engrudo escurriendo y una esquina rota que deja ver otro cartel debajo.
4. **Camino:** el cartel se despega y revela debajo la hoja de cuadrícula; los carteles se turnan como
   pared de anuncios; termina en la boleta.
5. **Momento firma:** el despegue del cartel (papel curvándose en CSS 3D) que revela el cuaderno.
6. **Interacción:** rascado/despegado de engrudo con puntero o teclado.
7. **Restricción rara:** todo el sitio vive en dos tintas y media, como una corrida de serigrafía.
8. **Rechazos:** sin realismo fotográfico falso, sin pared de carteles genérica de agencia.
9. **Riesgo:** el ladrillo foto-real puede leerse como stock si el cartel no está a la altura; exige
   mucho cuidado en registro, arrugas y luz.

### Dirección C — "El reloj pintado de la cabina" (comp C)
1. **Mundo:** la rueda de 24 horas pintada a mano sobre madera contrachapada en la cabina.
2. **Tesis:** la programación semanal se ve como un reloj de pared gigante que se gira con la mano.
3. **Primer viewport:** madera CC0 en primer plano con la rueda pintada de ~860 px, sectores de color
   marcador, números de hora gordos, tiras radiales con los bloques y una aguja "AL AIRE"; el H1 va
   fuera de la rueda, arriba a la izquierda.
4. **Camino:** la rueda gira por día; se acerca a un bloque; luego se convierte en recibo y bitácora.
5. **Momento firma:** girar la rueda física con el scroll/día y ver saltar la aguja.
6. **Interacción:** días como botones alrededor del bisel; bloques como rayos clicables.
7. **Restricción rara:** todo se alinea a la rueda; ni un elemento ajeno a la radial.
8. **Rechazos:** sin dashboard oscuro, sin reloj de manecillas genérico, sin skeuomorfismo de bisel.
9. **Riesgo:** la rueda radial exige mucho espacio y en 390 px obliga a recomponer; el H1 compite con
   la rueda si no se recorta con audacia.

## Elección de comps

Los tres comps (a, b, c) se construyen a 1440×900 con acabado final; el jurado ciego elige.
