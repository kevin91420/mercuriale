// App · Prépare les données de la mini-app (écrans Aujourd'hui, Décision, Mes prix).
// Lecture seule : tous les chiffres viennent de la base, rien n'est calculé par l'IA.
const lire = (nom) => $(nom).all().map((i) => i.json).filter((r) => r && r.id !== undefined);
const alertes = lire('App · Alertes');
const decisions = lire('App · Décisions');
const achats = lire('App · Achats').filter((r) => r.produit && Number(r.prix_par_unite_base) > 0);
const concurrents = lire('App · Prix concurrents').filter((r) => r.produit && Number(r.prix_par_unite_base) > 0);

// Même rapprochement des produits qu'à l'étape 7
const VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'en', 'au', 'a', 'et', 'x', 'kg', 'g', 'l', 'ml', 'cl', 'sac', 'plaque', 'plaq', 'uht', 'mg', 'liquide']);
const mots = (s) => new Set(String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m.length > 1 && !VIDES.has(m)));
const memeProduit = (a, b) => {
  const A = mots(a), B = mots(b);
  if (!A.size || !B.size) return false;
  const communs = [...A].filter((m) => B.has(m)).length;
  return communs / Math.min(A.size, B.size) >= 0.75 && communs / Math.max(A.size, B.size) >= 0.5;
};
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;
const jour = (d) => String(d ?? '').slice(0, 10);
const maintenant = new Date();

