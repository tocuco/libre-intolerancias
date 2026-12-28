/**
 * 2.000 recetas creadas combinando ingredientes compatibles. No se han probado una a una en cocina.
 *
 * Lo importante es la seguridad: cada ingrediente declara qué intolerancias contiene, y la receta
 * hereda las de todos sus ingredientes. Ante la duda se marca de más (p. ej. el caldo puede llevar
 * apio y cebolla, el curry mostaza y el vinagre sulfitos).
 */
import type { Receta, Momento } from './recetas';
import type { DietaId, IntoleranciaId } from './intolerancias';

interface Ing {
  /** Cómo se nombra dentro del título y de los pasos */
  n: string;
  /** Línea de la lista de ingredientes, para 2 personas */
  l: string;
  c: IntoleranciaId[];
  tipo?: 'carne' | 'pescado' | 'huevo' | 'lacteo' | 'miel';
  prot?: boolean;
  azucar?: boolean;
  /** Cómo se prepara */
  p?: string;
  e?: string;
}

const ing = (n: string, l: string, c: IntoleranciaId[] = [], extra: Partial<Ing> = {}): Ing => ({ n, l, c, ...extra });

// --- Proteínas ---
const POLLO = ing('pollo', '300 g de pechuga de pollo', [], { tipo: 'carne', prot: true, e: '🍗', p: 'Corta el pollo en tiras y dóralo 6-7 minutos, hasta que no quede rosado.' });
const PAVO = ing('pavo', '300 g de pechuga de pavo', [], { tipo: 'carne', prot: true, e: '🦃', p: 'Corta el pavo en dados y dóralo 6-7 minutos, hasta que esté hecho por dentro.' });
const TERNERA = ing('ternera', '300 g de ternera en tiras', [], { tipo: 'carne', prot: true, e: '🥩', p: 'Sella la ternera a fuego fuerte 2-3 minutos.' });
const CERDO = ing('lomo de cerdo', '300 g de lomo de cerdo', [], { tipo: 'carne', prot: true, e: '🍖', p: 'Corta el lomo en tiras y dóralo 5 minutos, hasta que esté bien hecho.' });
const SALMON = ing('salmón', '2 lomos de salmón', ['pescado'], { tipo: 'pescado', prot: true, e: '🐟', p: 'Cocina el salmón en dados 4 minutos.' });
const MERLUZA = ing('merluza', '2 lomos de merluza', ['pescado'], { tipo: 'pescado', prot: true, e: '🐟', p: 'Cocina la merluza en trozos 4-5 minutos, con cuidado de no romperla.' });
const ATUN = ing('atún', '2 latas de atún al natural', ['pescado'], { tipo: 'pescado', prot: true, e: '🐟', p: 'Escurre el atún y añádelo al final.' });
const GAMBAS = ing('gambas', '200 g de gambas peladas', ['marisco'], { tipo: 'pescado', prot: true, e: '🦐', p: 'Saltea las gambas 2-3 minutos, hasta que estén rosadas.' });
const TOFU = ing('tofu', '250 g de tofu firme', ['soja', 'legumbres'], { prot: true, e: '🧆', p: 'Seca el tofu, córtalo en dados y dóralo 6 minutos.' });
const GARBANZOS = ing('garbanzos', '1 bote de garbanzos cocidos', ['legumbres'], { prot: true, e: '🫘', p: 'Escurre y aclara los garbanzos y dóralos 5 minutos.' });
const LENTEJAS = ing('lentejas', '1 bote de lentejas cocidas', ['legumbres'], { prot: true, e: '🫘', p: 'Aclara las lentejas y caliéntalas 3 minutos.' });
const HUEVO_DURO = ing('huevo', '2 huevos', ['huevo'], { tipo: 'huevo', prot: true, e: '🥚', p: 'Cuece los huevos 10 minutos, enfría, pela y trocea.' });
const JAMON = ing('jamón', '80 g de jamón serrano', [], { tipo: 'carne', prot: true, e: '🥓', p: 'Corta el jamón en trocitos.' });

