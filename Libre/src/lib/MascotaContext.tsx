import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import type { Accesorio, Estado } from '../components/Avatar';

/**
 * La mascota acompaña al usuario por toda la app y reacciona a lo que hace. Cada situación
 * (reseña buena, producto no apto…) tiene una reacción configurable: expresión, movimiento y frase.
 */
export type Anim = 'ninguna' | 'saltar' | 'temblar' | 'inclinar' | 'latir' | 'caer' | 'girar';
export type Evento =
  | 'saludo' | 'toque'
  | 'resena_buena' | 'resena_regular' | 'resena_mala'
  | 'producto_apto' | 'producto_precaucion' | 'producto_no_apto'
  | 'sitio_nuevo' | 'perfil_guardado';

export interface Reaccion {
  activa: boolean;
  estado: Estado;
  anim: Anim;
  frase: string;
}

export interface ConfigMascota {
  nombre: string; // vacío = el del personaje
  accesorio: Accesorio;
  parpadea: boolean;
  respira: boolean;
  reacciones: boolean;
  burbuja: boolean;
  vibracion: boolean;
  reaccion: Record<Evento, Reaccion>;
}

export const EVENTOS: { id: Evento; titulo: string; cuando: string }[] = [
  { id: 'saludo', titulo: 'Al abrir la app', cuando: 'Cuando entras en Libre' },
  { id: 'toque', titulo: 'Cuando la tocas', cuando: 'Al tocar a la mascota en el inicio' },
  { id: 'resena_buena', titulo: 'Reseña buena (4-5 ★)', cuando: 'Al publicar una opinión positiva' },
  { id: 'resena_regular', titulo: 'Reseña normal (3 ★)', cuando: 'Al publicar una opinión intermedia' },
  { id: 'resena_mala', titulo: 'Reseña mala (1-2 ★)', cuando: 'Al publicar una opinión negativa' },
  { id: 'producto_apto', titulo: 'Producto apto', cuando: 'Al abrir un producto que puedes comer' },
  { id: 'producto_precaucion', titulo: 'Producto con dudas', cuando: 'Al abrir un producto con precaución' },
  { id: 'producto_no_apto', titulo: 'Producto no apto', cuando: 'Al abrir un producto que no puedes comer' },
  { id: 'sitio_nuevo', titulo: 'Sitio añadido', cuando: 'Al añadir un restaurante al mapa' },
  { id: 'perfil_guardado', titulo: 'Perfil guardado', cuando: 'Al guardar tus intolerancias' },
];

export const ESTADOS: { id: Estado; nombre: string }[] = [
  { id: 'neutral', nombre: 'Tranquilo' },
  { id: 'feliz', nombre: 'Feliz' },
  { id: 'celebrando', nombre: 'Celebrando' },
  { id: 'enfadado', nombre: 'Enfadado' },
  { id: 'triste', nombre: 'Triste' },
  { id: 'sorprendido', nombre: 'Sorprendido' },
  { id: 'pensando', nombre: 'Pensando' },
  { id: 'durmiendo', nombre: 'Dormido' },
];

export const ANIMACIONES: { id: Anim; nombre: string }[] = [
  { id: 'ninguna', nombre: 'Quieto' },
  { id: 'saltar', nombre: 'Salto' },
  { id: 'latir', nombre: 'Latido' },
  { id: 'inclinar', nombre: 'Inclinar' },
  { id: 'temblar', nombre: 'Temblor' },
  { id: 'caer', nombre: 'Decaer' },
  { id: 'girar', nombre: 'Giro' },
];

const R = (estado: Estado, anim: Anim, frase: string): Reaccion => ({ activa: true, estado, anim, frase });

