// 4 · Normalisation : prix par unité de base (kg, L, unité), contrôles et résumé.
// Tous les calculs sont faits ici, jamais par l'IA.
const SEUIL_CONFIANCE = 0.8;
const ex = $json.extraction;
const typeDoc = $json.type_document;
const num = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const sansAccent = (s) => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
const VERS_BASE = { kg: 1, g: 0.001, mg: 0.000001, l: 1, cl: 0.01, ml: 0.001 };
const uniteBase = (u) => {
  const s = sansAccent(u);
  if (['kg', 'kilo', 'kilogramme', 'g'].includes(s)) return 'kg';
  if (['l', 'litre', 'ml', 'cl'].includes(s)) return 'L';
  return 'unite';
};
const arrondi = (n, d = 4) => (n === null ? null : Math.round(n * 10 ** d) / 10 ** d);
const prixTxt = (n) => n.toFixed(2).replace('.', ',') + ' €';
const aujourdHui = $now.toFormat('yyyy-MM-dd');

// Nom du fournisseur harmonisé : « GROSSISTE LEDUC » devient « Grossiste Leduc »
const nomPropre = (s) => {
  const t = String(s ?? '').trim().replace(/\s+/g, ' ');
  if (!t || t !== t.toUpperCase()) return t;
  return t.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
};
const fournisseur = nomPropre($json.fournisseur_saisi || ex.fournisseur) || 'Fournisseur inconnu';
const numero = ex.numero_document ? String(ex.numero_document).trim() : null;
const dateDoc = /^\d{4}-\d{2}-\d{2}$/.test(String(ex.date ?? '')) ? ex.date : aujourdHui;

const lignes = ex.lignes.map((l) => {
  const q = num(l.quantite);
  const pu = num(l.prix_unitaire_ht);
  const mt = num(l.montant_ht);
  const c = num(l.poids_ou_volume_unitaire);
  const n = num(l.nb_unites_par_colis) ?? 1;
  const conf = num(l.confiance) ?? 0;
  const ub = uniteBase(l.unite_base);
  const uc = sansAccent(l.unite_contenance);
  const motifs = [];

  // Contenance d'une unité, convertie en kg ou L
  let contenanceBase = null;
  // Gemini met parfois « unité » sur un produit vendu au poids ou au volume (BIB, sac, bidon, 2KG…)
  const vrac = /\b(bib|liq|liquide|bidon|seau|vrac|sac|\d+(?:[.,]\d+)?\s?(?:kg|g|l|cl|ml|litres?))\b/i.test(`${l.libelle_exact ?? ''} ${l.produit ?? ''}`);
  if (ub === 'unite' && vrac && c === null) motifs.push('contenance manquante (produit vendu au poids ou au volume ?)');
  else if (ub === 'unite') contenanceBase = 1;
  else if (c === null) motifs.push('contenance manquante');
  else if (!uc) contenanceBase = c;
  else if (VERS_BASE[uc] !== undefined) contenanceBase = c * VERS_BASE[uc];
  else motifs.push(`unité « ${l.unite_contenance} » inconnue`);

  // Vérification quantité × prix unitaire = montant
  if (q !== null && pu !== null && mt !== null) {
    if (Math.abs(q * pu - mt) > Math.max(0.02, Math.abs(mt) * 0.005)) motifs.push('quantité × prix ≠ montant');
  } else if (typeDoc === 'facture') {
    motifs.push('chiffre illisible');
  }
  if (conf < SEUIL_CONFIANCE) motifs.push('lecture incertaine');

  // Prix par unité de base = montant HT ÷ (quantité × contenance × unités par colis)
  let prixBase = null;
  if (contenanceBase && n > 0) {
    if (q && mt !== null) prixBase = mt / (q * contenanceBase * n);
    else if (pu !== null) prixBase = pu / (contenanceBase * n);
  }
  const quantiteBase = q !== null && contenanceBase ? q * contenanceBase * n : null;
  if (prixBase === null && !motifs.length) motifs.push('prix au kg/L incalculable');

  return {
    libelle_exact: l.libelle_exact ?? '',
    produit: (l.produit || l.libelle_exact || '').trim(),
    quantite: q,
    prix_unitaire_ht: pu,
    montant_ht: mt,
    poids_ou_volume_unitaire: c,
    unite_contenance: l.unite_contenance ?? null,
    nb_unites_par_colis: n,
    unite_base: ub,
    quantite_base: arrondi(quantiteBase),
    prix_par_unite_base: arrondi(prixBase),
    confiance: conf,
    doute: motifs.length > 0,
    motif_doute: motifs.join(', ') || null,
  };
});