// Marché français : séries INSEE gratuites, sans clé (indices mensuels + quelques vrais prix en euros).
// Tous les calculs sont faits ici ; l'app ne fait qu'afficher.
// type : production = prix de vente de l'industrie française aux pros ; agricole = prix payé aux producteurs ;
//        magasin = prix moyen de vente au détail en €/kg ; bourse = cours mondial.
// amont = matière première qui fait bouger le prix quelques mois plus tard (blé → farine, lait → beurre).
const CATALOGUE = [
  { cle: 'viennoiserie', id: '010763732', libelle: 'Viennoiseries et pâtisseries', de: 'des viennoiseries', type: 'production', mots: ['croissant', 'croissants', 'viennoiserie', 'viennoiseries', 'brioche', 'brioches', 'pain chocolat', 'pain raisins', 'chausson'] },
  { cle: 'chocolat', id: '010763741', libelle: 'Chocolat et cacao', de: 'du chocolat', type: 'production', mots: ['chocolat', 'cacao', 'couverture', 'pralin', 'praline', 'gianduja', 'pepites', 'pistoles', 'nougatine', 'confiserie'], cours: 'cacao', amont: 'cacao_indice' },
  { cle: 'beurre', id: '010763694', libelle: 'Beurre', de: 'du beurre', type: 'production', mots: ['beurre'], amont: 'lait_vache' },
  { cle: 'creme', id: '010763691', libelle: 'Crème', de: 'de la crème', type: 'production', mots: ['creme', 'chantilly'], amont: 'lait_vache' },
  { cle: 'fromage', id: '010763692', libelle: 'Fromages', de: 'des fromages', type: 'production', mots: ['fromage', 'emmental', 'comte', 'gruyere', 'mozzarella', 'chevre', 'parmesan', 'raclette', 'camembert', 'brie', 'reblochon', 'mascarpone'] },
  { cle: 'lait', id: '010763690', libelle: 'Lait', de: 'du lait', type: 'production', mots: ['lait'], amont: 'lait_vache' },
  { cle: 'oeufs', id: '010776696', libelle: 'Œufs', de: 'des œufs', type: 'agricole', mots: ['oeuf', 'oeufs', 'ovoproduit', 'ovoproduits', 'jaunes', 'blancs'] },
  { cle: 'farine', id: '010763720', libelle: 'Farines', de: 'des farines', type: 'production', mots: ['farine', 'farines', 't45', 't55', 't65', 't80', 't110', 't150', 'seigle', 'epeautre', 'sarrasin', 'gruau'], amont: 'ble' },
  { cle: 'sucre', id: '010763740', libelle: 'Sucre', de: 'du sucre', type: 'production', mots: ['sucre', 'cassonade', 'vergeoise', 'glucose', 'fondant', 'isomalt', 'sirop'], cours: 'sucre_monde' },
  { cle: 'graisses', id: '010763686', libelle: 'Huiles et matières grasses', de: 'des matières grasses', type: 'production', mots: ['huile', 'margarine', 'graisse', 'saindoux', 'olive', 'colza'], cours: 'huile_olive' },
  { cle: 'confiture', id: '010763681', libelle: 'Confitures et nappages', de: 'des confitures', type: 'production', mots: ['confiture', 'gelee', 'marmelade', 'nappage', 'marrons'] },
  { cle: 'puree', id: '010763682', libelle: 'Purées et compotes de fruits', de: 'des purées de fruits', type: 'production', mots: ['puree', 'compote', 'coulis', 'fourrage'] },
  { cle: 'fruits_secs', id: '010763679', libelle: 'Fruits secs et fruits préparés', de: 'des fruits secs', type: 'production', mots: ['amande', 'amandes', 'noisette', 'noisettes', 'noix', 'pistache', 'pistaches', 'raisins', 'confits', 'coco', 'pecan', 'cajou'] },
  { cle: 'pommes', id: '000641367', libelle: 'Pommes', de: 'des pommes', type: 'magasin', mots: ['pomme', 'pommes'] },
  { cle: 'poires', id: '000641369', libelle: 'Poires', de: 'des poires', type: 'magasin', mots: ['poire', 'poires'] },
  { cle: 'citrons', id: '000641434', libelle: 'Citrons', de: 'des citrons', type: 'magasin', mots: ['citron', 'citrons'] },
  { cle: 'oranges', id: '000641365', libelle: 'Oranges', de: 'des oranges', type: 'magasin', mots: ['orange', 'oranges'] },
  { cle: 'bananes', id: '000641432', libelle: 'Bananes', de: 'des bananes', type: 'magasin', mots: ['banane', 'bananes'] },
  { cle: 'fruits', id: '010776699', libelle: 'Fruits frais', de: 'des fruits frais', type: 'agricole', mots: ['fraise', 'fraises', 'framboise', 'framboises', 'abricot', 'abricots', 'myrtille', 'myrtilles', 'cerise', 'cerises', 'peche', 'peches', 'fruits', 'fruit', 'rhubarbe', 'mangue'] },
  { cle: 'ingredients', id: '010763751', libelle: 'Levure, sel, arômes, graines', de: 'de ces ingrédients', type: 'production', mots: ['levure', 'ameliorant', 'sel', 'vanille', 'arome', 'epice', 'epices', 'cannelle', 'gelatine', 'pectine', 'agar', 'colorant', 'bicarbonate', 'levain', 'graines', 'sesame', 'pavot', 'lin'] },
  { cle: 'amidon', id: '010763728', libelle: 'Amidon et fécules', de: "de l'amidon", type: 'production', mots: ['amidon', 'fecule', 'maizena'] },
  { cle: 'jambon', id: '010763666', libelle: 'Jambon', de: 'du jambon', type: 'production', mots: ['jambon'] },
  { cle: 'poulet', id: '010763652', libelle: 'Poulet', de: 'du poulet', type: 'production', mots: ['poulet', 'volaille', 'dinde'] },
  { cle: 'cafe', id: '010763742', libelle: 'Café et thé', de: 'du café', type: 'production', mots: ['cafe', 'the', 'infusion'] },
  { cle: 'boissons', id: '010763759', libelle: 'Boissons et eaux', de: 'des boissons', type: 'production', mots: ['eau', 'eaux', 'soda', 'cola', 'limonade', 'boisson', 'jus'] },
  { cle: 'emballages', id: '010763805', libelle: 'Emballages papier et carton', de: 'des emballages', type: 'production', mots: ['sachet', 'sachets', 'boite', 'boites', 'carton', 'cartons', 'papier', 'emballage', 'emballages', 'etiquette', 'etiquettes', 'serviette', 'serviettes', 'pochette', 'caissette', 'caissettes', 'ruban'] },
];
const ENSEMBLE = { cle: 'ensemble', id: '010763627', libelle: 'Produits alimentaires (ensemble)', de: 'des produits alimentaires', type: 'production', mots: [] };
const AMONT = {
  ble: { id: '010776600', libelle: 'Blé tendre', type: 'agricole' },
  lait_vache: { id: '010776693', libelle: 'Lait de vache', type: 'agricole' },
  cacao_indice: { id: '010002048', libelle: 'Cacao', type: 'bourse' },
};
// Vrais prix en euros (convertis au kilo ici)
const COURS = {
  cacao: { id: '010002048', libelle: 'Cacao, bourse mondiale', conv: (v, usd) => v / usd / 1000 },
  sucre_monde: { id: '010002069', libelle: 'Sucre brut, bourse mondiale', conv: (v, usd) => v / 100 / 0.45359237 / usd },
  huile_olive: { id: '010777605', libelle: "Huile d'olive vierge, prix en Espagne", conv: (v) => v / 100 },
};
const REPERES = [{ id: '000442423', libelle: 'Baguette, prix moyen de vente en France' }];
const SOURCES = {
  production: 'INSEE, prix de production de l\'industrie française pour le marché français',
  agricole: 'INSEE, prix agricoles à la production',
  magasin: 'INSEE, prix moyen de vente au détail en France',
  bourse: 'INSEE, cours des matières premières importées',
};
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Lecture des séries INSEE
const series = {};
try {
  const xml = String($('App · Indices INSEE').first().json.data ?? '');
  for (const [, attrs, corps] of xml.matchAll(/<Series ([^>]*)>([\s\S]*?)<\/Series>/g)) {
    const id = (attrs.match(/IDBANK="(\d+)"/) || [])[1];
    const obs = new Map([...corps.matchAll(/TIME_PERIOD="([^"]+)" OBS_VALUE="([^"]+)"/g)].filter((m) => m[2] !== 'NaN').map((m) => [m[1], Number(m[2])]));
    if (id && obs.size) series[id] = obs;
  }
} catch (e) { /* INSEE indisponible : l'app fonctionne sans ce bloc */ }
// Taux euro-dollar de la BCE (pour convertir les cours mondiaux)
let usd = null;
try {
  const lignes = String($('App · Taux euro-dollar (BCE)').first().json.data ?? '').trim().split('\n');
  const tete = lignes[0].split(',');
  const val = lignes[lignes.length - 1].split(',')[tete.indexOf('OBS_VALUE')];
  if (Number(val) > 0) usd = Number(val);
} catch (e) { /* BCE indisponible : pas de conversion */ }

