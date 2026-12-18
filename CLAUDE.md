# Quokka — web del cliente (tuweeb)

Dominio: **quokkapelotero.com** (antes quokka.tuweeb.com) · repo `turnoxok/quokka4` · cliente `quokka4` en la fábrica.
(El repo `quokka` viejo ya no existe; si alguien lo nombra, es este.)

## Qué tiene
- Web 3D con varios salones del mismo dueño (botones para elegir salón, cada uno con su diseño; "Selva" cambia fondo y colores).
- Combos, reservas online, panel, galería con fotos reales, invitación.
- **Horas de juego** (`hs-de-juego/`): página propia, botón en la barra del 3D (con ícono de reloj) y solapa en el panel. El botón de la barra tiene que seguir estando después de cada publicación desde el editor.

## Cómo se trabaja acá
- Este repo es **solo de este cliente**. Se trabaja solo lo que el cliente (o Ronaldo para él) pidió. Nada de pruebas ni ideas nuevas acá: eso va al chat máster y al repo `turnoxok/pruebas`.
- Hablarle a Ronaldo simple, corto y con voseo. Nada técnico.
- Antes de hacer algo, decir en una línea qué se entendió y qué no se va a tocar. Si algo no está claro, una sola pregunta. Nunca suponer.
- Si se habla de "lo de otro chat" u "otro repo", preguntar cuál.
- Decir que no cuando algo es riesgoso. Lo que anda no se toca.
- Palabras fijas: **apagar** = no se ve pero queda guardado; **sacar/borrar** = se elimina; **probar** = aparte, sin publicar; **publicar** = en vivo.
- Al terminar algo, actualizar esta hoja (sección "Estado") y avisarle a Ronaldo en una línea.

## Dónde vive cada cosa (para Claude)
- Se publica con GitHub Pages desde `main`, con dominio propio (archivo `CNAME`). Todo lo que se sube a `main` queda en vivo para el cliente.
- `index.html` lo genera el editor: Ronaldo publica el 3D desde el admin de tuweeb → ficha del salón → editor → «Publicar en su web». **Eso reemplaza `index.html` entero.** Cualquier cambio hecho a mano en `index.html` se pierde en la próxima publicación (ya pasó: un botón de la barra se perdió así). Lo que tenga que quedar en la web va en el proyecto del editor o en archivos aparte (`tema.js`, páginas, `panel/`, `reservar/`), nunca solo a mano en `index.html`.
- El editor del cliente es `editor.html` de este repo; su 3D guardado va adentro (`embedded-project-b64`).
- Reservas y panel: usan la fábrica de tuweeb (`reservar/config.json` y `panel/config.json`, con `"cliente"`). Pagos, vencimientos y suspensión se manejan desde el admin de tuweeb (demo.tuweeb.com/admin).
- **Armado automático** (`.github/workflows/armar.yml`, igual al de planetaninos): cada vez que el editor sube un `index.html` sin armar (con importmap), GitHub lo arma solo en unos minutos con las herramientas de `turnoxok/demo` (`app.js` + piezas `bk-*` comprimidas) y sube «Web armada (automático)». Arma siempre desde cero (borra los `bk-*` viejos). Mientras tanto la web sin armar no usa los `bk-*` (arreglo del 3D negro en `bkCargar` del motor de `editor.html`). Si el armado falla no sube nada y la web queda como estaba.
- `tema-datos.json`: copia de la marca (nombre, colores, logo, dirección) para que la web abra al instante en la primera visita sin esperar a la fábrica (`tema.js`). Si cambia la marca en el admin, la web igual trae la nueva por atrás; conviene rehacer esta copia.

## Estado
Revisado el 2026-12-14.