// Contrôles du document entier : photo floue, date surprenante (une photo floue peut être lue « avec assurance » mais fausse)
const avertissements = [];
const fr = (d) => String(d).split('-').reverse().join('/');
const qualite = sansAccent(ex.qualite_image || 'nette');
if (qualite && !qualite.startsWith('nette')) {
  avertissements.push(qualite.startsWith('partiel') ? 'Photo incomplète : une partie de la page manque. Vérifiez chaque ligne.' : 'Photo floue : vérifiez chaque chiffre, la date et le numéro avant de valider.');
  lignes.forEach((l) => { l.doute = true; l.motif_doute = [l.motif_doute, 'photo floue'].filter(Boolean).join(', '); });
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ex.date ?? ''))) avertissements.push(`Date absente ou illisible : j'ai mis la date du jour (${fr(aujourdHui)}).`);
const ecartJours = (new Date(aujourdHui) - new Date(dateDoc)) / 86400000;
if (ecartJours > 120) avertissements.push(`Date surprenante : ${fr(dateDoc)}, il y a plus de 4 mois. Vérifiez la date imprimée.`);
if (ecartJours < -2) avertissements.push(`Date dans le futur : ${fr(dateDoc)}. Vérifiez la date imprimée.`);
const anneeNumero = String(numero ?? '').match(/20\d{2}/);
if (anneeNumero && anneeNumero[0] !== dateDoc.slice(0, 4)) avertissements.push(`Le numéro ${numero} et la date ${fr(dateDoc)} ne sont pas de la même année.`);

const nbDoutes = lignes.filter((l) => l.doute).length;
const symbole = { kg: 'kg', L: 'L', unite: 'unité' };
const resume = [
  `${fournisseur}${numero ? ' · n° ' + numero : ''} · ${dateDoc.split('-').reverse().join('/')}`,
  `J'ai lu ${lignes.length} ligne${lignes.length > 1 ? 's' : ''}, ${nbDoutes} à vérifier.`,
  '',
  ...lignes.map((l) => {
    const prix = l.prix_par_unite_base !== null ? `${prixTxt(l.prix_par_unite_base)}/${symbole[l.unite_base]}` : 'prix non calculé';
    return `• ${l.produit} (${l.libelle_exact}) : ${prix}${l.doute ? ` [À VÉRIFIER : ${l.motif_doute}]` : ''}`;
  }),
].join('\n');

const commun = { fournisseur, numero_document: numero, date_document: dateDoc };
const lignesAEnregistrer = lignes.map((l) =>
  typeDoc === 'facture'
    ? { ...commun, ...l }
    : {
        ...commun,
        type_document: $json.type_saisi || 'Mercuriale',
        libelle_exact: l.libelle_exact,
        produit: l.produit,
        unite_base: l.unite_base,
        prix_par_unite_base: l.prix_par_unite_base,
        confiance: l.confiance,
        doute: l.doute,
        motif_doute: l.motif_doute,
      },
);

return [{ json: { type_document: typeDoc, ...commun, nb_lignes: lignes.length, nb_doutes: nbDoutes, avertissements, resume, lignes, lignes_a_enregistrer: lignesAEnregistrer } }];