const moisAvant = (periode, n) => { const [a, m] = periode.split('-').map(Number); const d = new Date(Date.UTC(a, m - 1 - n, 1)); return d.toISOString().slice(0, 7); };
const nomMois = (periode) => { const [a, m] = periode.split('-'); return MOIS[Number(m) - 1] + ' ' + a; };
const serie = (id) => {
  const obs = series[id];
  if (!obs) return null;
  const dernier = [...obs.keys()].sort().pop();
  const v = obs.get(dernier);
  const evo = (n) => { const avant = obs.get(moisAvant(dernier, n)); return avant ? r1((v / avant - 1) * 100) : null; };
  return { periode: dernier, mois: nomMois(dernier), valeur: v, evo };
};
const tendance = (e) => (e === null ? null : e >= 1 ? 'hausse' : e <= -1 ? 'baisse' : 'stable');

const fiche = (c, approximatif) => {
  const s = serie(c.id);
  if (!s) return null;
  const f = {
    indice: c.libelle,
    de: c.de,
    mois: s.mois,
    evolution_1_mois: s.evo(1),
    evolution_3_mois: s.evo(3),
    evolution_6_mois: s.evo(6),
    evolution_1_an: s.evo(12),
    tendance: tendance(s.evo(3)),
    source: SOURCES[c.type],
    approximatif: !!approximatif,
    prix_kg: c.type === 'magasin' ? r2(s.valeur) : null,
    amont: null,
    cours: null,
  };
  if (c.amont && AMONT[c.amont]) {
    const a = serie(AMONT[c.amont].id);
    if (a) f.amont = { indice: AMONT[c.amont].libelle, mois: a.mois, evolution_3_mois: a.evo(3), evolution_6_mois: a.evo(6), evolution_1_an: a.evo(12), source: SOURCES[AMONT[c.amont].type] };
  }
  if (c.cours && COURS[c.cours]) {
    const k = COURS[c.cours], b = serie(k.id);
    const prix = b ? k.conv(b.valeur, usd) : null;
    if (b && Number.isFinite(prix) && prix > 0) f.cours = { libelle: k.libelle, prix_kg: r2(prix), mois: b.mois, evolution_1_an: b.evo(12) };
  }
  return f;
};
const correspond = (c, m) => c.mots.some((x) => x.split(' ').every((y) => m.includes(y)));
const marcheFrance = (produit) => {
  const m = [...mots(produit)];
  const c = CATALOGUE.find((x) => correspond(x, m));
  return c ? fiche(c, false) : fiche(ENSEMBLE, true);
};
// Prix « au rythme du marché » : l'ancien prix du fournisseur, augmenté de ce qu'a fait le marché
// sur une durée équivalente (derniers mois connus, l'INSEE publie avec ~2 mois de retard).
const auRythmeDuMarche = (a, m) => {
  if (!m || !(Number(a.ancien_prix) > 0) || !a.date_ancien_prix) return null;
  const jours = (new Date(a.date_document || maintenant) - new Date(a.date_ancien_prix)) / 86400000;
  const n = Math.min(12, Math.max(1, Math.round(jours / 30)));
  const evo = m['evolution_' + (n === 12 ? '1_an' : n + '_mois')] ?? (n <= 1 ? m.evolution_1_mois : n <= 3 ? m.evolution_3_mois : n <= 6 ? m.evolution_6_mois : m.evolution_1_an);
  if (evo === null || evo === undefined) return null;
  const prix = r2(Number(a.ancien_prix) * (1 + evo / 100));
  return { mois_compares: n, evolution_marche: evo, prix_kg: prix, ecart_kg: r2(Number(a.nouveau_prix) - prix), ecart_points: r1(Number(a.variation_pct) - evo) };
};
// Vue d'ensemble « Le marché en France » pour l'écran Mes prix
const vueMarche = () => {
  const lignes = CATALOGUE.filter((c) => !['jambon', 'poulet', 'cafe', 'boissons', 'bananes', 'oranges'].includes(c.cle)).map((c) => {
    const f = fiche(c, false);
    return f && { cle: c.cle, libelle: c.libelle, type: c.type, mois: f.mois, evolution_3_mois: f.evolution_3_mois, evolution_1_an: f.evolution_1_an, tendance: f.tendance, prix_kg: f.prix_kg ?? (f.cours ? f.cours.prix_kg : null), prix_libelle: f.prix_kg ? 'prix moyen en magasin' : f.cours ? f.cours.libelle.toLowerCase() : null };
  }).filter(Boolean);
  const ble = serie(AMONT.ble.id);
  if (ble) lignes.splice(lignes.findIndex((l) => l.cle === 'farine') + 1, 0, { cle: 'ble', libelle: 'Blé tendre (matière première)', type: 'agricole', mois: ble.mois, evolution_3_mois: ble.evo(3), evolution_1_an: ble.evo(12), tendance: tendance(ble.evo(3)), prix_kg: null, prix_libelle: null });
  const reperes = REPERES.map((r) => { const s = serie(r.id); return s && { libelle: r.libelle, prix_kg: r2(s.valeur), mois: s.mois, evolution_1_an: s.evo(12) }; }).filter(Boolean);
  return lignes.length ? { lignes, reperes, sources: 'INSEE (indices et prix moyens, mise à jour mensuelle), BCE pour le taux euro-dollar' } : null;
};
const ilYa = (jours) => new Date(maintenant.getTime() - jours * 86400000);

