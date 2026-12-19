/* ============================================================
DATOS · Galería comunitaria.
   Para agregar una foto nueva: 1) copia la imagen en img/galeria/
   2) agrega un bloque nuevo al arreglo GAL con su título, descripción, categoría y ruta.
   Categorías (GC): Antes, Después, Nuestra comunidad, Acciones ECOACCIÓN, Transformando residuos.
   Si dos fotos tienen el mismo "par" (una Antes y otra Después) aparece el comparador deslizable.
   ============================================================ */

const GC = ["Antes", "Después", "Nuestra comunidad", "Acciones ECOACCIÓN", "Transformando residuos"];

const GAL = [
  {
    "t": "Contenedor desbordado y bolsas en el suelo",
    "d": "Contenedor lleno, con bolsas de residuos acumuladas alrededor, sin separación en la fuente.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-01.jpg"
  },
  {
    "t": "Cartón y plásticos tirados en lote",
    "d": "Cartón a la intemperie junto a plásticos y vasos desechables dispersos en el suelo.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-02.jpg"
  },
  {
    "t": "Bolsas de residuos en un andén",
    "d": "Bolsas negras y blancas con residuos y basura dispersa alrededor, sobre un andén.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-03.jpg"
  },
  {
    "t": "Bolsas junto al muro de una cancha",
    "d": "Bolsas de residuos acumuladas junto al muro de una cancha deportiva, con restos en el suelo.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-04.jpg"
  },
  {
    "t": "Cartón y plásticos bajo un árbol",
    "d": "Cajas de cartón, plásticos y otros materiales apilados junto a un árbol.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-05.jpg"
  },
  {
    "t": "Contenedor de orgánicos con otros materiales",
    "d": "Contenedor verde de residuos orgánicos con una bolsa plástica y papeles dentro.",
    "date": "",
    "loc": "Sahagún, Córdoba",
    "cat": "Antes",
    "par": "",
    "url": "img/galeria/foto-06.jpg"
  },
  {
    "t": "Elaboración de folletos con material reutilizado",
    "d": "Preparación de folletos con cartón, papel y plástico reutilizados.",
    "date": "",
    "loc": "",
    "cat": "Acciones ECOACCIÓN",
    "par": "",
    "url": "img/galeria/foto-07.jpg"
  },
  {
    "t": "Armado de los folletos",
    "d": "Pegado de las capas del folleto sobre cartón.",
    "date": "",
    "loc": "",
    "cat": "Acciones ECOACCIÓN",
    "par": "",
    "url": "img/galeria/foto-08.jpg"
  },
  {
    "t": "Folleto con código QR",
    "d": "Prototipo impreso del folleto con el código QR que lleva a la plataforma.",
    "date": "",
    "loc": "",
    "cat": "Acciones ECOACCIÓN",
    "par": "",
    "url": "img/galeria/foto-09.jpg"
  }
];
