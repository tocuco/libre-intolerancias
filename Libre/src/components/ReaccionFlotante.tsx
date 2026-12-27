import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Mascota from './Mascota';
import { useMascota } from '../lib/MascotaContext';
import { usePerfil } from '../lib/PerfilContext';

/**
 * La mascota, siempre en la esquina superior derecha. Reacciona moviéndose y cambiando de cara,
 * sin textos. En el inicio ya se ve grande, así que allí no se repite.
 */
export default function MascotaEsquina() {
  const { reaccionar } = useMascota();
  const { perfil } = usePerfil();
  const ruta = usePathname();
  const insets = useSafeAreaInsets();
  if (ruta === '/') return null;
  return (
    <View pointerEvents="box-none" style={[styles.caja, { top: insets.top + 2 }]}>
      <Pressable onPress={() => reaccionar('toque')} hitSlop={8}>
        <Mascota valor={perfil.avatar} tamano={50} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { position: 'absolute', right: 10, zIndex: 100 },
});
