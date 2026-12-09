import { View, StyleSheet } from 'react-native';
import { Text } from './Texto';
import Icono from './Icono';
import { Producto } from '../data/productos';
import { NivelSalud, evaluarSalud } from '../lib/salud';
import { usePerfil } from '../lib/PerfilContext';
import { colors, radius, sombra } from '../theme';

const INFO: Record<NivelSalud, { texto: string; color: string; fondo: string }> = {
  buena: { texto: 'Buena elección', color: colors.apto, fondo: colors.aptoBg },
  moderacion: { texto: 'Con moderación', color: colors.precaucion, fondo: colors.precaucionBg },
  ocasional: { texto: 'Mejor solo de vez en cuando', color: colors.noApto, fondo: colors.noAptoBg },
  sin_datos: { texto: 'Sin datos nutricionales', color: colors.sinDatos, fondo: colors.sinDatosBg },
};

export default function Salud({ producto, noApto }: { producto: Producto; noApto: boolean }) {
  const { perfil } = usePerfil();
  const { nivel, puntos } = evaluarSalud(producto, perfil);
  const info = INFO[nivel];

  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>¿Es sano para {perfil.nombre}?</Text>
      {noApto ? (
        <Text style={styles.aviso}>Antes que nada: no es apto para este perfil. Lo de abajo es solo nutricional.</Text>
      ) : null}
      <View style={[styles.nivel, { backgroundColor: info.fondo }]}>
        <Text style={[styles.nivelTexto, { color: info.color }]}>{info.texto}</Text>
      </View>
      {puntos.map((p) => (
        <View key={p.texto} style={styles.punto}>
          <Icono nombre={p.bueno ? 'check' : 'warn'} tamano={15} color={p.bueno ? colors.apto : colors.precaucion} grosor={2.4} />
          <Text style={styles.texto}>{p.texto}</Text>
        </View>
      ))}
      <Text style={styles.nota}>
        Orientación a partir del Nutri-Score y los valores por 100 g. No sustituye a tu médico o nutricionista.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14, marginTop: 14, gap: 8 },
  titulo: { fontSize: 14, fontWeight: '700', color: colors.textDark },
  aviso: { fontSize: 12.5, color: colors.noApto, fontWeight: '600' },
  nivel: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 14 },
  nivelTexto: { fontSize: 13, fontWeight: '700' },
  punto: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  texto: { flex: 1, fontSize: 13, color: colors.textDark },
  nota: { fontSize: 11, color: colors.textMuted, lineHeight: 16 },
});