// À décider : la dernière alerte de chaque produit, si aucune décision n'a été prise dessus
const decidees = new Set(decisions.map((d) => Number(d.alerte_id)));
const parDate = (a, b) => String(b.created_at).localeCompare(String(a.created_at));
const dernieres = [];
for (const a of [...alertes].sort(parDate)) {
  if (!dernieres.some((x) => memeProduit(x.produit, a.produit))) dernieres.push(a);
}
const aDecider = dernieres.filter((a) => !decidees.has(Number(a.id))).map((a) => ({
  id: Number(a.id),
  produit: a.produit,
  fournisseur: a.fournisseur,
  unite: a.unite_base,
  ancien_prix: a.ancien_prix,
  date_ancien_prix: a.date_ancien_prix,
  nouveau_prix: a.nouveau_prix,
  variation_pct: a.variation_pct,
  impact_mensuel: a.impact_mensuel,
  quantite_30j: a.quantite_30j,
  fournisseur_moins_cher: a.fournisseur_moins_cher,
  prix_moins_cher: a.prix_moins_cher,
  ecart_pct: a.ecart_pct,
  economie_mensuelle: a.economie_mensuelle,
  doutes: a.doutes,
  message_negociation: a.message_negociation,
  sources: a.sources,
  numero_document: a.numero_document,
  date_document: jour(a.date_document),
  marche_france: marcheFrance(a.produit),
})).map((x) => ({ ...x, marche_au_rythme: auRythmeDuMarche(x, x.marche_france) }));

