/** Mensajes claros y educados sobre lo que no puede tomar una persona o un grupo, en seis idiomas. */
import type { DietaId, IntoleranciaId } from '../data/intolerancias';
import type { Perfil } from './perfil';

export type IdiomaId = 'es' | 'ca' | 'en' | 'fr' | 'it' | 'de';

// Orden de los alimentos en cada lista de traducciones
const IDS: IntoleranciaId[] = [
  'gluten', 'lactosa', 'huevo', 'frutos_secos', 'cacahuete', 'soja', 'pescado', 'marisco', 'sesamo', 'mostaza',
  'apio', 'sulfitos', 'altramuces', 'fructosa', 'sorbitol', 'ajo', 'cebolla', 'tomate', 'maiz', 'legumbres',
];

interface Idioma {
  id: IdiomaId;
  nombre: string;
  hola: string;
  /** Aviso antes de ir: una persona / varias */
  antes: [string, string];
  /** En la mesa: una persona / varias */
  mesa: [string, string];
  no: string;
  pregunta: string;
  gracias: string;
  yo: string;
  alimentos: string;
  /** Si es intolerancia (y no alergia a la leche) */
  sinLactosaVale: string;
  vegano: string;
  vegetariano: string;
}

export const IDIOMAS: Idioma[] = [
  {
    id: 'es', nombre: 'Español', hola: 'Hola',
    antes: ['Me gustaría comer con ustedes y quiero avisarles antes. Por salud, no puedo tomar:', 'Nos gustaría comer con ustedes y queremos avisarles antes. Esto es lo que no podemos tomar:'],
    mesa: ['Por salud, no puedo tomar:', 'Esto es lo que no podemos tomar:'],
    no: 'sin', pregunta: '¿Qué platos se pueden tomar sin riesgo? Les agradeceríamos que evitaran también la contaminación cruzada (aceite, utensilios y salsas).',
    gracias: 'Muchas gracias por su ayuda.', yo: 'Yo',
    alimentos: 'gluten (trigo, cebada, centeno)|leche y derivados (lactosa)|huevo|frutos secos|cacahuete|soja|pescado|marisco y moluscos|sésamo|mostaza|apio|sulfitos|altramuces|fructosa|sorbitol|ajo|cebolla|tomate|maíz|legumbres',
    sinLactosaVale: 'lactosa (los productos sin lactosa sí sirven)', vegano: 'nada de origen animal (dieta vegana)', vegetariano: 'carne ni pescado (dieta vegetariana)',
  },
  {
    id: 'ca', nombre: 'Català', hola: 'Hola',
    antes: ['M’agradaria menjar amb vostès i els vull avisar abans. Per salut, no puc prendre:', 'Ens agradaria menjar amb vostès i els volem avisar abans. Això és el que no podem prendre:'],
    mesa: ['Per salut, no puc prendre:', 'Això és el que no podem prendre:'],
    no: 'sense', pregunta: 'Quins plats es poden prendre sense risc? Els agrairíem que evitessin també la contaminació creuada (oli, estris i salses).',
    gracias: 'Moltes gràcies per la seva ajuda.', yo: 'Jo',
    alimentos: 'gluten (blat, ordi, sègol)|llet i derivats (lactosa)|ou|fruits secs|cacauet|soja|peix|marisc i mol·luscs|sèsam|mostassa|api|sulfits|tramussos|fructosa|sorbitol|all|ceba|tomàquet|blat de moro|llegums',
    sinLactosaVale: 'lactosa (els productes sense lactosa sí que serveixen)', vegano: 'res d’origen animal (dieta vegana)', vegetariano: 'carn ni peix (dieta vegetariana)',
  },
  {
    id: 'en', nombre: 'English', hola: 'Hello',
    antes: ['I would like to eat at your restaurant and wanted to let you know in advance. For health reasons I cannot have:', 'We would like to eat at your restaurant and wanted to let you know in advance. This is what we cannot have:'],
    mesa: ['For health reasons I cannot have:', 'This is what we cannot have:'],
    no: 'no', pregunta: 'Which dishes are safe? We would be grateful if you could also avoid cross-contamination (oil, utensils and sauces).',
    gracias: 'Thank you very much for your help.', yo: 'Me',
    alimentos: 'gluten (wheat, barley, rye)|milk and dairy (lactose)|egg|tree nuts|peanuts|soy|fish|shellfish and molluscs|sesame|mustard|celery|sulphites|lupin|fructose|sorbitol|garlic|onion|tomato|corn (maize)|legumes',
    sinLactosaVale: 'lactose (lactose-free products are fine)', vegano: 'anything of animal origin (vegan)', vegetariano: 'meat or fish (vegetarian)',
  },
  {
    id: 'fr', nombre: 'Français', hola: 'Bonjour',
    antes: ['J’aimerais manger chez vous et je souhaite vous prévenir. Pour des raisons de santé, je ne peux pas consommer :', 'Nous aimerions manger chez vous et souhaitons vous prévenir. Voici ce que nous ne pouvons pas consommer :'],
    mesa: ['Pour des raisons de santé, je ne peux pas consommer :', 'Voici ce que nous ne pouvons pas consommer :'],
    no: 'sans', pregunta: 'Quels plats sont sans risque ? Merci d’éviter aussi la contamination croisée (huile, ustensiles et sauces).',
    gracias: 'Merci beaucoup pour votre aide.', yo: 'Moi',
    alimentos: 'gluten (blé, orge, seigle)|lait et produits laitiers (lactose)|œuf|fruits à coque|cacahuètes|soja|poisson|crustacés et mollusques|sésame|moutarde|céleri|sulfites|lupin|fructose|sorbitol|ail|oignon|tomate|maïs|légumineuses',
    sinLactosaVale: 'lactose (les produits sans lactose conviennent)', vegano: 'rien d’origine animale (végane)', vegetariano: 'ni viande ni poisson (végétarien)',
  },
  {
    id: 'it', nombre: 'Italiano', hola: 'Buongiorno',
    antes: ['Vorrei mangiare da voi e desidero avvisarvi in anticipo. Per motivi di salute non posso mangiare:', 'Vorremmo mangiare da voi e desideriamo avvisarvi in anticipo. Ecco cosa non possiamo mangiare:'],
    mesa: ['Per motivi di salute non posso mangiare:', 'Ecco cosa non possiamo mangiare:'],
    no: 'senza', pregunta: 'Quali piatti sono sicuri? Vi saremmo grati se evitaste anche la contaminazione crociata (olio, utensili e salse).',
    gracias: 'Grazie mille per il vostro aiuto.', yo: 'Io',
    alimentos: 'glutine (grano, orzo, segale)|latte e latticini (lattosio)|uova|frutta a guscio|arachidi|soia|pesce|crostacei e molluschi|sesamo|senape|sedano|solfiti|lupini|fruttosio|sorbitolo|aglio|cipolla|pomodoro|mais|legumi',
    sinLactosaVale: 'lattosio (i prodotti senza lattosio vanno bene)', vegano: 'nulla di origine animale (vegano)', vegetariano: 'né carne né pesce (vegetariano)',
  },
  {
    id: 'de', nombre: 'Deutsch', hola: 'Guten Tag',
    antes: ['Ich würde gern bei Ihnen essen und möchte Sie vorab informieren. Aus gesundheitlichen Gründen darf ich Folgendes nicht essen:', 'Wir würden gern bei Ihnen essen und möchten Sie vorab informieren. Das dürfen wir nicht essen:'],
    mesa: ['Aus gesundheitlichen Gründen darf ich Folgendes nicht essen:', 'Das dürfen wir nicht essen:'],
    no: 'ohne', pregunta: 'Welche Gerichte sind unbedenklich? Bitte vermeiden Sie auch Kreuzkontamination (Öl, Besteck und Soßen).',
    gracias: 'Vielen Dank für Ihre Hilfe.', yo: 'Ich',
    alimentos: 'Gluten (Weizen, Gerste, Roggen)|Milch und Milchprodukte (Laktose)|Ei|Schalenfrüchte|Erdnüsse|Soja|Fisch|Krebstiere und Weichtiere|Sesam|Senf|Sellerie|Sulfite|Lupinen|Fruktose|Sorbit|Knoblauch|Zwiebeln|Tomaten|Mais|Hülsenfrüchte',
    sinLactosaVale: 'Laktose (laktosefreie Produkte sind in Ordnung)', vegano: 'nichts Tierisches (vegan)', vegetariano: 'weder Fleisch noch Fisch (vegetarisch)',
  },
];