// --- Verduras ---
const BROCOLI = ing('brócoli', '1/2 brócoli');
const CALABACIN = ing('calabacín', '1 calabacín');
const PIMIENTO = ing('pimiento', '1 pimiento');
const ZANAHORIA = ing('zanahoria', '2 zanahorias');
const ESPINACAS = ing('espinacas', '150 g de espinacas');
const CHAMPI = ing('champiñones', '200 g de champiñones');
const BERENJENA = ing('berenjena', '1 berenjena');
const JUDIAS = ing('judías verdes', '200 g de judías verdes', ['legumbres']);
const CALABAZA = ing('calabaza', '300 g de calabaza');
const COLIFLOR = ing('coliflor', '1/2 coliflor');
const PUERRO = ing('puerro', '2 puerros');
const CEBOLLA = ing('cebolla', '1 cebolla', ['cebolla']);
const BONIATO = ing('boniato', '1 boniato');
const ESPARRAGOS = ing('espárragos', '1 manojo de espárragos');
const GUISANTES = ing('guisantes', '150 g de guisantes', ['legumbres']);
const TOMATE = ing('tomate', '2 tomates', ['tomate']);
const PEPINO = ing('pepino', '1 pepino');
const MAIZ = ing('maíz', '1 lata pequeña de maíz', ['maiz']);
const APIO = ing('apio', '2 ramas de apio', ['apio']);
const REMOLACHA = ing('remolacha', '1 remolacha cocida');
const COL = ing('col', '1/4 de col');

const VERDURAS = [BROCOLI, CALABACIN, PIMIENTO, ZANAHORIA, ESPINACAS, CHAMPI, BERENJENA, JUDIAS, CALABAZA, COLIFLOR, PUERRO, CEBOLLA, ESPARRAGOS, GUISANTES];

// --- Bases ---
const BASES: (Ing & { min: number })[] = [
  { ...ing('Arroz', '160 g de arroz', [], { p: 'Cuece el arroz 18 minutos y escúrrelo.' }), min: 30 },
  { ...ing('Arroz integral', '160 g de arroz integral', [], { p: 'Cuece el arroz integral 30 minutos y escúrrelo.' }), min: 40 },
  { ...ing('Quinoa', '150 g de quinoa', [], { p: 'Aclara la quinoa y cuécela 12 minutos.' }), min: 25 },
  { ...ing('Fideos de arroz', '160 g de fideos de arroz', [], { p: 'Hidrata los fideos según el envase.' }), min: 20 },
  { ...ing('Pasta', '180 g de pasta', ['gluten'], { p: 'Cuece la pasta según el envase.' }), min: 25 },
  { ...ing('Pasta sin gluten', '180 g de pasta sin gluten de arroz', [], { p: 'Cuece la pasta sin gluten según el envase.' }), min: 25 },
  { ...ing('Cuscús', '150 g de cuscús', ['gluten'], { p: 'Hidrata el cuscús 5 minutos en agua caliente.' }), min: 20 },
  { ...ing('Patata', '3 patatas', [], { p: 'Cuece las patatas en dados 15 minutos.' }), min: 30 },
];

// --- Salsas y aliños: [sufijo del título, ingrediente] ---
const SALSAS: [string, Ing][] = [
  ['al limón', ing('limón', 'Zumo de 1 limón y aceite de oliva')],
  ['al ajillo', ing('ajo', '3 dientes de ajo, perejil y aceite de oliva', ['ajo'])],
  ['al curry', ing('curry', '1 cucharadita de curry', ['mostaza'])],
  ['con salsa de soja', ing('salsa de soja', '2 cucharadas de salsa de soja', ['soja', 'gluten', 'legumbres'])],
  ['con tomate', ing('tomate triturado', '200 g de tomate triturado', ['tomate'])],
  ['al pesto', ing('pesto', '3 cucharadas de pesto', ['lactosa', 'frutos_secos', 'ajo'], { tipo: 'lacteo' })],
  ['al pimentón', ing('pimentón', '1 cucharadita de pimentón y aceite de oliva')],
  ['con leche de coco', ing('leche de coco', '150 ml de leche de coco')],
  ['con jengibre', ing('jengibre', '1 trozo de jengibre rallado y aceite de oliva')],
];