// Bandeau « Vos hausses cette semaine » : alertes des 7 derniers jours, une par produit
const semaine = dernieres.filter((a) => new Date(a.created_at) >= ilYa(7));
const hausses = semaine.filter((a) => Number(a.impact_mensuel) > 0);
const hausseMensuelle = Math.round(hausses.reduce((s, a) => s + Number(a.impact_mensuel), 0));

// Mes prix : dernier prix payé par produit, variation vs le prix précédent chez le même fournisseur
const groupes = [];
for (const l of [...achats].sort((a, b) => String(b.date_document).localeCompare(String(a.date_document)) || Number(b.id) - Number(a.id))) {
  let g = groupes.find((x) => memeProduit(x.nom, l.produit));
  if (!g) { g = { nom: l.produit, lignes: [] }; groupes.push(g); }
  g.lignes.push(l);
}
const prix = groupes.map((g) => {
  const dernier = g.lignes[0];
  const avant = g.lignes.find((l) => l !== dernier && l.fournisseur.toLowerCase() === dernier.fournisseur.toLowerCase() && jour(l.date_document) < jour(dernier.date_document));
  const variation = avant ? r1(((dernier.prix_par_unite_base - avant.prix_par_unite_base) / avant.prix_par_unite_base) * 100) : null;
  const ailleurs = concurrents
    .filter((c) => memeProduit(c.produit, g.nom) && c.fournisseur.toLowerCase() !== dernier.fournisseur.toLowerCase() && new Date(c.date_document) >= ilYa(30))
    .sort((a, b) => a.prix_par_unite_base - b.prix_par_unite_base)[0];
  return {
    produit: g.nom,
    fournisseur: dernier.fournisseur,
    unite: dernier.unite_base,
    prix: r2(Number(dernier.prix_par_unite_base)),
    date: jour(dernier.date_document),
    variation_pct: variation,
    moins_cher: ailleurs && ailleurs.prix_par_unite_base < dernier.prix_par_unite_base ? { fournisseur: ailleurs.fournisseur, prix: r2(Number(ailleurs.prix_par_unite_base)) } : null,
    marche_france: marcheFrance(g.nom),
  };
}).sort((a, b) => (b.variation_pct ?? -999) - (a.variation_pct ?? -999) || a.produit.localeCompare(b.produit));

// Documents à valider dans l'app (triés par date du document : on valide dans l'ordre) et messages
const demandes = $('App · Documents à valider').all().map((i) => i.json).filter((r) => r && r.id);
const aValider = demandes.filter((r) => r.statut === 'en_attente')
  .sort((a, b) => String(a.date_document || '').localeCompare(String(b.date_document || '')) || a.id - b.id)
  .map((r) => ({ id: r.id, type_document: r.type_document, fournisseur: r.fournisseur, numero_document: r.numero_document, date_document: jour(r.date_document), nom_fichier: r.nom_fichier, source: r.source, nb_lignes: r.nb_lignes, nb_doutes: r.nb_doutes, avertissement: r.message || null, lignes: r.lignes || [], recu_le: r.created_at }));
const infos = demandes.filter((r) => r.statut === 'info').sort((a, b) => b.id - a.id).map((r) => ({ id: r.id, genre: r.genre, message: r.message, recu_le: r.created_at }));

const dernieresDecisions = [...decisions].sort(parDate).slice(0, 5).map((d) => ({ produit: d.produit, fournisseur: d.fournisseur, choix: d.choix, date: jour(d.created_at) }));

return [{
  json: {
    genere_le: maintenant.toISOString(),
    semaine: { hausse_mensuelle: hausseMensuelle, produits: hausses.map((a) => a.produit) },
    a_decider: aDecider,
    prix,
    decisions: dernieresDecisions,
    a_valider: aValider,
    infos,
    marche: vueMarche(),
    formulaire_url: 'https://kaubouin.app.n8n.cloud/form/mercuriale-document',
  },
}];
