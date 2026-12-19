/* ============================================================
DATOS · "¿Qué hago con lo que tengo en casa?"
   MAT = materiales. Cada uno trae: cómo prepararlo, bolsa, datos curiosos, tips y tutoriales.
   Cada tutorial: [título, dificultad, tiempo, materiales, "paso 1|paso 2|…", consejo/seguridad, búsqueda para YouTube]
   Para añadir un tutorial, copia una línea de `tuts` y cámbiale el texto.
   Los videos se buscan en YouTube con la palabra clave de la última casilla (así el enlace nunca se rompe).
   Si quieres un video fijo, agrega un 8.º valor con el ID del video de YouTube (lo que va después de "v=").
   ============================================================ */

const MAT = {
  plastico: {
    ico: "🧴", n: "Plástico", b: "b", taller: 3,
    prep: ["Vacía el envase por completo.", "Enjuágalo con un poco de agua y déjalo secar.", "Quita la tapa y aplástalo para que ocupe menos.", "Guárdalo aparte de los residuos de comida."],
    nota: "Una bolsa plástica limpia también va en la bolsa blanca, pero depende de lo que reciba el recolector de tu zona.",
    datos: [
      "Una botella plástica puede tardar cientos de años en degradarse (las estimaciones hablan de unos 450 años).",
      "El plástico de las botellas (PET) se puede reciclar y convertir en fibras para fabricar ropa, como prendas de poliéster.",
      "Las tapas suelen ser de un plástico distinto al de la botella. Pregunta en tu zona si las reciben juntas o aparte.",
      "Un plástico limpio y seco tiene muchas más posibilidades de ser aprovechado que uno sucio.",
    ],
    tips: ["Aplasta las botellas y ciérralas con su tapa: ocupan menos espacio.", "Nunca quemes plástico: libera humo tóxico.", "Reutilizar es mejor que reciclar: antes de botar, pregunta «¿para qué más me sirve?»."],
    tuts: [
      ["Maceta con botella", "Fácil", "30 min", "Botella plástica, tijeras, tierra, una planta", "Lava la botella.|Un adulto la corta por la mitad.|Haz 3 o 4 huecos pequeños en el fondo para el drenaje.|Llénala con tierra y siembra.", "Lija o cubre el borde del corte con cinta para no cortarte.", "maceta con botella plástica reciclada"],
      ["Maceta colgante", "Fácil", "40 min", "Botella, cuerda o lazo, tijeras, clavo", "Corta la botella a la mitad (un adulto).|Haz 3 huecos cerca del borde, a la misma distancia.|Pasa un lazo por cada hueco y únelos arriba con un nudo.|Llena con tierra, siembra y cuélgala.", "Cuélgala donde no se golpee la gente.", "maceta colgante con botella plástica"],
      ["Riego por goteo con botella", "Medio", "20 min", "Botella con tapa, clavo, agua", "Perfora la tapa con un clavo caliente (adulto).|Llena la botella con agua y ciérrala.|Entiérrala boca abajo junto a la planta.|Rellénala cuando se vacíe.", "Ideal para días de calor o cuando viajas.", "riego por goteo con botella reciclada"],
      ["Alcancía de botella", "Fácil", "30 min", "Botella con tapa, cuchilla o tijeras, pintura o papel", "Lava y seca la botella.|Un adulto corta una ranura del tamaño de una moneda.|Decórala con pintura o papel.|¡Empieza a ahorrar!", "La ranura debe quedar lisa; pasa una lija.", "alcancía con botella plástica"],
      ["Organizador de escritorio", "Fácil", "45 min", "Botellas, tijeras, pegante, papel de colores", "Corta las botellas a distintas alturas (adulto).|Forra cada una con papel o tela.|Pégalas sobre una base de cartón.|Úsalas para lápices, tijeras y reglas.", "Lija los bordes antes de forrar.", "organizador de escritorio con botellas recicladas"],
      ["Comedero para pájaros", "Medio", "45 min", "Botella grande, 2 cucharas de madera, cuerda, semillas", "Haz dos cortes opuestos y cruzados cerca del fondo para meter las cucharas (adulto).|Las cucharas quedan como posadero.|Llena con semillas por la boca.|Cuélgalo de un árbol, lejos de gatos.", "Cambia las semillas si se mojan o se enmohecen.", "comedero para pájaros con botella plástica"],
      ["Huerta vertical con botellas", "Medio", "2 horas", "Varias botellas, cuerda, tierra, plántulas, clavo", "Corta una ventana en cada botella (adulto).|Haz huecos de drenaje y pasa la cuerda para colgarlas en fila vertical.|Llena con tierra.|Siembra cilantro, cebollín o lechuga.", "Elige un lugar con sol de media mañana.", "huerta vertical con botellas plásticas"],
      ["Ecoladrillo", "Fácil", "Varios días", "Botella PET con tapa, bolsas y envolturas plásticas limpias y secas, un palo", "Junta plástico limpio y seco (bolsas, envolturas).|Mételo en la botella con un palo, apretando muy bien.|Llénala hasta que quede dura.|Úsalos para bancas, muros de jardín o maceteros.", "El plástico debe estar totalmente seco, sin comida.", "cómo hacer ecoladrillos con botellas"],
      ["Juegos con tapas", "Fácil", "30 min", "Tapas de botella, marcadores o pegatinas, cartón", "Lava y seca las tapas.|Pinta o pega números y dibujos.|Arma un tres en raya, un dominó o un tiro al blanco.|Guárdalas en una caja.", "Usa tapas grandes para niños pequeños (se atragantan).", "juegos con tapas de botella recicladas"],
      ["Hilo con bolsas plásticas (plarn)", "Medio", "2 horas", "Bolsas plásticas limpias, tijeras", "Aplana la bolsa y quítale asas y base.|Córtala en tiras de 3 cm en forma de anillos.|Une los anillos entre sí con un nudo.|Teje con crochet o a mano para hacer tapetes o bolsas.", "Usa solo bolsas limpias y secas.", "plarn tejer bolsas plásticas reciclar"],
    ],
  },

  carton: {
    ico: "📦", n: "Cartón", b: "b", taller: 2,
    prep: ["Mantenlo seco y limpio.", "Desármalo y aplánalo.", "Si tiene grasa (como la caja de pizza), la parte con grasa no se aprovecha: usa solo la parte limpia."],
    nota: "Mojado o con grasa se contamina. Guárdalo bajo techo.",
    datos: [
      "Las fibras del cartón y del papel se pueden reciclar varias veces (alrededor de 5 a 7), pero se acortan en cada ciclo.",
      "El cartón corrugado de las cajas tiene una capa ondulada en el medio: por eso es tan resistente.",
      "El cartón mojado o con grasa suele rechazarse en el reciclaje porque daña la pulpa.",
      "En la huerta, una capa de cartón sin tinta brillante ayuda a frenar la maleza y a conservar la humedad.",
    ],
    tips: ["Quita la cinta y las grapas grandes antes de reciclar.", "Aplana las cajas: ocupan mucho menos.", "Un cartón limpio se puede reutilizar para organizar, jugar y sembrar."],
    tuts: [
      ["Portalápices de cartón", "Fácil", "45 min", "Tubos o cajitas de cartón, tijeras, pegante, papel decorativo", "Corta los tubos a diferentes alturas.|Pégalos sobre una base de cartón.|Fórralos con papel decorativo.|Ponlos en tu escritorio.", "Cuidado con las tijeras si hay niños.", "portalápices con cartón reciclado"],
      ["Caja organizadora", "Fácil", "1 hora", "Caja de cartón, cuchilla o tijeras, regla, papel o tela", "Mide y corta la caja a la altura que quieras (adulto).|Forra por dentro y por fuera.|Haz divisiones con tiras de cartón.|Etiqueta cada espacio.", "La cuchilla solo la usa un adulto.", "caja organizadora de cartón reciclado"],
      ["Revistero", "Fácil", "40 min", "Caja de cereal o de cartón delgado, tijeras, pegante, papel", "Dibuja una línea inclinada de lado a lado de la caja.|Córtala (adulto).|Forra y decora.|Pon revistas o cuadernos.", "Las cajas de cereal son perfectas por ser delgadas.", "revistero con caja de cereal"],
      ["Casita para gatos", "Medio", "1 hora", "Caja grande, cuchilla, cinta, un cojín o tela", "Haz una puerta redonda o cuadrada (adulto).|Refuerza con cinta por fuera.|Pon una tela o cojín dentro.|Colócala en un lugar tranquilo.", "No uses grapas ni pegantes tóxicos que el gato pueda lamer.", "casita de cartón para gatos"],
      ["Semillero con cartón de huevos", "Fácil", "20 min", "Cartón de huevos, tierra, semillas, agua", "Corta la tapa y usa solo los huecos.|Llena cada hueco con tierra.|Siembra 2 o 3 semillas.|Cuando crezcan, siembra el hueco completo en la tierra: el cartón se descompone.", "Riega con poco agua, con un atomizador.", "semillero con cartón de huevos"],
      ["Cuaderno con tapas de cartón", "Medio", "1 hora", "Hojas usadas por un lado, cartón delgado, aguja gruesa e hilo, o ganchos", "Corta las hojas al mismo tamaño.|Haz dos tapas de cartón un poco más grandes.|Perfora y cose el lomo, o usa anillos.|Decora la portada.", "Los niños pequeños necesitan ayuda de un adulto con la aguja.", "cuaderno artesanal con cartón y hojas recicladas"],
      ["Marco de fotos", "Fácil", "30 min", "Cartón, tijeras, pegante, pintura o tela", "Corta dos rectángulos de cartón iguales.|Recorta una ventana en uno de ellos.|Pégalos por tres lados y deja uno abierto para meter la foto.|Pinta o forra.", "Haz un soporte con un triángulo de cartón.", "marco de fotos con cartón reciclado"],
      ["Estantería de cajas", "Medio", "1 hora", "Cajas del mismo tamaño, cinta, pegante o pistola de silicona (adulto)", "Refuerza las cajas por dentro con cartón extra.|Pégalas en forma de cuadrícula.|Forra el conjunto con papel o pintura.|Apóyala contra la pared.", "No pongas objetos pesados: es para cosas livianas.", "estantería con cajas de cartón"],
      ["Rompecabezas casero", "Fácil", "40 min", "Cartón, una lámina o foto, pegante, tijeras", "Pega la imagen sobre el cartón.|Déjala secar bien.|Dibuja piezas por detrás y córtalas.|Mézclalas y arma.", "Usa pocas piezas para niños pequeños.", "cómo hacer un rompecabezas con cartón"],
      ["Acolchado para la huerta", "Fácil", "30 min", "Cartón sin tintas brillantes ni cinta, agua", "Quita cintas y etiquetas.|Extiende el cartón sobre la tierra, alrededor de las plantas.|Moja bien el cartón.|Cúbrelo con hojas secas o tierra.", "No uses cartón con brillos o plástico.", "acolchado con cartón en la huerta"],
    ],
  },

  papel: {
    ico: "📄", n: "Papel", b: "b", taller: 1,
    prep: ["Mantenlo seco y sin restos de comida.", "Sepáralo de servilletas sucias y papel con grasa.", "No lo arrugues junto a residuos húmedos."],
    nota: "El papel de cuaderno limpio sirve para hacer papel reciclado en casa.",
    datos: [
      "Reciclar papel gasta menos agua, energía y árboles que fabricarlo desde cero; las cifras cambian según el proceso.",
      "Las fibras del papel se acortan cada vez que se recicla; por eso un mismo papel se reutiliza varias veces, pero no infinitamente.",
      "El papel térmico de muchas facturas no suele reciclarse con el papel normal.",
      "El papel triturado sirve en el compost como material «seco» que equilibra las cáscaras húmedas.",
    ],
    tips: ["Usa las dos caras de la hoja antes de reciclar.", "Guarda el papel limpio en una caja aparte.", "Imprime solo lo necesario y en doble cara."],
    tuts: [
      ["Papel reciclado", "Fácil", "1 día (con secado)", "Papel usado, agua, licuadora, bastidor de malla, trapos", "Rompe el papel en trozos y remójalo unas 4 horas.|Licúalo con agua (con ayuda de un adulto).|Filtra la pulpa en la malla.|Prensa con trapos y seca al aire.", "La licuadora la usa un adulto.", "cómo hacer papel reciclado en casa"],
      ["Libreta con hojas usadas", "Fácil", "30 min", "Hojas usadas por un lado, cartón, ganchos o hilo", "Corta las hojas al mismo tamaño.|Haz la tapa con cartón.|Júntalas con ganchos, anillos o costura.|Decora la portada.", "Revisa que el reverso no tenga datos personales.", "libreta con hojas recicladas"],
      ["Sobres con revistas", "Fácil", "20 min", "Hojas de revista, tijeras, pegante", "Desdobla un sobre viejo y úsalo de molde.|Calca sobre la revista y corta.|Dobla y pega las solapas.|Úsalos para cartas o para guardar semillas.", "Escoge hojas con colores bonitos.", "sobres hechos con revistas recicladas"],
      ["Cuentas de papel (collar)", "Medio", "1 hora", "Tiras de revista, palillo, pegante, hilo", "Corta tiras largas en forma de triángulo.|Enrolla desde la parte ancha en un palillo.|Pega la punta y barnízalas con pegante diluido.|Ensártalas en el hilo.", "Deja secar bien antes de ensartar.", "collar de papel reciclado hecho con revistas"],
      ["Bolsa de regalo con periódico", "Fácil", "30 min", "Periódico, pegante, cuerda o lazo", "Dobla el periódico y arma un cilindro.|Pega el borde y dobla la base.|Haz asas con cuerda.|Decora con dibujos.", "Pega bien la base para que aguante.", "bolsa de regalo con papel periódico"],
      ["Maceta de papel periódico", "Fácil", "20 min", "Periódico, un vaso para usar de molde, tierra, semillas", "Envuelve el vaso con periódico.|Dobla la base y pega.|Retira el vaso.|Llena con tierra y siembra: se siembra todo en la tierra.", "El papel con tinta de colores no es ideal; usa solo letra negra.", "macetas biodegradables de papel periódico"],
      ["Papel maché", "Medio", "2 horas + secado", "Tiras de periódico, harina, agua, un molde (plato o cuenco)", "Mezcla harina y agua hasta una pasta ligera.|Moja tiras de periódico en la pasta.|Cubre el molde con varias capas.|Seca bien, desmolda y pinta.", "No pongas comida sobre el papel maché.", "cuenco de papel maché con periódico"],
      ["Caja de origami", "Fácil", "15 min", "Una hoja cuadrada de papel usado", "Marca los dobleces por la mitad en cruz.|Lleva las cuatro esquinas al centro.|Repite hasta formar las paredes.|Ábrela y dale forma.", "Usa hojas cuadradas para que quede perfecta.", "caja de origami fácil paso a paso"],
      ["Papel con semillas", "Medio", "1 día", "Papel reciclado (pulpa), semillas pequeñas, bastidor", "Prepara la pulpa como en «Papel reciclado».|Mezcla con semillas pequeñas (albahaca, cilantro).|Extiéndelo, prénsalo y sécalo.|Úsalo para tarjetas: se siembra.", "Que las semillas no queden mojadas mucho tiempo.", "papel con semillas casero"],
      ["Papel triturado para el compost", "Fácil", "10 min", "Papel sin tinta de colores ni plástico, tijeras", "Rompe o tritura el papel en pedazos pequeños.|Mézclalo con cáscaras y restos de comida.|Revuelve cada semana.|Humedece si está muy seco.", "No uses papel brillante ni con plástico.", "papel en el compost casero"],
    ],
  },

  vidrio: {
    ico: "🫙", n: "Vidrio", b: "b", taller: 9,
    prep: ["Lava el frasco o la botella.", "Quítale la tapa.", "Manéjalo con cuidado; si se rompe, envuélvelo antes de botarlo."],
    nota: "Los frascos sanos se reutilizan: organizadores, vasos o floreros.",
    datos: [
      "El vidrio se puede reciclar muchas veces sin perder calidad.",
      "Un frasco de vidrio puede tardar miles de años en degradarse.",
      "Espejos, bombillos y vidrio de ventana no se reciclan con frascos y botellas, porque se funden a temperaturas distintas.",
    ],
    tips: ["Un frasco limpio es el mejor recipiente reutilizable.", "Si se rompe, envuélvelo en papel o cartón antes de botarlo.", "Quita las etiquetas remojándolas en agua tibia."],
    tuts: [
      ["Frasco organizador", "Fácil", "30 min", "Frascos de vidrio sanos, pintura o tela", "Lava los frascos y quítales la etiqueta.|Pinta o forra la tapa.|Etiqueta lo que guardarás.|Úsalos para botones, clips o especias.", "No uses frascos rotos ni con grietas.", "frascos de vidrio organizadores reciclados"],
      ["Portavelas de frasco", "Fácil", "20 min", "Frasco, vela pequeña, arena o piedritas", "Lava y seca el frasco.|Pon arena o piedritas en el fondo.|Coloca la vela encima.|Decora por fuera con cuerda o pintura.", "Nunca dejes una vela encendida sin cuidado.", "portavelas con frasco de vidrio reciclado"],
      ["Florero con botella", "Fácil", "20 min", "Botella de vidrio, pintura o cuerda, agua, flores", "Lava la botella.|Pinta o envuelve con cuerda.|Llénala con agua.|Pon flores o ramas.", "Cuida que no se caiga: llénala con un poco de piedras para dar peso.", "florero con botella de vidrio reciclada"],
      ["Terrario en frasco", "Medio", "45 min", "Frasco grande, piedritas, carbón, tierra, plantas pequeñas", "Pon piedritas en el fondo para el drenaje.|Agrega una capa fina de carbón y luego tierra.|Siembra plantitas pequeñas.|Humedece apenas y cierra o deja abierto según la planta.", "Ponlo con luz, sin sol directo.", "terrario en frasco de vidrio"],
      ["Vasos con botellas", "Medio", "1 hora", "Botella de vidrio, cortador de botellas (adulto), lija", "Un adulto corta la botella con un cortador especial.|Lija el borde para quitar filos.|Lávalos.|Úsalos como vasos o portalápices.", "Solo un adulto corta vidrio.", "cómo hacer vasos con botellas de vidrio"],
      ["Frascos para alimentos secos", "Fácil", "15 min", "Frascos con tapa, etiquetas", "Lava y seca muy bien.|Llena con arroz, granos o pasta.|Etiqueta con el contenido y la fecha.|Guarda en un lugar fresco.", "Que el frasco quede completamente seco por dentro.", "frascos de vidrio para guardar alimentos"],
    ],
  },

  metal: {
    ico: "🥫", n: "Latas y metal", b: "b", taller: 9,
    prep: ["Vacía la lata y enjuágala.", "Déjala secar.", "Aplástala con cuidado de no cortarte."],
    nota: "La lata de aluminio limpia se aprovecha; ten cuidado con el borde.",
    datos: [
      "Reciclar aluminio ahorra cerca del 95 % de la energía que se gasta en producirlo desde cero.",
      "Una lata de aluminio puede volver a ser lata en pocas semanas.",
      "Prueba del imán: el acero se pega a un imán; el aluminio no.",
    ],
    tips: ["Lija o cubre con cinta el borde cortante.", "Lava bien la lata para que no atraiga insectos.", "Las latas de atún o de conserva son buenas para macetas y organizadores."],
    tuts: [
      ["Portalápices de lata", "Fácil", "30 min", "Lata limpia, papel o pintura, pegante", "Lava y seca la lata.|Cubre el borde con cinta o dobla hacia adentro (adulto).|Fórrala con papel, tela o pintura.|Úsala para lápices o pinceles.", "Revisa que no queden filos.", "portalápices con lata reciclada"],
      ["Maceta de lata", "Fácil", "30 min", "Lata, clavo y martillo, pintura, tierra", "Haz 3 huecos de drenaje en el fondo con clavo y martillo (adulto).|Pinta la lata.|Llénala con tierra.|Siembra hierbas o suculentas.", "Usa una tabla debajo para martillar.", "maceta con lata reciclada"],
      ["Farol de lata", "Medio", "1 hora + congelar", "Lata, agua, clavo y martillo, vela pequeña", "Llena la lata con agua y congélala.|Con el hielo adentro, haz huecos con clavo y martillo siguiendo un dibujo.|Deja derretir.|Pon una vela de té dentro.", "Hazlo con adulto y no dejes la vela sola.", "farol con lata reciclada y clavo"],
      ["Organizador de pared", "Medio", "1 hora", "Latas, pintura, tornillos o cinta doble faz fuerte, tabla", "Pinta las latas.|Fíjalas a una tabla en filas.|Cuelga la tabla en la pared.|Guarda herramientas o artículos pequeños.", "Cubre el borde cortante.", "organizador de pared con latas recicladas"],
      ["Maracas con latitas", "Fácil", "30 min", "Dos latas pequeñas, arroz o semillas, cinta fuerte", "Pon un poco de arroz dentro de una lata.|Tapa con la otra y sella con cinta.|Decora con pintura.|¡A sonar!", "Sella muy bien para que no salga el arroz.", "maracas hechas con latas recicladas"],
      ["Comedero de lata", "Fácil", "30 min", "Lata, cuerda, pintura, semillas", "Haz dos huecos arriba para la cuerda.|Pinta y deja secar.|Cuélgala con la boca de lado.|Pon semillas dentro.", "Cuelga lejos del alcance de gatos.", "comedero para pájaros con lata"],
    ],
  },

  textil: {
    ico: "👕", n: "Ropa y tela", b: "n", taller: 4,
    prep: ["Lava la prenda si va a reutilizarse o donarse.", "Si está en buen estado, dónala antes de botarla.", "Si está muy dañada, úsala como trapo, relleno o para manualidades."],
    nota: "La ropa en buen estado se dona; la muy dañada se reutiliza como trapo o relleno antes de ir a la bolsa negra.",
    datos: [
      "Según estimaciones de WWF, producir una camiseta de algodón puede requerir unos 2.700 litros de agua.",
      "Alargar la vida de una prenda reduce su impacto ambiental.",
      "El algodón y la tela vieja sirven para trapos, cuerdas y relleno.",
    ],
    tips: ["Antes de botar ropa, pregunta si alguien la necesita.", "Convierte camisetas viejas en trapos de cocina.", "Guarda botones y cierres para otras costuras."],
    tuts: [
      ["Bolsa de camiseta sin coser", "Fácil", "15 min", "Camiseta vieja, tijeras", "Corta las mangas y el cuello.|Corta flecos en la parte de abajo.|Anuda los flecos de adelante con los de atrás.|¡Lista para el mercado!", "Anuda dos veces para que aguante peso.", "bolsa de camiseta sin coser"],
      ["Trapos de cocina", "Fácil", "10 min", "Camisetas viejas, tijeras", "Lava la prenda.|Corta cuadrados de 30 cm.|Úsalos para limpiar.|Lávalos cuando se ensucien.", "No uses prendas con químicos o pintura.", "trapos reutilizando camisetas viejas"],
      ["Hilo de trapillo y tapete", "Medio", "2 horas", "Camisetas viejas, tijeras, ganchillo", "Corta tiras en espiral de 2 cm.|Estíralas para que se enrollen.|Teje con ganchillo en círculos.|Haz un tapete o canasta.", "Elige telas del mismo grosor.", "trapillo con camisetas tapete"],
      ["Cojín con retazos", "Medio", "1 hora", "Retazos de tela, hilo y aguja, relleno de retazos", "Corta dos cuadrados de tela.|Cóselos por tres lados.|Rellena con retazos pequeños.|Cierra el cuarto lado.", "Sé cuidadoso con la aguja.", "cojín hecho con retazos"],
      ["Diadema o scrunchie", "Fácil", "30 min", "Tela, elástico, aguja e hilo", "Corta una tira de 40 x 10 cm.|Dóblala a lo largo y cóselo por el lado largo.|Pasa el elástico.|Cierra las puntas.", "Lava la tela antes de usarla.", "scrunchie con tela reciclada"],
      ["Bolsitas de semillas o lavanda", "Fácil", "30 min", "Retazo de tela, hilo, semillas o lavanda seca", "Corta un cuadrado de tela.|Pon semillas en el centro.|Júntalo y átalo con un hilo.|Úsalo como aromatizante.", "Si hay niños, cierra muy bien.", "bolsitas de tela con retazos"],
    ],
  },

  organicos: {
    ico: "🍌", n: "Restos de comida", b: "v", taller: 5,
    prep: ["Separa cáscaras de fruta y verdura, y cáscaras de huevo.", "Van en la bolsa verde, aparte de lo demás.", "No los mezcles con plástico ni con papel."],
    nota: "Mezclar orgánicos con lo reciclable es lo que más contamina el material limpio.",
    datos: [
      "En muchos hogares, una buena parte de la basura es orgánica y se puede convertir en abono.",
      "Los residuos orgánicos en los rellenos sanitarios producen metano, un gas que calienta el planeta.",
      "Una compostera casera puede producir abono en unos meses.",
    ],
    tips: ["Evita compostar carnes, lácteos y comida muy grasosa en casa.", "Corta los residuos en trozos pequeños: se descomponen más rápido.", "Tapa la compostera y revuelve cada semana."],
    tuts: [
      ["Compostera casera con balde", "Medio", "1 hora + semanas", "Balde con tapa, taladro, tierra, hojas secas, cáscaras", "Haz huecos de aire y drenaje en el balde (adulto).|Pon una capa de hojas secas o cartón.|Agrega cáscaras y cubre con tierra.|Revuelve cada semana; en unos meses tendrás abono.", "Mantén la mezcla húmeda como una esponja escurrida.", "compostera casera con balde"],
      ["Cáscaras de huevo para plantas", "Fácil", "10 min", "Cáscaras de huevo, mortero o rodillo", "Lava y seca las cáscaras.|Tritúralas finito.|Espárcelas en las macetas.|También sirven de semillero pequeño.", "Hiérvelas un momento si las vas a usar mucho.", "cáscaras de huevo para plantas"],
      ["Agua de cocción para regar", "Fácil", "5 min", "Agua de cocinar verduras o arroz sin sal", "Deja enfriar el agua por completo.|Comprueba que no tenga sal ni grasa.|Riega las plantas.|Hazlo con moderación.", "Solo agua sin sal, sin aceite ni condimentos.", "agua de cocción para regar plantas"],
      ["Cáscaras cítricas aromatizantes", "Fácil", "15 min", "Cáscaras de naranja o limón, agua, canela", "Seca las cáscaras al sol o al horno suave.|Pon en agua con canela a hervir un rato.|Aromatiza la casa.|Después, bótalas al compost.", "Cuidado con el agua caliente y los niños.", "ambientador natural con cáscaras de naranja"],
      ["Rebrote de cebolla en agua", "Fácil", "5 min + días", "Base de cebolla larga, vaso con agua", "Corta la base de la cebolla larga (con raíces).|Ponla en un vaso con un poco de agua.|Cambia el agua cada dos días.|Corta las hojas verdes cuando crezcan.", "Ponla en un lugar con luz.", "rebrotar cebolla larga en agua"],
    ],
  },
};
const MAT_ORDEN = ["plastico", "carton", "papel", "vidrio", "metal", "textil", "organicos"];

