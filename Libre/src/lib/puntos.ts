/**
 * Puntos, niveles y experiencias. Mientras no haya servidor todo se calcula con lo que hay en este
 * móvil: no existen usuarios ni reseñas de relleno.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sitiosLocales, todasLasResenas } from './resenasLocales';

export interface Experiencia {
  id: string;
  autor: string;
  avatar: string;
  tema: string;
  texto: string;
  sitios: string[];
  creado_en: string;
}

export const TEMAS = ['Celiaquía', 'Lactosa', 'SIBO', 'Alergia', 'Fructosa', 'La app', 'Otro'];

const CLAVE = 'libre:experiencias';

export async function experiencias(): Promise<Experiencia[]> {
  try {
    const lista = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export async function guardarExperiencia(e: Experiencia) {
  await AsyncStorage.setItem(CLAVE, JSON.stringify([e, ...(await experiencias())]));
}

export async function borrarExperiencia(id: string) {
  await AsyncStorage.setItem(CLAVE, JSON.stringify((await experiencias()).filter((e) => e.id !== id)));
}

export const VALE = { resena: 10, comentario: 5, experiencia: 15, sitio: 20 };

export const NIVELES = [
  { desde: 0, nombre: 'Recién llegado' },
  { desde: 50, nombre: 'Explorador' },
  { desde: 150, nombre: 'Guía del barrio' },
  { desde: 400, nombre: 'Referente' },
  { desde: 1000, nombre: 'Leyenda' },
];

function lunes(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export interface Resumen {
  puntos: number;
  nivel: string;
  siguiente: { nombre: string; faltan: number; avance: number } | null;
  resenasSemana: number;
  /** Quién ha colaborado más esta semana entre las firmas usadas en este móvil */
  ranking: { nombre: string; puntos: number }[];
}

export async function resumenPuntos(): Promise<Resumen> {
  const [resenas, exps, sitios] = await Promise.all([todasLasResenas(), experiencias(), sitiosLocales()]);
  const desde = lunes();
  let puntos = sitios.length * VALE.sitio;
  let resenasSemana = 0;
  const semana = new Map<string, number>();
  const sumar = (nombre: string, cuando: string, p: number) => {
    puntos += p;
    if (new Date(cuando).getTime() >= desde) semana.set(nombre, (semana.get(nombre) ?? 0) + p);
  };
  for (const v of resenas) {
    sumar(v.apodo ?? 'Sin firma', v.actualizado_en, VALE.resena + (v.comentario ? VALE.comentario : 0));
    if (new Date(v.actualizado_en).getTime() >= desde) resenasSemana++;
  }
  // Solo puntúa una experiencia por persona y día, para que no se pueda inflar
  const dias = new Set<string>();
  for (const e of exps) {
    const clave = `${e.autor}|${e.creado_en.slice(0, 10)}`;
    if (dias.has(clave)) continue;
    dias.add(clave);
    sumar(e.autor, e.creado_en, VALE.experiencia);
  }
  let i = 0;
  while (i + 1 < NIVELES.length && puntos >= NIVELES[i + 1].desde) i++;
  const sig = NIVELES[i + 1];
  return {
    puntos,
    nivel: NIVELES[i].nombre,
    siguiente: sig ? { nombre: sig.nombre, faltan: sig.desde - puntos, avance: (puntos - NIVELES[i].desde) / (sig.desde - NIVELES[i].desde) } : null,
    resenasSemana,
    ranking: [...semana].map(([nombre, p]) => ({ nombre, puntos: p })).sort((a, b) => b.puntos - a.puntos),
  };
}