function alimentosDe(t: Idioma, p: Perfil): string[] {
  const nombres = t.alimentos.split('|');
  const lista = p.intolerancias.map((i) => (i === 'lactosa' && p.toleraSinLactosa ? t.sinLactosaVale : nombres[IDS.indexOf(i)])).filter(Boolean);
  const dietas: DietaId[] = p.dietas;
  if (dietas.includes('vegano')) lista.push(t.vegano);
  else if (dietas.includes('vegetariano')) lista.push(t.vegetariano);
  return lista;
}

export interface Reserva {
  personas: number;
  fecha: Date;
  hora: string;
  nombre: string;
}

// Petición de reserva, pregunta por las opciones y cierre, en cada idioma
const RESERVA: Record<IdiomaId, { dias: string; pide: (r: Reserva, cuando: string) => string; detalle: string; pregunta: string }> = {
  es: {
    dias: 'domingo|lunes|martes|miércoles|jueves|viernes|sábado',
    pide: (r, d) => `Quería reservar mesa para ${r.personas} ${r.personas === 1 ? 'persona' : 'personas'} el ${d} a las ${r.hora}, a nombre de ${r.nombre}.`,
    detalle: 'Antes de confirmar, es importante que sepan esto:',
    pregunta: '¿Tienen opciones que podamos tomar sin riesgo? Si es así, ¿pueden confirmarnos la reserva?',
  },
  ca: {
    dias: 'diumenge|dilluns|dimarts|dimecres|dijous|divendres|dissabte',
    pide: (r, d) => `Voldria reservar taula per a ${r.personas} ${r.personas === 1 ? 'persona' : 'persones'} el ${d} a les ${r.hora}, a nom de ${r.nombre}.`,
    detalle: 'Abans de confirmar, és important que sàpiguen això:',
    pregunta: 'Tenen opcions que puguem prendre sense risc? Si és així, ens poden confirmar la reserva?',
  },
  en: {
    dias: 'Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday',
    pide: (r, d) => `I would like to book a table for ${r.personas} ${r.personas === 1 ? 'person' : 'people'} on ${d} at ${r.hora}, under the name ${r.nombre}.`,
    detalle: 'Before confirming, it is important that you know this:',
    pregunta: 'Do you have options we can safely eat? If so, could you please confirm the booking?',
  },
  fr: {
    dias: 'dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi',
    pide: (r, d) => `Je souhaiterais réserver une table pour ${r.personas} ${r.personas === 1 ? 'personne' : 'personnes'} le ${d} à ${r.hora}, au nom de ${r.nombre}.`,
    detalle: 'Avant de confirmer, il est important que vous sachiez ceci :',
    pregunta: 'Avez-vous des plats que nous pouvons manger sans risque ? Si oui, pouvez-vous confirmer la réservation ?',
  },
  it: {
    dias: 'domenica|lunedì|martedì|mercoledì|giovedì|venerdì|sabato',
    pide: (r, d) => `Vorrei prenotare un tavolo per ${r.personas} ${r.personas === 1 ? 'persona' : 'persone'} ${d} alle ${r.hora}, a nome di ${r.nombre}.`,
    detalle: 'Prima di confermare, è importante che sappiate questo:',
    pregunta: 'Avete piatti che possiamo mangiare senza rischi? In tal caso, potete confermare la prenotazione?',
  },
  de: {
    dias: 'Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag',
    pide: (r, d) => `Ich möchte einen Tisch für ${r.personas} ${r.personas === 1 ? 'Person' : 'Personen'} am ${d} um ${r.hora} Uhr auf den Namen ${r.nombre} reservieren.`,
    detalle: 'Bevor Sie bestätigen, sollten Sie Folgendes wissen:',
    pregunta: 'Haben Sie Gerichte, die wir unbedenklich essen können? Falls ja, könnten Sie die Reservierung bitte bestätigen?',
  },
};