**Anda**
- 2026-11-27 · Web en quokkapelotero.com (hasta el 17/12 en quokka.tuweeb.com), con el 3D publicado desde el editor.
- 2026-11-27 · Combos con botones para elegir salón, cada uno con su diseño; Selva cambia fondo y colores.
- 2026-11-27 · Horas de juego: página propia, botón con reloj en la barra (el editor ya lo deja al publicar) y solapa en el panel.
- 2026-11-27 · Reservar más rápido: meses con nombre, volver arriba, aviso al subir comprobante.
- 2026-11-27 · Panel · Mi web: muestra pagos, vencimientos, dominio, total acordado, pagado y lo que falta.
- 2026-12-02 · Mi web muestra el presupuesto del admin (detalle por renglón, total y estado «Aprobado») y cada pago con su concepto.
- 2026-12-02 · Tercer salón **Quokka Park** (id S5ad0e1f39b): mismos combos y precios que Original, naranja en reservar, botón armado con la ronda de osos y su logo sobre fondo #78a3cf en planes (assets/marca/boton-park2.webp). Caja separada por salón (con el total de los 3) y cuenta para transferir de cada salón en Ajustes.
- 2026-12-02 · Editor actualizado al de demo (animaciones de personajes y todo lo nuevo), con su 3D de hoy adentro y el botón de hs de juego con reloj que se mantiene al publicar.
- 2026-12-02 · Mapa propio con los 2 salones (Aguado 2280 y Río Negro), cada uno con logo, descripción y «Cómo llegar». Pie con las 2 direcciones y fondo azul #314b73 (el editor lo corrige solo al abrir el 3D). Park en naranja #F26624 en reservas, panel y planes (con fondo naranja al elegirlo).
- 2026-12-02 · Animaciones de personajes (correr, bailar, saltar, saludar, sentado, escalera): archivos en `assets/anim/`, copiados de demo.
- 2026-12-03 · Pantalla de carga: logo de Quokka en vez del de Planeta Niños (el editor lo cambia solo al abrir el 3D) y color propio para los números (Look → carga → «Números»). `tema.js` ya no pisa la carga con el logo en volumen cuando el 3D trae su propio dibujo.
- 2026-12-03 · Cartel «Deslizá para descubrir»: se va al 3er deslizamiento y no vuelve (editor; llega al publicar el 3D). Mismo arreglo en demo.
- 2026-12-03 · Domicilios: Original y Selva en Aguado 2280; Quokka Park en Río Negro 1145 (Neuquén). En el mapa, el pie y la descripción para Google; el editor corrige solo los datos viejos al abrir el 3D. En el mapa los dos usan el logo de Quokka.
- 2026-12-03 · Combos (PC): la foto de cada bloque de «Conocé Quokka» se ve centrada y el título y la descripción ya no quedan afuera.
- 2026-11-27 · Acceso de encargada: ve solo cumples confirmados, marca listo y anota.
- 2026-12-10 · Velocidad: armado automático después de publicar desde el editor, la web abre sin esperar al servidor (`tema-datos.json`, sin la pantalla de tuweeb), 3D comprimido y la carga se va apenas está lista la entrada. Armada una vez a mano: el botón «hs de juego» sigue en la barra y la carga muestra el logo de Quokka.

- 2026-12-10 · Panel nuevo (traído del molde de demo, mezclado con lo propio de Quokka): abre al instante con lo último que vio y se actualiza solo por atrás; instalable como app «Panel Quokka» con el logo; inicio con botonera; «Cumples que vuelven» con el envío automático por mail APAGADO (se prende ahí mismo). Siguen igual: 3 salones, caja por salón con el total, cuenta por salón, hs de juego (solapa en Reservas y habilitar desde un día bloqueado), encargada y Mi web. El ingreso ya no dice «Es una demo». No se trajo del molde: niños/adultos por combo, precio de extras en Planes ni el logo con silueta automática.

- 2026-12-10 · Invitación nueva (la del molde de demo) con el logo y los colores de Quokka; título y vista al compartir con el nombre Quokka.

- 2026-12-10 · Reservas nuevas (`reservar/`, motor del molde de demo con `"asistente": true`, ordenado como pidió Ronaldo): 1 Salón (Original, Selva o Park, con su botón y su color) → 2 Combo (con su descripción y precio «desde») → 3 Tu fiesta (fecha del cumple, nombre y edad) → 4 Día (precio de ese combo) → 5 Horario → 6 Resumen. Sin paso de invitados: el combo ya dice cuántos incluye y los extra se cobran aparte. Desde Combos («Reservar este combo», `?plan=…&salon=…`) entra con salón y combo ya elegidos y arranca en «Tu fiesta». Hora de inicio fija. El pago total con descuento y los invitados extra aparecen porque están cargados en el panel (Ronaldo los quiere así).

