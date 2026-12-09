import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import { colors } from '../src/theme';

// BORRADOR: describe lo que hace el código, pero falta el responsable del tratamiento y la
// revisión de un profesional antes de publicar la app.
const APARTADOS: [string, string][] = [
  ['Responsable', '[PENDIENTE: nombre o empresa, NIF, dirección y correo de contacto]'],
  ['Qué se guarda en tu móvil', 'Perfiles (nombre, edad, intolerancias, dietas, preferencias y ubicación escrita), lista de la compra y un identificador anónimo.'],
  ['Qué sale de tu móvil', 'Al buscar productos se envían las intolerancias del perfil al servidor de Libre (Cloudflare) y a Open Food Facts, sin tu nombre. Al escanear, el código de barras. En el mapa, la zona que miras y lo que buscas.'],
  ['Lo que publicas', 'Tus reseñas y comentarios, tus votos, tu apodo, los restaurantes y productos que añades y tus avisos se guardan en el servidor, ligados al identificador anónimo. Las reseñas y productos los ven otros usuarios.'],
  ['Fotos de etiquetas', 'Se leen en el propio móvil. La foto no se envía.'],
  ['Servicios externos', 'Open Food Facts, OpenStreetMap (Nominatim y Overpass), Esri (imágenes de mapa), OpenFreeMap (mapa), jsDelivr y cdnjs (componentes del mapa), MyMemory (traducción automática de fichas de productos en otro idioma; solo se envía texto del envase) y Google Places (ficha de restaurante).'],
  ['Para qué y con qué permiso', 'Para decirte qué es compatible contigo. Las alergias e intolerancias son datos de salud y solo se usan con tu consentimiento explícito.'],
  ['Tus derechos', 'Acceder, corregir, borrar, oponerte, llevarte tus datos y retirar el consentimiento, escribiendo al responsable. También puedes reclamar ante la AEPD (aepd.es).'],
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 60 },
  borrador: { fontSize: 12, color: colors.warningText, backgroundColor: colors.warningBg, padding: 10, borderRadius: 10 },
  titulo: { fontSize: 15, fontWeight: '700', color: colors.textOnDark },
  parrafo: { fontSize: 13, color: colors.textDark, lineHeight: 20, marginTop: 16 },
});