/** `enMesa`: sin saludo, para enseñar la pantalla al camarero. Con `reserva`, pide además la mesa. */
export function mensajeRestaurante(id: IdiomaId, personas: Perfil[], sitio?: string, enMesa = false, reserva?: Reserva): string {
  const t = IDIOMAS.find((i) => i.id === id) ?? IDIOMAS[0];
  const varias = personas.length > 1 ? 1 : 0;
  const lineas = varias
    ? personas.map((p) => `• ${p.nombre === 'Yo' ? t.yo : p.nombre}: ${alimentosDe(t, p).join(', ')}`)
    : personas.flatMap((p) => alimentosDe(t, p).map((a) => `• ${a}`));
  const saludo = sitio ? `${t.hola}, ${sitio}:` : `${t.hola}:`;
  if (reserva && !enMesa) {
    const r = RESERVA[t.id];
    const f = reserva.fecha;
    const cuando = `${r.dias.split('|')[f.getDay()]} ${f.getDate()}/${f.getMonth() + 1}`;
    const texto = [saludo, '', r.pide(reserva, cuando)];
    // Sin nada que avisar es una reserva normal
    if (lineas.length > 0) texto.push('', r.detalle, ...lineas, '', r.pregunta);
    return [...texto, '', t.gracias].join('\n');
  }
  const cuerpo = [(enMesa ? t.mesa : t.antes)[varias], '', ...lineas, '', t.pregunta, '', t.gracias];
  if (!enMesa) cuerpo.unshift(saludo, '');
  return cuerpo.join('\n');
}
