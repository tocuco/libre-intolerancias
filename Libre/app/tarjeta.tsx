import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from '../src/components/Texto';
import SoftPressable from '../src/components/SoftPressable';
import { usePerfil } from '../src/lib/PerfilContext';
import { IntoleranciaId } from '../src/data/intolerancias';
import { colors, fuente, radius, sombraSuave } from '../src/theme';

// Orden de los alimentos en cada lista de traducciones
const IDS: IntoleranciaId[] = [
  'gluten', 'lactosa', 'huevo', 'frutos_secos', 'cacahuete', 'soja', 'pescado', 'marisco', 'sesamo', 'mostaza',
  'apio', 'sulfitos', 'altramuces', 'fructosa', 'sorbitol', 'ajo', 'cebolla', 'tomate', 'maiz', 'legumbres',
];

const IDIOMAS = [
  {
    id: 'es', nombre: 'Español',
    antes: 'Por mi salud no puedo comer:',
    despues: '¿Qué platos no lo llevan? Tenga cuidado también con la contaminación cruzada (aceite, utensilios, salsas). Muchas gracias.',
    alimentos: 'gluten (trigo, cebada, centeno)|leche y lactosa|huevo|frutos secos|cacahuete|soja|pescado|marisco y moluscos|sésamo|mostaza|apio|sulfitos|altramuces|fructosa|sorbitol|ajo|cebolla|tomate|maíz|legumbres',
  },
  {
    id: 'ca', nombre: 'Català',
    antes: 'Per salut no puc menjar:',
    despues: 'Quins plats no en porten? Vigileu també la contaminació creuada (oli, estris, salses). Moltes gràcies.',
    alimentos: 'gluten (blat, ordi, sègol)|llet i lactosa|ou|fruits secs|cacauet|soja|peix|marisc i mol·luscs|sèsam|mostassa|api|sulfits|tramussos|fructosa|sorbitol|all|ceba|tomàquet|blat de moro|llegums',
  },
  {
    id: 'en', nombre: 'English',
    antes: 'For health reasons I cannot eat:',
    despues: 'Which dishes are free of these? Please also avoid cross-contamination (oil, utensils, sauces). Thank you very much.',
    alimentos: 'gluten (wheat, barley, rye)|milk and lactose|egg|tree nuts|peanuts|soy|fish|shellfish and molluscs|sesame|mustard|celery|sulphites|lupin|fructose|sorbitol|garlic|onion|tomato|corn (maize)|legumes',
  },
  {
    id: 'fr', nombre: 'Français',
    antes: 'Pour des raisons de santé, je ne peux pas manger :',
    despues: 'Quels plats n’en contiennent pas ? Attention aussi à la contamination croisée (huile, ustensiles, sauces). Merci beaucoup.',
    alimentos: 'gluten (blé, orge, seigle)|lait et lactose|œuf|fruits à coque|cacahuètes|soja|poisson|crustacés et mollusques|sésame|moutarde|céleri|sulfites|lupin|fructose|sorbitol|ail|oignon|tomate|maïs|légumineuses',
  },
  {
    id: 'it', nombre: 'Italiano',
    antes: 'Per motivi di salute non posso mangiare:',
    despues: 'Quali piatti non li contengono? Attenzione anche alla contaminazione crociata (olio, utensili, salse). Grazie mille.',
    alimentos: 'glutine (grano, orzo, segale)|latte e lattosio|uova|frutta a guscio|arachidi|soia|pesce|crostacei e molluschi|sesamo|senape|sedano|solfiti|lupini|fruttosio|sorbitolo|aglio|cipolla|pomodoro|mais|legumi',
  },
  {
    id: 'de', nombre: 'Deutsch',
    antes: 'Aus gesundheitlichen Gründen darf ich Folgendes nicht essen:',
    despues: 'Welche Gerichte enthalten das nicht? Bitte achten Sie auch auf Kreuzkontamination (Öl, Besteck, Soßen). Vielen Dank.',
    alimentos: 'Gluten (Weizen, Gerste, Roggen)|Milch und Laktose|Ei|Schalenfrüchte|Erdnüsse|Soja|Fisch|Krebstiere und Weichtiere|Sesam|Senf|Sellerie|Sulfite|Lupinen|Fruktose|Sorbit|Knoblauch|Zwiebeln|Tomaten|Mais|Hülsenfrüchte',
  },
];

/** Tarjeta para enseñar en el restaurante, también de viaje o a turistas. */
export default function TarjetaScreen() {
  const { perfil } = usePerfil();
  const [idioma, setIdioma] = useState('es');
  const t = IDIOMAS.find((i) => i.id === idioma) ?? IDIOMAS[0];
  const nombres = t.alimentos.split('|');
  const mios = perfil.intolerancias.map((i) => nombres[IDS.indexOf(i)]).filter(Boolean);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.idiomas}>
        {IDIOMAS.map((i) => (
          <Pressable key={i.id} onPress={() => setIdioma(i.id)} style={[styles.chip, idioma === i.id && styles.chipActivo]}>
            <Text style={[styles.chipTexto, idioma === i.id && { color: '#fff' }]}>{i.nombre}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.contenido}>
        {mios.length === 0 ? (
          <View style={styles.tarjeta}>
            <Text style={styles.frase}>Marca primero tus intolerancias para crear la tarjeta.</Text>
            <SoftPressable style={styles.boton} onPress={() => router.navigate('/perfil')} haptica>
              <Text style={styles.botonTexto}>Ir a mi perfil</Text>
            </SoftPressable>
          </View>
        ) : (
          <>
            <View style={styles.tarjeta}>
              <Text style={styles.frase}>{t.antes}</Text>
              {mios.map((m) => (
                <Text key={m} style={styles.alimento}>• {m}</Text>
              ))}
              <Text style={styles.frase}>{t.despues}</Text>
            </View>
            <SoftPressable
              style={styles.boton}
              haptica
              onPress={() => Share.share({ message: `${t.antes}\n${mios.map((m) => `• ${m}`).join('\n')}\n${t.despues}` }).catch(() => {})}
            >
              <Text style={styles.botonTexto}>Compartir</Text>
            </SoftPressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  idiomas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 },
  chip: { borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: colors.card },
  chipActivo: { backgroundColor: colors.accent },
  chipTexto: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted },
  contenido: { paddingHorizontal: 14, paddingBottom: 24, gap: 10 },
  tarjeta: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 10, ...sombraSuave },
  frase: { fontSize: 18, color: colors.textDark, lineHeight: 26 },
  alimento: { fontSize: 24, fontFamily: fuente.extrabold, color: colors.noApto },
  boton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  botonTexto: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
