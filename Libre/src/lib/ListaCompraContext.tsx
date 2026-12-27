import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { sonar } from './sonido';
import AvisoFlotante from '../components/AvisoFlotante';

const KEY = 'libre:lista_compra';

export interface ItemLista {
  id: string;
  nombre: string;
  comprado: boolean;
  origen?: string;
}

interface ListaCompraContextValue {
  items: ItemLista[];
  añadirItems: (nombres: string[], origen?: string) => void;
  marcarComprado: (id: string) => void;
  eliminarItem: (id: string) => void;
  vaciarLista: () => void;
}

const ListaCompraContext = createContext<ListaCompraContextValue | undefined>(undefined);

export function ListaCompraProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemLista[]>([]);
  const [aviso, setAviso] = useState<{ texto: string; n: number } | null>(null);
  const quitarAviso = useCallback(() => setAviso(null), []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  const persistir = useCallback((nuevos: ItemLista[]) => {
    setItems(nuevos);
    AsyncStorage.setItem(KEY, JSON.stringify(nuevos));
  }, []);

  const añadirItems = useCallback(
    (nombres: string[], origen?: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      sonar('anadir');
      setAviso({
        texto: nombres.length === 1 ? `${nombres[0]} está en tu lista` : `${nombres.length} ingredientes en tu lista`,
        n: Date.now(),
      });
      setItems((actuales) => {
        const nuevos = [
          ...actuales,
          ...nombres.map((nombre) => ({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            nombre,
            comprado: false,
            origen,
          })),
        ];
        AsyncStorage.setItem(KEY, JSON.stringify(nuevos));
        return nuevos;
      });
    },
    []
  );

  const marcarComprado = useCallback(
    (id: string) => {
      setItems((actuales) => {
        const nuevos = actuales.map((it) => (it.id === id ? { ...it, comprado: !it.comprado } : it));
        AsyncStorage.setItem(KEY, JSON.stringify(nuevos));
        return nuevos;
      });
    },
    []
  );

  const eliminarItem = useCallback((id: string) => {
    setItems((actuales) => {
      const nuevos = actuales.filter((it) => it.id !== id);
      AsyncStorage.setItem(KEY, JSON.stringify(nuevos));
      return nuevos;
    });
  }, []);

  const vaciarLista = useCallback(() => {
    persistir([]);
  }, [persistir]);

  return (
    <ListaCompraContext.Provider value={{ items, añadirItems, marcarComprado, eliminarItem, vaciarLista }}>
      {children}
      {aviso && <AvisoFlotante key={aviso.n} texto={aviso.texto} onFin={quitarAviso} />}
    </ListaCompraContext.Provider>
  );
}

export function useListaCompra(): ListaCompraContextValue {
  const ctx = useContext(ListaCompraContext);
  if (!ctx) throw new Error('useListaCompra debe usarse dentro de ListaCompraProvider');
  return ctx;
}
