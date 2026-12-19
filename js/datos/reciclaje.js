/* ============================================================
DATOS · Aprende a reciclar: colores de bolsas (BINS), categorías (CATS)
   y la lista de "¿esto se puede reciclar?" (CHK).
   ============================================================ */

const BINS = {
  b: ["Blanca (aprovechables)", "#e8e8e8", "#222"],
  v: ["Verde (orgánicos)", "#2e9e5b", "#fff"],
  n: ["Negra (no aprovechables)", "#333", "#fff"],
};
const CHK = [
  [
    "Botella plástica limpia",
    "b",
    "Reciclable si está vacía, enjuagada, seca y aplastada.",
    "Reutilízala como maceta o botella para riego.",
    "Evita dejarla con líquido o mezclada con orgánicos.",
  ],
  [
    "Caja de cartón seca",
    "b",
    "Aprovechable si está limpia y seca.",
    "Reutilízala como organizador.",
    "Evita mojarla o contaminarla con grasa.",
  ],
  [
    "Caja de pizza con grasa",
    "n",
    "La parte con grasa no se aprovecha; la tapa limpia sí.",
    "Corta la parte limpia para manualidades.",
    "Evita mezclarla con cartón limpio.",
  ],
  [
    "Papel de cuaderno",
    "b",
    "Aprovechable si está seco y sin comida.",
    "Úsalo para papel reciclado o borradores.",
    "Evita arrugarlo con residuos húmedos.",
  ],
  [
    "Cáscaras de fruta",
    "v",
    "Orgánico: sirve para compostaje.",
    "Compostaje doméstico.",
    "Evita mezclarlo con plásticos.",
  ],
  [
    "Cáscara de huevo",
    "v",
    "Orgánico, aporta calcio al compost.",
    "Tritúrala para compost o abono de plantas.",
    "Evita echarla con carne o lácteos.",
  ],
  [
    "Frasco de vidrio",
    "b",
    "Aprovechable; si está sano puede reutilizarse.",
    "Reutilízalo para guardar o como matera.",
    "Manéjalo con cuidado; envuelve el vidrio roto.",
  ],
  [
    "Lata de aluminio",
    "b",
    "Aprovechable si está vacía y enjuagada.",
    "Úsala como portalápices (bordes con cinta).",
    "Evita dejarla con restos de bebida.",
  ],
  [
    "Envoltura metalizada de papas",
    "n",
    "Por lo general no es aprovechable.",
    "Puede usarse en manualidades.",
    "Evita ponerla en la bolsa blanca.",
  ],
  [
    "Servilleta usada",
    "n",
    "No aprovechable (sucia).",
    "No aplica.",
    "Evita mezclarla con papel limpio.",
  ],
  [
    "Bolsa plástica limpia",
    "b",
    "Depende de los gestores locales; pregunta en tu ruta.",
    "Reutilízala varias veces.",
    "Evita bolsas sucias o con comida.",
  ],
  [
    "Pilas y bombillos",
    "n",
    "Son residuos especiales: llévalos a puntos de recolección autorizados.",
    "No aplica.",
    "Evita botarlos con la basura común.",
  ],
];
const CATS = [
  [
    "Papel y cartón",
    "Papel de oficina, cuadernos, periódico y cartón limpio y seco. Aplana las cajas; separa de grasa, comida y humedad.",
  ],
  [
    "Plásticos",
    "Botellas, envases y recipientes: vacíos, enjuagados, secos y aplastados. Las bolsas dependen de gestores locales.",
  ],
  [
    "Vidrio",
    "Botellas y frascos enteros, lavados. Manéjalos con cuidado y envuelve el vidrio roto.",
  ],
  ["Metales", "Latas y envases metálicos vacíos y enjuagados; cuida los bordes cortantes."],
  [
    "Orgánicos",
    "Cáscaras, restos vegetales y de huevo: compostaje. No agregues carnes, grasas ni lácteos al compost casero.",
  ],
];