export const CONFIG_INICIAL: ConfigMascota = {
  nombre: '',
  accesorio: 'ninguno',
  parpadea: true,
  respira: true,
  reacciones: true,
  burbuja: true,
  vibracion: true,
  reaccion: {
    saludo: R('feliz', 'saltar', 'Aquí estoy contigo.'),
    toque: R('sorprendido', 'inclinar', '¡Ey, cosquillas!'),
    resena_buena: R('celebrando', 'saltar', '¡Genial! Tu opinión ayudará a otras personas.'),
    resena_regular: R('pensando', 'inclinar', 'Gracias, todo suma.'),
    resena_mala: R('enfadado', 'temblar', 'Vaya… gracias por avisar, así cuidamos a los demás.'),
    producto_apto: R('feliz', 'latir', 'Este sí te lo puedes comer.'),
    producto_precaucion: R('pensando', 'inclinar', 'Mira bien la etiqueta antes de comerlo.'),
    producto_no_apto: R('triste', 'caer', 'Este no es para ti. Mejor déjalo.'),
    sitio_nuevo: R('celebrando', 'saltar', '¡Sitio nuevo en el mapa! Gracias.'),
    perfil_guardado: R('feliz', 'latir', 'Perfil guardado. Ya sé cómo cuidarte.'),
  },
};

const CLAVE = 'libre:mascota';
const DURACION_MS = 3200;

interface Ctx {
  config: ConfigMascota;
  actualizar: (parcial: Partial<ConfigMascota>) => void;
  actualizarReaccion: (ev: Evento, parcial: Partial<Reaccion>) => void;
  restablecer: () => void;
  /** Expresión que muestra ahora la mascota */
  estado: Estado;
  /** Se incrementa en cada reacción; las mascotas animan al cambiar */
  pulso: number;
  anim: Anim;
  mensaje: string;
  /** Lanza la reacción configurada para esa situación */
  reaccionar: (ev: Evento) => void;
  /** Prueba una expresión, un movimiento y una frase sin guardar nada */
  probar: (estado: Estado, anim: Anim, frase: string) => void;
}

const MascotaCtx = createContext<Ctx | null>(null);

export function MascotaProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ConfigMascota>(CONFIG_INICIAL);
  const [estado, setEstado] = useState<Estado>('neutral');
  const [anim, setAnim] = useState<Anim>('ninguna');
  const [pulso, setPulso] = useState(0);
  const [mensaje, setMensaje] = useState('');
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((raw) => {
        if (!raw) return;
        const g = JSON.parse(raw) as Partial<ConfigMascota>;
        setConfig({ ...CONFIG_INICIAL, ...g, reaccion: { ...CONFIG_INICIAL.reaccion, ...(g.reaccion ?? {}) } });
      })
      .catch(() => {});
  }, []);

  const guardar = useCallback((c: ConfigMascota) => {
    setConfig(c);
    AsyncStorage.setItem(CLAVE, JSON.stringify(c)).catch(() => {});
  }, []);

  const mostrar = useCallback((e: Estado, a: Anim, frase: string) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    setEstado(e);
    setAnim(a);
    setMensaje(frase);
    setPulso((n) => n + 1);
    const c = configRef.current;
    if (c.vibracion) {
      if (e === 'feliz' || e === 'celebrando') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      else if (e === 'enfadado' || e === 'triste') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      else Haptics.selectionAsync().catch(() => {});
    }
    temporizador.current = setTimeout(() => {
      setEstado('neutral');
      setMensaje('');
    }, DURACION_MS);
  }, []);

  const reaccionar = useCallback(
    (ev: Evento) => {
      const c = configRef.current;
      if (!c.reacciones) return;
      const r = c.reaccion[ev];
      if (!r || !r.activa) return;
      mostrar(r.estado, r.anim, r.frase);
    },
    [mostrar]
  );

  const valor = useMemo<Ctx>(
    () => ({
      config,
      actualizar: (parcial) => guardar({ ...configRef.current, ...parcial }),
      actualizarReaccion: (ev, parcial) =>
        guardar({
          ...configRef.current,
          reaccion: { ...configRef.current.reaccion, [ev]: { ...configRef.current.reaccion[ev], ...parcial } },
        }),
      restablecer: () => guardar(CONFIG_INICIAL),
      estado,
      pulso,
      anim,
      mensaje,
      reaccionar,
      probar: mostrar,
    }),
    [config, estado, pulso, anim, mensaje, reaccionar, mostrar, guardar]
  );

  return <MascotaCtx.Provider value={valor}>{children}</MascotaCtx.Provider>;
}

export function useMascota(): Ctx {
  const c = useContext(MascotaCtx);
  if (!c) throw new Error('useMascota fuera de MascotaProvider');
  return c;
}
