/** Traduce los datos de OpenStreetMap (tipos de cocina, de tienda y horarios), que vienen en inglés. */

const COCINAS: Record<string, string> = {
  regional: 'Cocina de la zona', mediterranean: 'Mediterránea', pizza: 'Pizzería', italian: 'Italiana', spanish: 'Española',
  catalan: 'Catalana', japanese: 'Japonesa', chinese: 'China', burger: 'Hamburguesas', kebab: 'Kebab', sushi: 'Sushi',
  asian: 'Asiática', mexican: 'Mexicana', indian: 'India', coffee: 'Cafetería', 'coffee shop': 'Cafetería', cafe: 'Cafetería',
  sandwich: 'Bocadillos', tapas: 'Tapas', seafood: 'Pescado y marisco', 'steak house': 'Carnes a la brasa', chicken: 'Pollo',
  french: 'Francesa', thai: 'Tailandesa', peruvian: 'Peruana', american: 'Americana', argentinian: 'Argentina', turkish: 'Turca',
  lebanese: 'Libanesa', greek: 'Griega', korean: 'Coreana', vietnamese: 'Vietnamita', venezuelan: 'Venezolana',
  colombian: 'Colombiana', brazilian: 'Brasileña', arab: 'Árabe', moroccan: 'Marroquí', pakistani: 'Pakistaní', nepalese: 'Nepalí',
  vegetarian: 'Vegetariana', vegan: 'Vegana', 'ice cream': 'Heladería', bakery: 'Panadería', breakfast: 'Desayunos',
  brunch: 'Brunch', noodle: 'Fideos', ramen: 'Ramen', poke: 'Poke', salad: 'Ensaladas', juice: 'Zumos', tea: 'Teterías',
  crepe: 'Creperías', dessert: 'Postres', pastry: 'Pastelería', donut: 'Donuts', 'bubble tea': 'Té de burbujas',
  barbecue: 'Barbacoa', grill: 'Brasería', 'fish and chips': 'Pescado frito', international: 'Internacional', fusion: 'Fusión',
  bagel: 'Bagels', deli: 'Delicatessen', empanada: 'Empanadas', friture: 'Fritos', 'frozen yogurt': 'Yogur helado',
  'fast food': 'Comida rápida', european: 'Europea', german: 'Alemana', portuguese: 'Portuguesa', cuban: 'Cubana',
  ethiopian: 'Etíope', filipino: 'Filipina', georgian: 'Georgiana', russian: 'Rusa', uruguayan: 'Uruguaya',
  chilean: 'Chilena', ecuadorian: 'Ecuatoriana', bolivian: 'Boliviana', dominican: 'Dominicana', senegalese: 'Senegalesa',
  syrian: 'Siria', iranian: 'Iraní', basque: 'Vasca', galician: 'Gallega', andalusian: 'Andaluza', hawaiian: 'Hawaiana',
};

const LOCALES: Record<string, string> = {
  restaurant: 'Restaurante', cafe: 'Cafetería', fast_food: 'Comida rápida', bar: 'Bar', pub: 'Pub',
  ice_cream: 'Heladería', food_court: 'Zona de restauración', biergarten: 'Terraza cervecera',
};

export const TIENDAS_TIPO: Record<string, string> = {
  supermarket: 'Supermercado', convenience: 'Tienda de alimentación', bakery: 'Panadería', pastry: 'Pastelería',
  confectionery: 'Confitería', chocolate: 'Chocolatería', deli: 'Delicatessen', health_food: 'Dietética',
  organic: 'Tienda ecológica', dairy: 'Lácteos', greengrocer: 'Frutería', farm: 'Tienda de productor',
  frozen_food: 'Congelados', ice_cream: 'Heladería', nutrition_supplements: 'Nutrición',
};

/** Tipo de local para mostrar: la cocina si la conocemos y, si no, la clase de sitio. */
export const tipoDeLocal = (cocina: string, clase: string): string | null =>
  COCINAS[cocina.trim().toLowerCase()] ?? LOCALES[clase] ?? null;

const PALABRAS_HORARIO: [RegExp, string][] = [
  [/24\/7/g, 'Abierto las 24 horas'],
  [/\bMo\b/g, 'lun'], [/\bTu\b/g, 'mar'], [/\bWe\b/g, 'mié'], [/\bTh\b/g, 'jue'], [/\bFr\b/g, 'vie'],
  [/\bSa\b/g, 'sáb'], [/\bSu\b/g, 'dom'], [/\bPH\b/g, 'festivos'], [/\bSH\b/g, 'vacaciones escolares'],
  [/\bJan\b/g, 'ene'], [/\bApr\b/g, 'abr'], [/\bMay\b/g, 'may'], [/\bAug\b/g, 'ago'], [/\bDec\b/g, 'dic'],
  [/\bFeb\b/g, 'feb'], [/\bMar\b/g, 'mar'], [/\bJun\b/g, 'jun'], [/\bJul\b/g, 'jul'], [/\bSep\b/g, 'sep'],
  [/\bOct\b/g, 'oct'], [/\bNov\b/g, 'nov'],
  [/\b(off|closed)\b/g, 'cerrado'], [/\bopen\b/g, 'abierto'],
  [/sunrise/g, 'amanecer'], [/sunset/g, 'anochecer'], [/appointment/g, 'con cita'],
  [/\s*;\s*/g, ' · '], [/\s*\|\|\s*/g, ' · '],
];

export const horarioEnCastellano = (horario: string) =>
  PALABRAS_HORARIO.reduce((texto, [patron, es]) => texto.replace(patron, es), horario).replace(/"/g, '');
