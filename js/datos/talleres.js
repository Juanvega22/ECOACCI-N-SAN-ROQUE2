/* ============================================================
DATOS · Microtalleres: contenido y preguntas de evaluación (TW).
   ============================================================ */

const TW = [
  [
    "Aprende a separar los residuos",
    "Aprovechables (bolsa blanca), orgánicos (verde) y no aprovechables (negra). Error común: mezclar todo en una sola bolsa. Ejemplos: botella limpia → blanca; cáscara de banano → verde; servilleta sucia → negra.",
    [
      [
        "¿Dónde va la cáscara de banano?",
        ["Bolsa blanca", "Bolsa verde", "Bolsa negra"],
        1,
        "Es un residuo orgánico: va en la verde.",
      ],
      [
        "¿Dónde va una servilleta con grasa?",
        ["Bolsa negra", "Bolsa blanca", "Bolsa verde"],
        0,
        "Sucia con grasa no es aprovechable.",
      ],
      [
        "Una botella PET vacía y limpia va en…",
        ["Verde", "Negra", "Blanca"],
        2,
        "Es aprovechable.",
      ],
      [
        "Si el cartón limpio se moja con comida…",
        ["Sigue igual de aprovechable", "Se contamina y pierde valor", "Es mejor para compost"],
        1,
        "La humedad y la comida contaminan los aprovechables.",
      ],
      [
        "Una envoltura metalizada de papas normalmente va en…",
        ["Blanca", "Verde", "Negra"],
        2,
        "Suele no ser aprovechable.",
      ],
    ],
  ],
  [
    "Papel usado → papel reciclado",
    "Se recolecta papel limpio, se tritura, se remoja, se licúa para hacer pulpa, se forma la hoja en una malla, se prensa y se seca.",
    [
      [
        "¿Cuál es el primer paso?",
        ["Licuar de inmediato", "Recolectar y romper el papel limpio", "Quemar el papel"],
        1,
        "Primero se recolecta y se rompe.",
      ],
      [
        "¿Sirve el papel con grasa?",
        ["Sí, igual", "No, se contamina", "Solo si es grande"],
        1,
        "La grasa daña la pulpa.",
      ],
      [
        "Para hacer la pulpa el papel debe…",
        ["Remojarse en agua", "Mojarse con aceite", "Congelarse"],
        0,
        "El remojo ablanda las fibras.",
      ],
      [
        "La hoja nueva se forma con…",
        ["Un bastidor con malla", "Un martillo", "Una plancha caliente sin papel"],
        0,
        "La malla escurre el agua.",
      ],
      [
        "Un beneficio de reciclar papel es…",
        ["Más basura", "Reducir residuos y ahorrar recursos", "Gastar más agua"],
        1,
        "Reduce residuos y ahorra recursos.",
      ],
    ],
  ],
  [
    "El cartón tiene una segunda oportunidad",
    "Usa cartón limpio y seco; quita cintas y grapas; aplana y corta con cuidado. Puedes hacer portalápices, cajas y organizadores.",
    [
      [
        "¿Qué cartón se puede aprovechar?",
        ["Limpio y seco", "Con grasa", "Mojado con comida"],
        0,
        "Limpio y seco.",
      ],
      [
        "La caja de pizza grasosa…",
        ["Se usa completa", "Solo se aprovecha la parte limpia", "Es compost"],
        1,
        "La parte con grasa no sirve.",
      ],
      ["Con cartón puedes hacer…", ["Un portalápices", "Pilas", "Vidrio"], 0, "Es un objeto útil."],
      [
        "Antes de usarlo conviene…",
        ["Quitar cintas y aplanar", "Mojarlo", "Mezclarlo con orgánicos"],
        0,
        "Prepararlo facilita el trabajo.",
      ],
      [
        "Seguridad al cortar cartón:",
        ["Cuchilla sin cuidado", "Cuchilla con ayuda de adulto", "Cortar con los dientes"],
        1,
        "Siempre con cuidado.",
      ],
    ],
  ],
  [
    "El plástico también se transforma",
    "Lava, seca y revisa la botella. Haz macetas con huecos de drenaje. Nunca quemes plástico.",
    [
      [
        "Antes de reutilizar una botella…",
        ["Lavarla", "Llenarla de aceite", "Quemarla"],
        0,
        "Lavarla es la base.",
      ],
      [
        "Una maceta necesita…",
        ["Huecos de drenaje", "Ningún hueco", "Tapa sellada"],
        0,
        "Para evitar encharcamiento.",
      ],
      [
        "¿Es seguro quemar plástico?",
        ["Sí", "No, contamina el aire", "Solo si es pequeño"],
        1,
        "Libera gases tóxicos.",
      ],
      [
        "No reutilices para alimentos botellas que contuvieron…",
        ["Agua", "Químicos", "Jugo"],
        1,
        "Pueden ser peligrosas.",
      ],
      [
        "Las botellas para reciclar deben estar…",
        ["Vacías, limpias y aplastadas", "Llenas", "Con comida"],
        0,
        "Así ocupan menos espacio.",
      ],
    ],
  ],
  [
    "Mi casa, una comunidad sostenible",
    "Separa en casa, reduce el consumo, reutiliza, compostaje y participa en jornadas del barrio.",
    [
      [
        "¿Qué haces con las cáscaras de fruta?",
        ["Compostaje", "Las echas a la calle", "Las quemas"],
        0,
        "Compost.",
      ],
      [
        "Al ir a la tienda…",
        ["Llevas bolsa reutilizable", "Pides muchas bolsas", "No importa"],
        0,
        "Reduces residuos.",
      ],
      [
        "Un vecino deja basura en la esquina:",
        ["Nada", "Dialogar y proponer horarios de recolección", "Quemarla"],
        1,
        "El diálogo suma.",
      ],
      [
        "Un frasco de vidrio sano…",
        ["Se tira", "Se reutiliza", "Se rompe"],
        1,
        "Reutilizar antes de desechar.",
      ],
      [
        "Participar en el barrio ayuda a…",
        ["Mantenerlo limpio", "Aumentar residuos", "Nada"],
        0,
        "La acción colectiva cuenta.",
      ],
    ],
  ],
  // ---- Talleres 6 a 12 (versión 7) ----
  ["Compostaje casero: de la cáscara al abono", "El compostaje convierte los restos de comida en abono. Se mezclan restos húmedos (cáscaras) con material seco (hojas secas, papel sin tinta de color), se mantiene húmedo como una esponja escurrida y se revuelve cada semana para que le entre aire.", [["¿Qué residuo sí va al compost?", ["Vidrio", "Plástico", "Cáscaras de fruta y verdura"], 2, "Los restos vegetales se descomponen y dan abono."], ["Para equilibrar las cáscaras húmedas se agrega…", ["Aceite usado", "Hojas secas o papel sin tinta de color", "Pilas"], 1, "El material seco evita malos olores y da estructura."], ["¿Cada cuánto conviene revolver el compost?", ["Una vez al año", "Nunca", "Más o menos cada semana"], 2, "Revolver le da aire y acelera el proceso."], ["Si la compostera huele mal, casi siempre es por…", ["Exceso de humedad y poco aire", "Demasiadas hojas secas", "Falta de plástico"], 0, "Se arregla agregando material seco y revolviendo."], ["El compost terminado sirve para…", ["Abonar plantas y huertas", "Lavar ropa", "Hacer pegante"], 0, "Es abono natural para la tierra."]]],
  ["Cuida el agua en casa", "Poca agua desperdiciada en cada casa suma mucho en todo el barrio. Cerrar el grifo mientras no lo usas, arreglar goteras y reutilizar agua para regar son hábitos que ayudan.", [["¿Qué hábito ahorra más agua?", ["Dejarlo abierto todo el tiempo", "Enjuagarte con la manguera", "Cerrar el grifo mientras te cepillas los dientes"], 2, "Cerrar el grifo evita desperdiciar litros."], ["Un grifo que gotea…", ["No importa nada", "Puede desperdiciar muchos litros al mes", "Ahorra agua"], 1, "Arreglar las goteras es una de las formas más fáciles de ahorrar."], ["El agua de lavar verduras (sin jabón) se puede usar para…", ["Cocinar arroz", "Beberla", "Regar plantas"], 2, "Es una forma de reutilizar agua."], ["Para lavar el patio es mejor…", ["Echar detergente al desagüe", "Dejar la manguera abierta", "Usar balde y escoba"], 2, "El balde gasta mucha menos agua."], ["El aceite de cocina usado…", ["Se echa al caño", "Se tira por el lavaplatos", "Se guarda en una botella y se lleva a recolección"], 2, "El aceite contamina el agua y tapa las tuberías."]]],
  ["Ahorra energía en casa", "Ahorrar energía cuida el planeta y también el bolsillo. Apagar lo que no usas, aprovechar la luz del día, usar bombillos LED y desenchufar cargadores son acciones sencillas.", [["Al salir de una habitación conviene…", ["Apagar luces y aparatos que no uses", "Dejar todo prendido", "Prender más luces"], 0, "Lo que está apagado no gasta."], ["Un bombillo LED comparado con uno incandescente…", ["Gasta exactamente igual", "Gasta más", "Gasta mucha menos energía"], 2, "Los LED son más eficientes."], ["Un cargador enchufado sin usar…", ["Puede seguir consumiendo un poco de energía", "Genera energía", "No consume nada"], 0, "Conviene desenchufarlo."], ["Una forma de aprovechar la luz natural es…", ["Abrir cortinas y ventanas durante el día", "Pintar las ventanas de negro", "Cerrar todo y prender luces"], 0, "La luz del día es gratis."], ["Secar la ropa al sol en vez de usar secadora…", ["Gasta más energía", "Ahorra energía", "No tiene ningún efecto"], 1, "El sol seca sin gastar electricidad."]]],
  ["Las 3R: reducir, reutilizar y reciclar", "Las 3R tienen un orden de prioridad: primero reducir (comprar y gastar menos), luego reutilizar (darle otro uso) y al final reciclar (transformar el material). La mejor basura es la que no se genera.", [["¿Cuál es el orden de prioridad de las 3R?", ["Reducir, reutilizar, reciclar", "Reciclar, reducir, reutilizar", "Reciclar, reciclar, reciclar"], 0, "Primero evita generar residuos."], ["Llevar tu bolsa de tela al mercado es…", ["Quemar", "Reciclar", "Reducir"], 2, "Evitas usar bolsas nuevas."], ["Usar un frasco de vidrio como recipiente es…", ["Reutilizar", "Quemar", "Rechazar el vidrio"], 0, "Le das otro uso sin transformarlo."], ["Llevar botellas limpias al punto de recolección es…", ["Reutilizar", "Reducir", "Reciclar"], 2, "Se envían para ser transformadas."], ["¿Cuál es la mejor basura?", ["La que se quema", "La que va a la bolsa negra", "La que no se genera"], 2, "Evitar es mejor que reciclar."]]],
  ["Vidrio y metal: segunda vida", "El vidrio y el aluminio se pueden reciclar muchas veces. Hay que separarlos limpios y tener cuidado: el vidrio roto corta y el borde de las latas también.", [["El vidrio se puede reciclar…", ["Muchas veces sin perder calidad", "Nunca", "Solo una vez"], 0, "Es uno de los materiales más reciclables."], ["¿Cuál NO va con los frascos de vidrio para reciclar?", ["Una botella de vidrio", "Un espejo o vidrio de ventana", "Un frasco de mermelada"], 1, "Espejos y ventanas se funden a otra temperatura."], ["Una forma sencilla de saber si una lata es de aluminio…", ["No se pega a un imán", "Brilla en la oscuridad", "Se pega a un imán"], 0, "El aluminio no es magnético."], ["Antes de reciclar una lata hay que…", ["Quemarla", "Llenarla de tierra", "Enjuagarla y dejarla secar"], 2, "Limpia se aprovecha mejor."], ["Un frasco limpio puede reutilizarse como…", ["Organizador o florero", "Combustible", "Pegante"], 0, "Reutilizar es mejor que botar."]]],
  ["Menos plástico de un solo uso", "El plástico de un solo uso (pitillos, bolsas, vasos desechables) se usa minutos y dura cientos de años. Hay alternativas: bolsa de tela, botella reutilizable y recipientes propios.", [["Un ejemplo de plástico de un solo uso es…", ["Un pitillo o sorbete", "Una botella reutilizable", "Un balde"], 0, "Se usa una vez y se bota."], ["Una alternativa a la bolsa plástica es…", ["Una bolsa de tela reutilizable", "Una bolsa dentro de otra", "Dos bolsas plásticas"], 0, "La bolsa de tela se usa muchas veces."], ["¿Qué opción genera menos residuos?", ["Comprar una botella nueva cada vez", "Una botella reutilizable", "Usar vasos desechables"], 1, "Reutilizar reduce la basura."], ["Los microplásticos son…", ["Plantas acuáticas", "Pedacitos muy pequeños de plástico que llegan a ríos y mares", "Vitaminas"], 1, "Contaminan el agua y afectan a los animales."], ["Quemar plástico…", ["Es la forma correcta de eliminarlo", "Produce agua limpia", "Libera humo tóxico y no se debe hacer"], 2, "El humo daña la salud y el aire."]]],
  ["Residuos especiales: pilas, aceite y electrónicos", "Algunos residuos no van a la basura común porque contienen sustancias peligrosas: pilas, bombillos ahorradores, aparatos electrónicos, medicamentos vencidos y aceite usado. Se guardan aparte y se llevan a puntos de recolección.", [["Las pilas usadas deben…", ["Echarse a la bolsa verde", "Llevarse a un punto de recolección especial", "Enterrarse en el patio"], 1, "Contienen metales que contaminan."], ["El aceite de cocina usado debe…", ["Guardarse en una botella y llevarse a recolección", "Botarse por el lavaplatos", "Echarse al río"], 0, "El aceite contamina el agua."], ["Un celular dañado es…", ["Papel", "Un residuo electrónico que necesita recolección especial", "Un residuo orgánico"], 1, "Tiene materiales valiosos y peligrosos."], ["Los medicamentos vencidos se…", ["Queman", "Entregan en puntos de recolección autorizados", "Tiran al inodoro"], 1, "Así no contaminan el agua ni la tierra."], ["Los bombillos ahorradores usados…", ["Se rompen para sacar el vidrio", "Van a la bolsa blanca", "No van a la basura común: se llevan a recolección"], 2, "Contienen sustancias que requieren manejo especial."]]],
  ["Cuidemos juntos el barrio", "Un barrio limpio es trabajo de todos: separar bien, sacar la basura en el horario de recolección, organizar jornadas de limpieza y compartir lo aprendido con los vecinos.", [["Un barrio limpio empieza por…", ["Que cada vecino separe y saque bien sus residuos", "Esperar a que otros limpien", "Quemar la basura"], 0, "El cambio empieza en cada casa."], ["Sacar la basura en el horario de recolección ayuda a…", ["Evitar que se rompan bolsas y se acumulen residuos en la calle", "Nada", "Aumentar los malos olores"], 0, "Evita animales, olores y basura regada."], ["Una jornada de limpieza comunitaria funciona mejor si…", ["Se separa lo recolectado y se planea su destino", "Se mezcla todo", "Se quema lo recogido"], 0, "Separar permite aprovechar más."], ["Para multiplicar lo aprendido conviene…", ["Compartirlo con la familia y los vecinos", "Guardarlo en secreto", "No usarlo"], 0, "Una persona informada informa a otras."], ["Si ves un botadero en la calle, lo mejor es…", ["Reportarlo a la autoridad y organizar a los vecinos", "Agregar más basura", "Quemarlo"], 0, "Así se busca una solución para todos."]]],
];
