import { View, StyleSheet } from 'react-native';
import { Text } from './Texto';
import SoftPressable from './SoftPressable';
import Veredicto from './Veredicto';
import Avatar from './Avatar';
import { Producto } from '../data/productos';
import { evaluarCompatibilidad } from '../lib/compatibilidad';
import { usePerfil } from '../lib/PerfilContext';
import { colors, radius, sombra } from '../theme';

/** El mismo producto comprobado para cada perfil de la casa. Tocar uno lo convierte en el activo. */
export default function ParaQuien({ producto }: { producto: Producto }) {
  const { perfiles, perfil, cambiarPerfil } = usePerfil();

  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>¿Quién lo puede tomar?</Text>
      {perfiles.map((p) => {
        const sinConfigurar = p.intolerancias.length === 0 && !p.dietas.some((d) => d === 'vegano' || d === 'vegetariano');
        const r = evaluarCompatibilidad(producto, p.intolerancias, p.dietas, p.toleraSinLactosa);
        return (
          <SoftPressable
            key={p.id}
            style={[styles.fila, p.id === perfil.id && styles.activa]}
            onPress={() => cambiarPerfil(p.id)}
            haptica
          >
            <Avatar valor={p.avatar} accesorio={p.accesorio} tamano={44} />
            <Text style={styles.nombre}>{p.nombre}</Text>
            {sinConfigurar ? <Text style={styles.suave}>Sin intolerancias puestas</Text> : <Veredicto estado={r.estado} />}
          </SoftPressable>
        );
      })}
      {perfiles.length > 1 && <Text style={styles.suave}>Toca un perfil para ver el motivo y si es sano para esa persona.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14, marginTop: 14, gap: 6 },
  titulo: { fontSize: 14, fontWeight: '700', color: colors.textDark, marginBottom: 2 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: radius.md },
  activa: { backgroundColor: colors.accentSoft },
  nombre: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textDark },
  suave: { fontSize: 11.5, color: colors.textMuted },
});
