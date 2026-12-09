import { DietaId, IntoleranciaId } from './intolerancias';
import { PRODUCTOS_EXTRA } from './productosExtra';

export interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  codigoBarras?: string;
  ingredientes: string;
  /** Intolerancias que el producto contiene de forma declarada por el fabricante */
  alergenos: IntoleranciaId[];
  /** Intolerancias que el producto podría contener por trazas/contaminación cruzada */
  trazas: IntoleranciaId[];
  precioAprox: number;
  calidad: 1 | 2 | 3 | 4 | 5;
  supermercados: string[];
  dietas?: DietaId[];
  /** Dietas que la fuente indica expresamente que NO cumple (análisis de Open Food Facts) */
  noCumple?: DietaId[];
  /** true si los datos los ha escrito un usuario y nadie los ha comprobado: nunca se da por apto */
  sinVerificar?: boolean;
  /** URL de foto real (Open Food Facts); si falta se muestra una ilustración */
  imagen?: string;
  /** 'real' viene de Open Prices; 'estimado' es una mediana por categoría */
  precioTipo?: 'real' | 'estimado';
  nutriscore?: string;
  /** true si el Nutri-Score no viene de la fuente, sino que lo ha calculado Libre a partir de los valores nutricionales */
  nutriscoreEstimado?: boolean;
  /** true si la ficha no tiene ingredientes registrados: no se puede comprobar contra el perfil */
  datosIncompletos?: boolean;
  /** Idioma de los ingredientes cuando no es castellano ('?' si no se sabe). Nunca sale como "apto". */
  idiomaExtranjero?: string;
  nombreExtranjero?: boolean;
  /** Ya traducido automáticamente al castellano */
  traducido?: boolean;
  ingredientesOriginales?: string;
  /** Grupo NOVA: 4 = ultraprocesado */
  nova?: number;
  /** Foto frontal en tamaño grande, si la hay */
  fotoGrande?: string;
  /** Fotos de la etiqueta de ingredientes y de la tabla nutricional (Open Food Facts) */
  fotoIngredientes?: string;
  fotoNutricion?: string;
  /** Valores nutricionales por 100 g */
  nutricion?: {
    kcal?: number;
    grasas?: number;
    saturadas?: number;
    hidratos?: number;
    azucares?: number;
    fibra?: number;
    proteinas?: number;
    sal?: number;
  };
  fuente: string;
  fechaVerificacion: string;
}

