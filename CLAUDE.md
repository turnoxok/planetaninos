# Planeta Niños — web del cliente (tuweeb)

Dominio: **planetaninos.tuweeb.com** · repo `turnoxok/planetaninos` · cliente `planetaninos` en la fábrica.
Salón en Oro Verde (Entre Ríos). Primer cliente de tuweeb.

## Qué tiene
- Web 3D con su marca (letrero con el marciano), juegos, cohete, banderas, combos, reservas online, panel, galería, invitación y mapa ("Cómo llegar" encima del sitio).
- Tipos de evento con color en reservas y panel: **Cumpleaños**, **Bautismos | Comuniones** (sábados y domingos 12 a 16, todo el año) y **Planeta de Noche** (22 a 02 hs). Bautismo y Noche no piden datos del chico ni invitados extra (`sinNino` / `sinExtras`).
- Reservas: primero «¿Qué festejás?» (Cumple, Bautismo, Planeta de Noche). Cada opción abre una ventana encima (en celu sube desde abajo) con sus planes: nombre, qué incluye, precio, días y «Elegir este». Se cierra con la X, tocando afuera, con Esc o con el botón atrás del celu.
  - Cumple: Promo Diciembre, Plan Despegue y Despegue Plus → nombre y edad → invitados → día → horario → adicionales → resumen.
  - Bautismo y Noche: sus 2 planes → calendario solo con los días y horarios de ese plan (abre en el primer mes con lugar) → datos.
  - Hora de inicio fija (no usa la hora a elección).
  - Invitados: si el plan tiene cantidad fija, la reserva arranca en lo que incluye y no pregunta la cantidad; los extras se suman de a uno y se cobran al precio por invitado extra del panel (vacío = no se ofrecen). La cantidad de Despegue, Plus, Promo y los dos de bautismo está en `reservar/config.json` → `incluye` (si en el panel se cargan niños y adultos del plan, mandan los del panel). Bautismo ya no tiene `sinExtras`. Noche se consulta por WhatsApp: no se tocó.
- Planes (`planes.html`): cada botón entra a reservar con ese plan ya elegido (`reservar/?plan=ID`); el botón general de Noche abre la ventana de Noche (`?tipo=noche`).
- Planes: lo incluido (etiquetas) va fijo arriba, para todos los planes; abajo, pestañas fijas (Cumples · Bautismos · De Noche; `#bautismos` y `#noche` abren la suya) que siempre llevan al título de su sección, estés arriba o abajo. En el celu los planes se deslizan de costado: se ven enseguida (asoma el de al lado), con un empujoncito de costado al llegar y puntos abajo; sin la barra flotante de WhatsApp / Cómo llegar (tampoco en compu). En «¿Despegue o Despegue Plus?», si la persona se queda quieta antes de que aparezca «No es otro plan, es completar tu Despegue», aparece abajo el cartel «Seguí bajando» (igual al del 3D) y se va ni bien vuelve a bajar.
- Reservas no muestra los botones WhatsApp / Cómo llegar (ni arriba ni la barra flotante); queda «Mi reserva».
- Panel: abre al instante con lo último visto, se instala como app con logo y nombre de Planeta Niños, inicio con botonera, «Cumples que vuelven» (envío automático **apagado**) y botón **«Enviar contrato»** (WhatsApp con el texto; el Word lo adjunta Ronaldo).
- Invitación nueva (la del molde) con el letrero de Planeta Niños, el marciano y los colores de su ficha. Video habilitado.
- Vista previa al compartir con dirección e imagen propias.

## Cómo se trabaja acá
- Este repo es **solo de este cliente**. Se trabaja solo lo que el cliente (o Ronaldo para él) pidió. Nada de pruebas ni ideas nuevas acá: eso va al chat máster y al repo `turnoxok/pruebas`. Para ver cómo están hechas las mejoras, mirar (solo lectura) `turnoxok/demo` (el molde) y `turnoxok/atipicoeventos`. Nunca modificarlos.
- Hablarle a Ronaldo simple, corto y con voseo. Nada técnico.
- Antes de hacer algo, decir en una línea qué se entendió y qué no se va a tocar. Si algo no está claro, una sola pregunta. Nunca suponer.
- Si se habla de "lo de otro chat" u "otro repo", preguntar cuál.
- Decir que no cuando algo es riesgoso. Lo que anda no se toca.
- No tocar sin pedido: planes, precios, turnos, bloqueos ni la planilla (los datos de diciembre que dicen EJEMPLO no se borran salvo que Ronaldo lo pida); tipos de reserva; su 3D y su loader; su editor. Las contraseñas las pone Ronaldo.
- Palabras fijas: **apagar** = no se ve pero queda guardado; **sacar/borrar** = se elimina; **probar** = aparte, sin publicar; **publicar** = en vivo.
- Para probar reservas sin publicar: subir a una rama aparte y cargarla encima de la página en vivo desde el navegador (nunca confirmar una reserva de verdad).
- Al terminar algo, actualizar esta hoja (sección "Estado") y avisarle a Ronaldo en una línea.