const HORNO: [string, Ing, string][] = [
  ['con limón y romero', ing('limón y romero', '1 limón, romero y aceite de oliva'), 'Rocía con limón, romero y aceite.'],
  ['al pimentón', ing('pimentón', '1 cucharadita de pimentón y aceite de oliva'), 'Espolvorea pimentón y riega con aceite.'],
  ['con ajo y perejil', ing('ajo y perejil', '3 dientes de ajo, perejil y aceite de oliva', ['ajo']), 'Reparte el ajo picado, el perejil y el aceite.'],
  ['con mostaza y miel', ing('mostaza y miel', '1 cucharada de mostaza y 1 de miel', ['mostaza', 'fructosa', 'sulfitos'], { tipo: 'miel', azucar: true }), 'Unta con la mezcla de mostaza y miel.'],
  ['al curry', ing('curry', '1 cucharadita de curry y aceite de oliva', ['mostaza']), 'Mezcla con curry y aceite.'],
  ['con tomillo', ing('tomillo', 'Tomillo y aceite de oliva'), 'Añade tomillo y un chorro de aceite.'],
];

const ALINOS: [string, Ing][] = [
  ['con limón', ing('limón', 'Zumo de limón y aceite de oliva')],
  ['con vinagreta', ing('vinagreta', 'Aceite de oliva y vinagre', ['sulfitos'])],
  ['con vinagreta de mostaza', ing('vinagreta de mostaza', 'Aceite, vinagre y 1 cucharadita de mostaza', ['mostaza', 'sulfitos'])],
  ['con salsa de yogur', ing('salsa de yogur', '1 yogur natural, limón y hierbabuena', ['lactosa'], { tipo: 'lacteo' })],
  ['con tahini', ing('tahini', '1 cucharada de tahini y limón', ['sesamo'])],
  ['con naranja', ing('aliño de naranja', 'Zumo de naranja y aceite de oliva', ['fructosa'])],
];

const HOJAS = [ing('lechuga', '1 lechuga'), ESPINACAS, ing('rúcula', '100 g de rúcula'), ing('canónigos', '100 g de canónigos'), ing('col', '1/4 de col en tiras finas'), ing('escarola', '1/2 escarola')];

const EXTRAS = [
  ing('aguacate', '1 aguacate', ['sorbitol']),
  TOMATE,
  MAIZ,
  ing('manzana', '1 manzana', ['fructosa', 'sorbitol']),
  ing('nueces', '30 g de nueces', ['frutos_secos']),
  ing('queso feta', '80 g de queso feta', ['lactosa'], { tipo: 'lacteo' }),
  REMOLACHA,
  PEPINO,
  ZANAHORIA,
  ing('naranja', '1 naranja', ['fructosa']),
  ing('mango', '1/2 mango', ['fructosa']),
  ing('pipas de calabaza', '2 cucharadas de pipas de calabaza'),
];

const TOPPINGS = [
  ing('semillas', 'Semillas de calabaza'),
  ing('picatostes', 'Un puñado de picatostes', ['gluten']),
  HUEVO_DURO,
  JAMON,
  ing('yogur', '2 cucharadas de yogur natural', ['lactosa'], { tipo: 'lacteo' }),
  ing('almendra tostada', '20 g de almendra', ['frutos_secos']),
  ing('garbanzos crujientes', '100 g de garbanzos cocidos', ['legumbres']),
  ing('aceite de albahaca', 'Aceite de oliva y albahaca'),
];