/* Ideas que antes estaban en «Reutiliza» (esa sección se unió a «Cómo usar» para no repetir ejemplos) */
MAT.carton.tuts.push(["Casita de cartón para jugar", "Medio", "2 h", "Caja grande de cartón, cuchilla, regla, pintura, pegante", "Escoge una caja grande y ábrela por arriba.|Un adulto corta la puerta y las ventanas.|Haz el techo doblando dos cartones.|Pega con cuidado.|Pinta y decora entre todos.", "Cuchilla solo con adultos; cubre las esquinas filosas. Sirve de casita o teatro de títeres.", "casita de cartón para niños reciclada"]);
MAT.carton.tuts.push(["Organizador de cables con rollos", "Fácil", "15 min", "Rollos de papel higiénico, papel decorativo, pegante", "Guarda rollos vacíos.|Forra cada uno con papel decorativo.|Enrolla un cable cargador.|Mete el cable en el rollo y deja las puntas afuera.|Rotula para saber cuál es cada uno.", "Desconecta siempre los cables antes de enrollarlos.", "organizador de cables con rollos de papel higiénico"]);
MAT.organicos.tuts.push(["Huerta con restos de cocina", "Fácil", "15 min por planta", "Base de cebolla larga o apio, vaso con agua, maceta con tierra", "Guarda la base con raíces de cebolla larga o de apio.|Ponla en un vaso con un poco de agua.|Cambia el agua cada dos días.|Cuando salgan raíces nuevas, siembra en tierra.|Riega y cosecha hojas nuevas.", "Lava las manos y la cocina al terminar. Hierbas frescas a partir de lo que ibas a botar.", "huerta con restos de cocina cebolla apio rebrote"]);
MAT.organicos.tuts.push(["Jardinera con llanta vieja", "Medio", "1 h", "Llanta usada limpia, pintura para exteriores, tierra, plantas", "Lava la llanta con agua y jabón.|Píntala con pintura para exteriores.|Colócala en el sitio definitivo (pesa).|Hazle huecos de drenaje en el fondo.|Llena con tierra y siembra flores o plantas no comestibles.", "Las llantas pesan: pide ayuda. No siembres comida en ellas. Con huecos de drenaje no se acumula agua (así no crían zancudos).", "jardinera con llanta reciclada"]);
MAT.vidrio.tuts.push(["Lámpara decorativa con frasco", "Medio", "1 h", "Frasco de vidrio, luces LED de pilas, papel o tela, cinta", "Lava el frasco.|Decóralo con papel de seda o pintura para vidrio.|Introduce un cordón de luces LED que funcione con pilas.|Tapa o deja una abertura para la batería.|Úsalo como luz de noche.", "Usa solo LED con pilas; nunca velas dentro de frascos con papel.", "lámpara con frasco de vidrio luces led"]);
MAT.plastico.tuts.push(["Cohete de juguete con botella", "Medio", "1 h", "Botella PET, cartulina, cinta, pintura, tapa", "Lava la botella.|Corta cartulina en forma de aletas y pégalas atrás.|Haz un cono con cartulina para la punta.|Pinta y decora.|Úsalo como juguete decorativo o para aprender de astronomía.", "Es solo decorativo: no lo uses con presión de agua o aire.", "cohete con botella de plástico manualidad"]);
