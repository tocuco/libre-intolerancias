/** Fondos de pantalla animados: qué hay y cuál se ha elegido (se guarda en el móvil). */
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme';

export type Figura = 'helado' | 'calavera' | 'huella' | 'fresa' | 'estrella' | 'nube' | null;

export interface Fondo {
  id: string;
  nombre: string;
  base: string;
  /** Color de las siluetas */
  color: string;
  figura: Figura;
  oscuro?: boolean;
}

export const FONDOS: Fondo[] = [
  { id: 'liso', nombre: 'Liso', base: colors.bg, color: colors.bg, figura: null },
  { id: 'helados', nombre: 'Helados', base: '#FDE7EF', color: '#F4B3CA', figura: 'helado' },
  { id: 'huellas', nombre: 'Huellas', base: '#E4F4EC', color: '#A9D8C1', figura: 'huella' },
  { id: 'calaveras', nombre: 'Calaveras', base: '#17151C', color: '#F4F2F7', figura: 'calavera', oscuro: true },
  { id: 'fresas', nombre: 'Fresas', base: '#FFF1E6', color: '#F7BFA6', figura: 'fresa' },
  { id: 'estrellas', nombre: 'Estrellas', base: '#ECE7F9', color: '#C4B6EC', figura: 'estrella' },
  { id: 'nubes', nombre: 'Nubes', base: '#E2F0FB', color: '#FFFFFF', figura: 'nube' },
];

const CLAVE = 'libre:fondo';

const Ctx = createContext<{ fondo: Fondo; elegir: (id: string) => void }>({ fondo: FONDOS[0], elegir: () => {} });

export function FondoProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState('liso');
  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((v) => v && setId(v))
      .catch(() => {});
  }, []);
  const elegir = (nuevo: string) => {
    setId(nuevo);
    AsyncStorage.setItem(CLAVE, nuevo).catch(() => {});
  };
  return <Ctx.Provider value={{ fondo: FONDOS.find((f) => f.id === id) ?? FONDOS[0], elegir }}>{children}</Ctx.Provider>;
}

export const useFondo = () => useContext(Ctx);
