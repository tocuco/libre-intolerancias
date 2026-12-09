import AsyncStorage from '@react-native-async-storage/async-storage';
import { DietaId, IntoleranciaId } from '../data/intolerancias';

const KEY = 'libre:perfil';
const KEY_ALMACEN = 'libre:perfiles';

export const MAX_PERFILES = 4;
export const ID_PRINCIPAL = 'principal';

/** Avatares elegibles (dibujos propios de components/Avatar.tsx). El primero es el de por defecto. */
export const AVATARES = [
  'av:frenchie', 'av:cafe', 'av:lofi', 'av:nube', 'av:aguacate', 'av:matcha', 'av:croissant', 'av:fresa',
  'av:planta', 'av:luna', 'av:perezoso', 'av:tostada', 'av:huevo', 'av:helado', 'av:zanahoria', 'av:limon',
  'av:sandia', 'av:pizza', 'av:cactus', 'av:rana', 'av:conejo', 'av:pinguino', 'av:sol', 'av:oso',
];

export interface Perfil {
  id: string;
  nombre: string;
  /** Avatar del perfil en los chips. Uno de AVATARES. */
  avatar: string;
  /** Edad en años; null si no se ha indicado. Se usa para las recomendaciones por edad. */
  edad: number | null;
  intolerancias: IntoleranciaId[];
  /** true: es intolerancia a la lactosa (no alergia a la leche), los productos "sin lactosa" le sirven */
  toleraSinLactosa: boolean;
  dietas: DietaId[];
  preferencias: string;
  numPersonas: number;
  ubicacion: string;
  disclaimerAceptado: boolean;
  /** Consentimiento explícito para tratar alergias e intolerancias (datos de salud, art. 9 RGPD) */
  consentimientoSalud: boolean;
}

export interface AlmacenPerfiles {
  activoId: string;
  perfiles: Perfil[];
}

export const PERFIL_VACIO: Perfil = {
  id: ID_PRINCIPAL,
  nombre: 'Yo',
  avatar: AVATARES[0],
  edad: null,
  intolerancias: [],
  toleraSinLactosa: false,
  dietas: [],
  preferencias: '',
  numPersonas: 1,
  ubicacion: '',
  disclaimerAceptado: false,
  consentimientoSalud: false,
};

export const ALMACEN_VACIO: AlmacenPerfiles = { activoId: ID_PRINCIPAL, perfiles: [PERFIL_VACIO] };

export async function cargarAlmacen(): Promise<AlmacenPerfiles> {
  try {
    const raw = await AsyncStorage.getItem(KEY_ALMACEN);
    if (raw) {
      const a = JSON.parse(raw) as AlmacenPerfiles;
      if (Array.isArray(a.perfiles) && a.perfiles.length > 0) {
        return {
          activoId: a.perfiles.some((p) => p.id === a.activoId) ? a.activoId : a.perfiles[0].id,
          // Los avatares antiguos (emojis) se sustituyen por uno de los nuevos
          perfiles: a.perfiles.map((p) => ({ ...PERFIL_VACIO, ...p, avatar: AVATARES.includes(p.avatar) ? p.avatar : AVATARES[0] })),
        };
      }
    }
    // Migración desde el perfil único de versiones anteriores
    const antiguo = await AsyncStorage.getItem(KEY);
    if (antiguo) {
      return { activoId: ID_PRINCIPAL, perfiles: [{ ...PERFIL_VACIO, ...JSON.parse(antiguo), id: ID_PRINCIPAL }] };
    }
  } catch {
    // se usa el almacén vacío
  }
  return ALMACEN_VACIO;
}

export async function guardarAlmacen(almacen: AlmacenPerfiles): Promise<void> {
  await AsyncStorage.setItem(KEY_ALMACEN, JSON.stringify(almacen));
}
