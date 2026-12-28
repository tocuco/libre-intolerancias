import { StyleSheet, ScrollView, Alert, View, Linking } from 'react-native';
import SoftPressable from '../src/components/SoftPressable';
import { borrarMisDatos } from '../src/lib/comunidad';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import { colors } from '../src/theme';
import { CONTACTO_EMAIL } from '../src/config';

// BORRADOR: describe lo que hace el código, pero falta el responsable del tratamiento y la
// revisión de un profesional antes de publicar la app.
const APARTADOS: [string, string][] = [
  ['Responsable', '[PENDIENTE: nombre o empresa, NIF, dirección y correo de contacto]'],
  ['Qué se guarda en tu móvil', 'Perfiles (nombre, edad, intolerancias, dietas, preferencias y ubicación escrita), lista de la compra, favoritos, el diario de síntomas y un identificador anónimo. El diario no se envía a ningún sitio; solo sale si tú pulsas compartir.'],
  ['Qué sale de tu móvil', 'Al buscar productos se envían las intolerancias del perfil al servidor de Libre (Cloudflare) y a Open Food Facts, sin tu nombre. Al escanear, el código de barras. En el mapa, la zona que miras y lo que buscas.'],
  ['Lo que publicas', 'Tus reseñas y comentarios, tus votos, tu apodo, los restaurantes y productos que añades y tus avisos se guardan en el servidor, ligados al identificador anónimo. Las reseñas y productos los ven otros usuarios.'],
  ['Fotos de etiquetas', 'Se leen en el propio móvil. La foto no se envía.'],
  ['Servicios externos', 'GitHub (descarga semanal de los datos del mapa de la zona que estás viendo), Open Food Facts, OpenStreetMap (Nominatim y Overpass), GitHub (fotos de productos sin fondo), Esri (imágenes de mapa), OpenFreeMap (mapa), jsDelivr y cdnjs (componentes del mapa), MyMemory (traducción automática de fichas de productos en otro idioma; solo se envía texto del envase).'],
  ['Para qué y con qué permiso', 'Para decirte qué es compatible contigo. Las alergias e intolerancias son datos de salud y solo se usan con tu consentimiento explícito.'],
  ['Tus derechos', 'Puedes borrar lo que has publicado con el botón de abajo. También acceder, corregir, oponerte, llevarte tus datos y retirar el consentimiento, escribiendo al responsable. También puedes reclamar ante la AEPD (aepd.es).'],
  ['Fotos de productos', 'Proceden de Open Food Facts y se comparten con licencia CC BY-SA. A muchas les hemos quitado el fondo.'],
  ['Aviso de responsabilidad', 'La información es orientativa. Comprueba siempre la etiqueta y pregunta en el restaurante.'],
];

export default function PrivacidadScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.borrador}>Borrador pendiente de revisión legal.</Text>
        {APARTADOS.map(([titulo, texto]) => (
          <Text key={titulo} style={styles.parrafo}>
            <Text style={styles.titulo}>{titulo}{'\n'}</Text>
            {texto}
          </Text>
        ))}

        {CONTACTO_EMAIL ? (
          <Text style={styles.parrafo} onPress={() => Linking.openURL(`mailto:${CONTACTO_EMAIL}`)}>
            <Text style={styles.titulo}>Contacto{'\n'}</Text>
            {CONTACTO_EMAIL}
          </Text>
        ) : null}

        <View style={styles.borrarCaja}>
          <Text style={styles.titulo}>Borrar mis datos</Text>
          <Text style={styles.parrafo}>
            Elimina tus reseñas, votos, apodo y productos aportados del servidor, y tu identificador de este móvil. No se puede deshacer.
          </Text>
          <SoftPressable
            style={styles.borrarBoton}
            haptica
            onPress={() =>
              Alert.alert('¿Borrar todos tus datos?', 'Se eliminarán tus reseñas, votos y aportaciones. No se puede deshacer.', [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Borrar',
                  style: 'destructive',
                  onPress: async () => {
                    const ok = await borrarMisDatos();
                    Alert.alert(
                      ok ? 'Hecho' : 'Borrado solo en este móvil',
                      ok ? 'Hemos eliminado tus datos.' : 'No hemos podido conectar con el servidor. Inténtalo de nuevo con conexión para borrar también lo publicado.'
                    );
                  },
                },
              ])
            }
          >
            <Text style={styles.borrarTexto}>Borrar mis datos</Text>
          </SoftPressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { padding: 20, paddingBottom: 60 },
  borrador: { fontSize: 12, color: colors.warningText, backgroundColor: colors.warningBg, padding: 10, borderRadius: 10 },
  titulo: { fontSize: 15, fontWeight: '700', color: colors.textOnDark },
  borrarCaja: { marginTop: 28, padding: 16, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  borrarBoton: { marginTop: 12, alignSelf: 'flex-start', borderRadius: 999, borderWidth: 1.5, borderColor: colors.noApto, paddingVertical: 10, paddingHorizontal: 20 },
  borrarTexto: { color: colors.noApto, fontWeight: '700', fontSize: 14 },
  parrafo: { fontSize: 13, color: colors.textDark, lineHeight: 20, marginTop: 16 },
});
