import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Mascota from './Mascota';
import { useMascota } from '../lib/MascotaContext';
import { usePerfil } from '../lib/PerfilContext';

/**
 * La mascota del perfil, en la esquina superior derecha. Reacciona moviéndose y cambiando de cara,
 * sin textos. En el inicio ya se ve grande, así que allí no se repite.
 */
export default function MascotaEsquina() {
  const { reaccionar } = useMascota();
  const { perfil } = usePerfil();
  const ruta = usePathname();
  const insets = useSafeAreaInsets();
  // En el mapa no se pone: taparía el mapa
  if (ruta === '/' || ruta === '/tiendas') return null;
  return (
    <View pointerEvents="box-none" style={[styles.caja, { top: insets.top + 2 }]}>
      <Pressable onPress={() => reaccionar('toque')} hitSlop={8}>
        <Mascota valor={perfil.avatar} accesorio={perfil.accesorio} tamano={84} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { position: 'absolute', right: 6, zIndex: 100 },
});