const ENVOLTORIOS: [string, Ing][] = [
  ['Tacos de maíz', ing('tortillas de maíz', '4 tortillas de maíz', ['maiz'])],
  ['Wraps de trigo', ing('tortillas de trigo', '2 tortillas de trigo', ['gluten'])],
  ['Bocadillo', ing('pan', '2 panecillos', ['gluten'])],
  ['Bocadillo sin gluten', ing('pan sin gluten', '2 panecillos sin gluten (sin huevo ni leche)')],
  ['Hojas de lechuga rellenas', ing('lechuga', '6 hojas grandes de lechuga')],
];

const UNTABLES = [
  ing('aguacate', '1 aguacate machacado', ['sorbitol']),
  ing('hummus', '4 cucharadas de hummus', ['legumbres', 'sesamo', 'ajo']),
  ing('tomate rallado', '1 tomate rallado', ['tomate']),
  ing('queso fresco', '80 g de queso fresco', ['lactosa'], { tipo: 'lacteo', prot: true }),
  ing('mayonesa', '2 cucharadas de mayonesa', ['huevo', 'mostaza'], { tipo: 'huevo' }),
  ing('crema de cacahuete', '2 cucharadas de crema de cacahuete', ['cacahuete', 'legumbres']),
  ing('aceite de oliva', 'Aceite de oliva virgen extra'),
];
const SOBRE = [
  JAMON, ATUN, SALMON, HUEVO_DURO, PEPINO, CHAMPI, PIMIENTO,
  ing('plátano', '1 plátano', ['fructosa']),
  ing('fresas', '6 fresas', ['fructosa']),
  ing('rúcula', 'Un puñado de rúcula'),
  ing('queso de cabra', '60 g de queso de cabra', ['lactosa'], { tipo: 'lacteo' }),
  ing('pavo cocido', '80 g de pavo cocido', [], { tipo: 'carne', prot: true }),
];

const FRUTAS = [
  ing('fresas', '150 g de fresas', ['fructosa']),
  ing('plátano', '2 plátanos', ['fructosa']),
  ing('manzana', '2 manzanas', ['fructosa', 'sorbitol']),
  ing('pera', '2 peras', ['fructosa', 'sorbitol']),
  ing('mango', '1 mango', ['fructosa']),
  ing('arándanos', '125 g de arándanos', ['fructosa']),
  ing('melocotón', '2 melocotones', ['fructosa', 'sorbitol']),
  ing('piña', '2 rodajas de piña', ['fructosa']),
  ing('kiwi', '2 kiwis', ['fructosa']),
  ing('cerezas', '150 g de cerezas', ['fructosa', 'sorbitol']),
  ing('frambuesas', '125 g de frambuesas', ['fructosa']),
];

const BEBIDAS = [
  ing('leche', '300 ml de leche', ['lactosa'], { tipo: 'lacteo' }),
  ing('bebida de avena', '300 ml de bebida de avena', ['gluten']),
  ing('bebida de soja', '300 ml de bebida de soja', ['soja', 'legumbres']),
  ing('bebida de almendra', '300 ml de bebida de almendra', ['frutos_secos']),
  ing('bebida de arroz', '300 ml de bebida de arroz'),
  ing('leche de coco', '300 ml de bebida de coco'),
  ing('yogur', '2 yogures naturales', ['lactosa'], { tipo: 'lacteo' }),
  ing('yogur de soja', '2 yogures de soja', ['soja', 'legumbres']),
];

const SEMILLAS = [
  ing('canela', 'Canela'),
  ing('sésamo', '1 cucharada de sésamo', ['sesamo']),
  ing('nueces', '30 g de nueces', ['frutos_secos']),
  ing('granola', '4 cucharadas de granola', ['gluten', 'frutos_secos'], { azucar: true }),
  ing('miel', '1 cucharada de miel', ['fructosa'], { tipo: 'miel', azucar: true }),
  ing('coco rallado', '2 cucharadas de coco rallado'),
  ing('cacao puro', '1 cucharadita de cacao puro'),
  ing('chocolate negro', '30 g de chocolate negro', ['soja'], { azucar: true }),
  ing('pipas de girasol', '2 cucharadas de pipas de girasol'),
];