## Cómo está armado planes + reservar (desde el 13/12)
- **Una sola fuente: el panel.** Planes, precios por horario, turnos, textos y «qué incluye» se cargan en el panel y salen iguales en planes.html y reservar. En planes.html ya no hay tarjetas escritas a mano.
- **Una sola tarjeta para todos los planes** (cumple, bautismo | comunión, noche), en planes y en la ventana de reservar: nombre · frase destacada (`*…` en la descripción) · datos clave (los ítems que empiezan con número: «4 horas», «Hasta 70 personas», «2 mozos»; si no hay horas, salen del turno) · qué incluye · días y precio (de los precios por horario del plan; feriados dentro del período del plan) · formas de pago.
- **Formas de pago**: panel → Página de planes → «Formas de pago» (campos `pgPromoTitulo` / `pgPromoTexto`, una opción por renglón). Se ven en cada plan, en reservar y en el resumen.
- **Cumple: personas, no niños/adultos.** Hasta lo que incluye el plan (70) sin costo; se puede subir hasta 130 (`festejos[cumple].personas` en `reservar/config.json`); si pasa, se muestran los adicionales del panel que dicen «mozo». El paso 1 pide la fecha del cumple y el calendario arranca en esa semana (queda anotada en la reserva).
- `reservar/config.json`: `soloSusHorarios: true` (cada plan solo en sus horarios con precio; feriados si caen en su período). Títulos e intros de secciones en `festejos` (titulo/sub/intro) — eso es fijo, no del panel (incluye el horario de Noche escrito en la intro).
- Nombres: «Bautismo | Comunión · Opción A/B», «Planeta de Noche · Cena/Finger food»; en pantalla se ven cortos (Opción A, Cena…).
- La descripción de un plan en el panel tiene tope de **400 caracteres**.

## Dónde vive cada cosa (para Claude)
- Se publica con GitHub Pages desde `main`, con dominio propio (archivo `CNAME`). Todo lo que se sube a `main` queda en vivo.
- `index.html` lo genera el editor: Ronaldo publica el 3D desde el admin → ficha del salón → editor (es `editor.html` de este repo, con el 3D guardado adentro en `embedded-project-b64`) → «Publicar en su web». **Eso reemplaza `index.html` entero.** Lo que tenga que quedar va en el motor de `editor.html` o en archivos aparte, nunca solo a mano en `index.html`.
- **Armado automático** (`.github/workflows/armar.yml`): después de cada publicación, GitHub arma la web con las herramientas de `turnoxok/demo` (app.js propio y piezas `bk-*` del 3D comprimidas, logo aparte en `bk-*-logo`) y sube «Web armada (automático)». Tarda unos 10 minutos; mientras tanto la web anda igual (más lenta). Si falla, no sube nada.
- El motor de `editor.html` es el del editor de Atípico (desde el 10/12) con el 3D de Planeta Niños adentro. Tiene: loader que se va apenas la entrada está lista, lectura de piezas comprimidas, la web sin armar NO usa piezas `bk-*` (si las usara, el 3D sale negro), siempre el paquete liviano del 3D (`bk-lite`, también en compu) y el link `#siguiente` en botones (baja a la página que sigue). Ya no agrega solo el botón Noche ni los juegos del demo.
- El armado automático, además: arma siempre desde cero (borra `bk-*` antes), precarga solo el paquete liviano y le pone versión a `app.js`.
- Si Ronaldo tenía el editor abierto desde antes de un arreglo, tiene que recargarlo con **Ctrl+F5** antes de publicar; si no, la publicación pisa el arreglo.
- `tema.js` (propio de este cliente, `CLIENTE='planetaninos'`, marca embebida): en la primera visita usa `tema-datos.json` del mismo sitio en vez de esperar al servidor, y no muestra la pantalla ni la pestaña de tuweeb. `tema-datos.json` es una copia fija de la ficha (sin logo): si cambian nombre, mail o WhatsApp en la ficha, actualizarla. Versión actual: `tema.js?v=56` en todas las páginas, también en `editor.html`.
- Reservas y panel usan la fábrica compartida (Apps Script). No se toca desde acá: si algo necesita un cambio ahí, se le explica a Ronaldo qué pedirle al chat de demo. Config: `reservar/config.json` (`cliente`, `tipos`, `festejos`) y `panel/config.json` (`cliente`, `tipos`, `contrato`).
- `reservar/reservar.js` es el del molde más lo propio de Planeta Niños, todo bajo `S.cfg.festejos` (funciones `festejos`, `abrirPlanes`, `elegirPlan`, `diasDePlan`). Los planes de cada festejo salen del panel por tipo (nombre del plan) y se ordenan con `orden` de `festejos`.
- Pagos, vencimientos y suspensión: admin de tuweeb (demo.tuweeb.com/admin).

