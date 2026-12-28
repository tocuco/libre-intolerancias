import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { IMAGENES } from './mascotasImagenes';

/**
 * Las cinco mascotas de Libre: criaturas peludas originales renderizadas en 3D con Blender
 * (scripts/mascotas-blender.py). Cada expresión es una imagen y el complemento, una capa encima.
 */
export type Estado = 'neutral' | 'feliz' | 'enfadado' | 'triste' | 'sorprendido' | 'pensando' | 'durmiendo' | 'celebrando';
export type Accesorio = 'ninguno' | 'gafas' | 'gorro' | 'lazo' | 'corona' | 'bufanda';
export type Mirada = { x: number; y: number };

const NOMBRES: Record<string, string> = { nube: 'Nube', brote: 'Brote', mora: 'Mora', gota: 'Gota', chispa: 'Chispa' };

const clave = (valor: string) => {
  const id = valor.replace('av:', '');
  return IMAGENES[id] ? id : 'nube';
};

export const nombreAvatar = (valor: string) => NOMBRES[clave(valor)];

export const ACCESORIOS: { id: Accesorio; nombre: string }[] = [
  { id: 'ninguno', nombre: 'Ninguno' },
  { id: 'gafas', nombre: 'Gafas' },
  { id: 'gorro', nombre: 'Gorro' },
  { id: 'lazo', nombre: 'Lazo' },
  { id: 'corona', nombre: 'Corona' },
  { id: 'bufanda', nombre: 'Bufanda' },
];

export default function Avatar({
  valor,
  tamano = 24,
  estado = 'neutral',
  accesorio = 'ninguno',
  parpadeo = false,
  mirada = { x: 0, y: 0 },
}: {
  valor: string;
  tamano?: number;
  estado?: Estado;
  accesorio?: Accesorio;
  parpadeo?: boolean;
  mirada?: Mirada;
}) {
  const imagenes = IMAGENES[clave(valor)];
  let cara: string = estado === 'durmiendo' ? 'parpadeo' : estado;
  if (estado === 'neutral') {
    if (parpadeo) cara = 'parpadeo';
    else if (mirada.x < -0.2) cara = 'mira_izq';
    else if (mirada.x > 0.2) cara = 'mira_der';
  }
  return (
    <View style={{ width: tamano, height: tamano }}>
      <Image source={imagenes[cara]} style={StyleSheet.absoluteFill} contentFit="contain" cachePolicy="memory" />
      {accesorio !== 'ninguno' && (
        <Image source={imagenes[`acc_${accesorio}`]} style={StyleSheet.absoluteFill} contentFit="contain" cachePolicy="memory" />
      )}
    </View>
  );
}