// --- Montaje ---
const pares = <T>(a: T[]): [T, T][] => a.flatMap((x, i) => a.slice(i + 1).map((y) => [x, y] as [T, T]));
const PARES = pares(VERDURAS);

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a);

/** `n` combinaciones distintas repartidas por todas las posibles, siempre las mismas. */
function muestra(tamanos: number[], n: number): number[][] {
  const total = tamanos.reduce((a, b) => a * b, 1);
  let paso = Math.floor(total * 0.618) + 1;
  while (mcd(paso, total) !== 1) paso++;
  return Array.from({ length: Math.min(n, total) }, (_, k) => {
    let i = (k * paso) % total;
    return tamanos.map((t) => {
      const r = i % t;
      i = Math.floor(i / t);
      return r;
    });
  });
}

type Sin = Omit<Receta, 'id' | 'contiene' | 'dietas' | 'ingredientes' | 'personasBase' | 'dificultad' | 'costeAprox'> &
  Partial<Pick<Receta, 'dificultad' | 'costeAprox'>>;

function montar(base: Sin, partes: Ing[]): Omit<Receta, 'id'> {
  const carneOPescado = partes.some((p) => p.tipo === 'carne' || p.tipo === 'pescado');
  const dietas: DietaId[] = [];
  if (!partes.some((p) => p.tipo)) dietas.push('vegano');
  else if (!carneOPescado) dietas.push('vegetariano');
  if (!partes.some((p) => p.azucar)) dietas.push('sin_azucar');
  if (partes.some((p) => p.prot)) dietas.push('alto_proteina');
  return {
    dificultad: 'Fácil',
    costeAprox: partes.some((p) => p === SALMON || p === GAMBAS || p === TERNERA) ? '€€€' : carneOPescado ? '€€' : '€',
    ...base,
    personasBase: 2,
    contiene: [...new Set(partes.flatMap((p) => p.c))],
    dietas,
    ingredientes: [...partes.map((p) => p.l), 'Sal'],
  };
}