const PRODUCTOS_BASE: Producto[] = [
  {
    id: 'p1',
    nombre: 'Pan de molde sin gluten',
    categoria: 'Panadería',
    codigoBarras: '8480000123456',
    ingredientes: 'Harina de arroz, almidón de maíz, agua, aceite de girasol, levadura, sal, goma xantana.',
    alergenos: [],
    trazas: ['frutos_secos'],
    precioAprox: 3.2,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-01',
  },
  {
    id: 'p2',
    nombre: 'Galletas María clásicas',
    categoria: 'Galletas',
    codigoBarras: '8480000223456',
    ingredientes: 'Harina de trigo, azúcar, aceite de palma, jarabe de glucosa, leche desnatada en polvo, huevo, sal.',
    alergenos: ['gluten', 'lactosa', 'huevo'],
    trazas: ['frutos_secos', 'soja'],
    precioAprox: 1.1,
    calidad: 3,
    supermercados: ['Mercadona', 'Lidl', 'Carrefour'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-15',
  },
  {
    id: 'p3',
    nombre: 'Bebida de avena',
    categoria: 'Bebidas vegetales',
    codigoBarras: '8480000323456',
    ingredientes: 'Agua, avena (10%), aceite de girasol, sal marina, carbonato de calcio.',
    alergenos: ['gluten'],
    trazas: [],
    precioAprox: 1.45,
    calidad: 4,
    supermercados: ['Mercadona', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-10',
  },
  {
    id: 'p4',
    nombre: 'Queso vegano estilo mozzarella',
    categoria: 'Sustitutos lácteos',
    codigoBarras: '8480000423456',
    ingredientes: 'Agua, almidón modificado, aceite de coco, fécula de patata, sal, fibra de bambú, aroma.',
    alergenos: [],
    trazas: [],
    precioAprox: 3.9,
    calidad: 3,
    supermercados: ['Carrefour', 'El Corte Inglés'],
    fuente: 'Open Food Facts',
    fechaVerificacion: '2026-06-20',
  },
  {
    id: 'p5',
    nombre: 'Pasta de lentejas rojas',
    categoria: 'Pasta',
    codigoBarras: '8480000523456',
    ingredientes: 'Harina de lenteja roja 100%.',
    alergenos: [],
    trazas: ['gluten', 'soja'],
    precioAprox: 2.6,
    calidad: 5,
    supermercados: ['Mercadona', 'Lidl'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-05',
  },
  {
    id: 'p6',
    nombre: 'Salsa de tomate frito',
    categoria: 'Salsas',
    codigoBarras: '8480000623456',
    ingredientes: 'Tomate (85%), aceite de oliva, azúcar, cebolla, ajo, sal, albahaca.',
    alergenos: ['tomate', 'ajo'],
    trazas: [],
    precioAprox: 1.3,
    calidad: 3,
    supermercados: ['Mercadona', 'Carrefour', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-01',
  },
  {
    id: 'p7',
    nombre: 'Turrón de chocolate con almendras',
    categoria: 'Dulces',
    codigoBarras: '8480000723456',
    ingredientes: 'Chocolate (55%), almendras (20%), azúcar, manteca de cacao, leche en polvo, emulgente (lecitina de soja).',
    alergenos: ['frutos_secos', 'lactosa', 'soja'],
    trazas: ['gluten'],
    precioAprox: 4.5,
    calidad: 3,
    supermercados: ['Mercadona', 'Lidl', 'El Corte Inglés'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-05-30',
  },
  {
    id: 'p8',
    nombre: 'Yogur natural sin lactosa',
    categoria: 'Lácteos',
    codigoBarras: '8480000823456',
    ingredientes: 'Leche de vaca sin lactosa, fermentos lácticos.',
    alergenos: [],
    trazas: [],
    precioAprox: 0.65,
    calidad: 5,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-12',
  },
  {
    id: 'p9',
    nombre: 'Chicles sin azúcar',
    categoria: 'Snacks dulces',
    codigoBarras: '8480000923456',
    ingredientes: 'Sorbitol, goma base, aromas, edulcorante (aspartamo), soja (lecitina).',
    alergenos: ['sorbitol', 'soja'],
    trazas: [],
    precioAprox: 1.0,
    calidad: 2,
    supermercados: ['Mercadona', 'Carrefour'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-04-18',
  },
  {
    id: 'p10',
    nombre: 'Zumo de manzana 100%',
    categoria: 'Zumos',
    codigoBarras: '8480001023456',
    ingredientes: 'Zumo de manzana concentrado y reconstituido (fuente natural de fructosa).',
    alergenos: ['fructosa'],
    trazas: [],
    precioAprox: 1.8,
    calidad: 3,
    supermercados: ['Mercadona', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-06-02',
  },
  {
    id: 'p11',
    nombre: 'Arroz redondo',
    categoria: 'Cereales y arroz',
    codigoBarras: '8480001123456',
    ingredientes: 'Arroz 100%.',
    alergenos: [],
    trazas: [],
    precioAprox: 1.2,
    calidad: 5,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl', 'Alcampo', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-15',
  },
  {
    id: 'p12',
    nombre: 'Harina de garbanzo',
    categoria: 'Harinas',
    codigoBarras: '8480001223456',
    ingredientes: 'Garbanzo molido 100%.',
    alergenos: [],
    trazas: ['gluten'],
    precioAprox: 1.9,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-20',
  },
  {
    id: 'p13',
    nombre: 'Leche entera',
    categoria: 'Lácteos',
    codigoBarras: '8480001323456',
    ingredientes: 'Leche de vaca entera pasteurizada.',
    alergenos: ['lactosa'],
    trazas: [],
    precioAprox: 0.95,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl', 'Alcampo', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-14',
  },
  {
    id: 'p14',
    nombre: 'Jamón cocido extra',
    categoria: 'Embutidos',
    codigoBarras: '8480001423456',
    ingredientes: 'Jamón de cerdo (85%), agua, sal, dextrosa, estabilizantes (E-451, E-452), antioxidante (E-301), conservador (E-250).',
    alergenos: [],
    trazas: ['lactosa', 'gluten'],
    precioAprox: 2.4,
    calidad: 3,
    supermercados: ['Mercadona', 'Carrefour', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-06-28',
  },
  {
    id: 'p15',
    nombre: 'Hummus de garbanzo',
    categoria: 'Untables',
    codigoBarras: '8480001523456',
    ingredientes: 'Garbanzos cocidos (52%), aceite de girasol, agua, sésamo, zumo de limón, ajo, sal, comino.',
    alergenos: ['ajo'],
    trazas: [],
    precioAprox: 1.7,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'El Corte Inglés'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-08',
  },
  {
    id: 'p16',
    nombre: 'Cereales de maíz sin azúcar',
    categoria: 'Desayuno',
    codigoBarras: '8480001623456',
    ingredientes: 'Maíz (98%), sal, extracto de malta de cebada, vitaminas.',
    alergenos: ['gluten'],
    trazas: [],
    precioAprox: 2.1,
    calidad: 4,
    supermercados: ['Mercadona', 'Lidl', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-03',
  },
  {
    id: 'p17',
    nombre: 'Aceite de oliva virgen extra',
    categoria: 'Aceites',
    codigoBarras: '8480001723456',
    ingredientes: 'Aceite de oliva virgen extra 100%.',
    alergenos: [],
    trazas: [],
    precioAprox: 5.9,
    calidad: 5,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl', 'Alcampo', 'Dia', 'El Corte Inglés'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-16',
  },
  {
    id: 'p18',
    nombre: 'Almendras crudas',
    categoria: 'Frutos secos',
    codigoBarras: '8480001823456',
    ingredientes: 'Almendra cruda 100%.',
    alergenos: ['frutos_secos'],
    trazas: [],
    precioAprox: 3.5,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-05-22',
  },
  {
    id: 'p19',
    nombre: 'Mahonesa clásica',
    categoria: 'Salsas',
    codigoBarras: '8480001923456',
    ingredientes: 'Aceite de girasol, huevo entero pasteurizado (8%), vinagre, sal, zumo de limón, azúcar.',
    alergenos: ['huevo'],
    trazas: [],
    precioAprox: 1.6,
    calidad: 3,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-06-11',
  },
  {
    id: 'p20',
    nombre: 'Merluza congelada en filetes',
    categoria: 'Pescado congelado',
    codigoBarras: '8480002023456',
    ingredientes: 'Merluza (Merluccius spp.) 100%.',
    alergenos: ['pescado'],
    trazas: [],
    precioAprox: 6.2,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-25',
  },
  {
    id: 'p21',
    nombre: 'Gambas peladas congeladas',
    categoria: 'Marisco congelado',
    codigoBarras: '8480002123456',
    ingredientes: 'Gamba (Penaeus spp.) 100%, conservador (E-223 sulfitos).',
    alergenos: ['marisco'],
    trazas: [],
    precioAprox: 8.9,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'El Corte Inglés'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-25',
  },
  {
    id: 'p22',
    nombre: 'Tofu firme',
    categoria: 'Proteína vegetal',
    codigoBarras: '8480002223456',
    ingredientes: 'Agua, soja (18%), coagulante (cloruro de magnesio).',
    alergenos: ['soja'],
    trazas: [],
    precioAprox: 1.95,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-09',
  },
  {
    id: 'p23',
    nombre: 'Pizza margarita congelada',
    categoria: 'Congelados',
    codigoBarras: '8480002323456',
    ingredientes: 'Harina de trigo, tomate, queso mozzarella (leche), aceite de oliva, levadura, sal, albahaca.',
    alergenos: ['gluten', 'lactosa', 'tomate'],
    trazas: ['huevo', 'soja'],
    precioAprox: 2.9,
    calidad: 2,
    supermercados: ['Mercadona', 'Lidl', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-04-30',
  },
  {
    id: 'p24',
    nombre: 'Bebida de soja natural',
    categoria: 'Bebidas vegetales',
    codigoBarras: '8480002423456',
    ingredientes: 'Agua, semilla de soja (7%), carbonato de calcio, sal marina, aroma natural.',
    alergenos: ['soja'],
    trazas: [],
    precioAprox: 1.3,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-30',
  },
  {
    id: 'p25',
    nombre: 'Barritas de cereales sin frutos secos',
    categoria: 'Snacks',
    codigoBarras: '8480002523456',
    ingredientes: 'Copos de avena, jarabe de arroz, aceite de girasol, pasas, sal.',
    alergenos: ['gluten'],
    trazas: ['frutos_secos'],
    precioAprox: 2.3,
    calidad: 3,
    supermercados: ['Mercadona', 'Carrefour'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-06-05',
  },
  {
    id: 'p26',
    nombre: 'Compota de manzana sin azúcar añadido',
    categoria: 'Postres',
    codigoBarras: '8480002623456',
    ingredientes: 'Puré de manzana (99%), antioxidante (ácido ascórbico).',
    alergenos: ['fructosa'],
    trazas: [],
    precioAprox: 1.5,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Lidl'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-07',
  },
  {
    id: 'p27',
    nombre: 'Caldo de verduras en pastillas',
    categoria: 'Condimentos',
    codigoBarras: '8480002723456',
    ingredientes: 'Sal, almidón de patata, aceite de palma, extracto de levadura, cebolla, ajo, azúcar, aromas.',
    alergenos: ['ajo'],
    trazas: ['gluten', 'lactosa', 'soja'],
    precioAprox: 1.1,
    calidad: 2,
    supermercados: ['Mercadona', 'Carrefour', 'Dia'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-05-12',
  },
  {
    id: 'p28',
    nombre: 'Pan de pita sin levadura sin gluten',
    categoria: 'Panadería',
    codigoBarras: '8480002823456',
    ingredientes: 'Harina de maíz, harina de arroz, agua, aceite de oliva, sal, goma guar.',
    alergenos: [],
    trazas: [],
    precioAprox: 2.75,
    calidad: 4,
    supermercados: ['Carrefour', 'El Corte Inglés'],
    fuente: 'Open Food Facts',
    fechaVerificacion: '2026-06-18',
  },
  {
    id: 'p29',
    nombre: 'Miel de flores',
    categoria: 'Endulzantes',
    codigoBarras: '8480002923456',
    ingredientes: 'Miel de flores 100% (fuente natural de fructosa).',
    alergenos: ['fructosa'],
    trazas: [],
    precioAprox: 3.1,
    calidad: 4,
    supermercados: ['Mercadona', 'Carrefour', 'Alcampo'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-07-11',
  },
  {
    id: 'p30',
    nombre: 'Chocolate negro 85% sin leche',
    categoria: 'Dulces',
    codigoBarras: '8480003023456',
    ingredientes: 'Pasta de cacao, azúcar, manteca de cacao, emulgente (lecitina de girasol), vainilla.',
    alergenos: [],
    trazas: ['lactosa', 'frutos_secos', 'soja'],
    precioAprox: 2.2,
    calidad: 5,
    supermercados: ['Mercadona', 'Lidl', 'El Corte Inglés'],
    fuente: 'Etiqueta del fabricante',
    fechaVerificacion: '2026-08-13',
  },
];

// Dietas de los productos base (según sus ingredientes)
const DIETAS_BASE: Record<string, DietaId[]> = {
  p1: ['vegano'], p2: ['vegetariano'], p3: ['vegano', 'sin_azucar'], p4: ['vegano'],
  p5: ['vegano', 'sin_azucar', 'alto_proteina'], p6: ['vegano'], p7: ['vegetariano'],
  p8: ['vegetariano', 'sin_azucar', 'alto_proteina'], p9: ['vegano', 'sin_azucar'],
  p10: ['vegano', 'sin_azucar'], p11: ['vegano', 'sin_azucar'],
  p12: ['vegano', 'sin_azucar', 'alto_proteina'], p13: ['vegetariano', 'sin_azucar'],
  p14: [], p15: ['vegano'], p16: ['vegano', 'sin_azucar'], p17: ['vegano', 'sin_azucar'],
  p18: ['vegano', 'sin_azucar', 'alto_proteina'], p19: ['vegetariano'], p20: ['alto_proteina'],
  p21: ['alto_proteina'], p22: ['vegano', 'sin_azucar', 'alto_proteina'], p23: ['vegetariano'],
  p24: ['vegano', 'sin_azucar'], p25: ['vegano'], p26: ['vegano', 'sin_azucar'], p27: ['vegano'],
  p28: ['vegano'], p29: ['vegetariano'], p30: ['vegano'],
};

export const PRODUCTOS: Producto[] = [
  ...PRODUCTOS_BASE.map((p) => ({ ...p, dietas: DIETAS_BASE[p.id] ?? [] })),
  ...PRODUCTOS_EXTRA,
];

export function buscarProductoPorCodigoBarras(codigo: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.codigoBarras === codigo);
}
