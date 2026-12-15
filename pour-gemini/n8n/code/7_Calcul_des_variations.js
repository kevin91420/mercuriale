// 7 · Calcul des variations, de l'impact mensuel et du fournisseur le moins cher.
// Ne laisse passer que les hausses > seuil ou les écarts > seuil avec un autre fournisseur.
const SEUIL = Number($('0 · Réglages').first().json.seuil_pct) || 3;
// Lignes complétées par le patron au checkpoint 1 (sinon, celles de l'étape 4)
const doc = $('5 · Appliquer les compléments').isExecuted ? $('5 · Appliquer les compléments').first().json : $('4 · Normalisation des prix').first().json;
const lire = (nom) => $(nom).all().map((i) => i.json).filter((r) => r && r.produit && Number(r.prix_par_unite_base) > 0);
const historique = lire('7a · Historique : derniers prix payés');
const concurrents = lire('7b · Prix des autres fournisseurs (30 j)');
const achats30j = $('7c · Quantités achetées (30 j)').all().map((i) => i.json).filter((r) => r && r.produit);

// Rapprochement des produits : « Beurre de tourage 82 % » = « beurre tourage 82% » (mots communs)
const VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'en', 'au', 'a', 'et', 'x', 'kg', 'g', 'l', 'ml', 'cl', 'sac', 'plaque', 'plaq', 'uht']);
const mots = (s) => new Set(String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m.length > 1 && !VIDES.has(m)));
const memeProduit = (a, b) => {
  const A = mots(a), B = mots(b);
  if (!A.size || !B.size) return false;
  const communs = [...A].filter((m) => B.has(m)).length;
  return communs / Math.min(A.size, B.size) >= 0.75 && communs / Math.max(A.size, B.size) >= 0.5;
};
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;
const euros = (n, d = 2) => n.toFixed(d).replace('.', ',') + ' €';
const pct = (n) => (n > 0 ? '+' : '') + String(r1(n)).replace('.', ',') + ' %';
const symbole = { kg: 'kg', L: 'L', unite: 'unité' };
const dateFr = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');

const alertes = [];
for (const l of doc.lignes) {
  if (l.prix_par_unite_base === null || l.prix_par_unite_base === undefined) continue;
  const nouveau = Number(l.prix_par_unite_base);
  const u = symbole[l.unite_base] ?? l.unite_base;

  // a. Historique : dernier prix payé chez ce fournisseur avant cette facture
  const avant = historique
    .filter((h) => memeProduit(h.produit, l.produit))
    .sort((a, b) => String(b.date_document).localeCompare(String(a.date_document)) || (b.id ?? 0) - (a.id ?? 0))[0];
  const ancien = avant ? Number(avant.prix_par_unite_base) : null;

  // c. Dépenses : quantité achetée sur 30 jours (= consommation mensuelle)
  const qte30 = achats30j.filter((a) => memeProduit(a.produit, l.produit)).reduce((s, a) => s + (Number(a.quantite_base) || 0), 0);

  // b. Comparaison : fournisseur le moins cher sur 30 jours
  const moinsCher = concurrents.filter((c) => memeProduit(c.produit, l.produit)).sort((a, b) => a.prix_par_unite_base - b.prix_par_unite_base)[0];
  const prixMoinsCher = moinsCher ? Number(moinsCher.prix_par_unite_base) : null;

  const variation = ancien ? ((nouveau - ancien) / ancien) * 100 : null;
  const impact = ancien !== null ? (nouveau - ancien) * qte30 : null;
  const ecart = prixMoinsCher ? ((nouveau - prixMoinsCher) / prixMoinsCher) * 100 : null;
  const gain = prixMoinsCher !== null ? (nouveau - prixMoinsCher) * qte30 : null;

  const hausse = variation !== null && variation > SEUIL;
  const plusCherAilleurs = ecart !== null && ecart > SEUIL;
  if (!hausse && !plusCherAilleurs) continue;

  alertes.push({
    id: alertes.length + 1,
    produit: l.produit,
    libelle_exact: l.libelle_exact,
    fournisseur: doc.fournisseur,
    numero_document: doc.numero_document,
    date_document: doc.date_document,
    unite_base: l.unite_base,
    ancien_prix: ancien !== null ? r2(ancien) : null,
    date_ancien_prix: avant ? String(avant.date_document).slice(0, 10) : null,
    nouveau_prix: r2(nouveau),
    variation_pct: variation !== null ? r1(variation) : null,
    quantite_30j: r2(qte30),
    impact_mensuel: impact !== null ? Math.round(impact) : null,
    fournisseur_moins_cher: moinsCher ? moinsCher.fournisseur : null,
    prix_moins_cher: prixMoinsCher !== null ? r2(prixMoinsCher) : null,
    date_prix_moins_cher: moinsCher ? String(moinsCher.date_document).slice(0, 10) : null,
    ecart_pct: ecart !== null ? r1(ecart) : null,
    economie_mensuelle: gain !== null ? Math.round(gain) : null,
    // Chiffres déjà mis en forme : l'IA doit les recopier tels quels
    // Pas de hausse : on ne parle que de l'écart avec le fournisseur moins cher
    textes: {
      ancien_prix: hausse ? `${euros(ancien)}/${u}` : null,
      nouveau_prix: `${euros(nouveau)}/${u}`,
      variation: hausse ? pct(variation) : null,
      impact_mensuel: hausse ? euros(Math.round(impact), 0) : null,
      quantite_mois: `${String(r1(qte30)).replace('.', ',')} ${u}`,
      date_facture: dateFr(doc.date_document),
      date_ancien_prix: hausse ? dateFr(avant.date_document) : null,
      prix_moins_cher: prixMoinsCher !== null ? `${euros(prixMoinsCher)}/${u}` : null,
      date_prix_moins_cher: moinsCher ? dateFr(moinsCher.date_document) : null,
      ecart: ecart !== null ? pct(ecart) : null,
      economie_mensuelle: gain !== null ? euros(Math.round(gain), 0) : null,
    },
  });
}
return alertes.length ? [{ json: { alertes } }] : [];
