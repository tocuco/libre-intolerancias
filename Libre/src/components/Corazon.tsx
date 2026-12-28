import { Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { alternarFavorito, useFavoritos } from '../lib/favoritos';
import type { RestauranteResumen } from '../lib/comunidad';

export const ROJO_FAVORITO = '#E8476A';

/** Corazón junto al nombre de un sitio: vacío, y lleno cuando es favorito. */
export default function Corazon({ sitio, tamano = 24 }: { sitio: RestauranteResumen; tamano?: number }) {
  const es = useFavoritos().some((f) => f.id === sitio.id);
  return (
    <Pressable
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={es ? 'Quitar de favoritos' : 'Marcar como favorito'}
      accessibilityState={{ selected: es }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        alternarFavorito(sitio);
      }}
    >
      <Svg width={tamano} height={tamano} viewBox="0 0 24 24">
        <Path
          d="M12 20.5C5 15.8 2.5 12.3 2.5 8.7C2.5 5.9 4.7 3.8 7.3 3.8C9.3 3.8 11 4.9 12 6.6C13 4.9 14.7 3.8 16.7 3.8C19.3 3.8 21.5 5.9 21.5 8.7C21.5 12.3 19 15.8 12 20.5Z"
          fill={es ? ROJO_FAVORITO : 'none'}
          stroke={ROJO_FAVORITO}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}