- 2026-12-10 · Panel · Nueva reserva (desde Reservas y desde Disponibilidad → Reservar): pide lo mismo que la página de reservas. Turnos con el nombre y el color de su salón, solo los combos de ese salón con su descripción, nombre y edad del niño/a e invitados extra ($ por extra del panel). Total y seña se arman solos (combo + extras) y se pueden corregir. «Cantidad de invitados» solo aparece si el combo no dice cuántos incluye. La caja la toma del salón del turno.
- 2026-12-10 · Panel · Ajustes: se sacó «Color principal» (no hacía nada). Arreglado el error «Cannot read properties of undefined (reading 'catch')» al cancelar «Instalar como app».

- 2026-12-10 · Panel: fondo liso #203258 (al final de `panel/panel.css`).
- 2026-12-10 · Panel instalable: usa el `panel/manifest.webmanifest` propio («Panel Quokka», íconos con el logo, color #203258). Antes el panel armaba el manifiesto en el momento y el celular lo guardaba como acceso directo con el logo de Chrome encima (lo hacían `app.js` y `tema.js`, que ahora no lo tocan en la web del cliente; `tema.js?v=59`).

- 2026-12-10 · Panel · Reservas: el botón + queda siempre flotante abajo a la derecha (arriba de «Inicio» en el celu, también en la compu). En Cumples carga una reserva de cumple; en hs de juego carga una reserva de hs de juego (horario abierto con mesas libres, nombre, WhatsApp, mail, niños, adultos y si ya pagó: efectivo, transferencia o «paga en el lugar»). Usa la misma reserva que la página de hs de juego y después marca el pago con `admin.juegoPago` (con 0 si paga en el lugar, así no vence a los 15 minutos). A la familia le llega el mail de la página. Estado «Falta cobrar» si está confirmada sin pagar todo.
- 2026-12-10 · Panel · Reservas: al tocar la solapa hs de juego se ve un cargador y no se puede apretar dos veces; la lista queda guardada y la próxima vez abre al instante.

- 2026-12-14 · Combos reales de Quokka Park (cargados en el panel): Combo 1 = Combo 2 de Original $1.500.000; Combo 2 = Combo 3 de Original $1.800.000; Combo 3 = Combo 4 de Original $2.000.000; Combo 4 = Combo 4 de Original + nuggets y licuados para los niños $2.150.000. Todos con «Incluye medias antideslizantes para los niños». Original es la referencia de los combos. Siguen 30 niños + 30 adultos y seña 50%.
- 2026-12-14 · Panel · Combos: al editar un combo ya no se borran los niños y adultos que incluye.

- 2026-12-14 · Pago total con descuento: bajó de 25% a 10% en todos los combos de los 3 salones (dato de cada combo en el panel).
- 2026-12-14 · Promo BPN (martes): flyer animado al entrar a la portada (`promo.js`, lo carga `tema.js` solo en la home; una vez por visita; se cierra con X, «Ahora no», tocando afuera o Esc). Logo y tarjetas en `assets/promo/`. Confiable 6 cuotas sin interés; Visa y Mastercard BPN 3 cuotas sin interés.
- 2026-12-14 · Reservas · Resumen: además de seña y pago total 10% OFF, opciones «Tarjeta Confiable BPN: 6 cuotas sin interés» y «Visa o Mastercard BPN: 3 cuotas sin interés» (siempre visibles; `reservar/config.json` → `tarjetas`). Con tarjeta: total sin descuento, el botón dice «Reservar», la reserva lleva en la nota «Pago con tarjeta: … en N cuotas sin interés» y la página final es corta: botón «Enviar por WhatsApp» con toda la reserva (código, salón, fecha, combo, cumpleañero, extras, total, cuotas y tarjeta) para que Constanza mande el link de pago. Ojo: para la fábrica queda como pendiente por transferencia (guarda la fecha 24 hs y el mail automático habla de transferencia); hay que registrar el pago antes de que venza.
- 2026-12-14 · Panel: medio de pago «Tarjeta de crédito» al registrar pagos de cumples (sale elegido solo si la reserva dice «Pago con tarjeta») y en la caja figura «tarjeta de crédito».

- 2026-12-14 · Reservas: se borraron de la planilla (hoja Reservas, sus Pagos y su anotación) las 68 de prueba y EJEMPLO. Hay copia automática del 14/12 a las 3:15 («Reservas · Quokka4 (quokka4) · backup 2026-12-14» en Drive).
- 2026-12-14 · 28 reservas reales cargadas desde el panel (dic 2026 a jun 2027), confirmadas, con el precio del combo y sin pagos. Las que no decían salón van a Original. Los horarios distintos tienen un turno especial solo para ese día («Horario especial»): 14/1 Original y Selva 18:30-21, 16/1 16-21, 23/1 18:30-21:30 (Maui), 27/1 17-19:30, 6/2 18:30-21, 21/2 18:30-21, 9/3 17-19:30. Los turnos normales que se pisan quedan ocupados solos (no hizo falta bloquear).

- 2026-12-14 · Sistema limpio: se borraron de la planilla todas las hs de juego de prueba y EJEMPLO (horarios y reservas), todos los movimientos de caja (ingresos de hs de juego y gastos de EJEMPLO) y todos los bloqueos (sin ninguno). Quedan los combos, turnos, textos de «Cumples que vuelven» y Mi web. Caja de diciembre en 0 con $10.230.000 por cobrar de las reservas reales.
- 2026-12-14 · Portal 3D de Quokka Selva (de Tripo) achicado de 144 MB a 4,3 MB (150 mil caras, misma textura) en `assets/models/quokka-selva-portal.glb`, listo para usar en el editor.
- 2026-12-15 · Editor: se sumaron piezas del 3D de Planeta Niños en la carpeta «Traído de Planeta Niños» (el editor la muestra como «Traído de Quokka»), cada conjunto agrupado para moverlo o girarlo entero: lomas de pasto, matas, piedras de orilla, puente y lago, castillo, tótem, mesa con sombrilla y banco, torre mirador y desembarco, globo aerostático, rayuela, metegol y 1 bandera (con el logo de Quokka). Quedan en el mismo lugar que en Planeta Niños; se ven en la web recién cuando Ronaldo publique el 3D.
- 2026-12-15 · Reservas: se puede reservar hasta fin del mes actual + 5 (en diciembre hasta mayo, en enero hasta junio) en los 3 salones (`reservar/config.json` → `mesesHastaFin: 5`, recorta lo que trae la fábrica). En el panel, Ajustes → «Hasta cuántos meses antes» tiene que quedar en 6 (si baja a 5 corta a mitad de mes).
- 2026-12-15 · Quokka Park abre el 12/2/2027: sus 5 turnos valen desde esa fecha (panel) y lleva la etiqueta naranja «NUEVO · Abre el 12 de febrero» en el botón de planes, en el título «Combos de Quokka Park» y en el paso 1 de reservas (desde el 12/2 dice solo «NUEVO»).
- 2026-12-15 · Descuento del 10% = en efectivo: en el resumen de reservas dice «Pago total en efectivo: $… (10% OFF)» y en el panel el campo del combo dice «Descuento si paga todo junto en efectivo». Los 12 combos ya estaban en 10%.
- 2026-12-15 · Casita del árbol de Quokka Selva (de Tripo) achicada de 184 MB a 5,9 MB (150 mil caras) en `assets/models/quokka-selva-casita.glb`, agregada al editor como «Casita del árbol Selva» (del otro lado del portal).
- 2026-12-15 · Combo 2 de Original y Selva y Combo 1 de Park (panel): «Salón + comida y bebida para los niños… pensados para los 30 chicos. Los adultos pueden traer lo que prefieran para ellos.» Se ve igual en planes y reservas.
- 2026-12-15 · Planes: las 4 fotos de «Conocé Quokka» (contenido «detalle») tienen título y descripción (mesas, mesa principal, toboganes, rincón de los más chiquitos). Preguntas frecuentes: «¿Cómo se paga?» con 10% en efectivo y tarjetas BPN; nuevas: anticipación (5 meses), dónde están los salones y cuándo abre Park.
- 2026-12-15 · Link de la reserva (WhatsApp desde el panel y mails): ahora es https://quokkapelotero.com/reservar/?codigo=…. Es el ajuste `urlReservas` de la fábrica.
- 2026-12-15 · Vegetación de la selva (palmeras, plantas y piedras, de Tripo) achicada de 191 MB a 4,6 MB (150 mil caras) en `assets/models/quokka-selva-vegetacion.glb`; Ronaldo la agrega él al 3D.
- 2026-12-15 · Sumados al 3D de Ronaldo (su .json del 15/12 19:37, devuelto para abrir con Archivo → «Abrir .json»), carpeta «Hamacas, cancha y portal», traídos de demo: Hamacas (hamacas gemelas + su pasto), Cancha de fútbol (líneas, 2 arcos, pelota) y Portal con plataforma (Pórtico de tres cintas con globos + Medallón de bienvenida). Mismas posiciones que en demo. Copia también en `editor.html`.
- 2026-12-15 · Piso torcido en la web: la forma «piso» tenía guardado un giro (inclinación -16,7° y giro Z 55°) que el editor no muestra en las formas pero la web sí aplica. Se pusieron en 0 en todas las poses (json devuelto a Ronaldo para abrir, guardar en la ficha y publicar).
- 2026-12-16 · Paleta de Quokka en las bolitas de color del editor (#3257A7, #EE2D24, #FFCD04, #216935, #E69AC3, #FFE8CE, #FEECA0, #74A0CF, #F26624, #B678B3) y 3D marcado «tuweebPropio» (el editor ya no pasa los colores por el pintor de la marca). Va en el .json devuelto a Ronaldo para abrir y guardar en la ficha.
- 2026-12-16 · 3D repintado con la paleta (violetas → azul #3257A7, rosas → #E69AC3, celestes → #74A0CF, ámbar → #FFCD04, verdes → #216935; blancos, grises y maderas quedan). No se tocaron personajes, modelos (portal, casita, selva) ni logos. Torta de Atípico (159 piezas) en el grupo «Torta», en el punto cero, con colores de la paleta. Json devuelto para «Subir un .json nuevo» en la ficha.
- 2026-12-16 · Fondo de Quokka (pasto, árboles, montañas, de Tripo) achicado de 182 MB a 4,3 MB (150 mil caras) en `assets/models/quokka-fondo.glb`; Ronaldo lo agrega él al 3D.
- 2026-12-16 · Imagen de la promo BPN para el tótem (mismo diseño del flyer, sin botón ni texto chico, vertical 1000×2125) en `assets/promo/totem-bpn.jpg`; Ronaldo la pone él en el tótem.
- 2026-12-16 · Editor de la ficha quedaba en negro (la web anda bien). Para alivianar la placa de video, las texturas de casita, vegetación y fondo bajaron de 2048 a 1024 (mismos links). Portal ya estaba en 512.
- 2026-12-16 · Pintor de la marca apagado en la web para el 3D (`tema.js`: `T.colorear`, `T.hexEscena` y `T.recolorear` no cambian nada); el 3D se ve con los colores del editor. Las páginas siguen con la marca.
- 2026-12-16 · Entrada más liviana: con la carga apagada en el editor no aparece nada mientras baja el código (ni contador ni fondo azul): sale el cartel de la promo (fondo casi transparente, `promo.js?v=2`) y detrás se ve el 3D armándose y se sacaron los «preload» de modelos que el 3D no usa (techo-pelotero, arbustos). Lo hace `.github/quokka-ajustes.py`, que `armar.yml` corre solo después de cada publicación (también le pone versión a `app.js`).
- 2026-12-16 · Entrada como Planeta Niños: con la carga apagada, el motor de `editor.html` (al publicar) agrega `#q-ent`: fondo azul de la marca con la cara de Quokka (crema, webp en línea) saltando y tres puntos amarillos; se va con fundido cuando React dibujó la primera página y se ven las imágenes (máx. 1,5 s más) o a los 12 s. Copia de su 3D del 16/12 23:34 en `editor.html`. Llega a la web cuando Ronaldo recargue el editor (Ctrl+F5) y publique.
- 2026-12-17 · Logo de Quokka con margen para la portada del 3D en `assets/marca/logo-portada.png` (Ronaldo lo pone él en la página).
- 2026-12-17 · Dominio propio **quokkapelotero.com** (`CNAME` lo cambió Ronaldo). Cambiados los links de la web (datos para Google en `index.html`), el 3D guardado en `editor.html` y el editor, que al abrir el 3D cambia solo cualquier quokka.tuweeb.com o turnoxok.github.io/quokka4 por quokkapelotero.com. Link de las reservas (WhatsApp y mails, `urlReservas` en la hoja Config de la fábrica) ahora https://quokkapelotero.com/reservar/. La ficha del admin ya abre el editor en quokkapelotero.com. quokka.tuweeb.com ya no abre y no se redirige (decisión de Ronaldo).
- 2026-12-17 · Combo 4 de Original y Selva y Combos 3 y 4 de Park: «fruta y verdura» pasó a «frutas» (hoja Planes de la fábrica). Los Combo 2 (y Combo 1 de Park) siguen diciendo «frutas y verduras».
- 2026-12-17 · Reservas: debajo del código de reserva dice «Te mandamos un mail con tu reserva. Si no lo ves, revisá la carpeta de spam o correo no deseado.» (`reservar.js?v=20261217a`).
- 2026-12-17 · Compartir y Google: imagen para WhatsApp/redes `assets/marca/og.jpg` (1200×630, cara y logo de Quokka en crema sobre azul). En la portada la pone el editor al abrir el 3D (seo.image, color #3257A7, «Río Negro 1145») y además `quokka-ajustes.py` si falta. Planes, galería, invitación, reservar, hs de juego y mapa con título, descripción e imagen de Quokka (antes decían «demo tuweeb»). `robots.txt` (sin panel ni editor) y `sitemap.xml`.
- 2026-12-17 · Dirección de Park: en reservas el encabezado muestra la del salón elegido (Park → Río Negro 1145; antes de elegir, las dos) y la invitación tiene «¿En qué salón es?» (Original/Selva/Park; también `?salon=park`): con Park pone Quokka Park, Río Negro 1145 y su mapa en la tarjeta y en el WhatsApp.
- 2026-12-17 · Cuenta general de transferencia = la de Original (Quokka.pelo, Tiemroth María Constanza, MP), sin la nota «Datos de prueba». Todos los combos dicen «frutas» (ya no «frutas y verduras»).
- 2026-12-17 · Buscadores e IA (Google, ChatGPT, etc.): `llms.txt` (resumen de Quokka: salones, direcciones, combos con precio «desde», pagos, preguntas frecuentes, links) y en `planes.html` datos estructurados (los 3 salones con sus combos y precios, preguntas frecuentes) + texto legible sin JavaScript (entre `<!-- quokka-seo -->`). **Si cambian precios o combos en el panel, rehacer `llms.txt` y ese bloque.** `planes-datos.json` vaciado (`{}`): tenía los combos de Planeta Niños y se veían un instante en la primera visita.
- 2026-12-17 · Google Search Console: etiqueta `google-site-verification` en todas las páginas (en la portada también la pone `quokka-ajustes.py` al publicar). Bing: `BingSiteAuth.xml` en la raíz. Horario de atención 24 hs todos los días (dock del 3D; el editor cambia solo el horario del molde) en Google y en la portada.
- 2026-12-17 · Animaciones nuevas (Mixamo, FBX de Ronaldo pasados al formato de `assets/anim/`): «Correr y girar» (`Running_To_Turn.json`, se hace una vez en el tramo, como Saltar) y «Sentado aplaudiendo 2» (`Sitting_Clap_1.json`, se repite). La «Sentado aplaudiendo» de antes queda igual. Están en la lista de acciones del editor (`ANIM_LIB`).
- 2026-12-17 · Contador «000» volvía a aparecer después de publicar (el ajuste buscaba un nombre de `app.js` que cambió). Ahora con la carga apagada lo sacan el motor de `editor.html` al publicar y `quokka-ajustes.py` (si hay `#q-ent`). Arreglado también en la web en vivo.
- 2026-12-18 · Sombra del sol: piezas chicas apoyadas en el piso (pelota) tenían un círculo sin sombra debajo (el corrimiento de la sombra era de ~5 cm). En `SunLight` del motor: bias -0.00001 y normalBias = medio píxel de sombra (Área ÷ resolución × 0,5, tope 0,03). Probado aparte. Llega a la web al publicar.
- 2026-12-18 · Combos: «Todos los horarios» de Original mostraba como fijos los turnos especiales de un solo día (los de las reservas cargadas a mano). `planes.html` ya no muestra turnos con desde = hasta o etiqueta «Horario especial». Los turnos y las reservas no se tocaron.

**A medias**
- Reservas reales cargadas a mano (28) sin nombre, teléfono ni pagos: dicen «Reserva» (o «Cumple de Maui») y la nota pide completarlas.
- Galería: tiene fotos reales, pero son solo 3 y se repiten.
- Cartel de suspendido: el archivo `estado-web.js` está en el repo, pero ninguna página lo carga.
