import { DietaId, IntoleranciaId, nombreIntolerancia } from '../data/intolerancias';
import { Producto } from '../data/productos';
import { colors } from '../theme';
import type { NombreIcono } from '../components/Icono';

export type Estado = 'apto' | 'precaucion' | 'no_apto';

export interface ResultadoCompatibilidad {
  estado: Estado;
  motivo: string;
  intoleranciasEnConflicto: IntoleranciaId[];
  fuente: string;
  fechaVerificacion: string;
}

/**
 * Palabras que, si aparecen en la lista de ingredientes, indican la presencia de una intolerancia
 * aunque el campo de alérgenos del producto esté vacío (los datos comunitarios están incompletos).
 * Se buscan sin tildes y al inicio de palabra. Incluye algunas formas en francés/portugués/inglés
 * porque hay fichas con ingredientes sin traducir.
 */
const PALABRAS: Partial<Record<IntoleranciaId, string[]>> = {
  gluten: ['trigo', 'cebada', 'centeno', 'avena', 'espelta', 'kamut', 'gluten', 'malta', 'semola', 'seitan', 'ble ', 'wheat', 'farine de ble', 'cerveza', 'pan', 'galleta', 'cuscus', 'bulgur', 'rye', 'barley', 'orge', 'seigle'],
  lactosa: ['leche', 'lactosa', 'nata', 'mantequilla', 'queso', 'yogur', 'lactosuero', 'suero de leche', 'caseina', 'caseinato', 'requeson', 'kefir', 'mascarpone', 'lait', 'leite', 'milk', 'suero lacteo', 'lactoalbumina', 'lactoglobulina', 'lactulosa', 'proteina lactea', 'proteinas lacteas', 'ghee', 'helado', 'crema de leche'],
  huevo: ['huevo', 'clara de', 'yema', 'ovoalbumina', 'albumina', 'oeuf', 'egg'],
  frutos_secos: ['frutos secos', 'fruto seco', 'frutos de cascara', 'nuts', 'almendra', 'avellana', 'nuez', 'nueces', 'anacardo', 'pistacho', 'pecana', 'macadamia', 'pinon', 'piñon'],
  cacahuete: ['cacahuete', 'cacahuate', 'mani'],
  soja: ['soja', 'soya'],
  pescado: ['pescado', 'atun', 'merluza', 'salmon', 'bacalao', 'anchoa', 'sardina', 'caballa', 'bonito', 'lubina', 'dorada', 'poisson'],
  marisco: ['marisco', 'gamba', 'langostino', 'cangrejo', 'mejillon', 'almeja', 'calamar', 'pulpo', 'sepia', 'crustace', 'molusco'],
  sesamo: ['sesamo', 'tahini', 'tahina'],
  mostaza: ['mostaza'],
  apio: ['apio'],
  sulfitos: ['sulfito', 'anhidrido sulfuroso', 'dioxido de azufre', 'e220', 'e221', 'e222', 'e223', 'e224', 'e226', 'e227', 'e228'],
  altramuces: ['altramuz', 'altramuces', 'lupin'],
  ajo: ['ajo'],
  cebolla: ['cebolla'],
  tomate: ['tomate'],
  maiz: ['maiz', 'almidon de maiz', 'jarabe de maiz'],
  legumbres: ['lenteja', 'garbanzo', 'judia', 'alubia', 'guisante', 'haba'],
  fructosa: ['fructosa', 'agave', 'miel'],
  sorbitol: ['sorbitol', 'e420'],
};

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Intolerancias cuyas palabras aparecen en los ingredientes (ignora "sin gluten", "sin lactosa"…) */
export function intoleranciasEnIngredientes(
  ingredientes: string,
  intolerancias: IntoleranciaId[]
): IntoleranciaId[] {
  if (!ingredientes || ingredientes.startsWith('Ingredientes no disponibles')) return [];
  const texto = sinTildes(ingredientes);
  const sinGluten = texto.includes('sin gluten');
  const encontradas: IntoleranciaId[] = [];

  for (const id of intolerancias) {
    const palabras = PALABRAS[id];
    if (!palabras) continue;
    const hay = palabras.some((p) => {
      const clave = sinTildes(p);
      // La avena "sin gluten" no cuenta como gluten
      if (id === 'gluten' && clave === 'avena' && sinGluten) return false;
      const fin = clave.length <= 4 ? 's?($|[^a-z])' : '';
      const re = new RegExp(`(^|[^a-z])${clave.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${fin}`, 'g');
      let m: RegExpExecArray | null;
      while ((m = re.exec(texto)) !== null) {
        const antes = texto.slice(Math.max(0, m.index - 12), m.index + m[1].length);
        if (!/(sin|libre de|exento de|sans)\s*$/.test(antes)) return true;
      }
      return false;
    });
    if (hay) encontradas.push(id);
  }
  return encontradas;
}