const lista = (...n: string[]) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n[n.length - 1]}` : n[0]);
const May = (t: string) => t[0].toUpperCase() + t.slice(1);

function salteados() {
  const P = [POLLO, PAVO, TERNERA, CERDO, SALMON, MERLUZA, GAMBAS, ATUN, TOFU, GARBANZOS, LENTEJAS];
  return muestra([BASES.length, P.length, PARES.length, SALSAS.length], 500).map(([b, p, v, s], i) => {
    const base = BASES[b];
    const prot = P[p];
    const [v1, v2] = PARES[v];
    const [sufijo, salsa] = SALSAS[s];
    return montar(
      {
        nombre: `${base.n} con ${prot.n}, ${lista(v1.n, v2.n)} ${sufijo}`,
        emoji: prot.e!,
        momento: i % 3 === 0 ? 'Cena' : 'Comida',
        tiempoMin: base.min,
        preparacion: [
          base.p!,
          `Lava y corta ${lista(v1.n, v2.n)} en trozos pequeños.`,
          `Saltea la verdura con un poco de aceite 6-8 minutos.`,
          prot.p!,
          `Añade ${salsa.n}, mezcla con ${base.n.toLowerCase()}, rectifica de sal y sirve.`,
        ],
      },
      [base, prot, v1, v2, salsa]
    );
  });
}

function asados() {
  const P = [POLLO, PAVO, CERDO, SALMON, MERLUZA, TOFU, GARBANZOS];
  const V = [...PARES, ...VERDURAS.map((v) => [BONIATO, v] as [Ing, Ing])];
  return muestra([P.length, V.length, HORNO.length], 350).map(([p, v, h], i) => {
    const prot = P[p];
    const [v1, v2] = V[v];
    const [sufijo, sazon, como] = HORNO[h];
    return montar(
      {
        nombre: `${May(prot.n)} al horno con ${lista(v1.n, v2.n)} ${sufijo}`,
        emoji: prot.e!,
        momento: i % 2 ? 'Cena' : 'Comida',
        tiempoMin: 45,
        preparacion: [
          'Precalienta el horno a 200 °C.',
          `Corta ${lista(v1.n, v2.n)}, ponlo en una bandeja con aceite y hornea 15 minutos.`,
          `Añade ${prot.n} a la bandeja. ${como}`,
          'Hornea 18-20 minutos más, hasta que esté hecho por dentro, y sirve.',
        ],
      },
      [prot, v1, v2, sazon]
    );
  });
}

function ensaladas() {
  const P = [POLLO, PAVO, ATUN, GAMBAS, HUEVO_DURO, GARBANZOS, LENTEJAS, TOFU, JAMON, SALMON];
  return muestra([HOJAS.length, P.length, EXTRAS.length, ALINOS.length], 350).map(([h, p, x, a], i) => {
    const hoja = HOJAS[h];
    const prot = P[p];
    const extra = EXTRAS[x];
    const [sufijo, alino] = ALINOS[a];
    return montar(
      {
        nombre: `Ensalada de ${hoja.n} con ${prot.n} y ${extra.n} ${sufijo}`,
        emoji: '🥗',
        momento: i % 2 ? 'Comida' : 'Cena',
        tiempoMin: prot === HUEVO_DURO || prot.p?.includes('dór') ? 20 : 10,
        preparacion: [
          prot.p!,
          `Lava y escurre ${hoja.n} y colócala en una fuente.`,
          `Trocea ${extra.n} y repártelo por encima junto con ${prot.n}.`,
          `Mezcla el aliño (${alino.n}) y añádelo justo antes de servir.`,
        ],
      },
      [hoja, prot, extra, alino]
    );
  });
}

function cremas() {
  const V = [...VERDURAS.filter((v) => v !== PIMIENTO && v !== BERENJENA), TOMATE, BONIATO, APIO];
  const PV = pares(V);
  return muestra([PV.length, TOPPINGS.length, 2], 200).map(([v, t, f], i) => {
    const [v1, v2] = PV[v];
    const top = TOPPINGS[t];
    const liquido = f
      ? ing('caldo', '700 ml de caldo de verduras', ['apio', 'cebolla'])
      : ing('agua', '700 ml de agua');
    return montar(
      {
        nombre: `${f ? 'Sopa' : 'Crema'} de ${lista(v1.n, v2.n)} con ${top.n}`,
        emoji: '🍲',
        momento: i % 3 === 0 ? 'Comida' : 'Cena',
        tiempoMin: 35,
        preparacion: [
          `Lava y trocea ${lista(v1.n, v2.n)}.`,
          `Rehoga 5 minutos con aceite y añade ${f ? 'el caldo' : 'el agua'}.`,
          'Cuece 20 minutos a fuego medio.',
          f ? 'Rectifica de sal y sirve con los trozos enteros.' : 'Tritura hasta que quede fina y rectifica de sal.',
          `Sirve con ${top.n} por encima${top === HUEVO_DURO ? ' (cocido 10 minutos y picado)' : ''}.`,
        ],
      },
      [v1, v2, liquido, top]
    );
  });
}

function tortillas() {
  const huevos = ing('huevos', '4 huevos', ['huevo'], { tipo: 'huevo', prot: true });
  const MAS = [
    null,
    ing('queso', '60 g de queso rallado', ['lactosa'], { tipo: 'lacteo' }),
    JAMON,
  ];
  return muestra([PARES.length, MAS.length, 2], 100).map(([v, m, f]) => {
    const [v1, v2] = PARES[v];
    const mas = MAS[m];
    const tipo = f ? 'Revuelto' : 'Tortilla';
    return montar(
      {
        nombre: `${tipo} de ${lista(v1.n, v2.n)}${mas ? ` con ${mas.n}` : ''}`,
        emoji: '🍳',
        momento: 'Cena',
        tiempoMin: 20,
        preparacion: [
          `Corta ${lista(v1.n, v2.n)} muy fino.`,
          'Sofríe con aceite 8 minutos, hasta que esté tierno.',
          `Bate los huevos con sal${mas ? ` y añade ${mas.n}` : ''}.`,
          f ? 'Vierte en la sartén y remueve a fuego suave hasta que cuaje.' : 'Vierte en la sartén, cuaja 3 minutos por cada lado y sirve.',
        ],
      },
      mas ? [huevos, v1, v2, mas] : [huevos, v1, v2]
    );
  });
}

function envueltos() {
  const P = [POLLO, PAVO, TERNERA, ATUN, GAMBAS, TOFU, GARBANZOS, HUEVO_DURO, JAMON];
  const V = [PIMIENTO, ZANAHORIA, TOMATE, PEPINO, MAIZ, ESPINACAS, CHAMPI, CALABACIN, CEBOLLA, COL];
  const S: [string, Ing][] = [
    ['guacamole', ing('guacamole', '1 aguacate, limón y sal', ['sorbitol'])],
    ['hummus', ing('hummus', '4 cucharadas de hummus', ['legumbres', 'sesamo', 'ajo'])],
    ['salsa de yogur', ing('salsa de yogur', '1 yogur natural con limón', ['lactosa'], { tipo: 'lacteo' })],
    ['mayonesa', ing('mayonesa', '2 cucharadas de mayonesa', ['huevo', 'mostaza'], { tipo: 'huevo' })],
    ['salsa de tomate', ing('salsa de tomate', '4 cucharadas de salsa de tomate', ['tomate'])],
    ['limón', ing('limón', 'Zumo de limón y aceite')],
  ];
  return muestra([ENVOLTORIOS.length, P.length, V.length, S.length], 200).map(([e, p, v, s], i) => {
    const [titulo, env] = ENVOLTORIOS[e];
    const prot = P[p];
    const verd = V[v];
    const [conque, salsa] = S[s];
    return montar(
      {
        nombre: `${titulo} de ${prot.n} y ${verd.n} con ${conque}`,
        emoji: titulo.startsWith('Tacos') ? '🌮' : titulo.startsWith('Bocadillo') ? '🥪' : '🌯',
        momento: (['Cena', 'Comida', 'Merienda'] as Momento[])[i % 3],
        tiempoMin: 20,
        preparacion: [
          prot.p!,
          `Lava y corta ${verd.n} en tiras finas.`,
          `Calienta ligeramente ${env.n === 'lechuga' ? 'el relleno' : env.n}.`,
          `Rellena con ${prot.n}, ${verd.n} y ${conque}, y sirve.`,
        ],
      },
      [env, prot, verd, salsa]
    );
  });
}

function desayunos() {
  const FORMAS: [string, Ing | null, number][] = [
    ['Porridge de avena', ing('copos de avena', '80 g de copos de avena', ['gluten']), 10],
    ['Gachas de arroz', ing('arroz', '60 g de arroz'), 25],
    ['Bol de quinoa dulce', ing('quinoa', '80 g de quinoa'), 20],
    ['Batido', null, 5],
    ['Pudin de chía', ing('semillas de chía', '6 cucharadas de chía'), 10],
  ];
  return muestra([FORMAS.length, BEBIDAS.length, FRUTAS.length, SEMILLAS.length], 150).map(([f, b, r, s]) => {
    const [forma, cereal, min] = FORMAS[f];
    const bebida = BEBIDAS[b];
    const fruta = FRUTAS[r];
    const extra = SEMILLAS[s];
    const pasos = !cereal
      ? [`Trocea ${fruta.n}.`, `Tritura con ${bebida.n} hasta que quede suave.`, `Sirve con ${extra.n}.`]
      : forma.startsWith('Pudin')
        ? [`Mezcla la chía con ${bebida.n} y remueve bien.`, 'Deja reposar en la nevera 3 horas.', `Cubre con ${fruta.n} troceada y ${extra.n}.`]
        : [`Cuece ${cereal.n} en ${bebida.n} a fuego bajo, removiendo, hasta que espese.`, `Trocea ${fruta.n}.`, `Sirve con la fruta y ${extra.n} por encima.`];
    return montar(
      { nombre: `${forma} con ${fruta.n}, ${bebida.n} y ${extra.n}`, emoji: cereal ? '🥣' : '🥤', momento: 'Desayuno', tiempoMin: min, preparacion: pasos },
      cereal ? [cereal, bebida, fruta, extra] : [bebida, fruta, extra]
    );
  });
}

function tostadas() {
  const PANES: [string, Ing][] = [
    ['Tostada', ing('pan', '2 rebanadas de pan', ['gluten'])],
    ['Tostada sin gluten', ing('pan sin gluten', '2 rebanadas de pan sin gluten (sin huevo ni leche)')],
  ];
  // Lo dulce y lo salado no se mezclan
  const [aguacate, hummus, tomate, queso, mayonesa, cacahuete, aceite] = UNTABLES;
  const dulce = SOBRE.filter((x) => x.n === 'plátano' || x.n === 'fresas');
  const salado = SOBRE.filter((x) => !dulce.includes(x));
  const grupos: [Ing[], Ing[], number][] = [
    [[aguacate, hummus, tomate, queso, mayonesa, aceite], salado, 72],
    [[cacahuete, queso], dulce, 8],
  ];
  return grupos.flatMap(([bases, tops, n]) =>
    muestra([PANES.length, bases.length, tops.length], n).map(([p, u, s], i) => {
      const [titulo, pan] = PANES[p];
      const base = bases[u];
      const encima = tops[s];
      return montar(
        {
          nombre: `${titulo} con ${base.n} y ${encima.n}`,
          emoji: '🍞',
          momento: i % 2 ? 'Desayuno' : 'Merienda',
          tiempoMin: encima === HUEVO_DURO ? 15 : 10,
          preparacion: [`Tuesta ${pan.n}.`, `Unta ${base.n}.`, encima === HUEVO_DURO ? encima.p! : `Corta ${encima.n} y colócalo encima.`, 'Añade una pizca de sal si hace falta y sirve.'],
        },
        [pan, base, encima]
      );
    })
  );
}

function dulces() {
  const FORMAS: [string, number, (f: string, x: string) => string[]][] = [
    ['Compota', 25, (f, x) => [`Pela y trocea ${f}.`, 'Cuece con un chorrito de agua 15 minutos.', `Sirve templada o fría con ${x}.`]],
    ['Brochetas', 10, (f, x) => [`Trocea ${f}.`, 'Ensarta la fruta en palillos largos.', `Sirve con ${x} por encima.`]],
    ['Helado casero', 10, (f, x) => [`Trocea ${f} y congélalo al menos 4 horas.`, 'Tritura la fruta congelada hasta que quede cremosa.', `Sirve al momento con ${x}.`]],
    ['Copa', 10, (f, x) => [`Trocea ${f}.`, 'Reparte la fruta en copas.', `Termina con ${x} y enfría.`]],
    ['Asado dulce', 30, (f, x) => ['Precalienta el horno a 180 °C.', `Trocea ${f} y hornea 20 minutos.`, `Sirve con ${x}.`]],
  ];
  return muestra([FORMAS.length, FRUTAS.length, SEMILLAS.length], 70).map(([d, r, s], i) => {
    const [forma, min, pasos] = FORMAS[d];
    const fruta = FRUTAS[r];
    const extra = SEMILLAS[s];
    return montar(
      { nombre: `${forma} de ${fruta.n} con ${extra.n}`, emoji: forma === 'Helado casero' ? '🍨' : '🍓', momento: i % 2 ? 'Postre' : 'Merienda', tiempoMin: min, preparacion: pasos(fruta.n, extra.n) },
      [fruta, extra]
    );
  });
}

export const RECETAS_GENERADAS: Receta[] = [
  ...salteados(),
  ...asados(),
  ...ensaladas(),
  ...cremas(),
  ...tortillas(),
  ...envueltos(),
  ...desayunos(),
  ...tostadas(),
  ...dulces(),
].map((r, i) => ({ id: `rg${i + 1}`, ...r }));
