/** Diario de síntomas. Son datos de salud: se quedan en el móvil y no se envían a ningún sitio. */
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CLAVE_DIARIO = 'libre:diario';

export interface Apunte {
  id: string;
  perfilId: string;
  fecha: string;
  comida: string;
  /** 0 bien, 1 regular, 2 mal */
  estado: 0 | 1 | 2;
  sintomas: string[];
}

export const SINTOMAS = ['Hinchazón', 'Gases', 'Dolor de tripa', 'Diarrea', 'Estreñimiento', 'Náuseas', 'Ardor', 'Dolor de cabeza', 'Cansancio', 'Picor o ronchas'];
export const ESTADOS = ['Bien', 'Regular', 'Mal'] as const;

let apuntes: Apunte[] = [];
let cargados: Promise<void> | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

function cargar() {
  cargados ??= AsyncStorage.getItem(CLAVE_DIARIO)
    .then((v) => {
      const lista = JSON.parse(v ?? '[]');
      if (Array.isArray(lista)) apuntes = lista;
      avisar();
    })
    .catch(() => {});
  return cargados;
}

async function guardar(siguiente: Apunte[]) {
  apuntes = siguiente;
  avisar();
  await AsyncStorage.setItem(CLAVE_DIARIO, JSON.stringify(apuntes));
}

export async function anotar(a: Omit<Apunte, 'id' | 'fecha'>) {
  await cargar();
  await guardar([{ ...a, id: String(Date.now()), fecha: new Date().toISOString() }, ...apuntes]);
}

export async function borrarApunte(id: string) {
  await cargar();
  await guardar(apuntes.filter((a) => a.id !== id));
}

/** Para el borrado de datos: vacía también lo que hay en memoria. */
export function olvidarDiario() {
  apuntes = [];
  cargados = null;
  avisar();
}

export function useDiario(): Apunte[] {
  useEffect(() => {
    cargar();
  }, []);
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => apuntes
  );
}

const alimentos = (comida: string) =>
  new Set(
    comida
      .toLowerCase()
      .split(/[,;+.\n]| y | con /)
      .map((t) => t.trim().replace(/^(un|una|unos|unas|el|la|los|las) /, ''))
      .filter((t) => t.length > 2)
  );

export interface Sospechoso {
  alimento: string;
  malas: number;
  veces: number;
}

/** Alimentos que coinciden con encontrarse regular o mal: al menos 2 veces y en 6 de cada 10 tomas. */
export function sospechosos(lista: Apunte[]): Sospechoso[] {
  const cuenta = new Map<string, Sospechoso>();
  for (const a of lista) {
    for (const alimento of alimentos(a.comida)) {
      const s = cuenta.get(alimento) ?? { alimento, malas: 0, veces: 0 };
      s.veces++;
      if (a.estado > 0) s.malas++;
      cuenta.set(alimento, s);
    }
  }
  return [...cuenta.values()]
    .filter((s) => s.malas >= 2 && s.malas / s.veces >= 0.6)
    .sort((a, b) => b.malas / b.veces - a.malas / a.veces || b.malas - a.malas)
    .slice(0, 5);
}