/** Dietas que se pueden comprobar en los ingredientes. Las demás son preferencias, no un veredicto. */
type DietaComprobable = 'vegano' | 'vegetariano';

const NOMBRE_DIETA: Record<DietaComprobable, string> = { vegano: 'vegano', vegetariano: 'vegetariano' };

const CARNE_Y_PESCADO = [
  'carne', 'pollo', 'pavo', 'cerdo', 'ternera', 'vacuno', 'jamon', 'tocino', 'bacon', 'gelatina',
  'pescado', 'atun', 'salmon', 'anchoa', 'bacalao', 'marisco', 'gamba', 'langostino', 'calamar',
];

const PALABRAS_DIETA: Record<DietaComprobable, string[]> = {
  vegetariano: CARNE_Y_PESCADO,
  vegano: [...CARNE_Y_PESCADO, 'leche', 'lactosa', 'lactosuero', 'nata', 'mantequilla', 'queso', 'yogur', 'caseina', 'caseinato', 'huevo', 'yema', 'miel'],
};

/** "Leche de coco" o "mantequilla de cacahuete" no son de origen animal. */
const SUCEDANEO_VEGETAL = /(leche|bebida|mantequilla|manteca|nata) (vegetal )?de (coco|almendras?|soja|avena|arroz|cacao|cacahuetes?|karite)/g;

/** Primera palabra de origen animal que descarta la dieta, o null si no se ve ninguna. */
export function palabraQueIncumple(ingredientes: string, dieta: DietaComprobable): string | null {
  if (!ingredientes || ingredientes.startsWith('Ingredientes no disponibles')) return null;
  const texto = sinTildes(ingredientes).replace(SUCEDANEO_VEGETAL, ' ');
  return (
    PALABRAS_DIETA[dieta].find((p) => {
      const re = new RegExp(`(^|[^a-z])${p}s?($|[^a-z])`, 'g');
      let m: RegExpExecArray | null;
      while ((m = re.exec(texto)) !== null) {
        const antes = texto.slice(Math.max(0, m.index - 12), m.index + m[1].length);
        if (!/(sin|libre de|exento de|sans)\s*$/.test(antes)) return true;
      }
      return false;
    }) ?? null
  );
}

const dietasComprobables = (dietas: DietaId[]): DietaComprobable[] =>
  dietas.filter((d): d is DietaComprobable => d === 'vegano' || d === 'vegetariano');

const DICE_SIN_LACTOSA = /(sin|sense|0 ?%( de)?) ?lactos[ae]|sin gluten (ni|y) lactosa|lactose[ -]?free/;

/** Si el texto (nombre del producto o etiqueta) se anuncia como sin lactosa. */
export const diceSinLactosa = (texto: string) => DICE_SIN_LACTOSA.test(sinTildes(texto));

/**
 * "no_apto" pesa más que "precaucion": basta un alérgeno declarado (o citado en los ingredientes)
 * de cualquier intolerancia del perfil para descartar el producto, aunque otra intolerancia
 * del mismo producto solo tenga trazas. Un producto sin datos de ingredientes nunca se da por apto.
 */