## Estado
Actualizado el 13/12/2026.
- 09/12: se trajeron las mejoras del molde (tomadas de Atípico), cuidando lo propio de Planeta Niños:
  - Velocidad: armado automático después de publicar (probado: la primera vez armó y subió sola), abre sin esperar al servidor, 3D comprimido (celu ~3,5 MB en vez de ~5,7) y loader que se va apenas la entrada está lista. Al armarla volvió el botón **Noche** a la barra (la última publicación del 03/12 lo había sacado; el editor ya lo tenía).
  - Panel: abre al instante, se instala con logo y nombre de Planeta Niños, inicio con botonera y «Cumples que vuelven» con el envío automático apagado. El contrato sigue igual. Falta que Ronaldo lo mire por dentro (necesita su clave).
  - Invitación nueva con letrero, marciano y colores de Planeta Niños.
  - Reservas con «¿Qué festejás?», ventana de planes y planes.html con el plan ya elegido. Probado en celu y compu: cumple (Promo), bautismo (40) y noche (Finger) hasta el último paso, sin confirmar.
- 09/12: planes más corto (en el celu, de ~19.000 a ~10.500 de alto): pestañas por festejo, planes que se deslizan de costado y cartel «Seguí bajando» dentro de Despegue o Plus (sale cuando se quedan quietos). Probado en celu, compu y pantalla chica.
- 09/12: planes en el celu: pestañas llevan al título, planes visibles enseguida con empujoncito, etiquetas fijas arriba y sin barra flotante. Probado en celu.
- 09/12: reservas con la cantidad que incluye cada plan y extras cobrados según el panel. Probado en vivo con Despegue (arranca en 30 y 40).
- 09/12: sacados los botones WhatsApp / Cómo llegar de planes y reservas.
- 10/12: tras las publicaciones de las 9:39 y 10:25 el 3D se veía negro. Por pedido de Ronaldo se volvió todo el 3D (web y editor) a como estaba el 09/12 a la noche, antes del arreglo de la pradera. Se perdieron en la web los cambios de esas publicaciones (estrellas, planetas, botón Noche). La pradera vuelve a verse más corta en la web que en el editor.
- 10/12: el 3D publicado salía negro. Por pedido de Ronaldo, `editor.html` ahora usa el motor del editor de Atípico (que anda), con el 3D de Planeta Niños adentro, su dirección para Google y `tema.js?v=56`. Ya no agrega solo el botón Noche ni los juegos del demo (el 3D guardado ya los trae).
- 10/12: causa del 3D negro: la web recién publicada usaba las piezas armadas de la versión anterior (bk-*), que ya no coincidían, y el armado también las usaba y se trababa. Arreglo: el armado arma siempre desde cero y la web sin armar (con importmap) no usa bk-* (motor de `editor.html`).
- 10/12: planes.html se colgaba (pantalla verde) en la primera visita: el observador de pestañas volvía a poner `hidden` igual y se disparaba sin fin. Ahora solo cambia si hace falta. Al colgarse, el navegador también trababa galería e invitación abiertas después.
- 10/12: primera visita lenta en compu: bajaba el paquete grande del 3D (bk-full, ~8 MB) antes de mostrar nada. Ahora compu y celu usan siempre el liviano (bk-lite, ~3 MB) — en el motor de `editor.html` (bakedSvgGeo y precarga) y en el app.js armado.
- 10/12: botón «Ver más» de la primera página con link `#siguiente`. Se probó una portada fija antes del 3D y Ronaldo pidió sacarla: no volver a ponerla sin que la pida.
- 11/12: Ronaldo armó la entrada con 3 páginas propias (bloques de HTML libre) antes del 3D y sacó el loader. Botón de WhatsApp de la barra con mensaje («Hola Planeta Niños, estaba mirando la web y tengo una consulta»).
- 13/12 (medido en la compu de Ronaldo, primera visita): 11 MB en total; la primera pantalla aparece a los ~10 s y sin loader queda blanca 3-4 s. Lo que más pesa: piezas 3D 2,9 MB, música 2,2 MB, logo 3D 1,2 MB, angelito.png 1 MB, app.js 0,8 MB, personajes ~2 MB. Pendiente lo que decida Ronaldo.
- 13/12: **reorganizados planes y reservar** (pedido del dueño, ver «Cómo está armado planes + reservar»). Panel cargado: Promo Verano (dic-feb, $290.000, hasta 28/02), Plus $690.000 L-J / $740.000 V-D y feriados, Bautismo | Comunión Opción A (40, 1 mozo) y B (60, 2 mozos) sábados y domingos 12-16, Noche Cena/Finger 22-02 a $390.000 todos los días, formas de pago (seña o 3 cuotas con crédito pagando el 100%) en planes, reservar, pasos y preguntas. Arreglado «Elegir este» (ya no usa volver atrás del navegador). Angelito liviano (1 MB → 60 KB) en inicio y en planes de bautismos. Probado en celu y compu sin confirmar reservas.
- 13/12: reservar del cumple: al volver del resumen ya no quedan días «Cerrado» (se olvidaba el horario elegido); «Elegí el día» con tarjetas claras como planes; si pasan de las personas del plan: «No se cobran las personas adicionales» + avisos de mozos del panel, chico abajo (paso de personas y resumen).
- 13/12: **pantalla de entrada liviana** en el motor de `editor.html` (solo si el loader del editor está apagado): fondo verde + marciano saltando (`#pn-ent`, ~7 KB, todo en la página), aparece al instante y se va sola cuando React ya dibujó la primera página y sus imágenes visibles cargaron (máx. 1,5 s más; tope 12 s). No se tocó el orden de carga (Ronaldo no quiere). Llega a la web cuando Ronaldo publica desde el editor (Ctrl+F5 antes).
- 13/12: reservar del cumple: la fecha del cumple (paso 1) con calendario propio (`calCumple`, tarjeta blanca, desde hoy hasta 12 meses) en vez del del navegador.
- 13/12: «Volver al sitio» en reservar necesitaba dos toques después de «Elegir este» (quedaba la entrada de la ventana en el historial). Ahora «Elegir este» sigue al instante y saca esa entrada con `history.back()` ignorando ese `popstate` (`S.saltarPop`). Probado dentro de la web: cierra al primer toque.
- 13/12: **repo limpio** (pedido de Ronaldo): se borraron 85 archivos sin uso (~7 MB): SVG y GLB sueltos que el 3D ya no usa (están embebidos en el proyecto), video y foto vieja de la invitación, carpetas `demo/` y `herramientas/` (el armado usa las del molde; la web nunca entra en modo demo), imágenes de ejemplo de demo y README viejo. Se dejaron a propósito: las 7 animaciones de `assets/anim` (opciones del editor), `bk-full*` (lo rehace el armado y `?q=2`), `og-demo.jpg` (el editor la usa de reserva) y `estado-web.js`. Ramas de prueba borradas; de los respaldos `antes-*` quedan los últimos 5.
- Pendiente del dueño: invitación (horario de fin con turnos, acuático, logo completo, más color, versión bautismo/comunión); 3D: «Promo Diciembre» y «hasta el 31/12» → después.
- Pendiente (fábrica, si se quiere): permitir invitados extra sin costo (hoy el panel solo tiene «precio por extra» o «no se ofrecen»).
- Pendiente (fábrica, pedirlo al chat de demo): activar las copias automáticas para `planetaninos` (así `tema-datos.json` y `planes-datos.json` se actualizan solos cada hora).
