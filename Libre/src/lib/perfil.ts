import AsyncStorage from '@react-native-async-storage/async-storage';
import { DietaId, IntoleranciaId } from '../data/intolerancias';
import type { Accesorio } from '../components/Avatar';

const KEY = 'libre:perfil';
const KEY_ALMACEN = 'libre:perfiles';

export const MAX_PERFILES = 4;
export const ID_PRINCIPAL = 'principal';

/** Mascotas elegibles (ver components/Avatar.tsx). Cada perfil tiene la suya. */
export const AVATARES = ['av:nube', 'av:brote', 'av:mora', 'av:gota', 'av:chispa'];

export interface Perfil {
  id: string;
  nombre: string;
  /** La mascota de este perfil. Una de AVATARES. */
  avatar: string;
  /** El complemento y el nombre son de la mascota de este perfil, no de todas */
  accesorio: Accesorio;
  nombreMascota: string;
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
  accesorio: 'ninguno',
  nombreMascota: '',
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

function conMascota(perfiles: Perfil[]): Perfil[] {
  const usadas = new Set(perfiles.map((p) => p.avatar).filter((a) => AVATARES.includes(a)));
  return perfiles.map((p) => {
    if (AVATARES.includes(p.avatar)) return p;
    const libre = AVATARES.find((a) => !usadas.has(a)) ?? AVATARES[0];
    usadas.add(libre);
    return { ...p, avatar: libre };
  });
}

export async function cargarAlmacen(): Promise<AlmacenPerfiles> {
  try {
    const raw = await AsyncStorage.getItem(KEY_ALMACEN);
    if (raw) {
      const a = JSON.parse(raw) as AlmacenPerfiles;
      if (Array.isArray(a.perfiles) && a.perfiles.length > 0) {
        return {
          activoId: a.perfiles.some((p) => p.id === a.activoId) ? a.activoId : a.perfiles[0].id,
          // Las mascotas antiguas se sustituyen por las nuevas, una distinta por perfil
          perfiles: conMascota(a.perfiles.map((p) => ({ ...PERFIL_VACIO, ...p }))),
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