export function evaluarCompatibilidad(
  producto: Producto,
  intoleranciasUsuario: IntoleranciaId[],
  dietasUsuario: DietaId[] = [],
  toleraSinLactosa = false
): ResultadoCompatibilidad {
  const base = {
    fuente: producto.fuente,
    fechaVerificacion: producto.fechaVerificacion,
  };

  const dietas = dietasComprobables(dietasUsuario);

  if (intoleranciasUsuario.length === 0 && dietas.length === 0) {
    return {
      ...base,
      estado: 'apto',
      motivo: 'No has seleccionado intolerancias en tu perfil.',
      intoleranciasEnConflicto: [],
    };
  }

  // Solo se fía del NOMBRE del producto: un "sin lactosa" suelto en los ingredientes puede
  // referirse a uno solo de ellos. Quien es alérgico a la leche no activa esta opción.
  const sinLactosaOk =
    toleraSinLactosa && intoleranciasUsuario.includes('lactosa') && diceSinLactosa(producto.nombre);
  const aComprobar = intoleranciasUsuario.filter((i) => !(sinLactosaOk && i === 'lactosa'));

  // Si está traducido se comprueban los dos textos: el original y la traducción
  const texto = [producto.ingredientes, producto.ingredientesOriginales].filter(Boolean).join('. ');

  const declarados = producto.alergenos.filter((a) => aComprobar.includes(a));
  const enTexto = intoleranciasEnIngredientes(texto, aComprobar).filter(
    (i) => !declarados.includes(i)
  );
  if (declarados.length > 0 || enTexto.length > 0) {
    const partes = [
      declarados.length > 0
        ? `Contiene ${declarados.map(nombreIntolerancia).join(', ')}, declarado en el etiquetado.`
        : '',
      enTexto.length > 0
        ? `Sus ingredientes mencionan ${enTexto.map(nombreIntolerancia).join(', ')}.`
        : '',
    ].filter(Boolean);
    return {
      ...base,
      estado: 'no_apto',
      motivo: partes.join(' '),
      intoleranciasEnConflicto: [...declarados, ...enTexto],
    };
  }

  for (const dieta of dietas) {
    const palabra = palabraQueIncumple(texto, dieta);
    if (palabra || producto.noCumple?.includes(dieta)) {
      return {
        ...base,
        estado: 'no_apto',
        motivo: palabra
          ? `No es ${NOMBRE_DIETA[dieta]}: sus ingredientes mencionan "${palabra}".`
          : `La fuente indica que no es ${NOMBRE_DIETA[dieta]}.`,
        intoleranciasEnConflicto: [],
      };
    }
  }

  const trazasConflicto = producto.trazas.filter((t) => aComprobar.includes(t));
  if (trazasConflicto.length > 0) {
    return {
      ...base,
      estado: 'precaucion',
      motivo: `Puede contener trazas de ${trazasConflicto.map(nombreIntolerancia).join(', ')}.`,
      intoleranciasEnConflicto: trazasConflicto,
    };
  }

  if (producto.datosIncompletos) {
    return {
      ...base,
      estado: 'precaucion',
      motivo:
        'Este producto no tiene los ingredientes registrados, así que no podemos comprobarlo. Revisa siempre la etiqueta antes de consumirlo.',
      intoleranciasEnConflicto: [],
    };
  }

  if (producto.idiomaExtranjero) {
    return {
      ...base,
      estado: 'precaucion',
      motivo: producto.traducido
        ? 'Los ingredientes están en otro idioma y los hemos traducido automáticamente. No hemos visto nada de tu perfil, pero una traducción puede fallar: revisa la etiqueta.'
        : 'Los ingredientes están en otro idioma y no podemos comprobarlos con seguridad. Revisa la etiqueta antes de consumirlo.',
      intoleranciasEnConflicto: [],
    };
  }

  if (producto.sinVerificar) {
    return {
      ...base,
      estado: 'precaucion',
      motivo:
        'Ficha añadida por un usuario y sin comprobar. No hemos detectado nada de tu perfil, pero revisa la etiqueta.',
      intoleranciasEnConflicto: [],
    };
  }

  // Vegano implica vegetariano. Sin confirmación expresa de la fuente no se da por bueno.
  const sinConfirmar = dietas.filter(
    (d) => !(producto.dietas?.includes(d) || (d === 'vegetariano' && producto.dietas?.includes('vegano')))
  );
  if (sinConfirmar.length > 0) {
    return {
      ...base,
      estado: 'precaucion',
      motivo: `No podemos confirmar que sea ${sinConfirmar.map((d) => NOMBRE_DIETA[d]).join(' ni ')}. Revisa la etiqueta.`,
      intoleranciasEnConflicto: [],
    };
  }

  return {
    ...base,
    estado: 'apto',
    motivo: sinLactosaOk
      ? 'Se anuncia como sin lactosa y no se ha detectado nada más de tu perfil. Puede llevar proteína de leche.'
      : 'No se han detectado alérgenos ni trazas relacionados con tu perfil, según los datos disponibles.',
    intoleranciasEnConflicto: [],
  };
}

export const ESTADO_INFO: Record<
  Estado,
  { emoji: string; etiqueta: string; etiquetaCorta: string; color: string; bg: string; icono: NombreIcono }
> = {
  apto: { emoji: '✅', etiqueta: 'APTO PARA TU PERFIL', etiquetaCorta: 'Apto', color: colors.apto, bg: colors.aptoBg, icono: 'shield' },
  precaucion: { emoji: '⚠️', etiqueta: 'PRECAUCIÓN', etiquetaCorta: 'Precaución', color: colors.precaucion, bg: colors.precaucionBg, icono: 'warn' },
  no_apto: { emoji: '❌', etiqueta: 'NO APTO', etiquetaCorta: 'No apto', color: colors.noApto, bg: colors.noAptoBg, icono: 'no' },
};
