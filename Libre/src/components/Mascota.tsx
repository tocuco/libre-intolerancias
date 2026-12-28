import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Avatar, { Accesorio, Mirada } from './Avatar';
import { useMascota, Anim } from '../lib/MascotaContext';

/**
 * La mascota con vida: respira, parpadea y reacciona (expresión + movimiento) a lo que pasa en la app.
 * Toma el personaje del perfil activo y los ajustes de "Mi mascota".
 */
export default function Mascota({
  valor,
  accesorio,
  tamano = 120,
  reactiva = true,
  forzarEstado,
}: {
  valor: string;
  accesorio?: Accesorio;
  tamano?: number;
  /** false = no responde a las reacciones globales (p. ej. en las vistas previas) */
  reactiva?: boolean;
  forzarEstado?: import('./Avatar').Estado;
}) {
  const { estado, anim, pulso } = useMascota();
  const y = useRef(new Animated.Value(0)).current;
  const giro = useRef(new Animated.Value(0)).current;
  const escala = useRef(new Animated.Value(1)).current;
  const respiro = useRef(new Animated.Value(1)).current;
  const [parpadeo, setParpadeo] = useState(false);
  const [mirada, setMirada] = useState<Mirada>({ x: 0, y: 0 });
  const ocioY = useRef(new Animated.Value(0)).current;
  const ocioGiro = useRef(new Animated.Value(0)).current;

  // Vida propia: cada pocos segundos mira a un lado, da un saltito, ladea la cabeza o se sacude
  useEffect(() => {
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    let vuelta: ReturnType<typeof setTimeout>;
    const mover = (v: Animated.Value, pasos: [number, number][]) =>
      Animated.sequence(
        pasos.map(([toValue, duration]) =>
          Animated.timing(v, { toValue, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true })
        )
      ).start();
    const gestos = [
      () => setMirada({ x: -1, y: 0 }),
      () => setMirada({ x: 1, y: 0 }),
      () => setMirada({ x: 0.4, y: -0.8 }),
      () => mover(ocioY, [[-tamano * 0.11, 170], [0, 180], [-tamano * 0.05, 120], [0, 130]]),
      () => mover(ocioGiro, [[10, 320], [10, 500], [0, 300]]),
      () => mover(ocioGiro, [[-7, 90], [7, 120], [-5, 100], [0, 90]]),
    ];
    const siguiente = () => {
      t = setTimeout(() => {
        if (!vivo) return;
        gestos[Math.floor(Math.random() * gestos.length)]();
        vuelta = setTimeout(() => vivo && setMirada({ x: 0, y: 0 }), 1100);
        siguiente();
      }, 2200 + Math.random() * 2600);
    };
    siguiente();
    return () => {
      vivo = false;
      clearTimeout(t);
      clearTimeout(vuelta);
    };
  }, [ocioY, ocioGiro, tamano]);

  // Respiración suave y continua
  useEffect(() => {
    const bucle = Animated.loop(
      Animated.sequence([
        Animated.timing(respiro, { toValue: 1.05, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(respiro, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    bucle.start();
    return () => bucle.stop();
  }, [respiro]);

  // Parpadeo a intervalos irregulares
  useEffect(() => {
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const siguiente = () => {
      t = setTimeout(() => {
        if (!vivo) return;
        setParpadeo(true);
        setTimeout(() => {
          if (vivo) setParpadeo(false);
          siguiente();
        }, 140);
      }, 2600 + Math.random() * 3200);
    };
    siguiente();
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, []);

  // Movimiento de la reacción
  useEffect(() => {
    if (!reactiva || pulso === 0) return;
    lanzar(anim, { y, giro, escala });
  }, [pulso]); // eslint-disable-line react-hooks/exhaustive-deps

  const mostrado = forzarEstado ?? (reactiva ? estado : 'neutral');
  return (
    <Animated.View
      style={{
        width: tamano,
        height: tamano,
        transform: [
          { translateY: Animated.add(y, ocioY) },
          { rotate: Animated.add(giro, ocioGiro).interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) },
          { scale: escala },
          // Al respirar se estira a lo alto y se encoge un poco a lo ancho
          { scaleX: respiro.interpolate({ inputRange: [1, 1.05], outputRange: [1, 0.975] }) },
          { scaleY: respiro },
        ],
      }}
    >
      <Avatar valor={valor} tamano={tamano} estado={mostrado} accesorio={accesorio} parpadeo={parpadeo} mirada={mirada} />
    </Animated.View>
  );
}

type Valores = { y: Animated.Value; giro: Animated.Value; escala: Animated.Value };

const t = (v: Animated.Value, to: number, duration: number, easing = Easing.out(Easing.quad)) =>
  Animated.timing(v, { toValue: to, duration, easing, useNativeDriver: true });

export function lanzar(anim: Anim, { y, giro, escala }: Valores) {
  y.setValue(0);
  giro.setValue(0);
  escala.setValue(1);
  switch (anim) {
    case 'saltar':
      Animated.sequence([t(y, -16, 150), t(y, 0, 170, Easing.in(Easing.quad)), t(y, -7, 110), t(y, 0, 120, Easing.in(Easing.quad))]).start();
      break;
    case 'latir':
      Animated.sequence([t(escala, 1.14, 150), t(escala, 1, 170), t(escala, 1.09, 130), t(escala, 1, 150)]).start();
      break;
    case 'inclinar':
      Animated.sequence([t(giro, 9, 160), t(giro, -6, 200), t(giro, 0, 180)]).start();
      break;
    case 'temblar':
      Animated.sequence([
        t(giro, 5, 55), t(giro, -5, 80), t(giro, 5, 80), t(giro, -4, 80), t(giro, 3, 70), t(giro, 0, 60),
      ]).start();
      break;
    case 'caer':
      Animated.parallel([
        Animated.sequence([t(y, 6, 260), t(y, 0, 700, Easing.inOut(Easing.quad))]),
        Animated.sequence([t(escala, 0.93, 260), t(escala, 1, 700, Easing.inOut(Easing.quad))]),
      ]).start();
      break;
    case 'girar':
      Animated.timing(giro, { toValue: 360, duration: 560, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => giro.setValue(0));
      break;
    default:
      break;
  }
}
