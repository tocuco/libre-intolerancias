/** Efectos de sonido propios (assets/sonidos). Si el audio falla, la app sigue en silencio. */
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';

const FUENTES = {
  toque: require('../../assets/sonidos/toque.wav'),
  estrella1: require('../../assets/sonidos/estrella1.wav'),
  estrella2: require('../../assets/sonidos/estrella2.wav'),
  estrella3: require('../../assets/sonidos/estrella3.wav'),
  estrella4: require('../../assets/sonidos/estrella4.wav'),
  estrella5: require('../../assets/sonidos/estrella5.wav'),
  exito: require('../../assets/sonidos/exito.wav'),
  anadir: require('../../assets/sonidos/anadir.wav'),
  error: require('../../assets/sonidos/error.wav'),
  mascota: require('../../assets/sonidos/mascota.wav'),
};
export type Sonido = keyof typeof FUENTES;

const reproductores: Partial<Record<Sonido, AudioPlayer>> = {};
let activados = true;
let preparado = false;

export const activarSonidos = (v: boolean) => {
  activados = v;
};

export function sonar(nombre: Sonido) {
  if (!activados) return;
  try {
    if (!preparado) {
      preparado = true;
      // Con el móvil en silencio no suena, y no corta la música que se esté escuchando
      setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    }
    const p = (reproductores[nombre] ??= createAudioPlayer(FUENTES[nombre]));
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // sin audio en este dispositivo
  }
}
