/** Sitios favoritos, guardados en el móvil y compartidos entre el mapa y las fichas. */
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RestauranteResumen } from './comunidad';

const CLAVE = 'libre:favoritos';

let favoritos: RestauranteResumen[] = [];
let cargados: Promise<void> | null = null;
const oyentes = new Set<() => void>();

const avisar = () => oyentes.forEach((f) => f());

function cargar() {
  cargados ??= AsyncStorage.getItem(CLAVE)
    .then((v) => {
      const lista = JSON.parse(v ?? '[]');
      if (Array.isArray(lista)) favoritos = lista;
      avisar();
    })
    .catch(() => {});
  return cargados;
}

export async function alternarFavorito(r: RestauranteResumen) {
  await cargar();
  favoritos = favoritos.some((f) => f.id === r.id) ? favoritos.filter((f) => f.id !== r.id) : [r, ...favoritos];
  avisar();
  await AsyncStorage.setItem(CLAVE, JSON.stringify(favoritos));
}

/** Para el borrado de datos: vacía también lo que hay en memoria. */
export function olvidarFavoritos() {
  favoritos = [];
  cargados = null;
  avisar();
}

export function useFavoritos(): RestauranteResumen[] {
  useEffect(() => {
    cargar();
  }, []);
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => favoritos
  );
}
