import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import type { Accesorio, Estado } from '../components/Avatar';
import { activarSonidos, sonar, Sonido } from './sonido';

/**
 * La mascota acompaña al usuario por toda la app y reacciona, sin palabras, a lo que hace.
 * Las reacciones están elegidas para cada situación; el usuario solo decide su nombre, su aspecto
 * y si quiere que reaccione.
 */
export type Anim = 'ninguna' | 'saltar' | 'temblar' | 'inclinar' | 'latir' | 'caer' | 'girar';
export type Evento =
  | 'saludo' | 'toque'
  | 'resena_buena' | 'resena_regular' | 'resena_mala'
  | 'producto_apto' | 'producto_precaucion' | 'producto_no_apto'
  | 'sitio_nuevo' | 'perfil_guardado' | 'perfil_nuevo';

interface Reaccion {
  estado: Estado;
  anim: Anim;
}

/** Cómo reacciona en cada situación. */
const REACCIONES: Record<Exclude<Evento, 'toque'>, Reaccion> = {
  saludo: { estado: 'feliz', anim: 'saltar' },
  resena_buena: { estado: 'celebrando', anim: 'saltar' },
  resena_regular: { estado: 'pensando', anim: 'inclinar' },
  resena_mala: { estado: 'enfadado', anim: 'temblar' },
  producto_apto: { estado: 'feliz', anim: 'latir' },
  producto_precaucion: { estado: 'pensando', anim: 'inclinar' },
  producto_no_apto: { estado: 'triste', anim: 'caer' },
  sitio_nuevo: { estado: 'celebrando', anim: 'girar' },
  perfil_guardado: { estado: 'feliz', anim: 'latir' },
  perfil_nuevo: { estado: 'feliz', anim: 'saltar' },
};

/** Sonido que acompaña a cada situación */
const SONIDOS: Partial<Record<Evento, Sonido>> = {
  toque: 'mascota',
  resena_buena: 'exito',
  resena_regular: 'anadir',
  resena_mala: 'anadir',
  producto_apto: 'exito',
  producto_precaucion: 'mascota',
  producto_no_apto: 'error',
  sitio_nuevo: 'exito',
  perfil_guardado: 'exito',
  perfil_nuevo: 'anadir',
};

/** Al tocarla responde de formas distintas para que no sea siempre lo mismo. */
const AL_TOCAR: Reaccion[] = [
  { estado: 'sorprendido', anim: 'inclinar' },
  { estado: 'feliz', anim: 'saltar' },
  { estado: 'feliz', anim: 'latir' },
  { estado: 'pensando', anim: 'inclinar' },
];

export interface ConfigMascota {
  /** Vacío = el nombre del personaje */
  nombre: string;
  accesorio: Accesorio;
  reacciones: boolean;
  vibracion: boolean;
  sonidos: boolean;
}

export const CONFIG_INICIAL: ConfigMascota = { nombre: '', accesorio: 'ninguno', reacciones: true, vibracion: true, sonidos: true };

const CLAVE = 'libre:mascota';
const DURACION_MS = 2600;

interface Ctx {
  config: ConfigMascota;
  actualizar: (parcial: Partial<ConfigMascota>) => void;
  restablecer: () => void;
  /** Expresión que muestra ahora la mascota */
  estado: Estado;
  /** Se incrementa en cada reacción; las mascotas animan al cambiar */
  pulso: number;
  anim: Anim;
  reaccionar: (ev: Evento) => void;
  /** Enseña una expresión y un movimiento (para la pantalla de personalización) */
  probar: (estado: Estado, anim: Anim) => void;
}

const MascotaCtx = createContext<Ctx | null>(null);

export function MascotaProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ConfigMascota>(CONFIG_INICIAL);
  const [estado, setEstado] = useState<Estado>('neutral');
  const [anim, setAnim] = useState<Anim>('ninguna');
  const [pulso, setPulso] = useState(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
    activarSonidos(config.sonidos);
  }, [config]);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((raw) => {
        if (!raw) return;
        const g = JSON.parse(raw) as Partial<ConfigMascota>;
        setConfig({
          nombre: typeof g.nombre === 'string' ? g.nombre : '',
          accesorio: g.accesorio ?? 'ninguno',
          reacciones: g.reacciones !== false,
          vibracion: g.vibracion !== false,
          sonidos: g.sonidos !== false,
        });
      })
      .catch(() => {});
  }, []);

  const guardar = useCallback((c: ConfigMascota) => {
    setConfig(c);
    AsyncStorage.setItem(CLAVE, JSON.stringify(c)).catch(() => {});
  }, []);

  const mostrar = useCallback((e: Estado, a: Anim) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    setEstado(e);
    setAnim(a);
    setPulso((n) => n + 1);
    if (configRef.current.vibracion) {
      if (e === 'feliz' || e === 'celebrando') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      else if (e === 'enfadado' || e === 'triste') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      else Haptics.selectionAsync().catch(() => {});
    }
    temporizador.current = setTimeout(() => setEstado('neutral'), DURACION_MS);
  }, []);

  const reaccionar = useCallback(
    (ev: Evento) => {
      const sonido = SONIDOS[ev];
      if (sonido) sonar(sonido);
      if (!configRef.current.reacciones) return;
      const r = ev === 'toque' ? AL_TOCAR[Math.floor(Math.random() * AL_TOCAR.length)] : REACCIONES[ev];
      mostrar(r.estado, r.anim);
    },
    [mostrar]
  );

  const valor = useMemo<Ctx>(
    () => ({
      config,
      actualizar: (parcial) => guardar({ ...configRef.current, ...parcial }),
      restablecer: () => guardar(CONFIG_INICIAL),
      estado,
      pulso,
      anim,
      reaccionar,
      probar: mostrar,
    }),
    [config, estado, pulso, anim, reaccionar, mostrar, guardar]
  );

  return <MascotaCtx.Provider value={valor}>{children}</MascotaCtx.Provider>;
}

export function useMascota(): Ctx {
  const c = useContext(MascotaCtx);
  if (!c) throw new Error('useMascota fuera de MascotaProvider');
  return c;
}
