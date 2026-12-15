// 8 · Vérifie la rédaction de Gemini : aucun chiffre ne doit être inventé ou modifié.
// Si un texte contient un chiffre qui n'est pas dans les calculs, on le remplace par un texte modèle.
const alertes = $('7 · Calcul des variations').first().json.alertes;
const textes = [];
const collecter = (v) => {
  if (typeof v === 'string') textes.push(v);
  else if (Array.isArray(v)) v.forEach(collecter);
  else if (v && typeof v === 'object') Object.values(v).forEach(collecter);
};
collecter($json);
let redaction = [];
try {
  const brut = textes.filter((t) => t.includes('[') || t.includes('{')).sort((a, b) => b.length - a.length)[0] ?? '';
  const propre = brut.replace(/```(?:json)?/gi, '');
  const parse = JSON.parse(propre.slice(Math.min(...['[', '{'].map((c) => (propre.indexOf(c) + 1 || Infinity) - 1)), Math.max(propre.lastIndexOf(']'), propre.lastIndexOf('}')) + 1));
  redaction = Array.isArray(parse) ? parse : parse.alertes ?? [parse];
} catch (e) {
  redaction = [];
}

const nombres = (s) => (String(s ?? '').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => String(Number(x.replace(',', '.'))));
const valeurs = (a) => {
  const ok = new Set();
  const ajouter = (v) => { if (v === null || v === undefined) return; nombres(String(v)).forEach((n) => ok.add(n)); if (typeof v === 'number') ok.add(String(v)); };
  Object.values(a).forEach((v) => (typeof v === 'object' && v ? Object.values(v).forEach(ajouter) : ajouter(v)));
  ['3', '30', '82', '35', '65', '45', '55'].forEach((n) => ok.add(n)); // pourcentages de matière grasse, T65, etc.
  nombres(a.produit + ' ' + a.libelle_exact + ' ' + a.fournisseur).forEach((n) => ok.add(n));
  return ok;
};
const fiable = (texte, ok) => nombres(texte).every((n) => ok.has(n));
// Signature : le nom de la boulangerie (réglage), jamais « La boulangerie »
const NOM = String($('0 · Réglages').first().json.nom_boulangerie || '').trim();
const signer = (m) => {
  if (!NOM) return m;
  const t = String(m).replace(/\s*(?:La|Votre) boulangerie\.?\s*$/i, '').trimEnd();
  return t.includes(NOM) ? t : `${t}\n${NOM}`;
};

return alertes.map((a) => {
  const t = a.textes;
  const r = redaction.find((x) => Number(x.id) === a.id) ?? {};
  const ok = valeurs(a);
  const modele = {
    alerte: [
      `${a.produit} : ${t.ancien_prix ? `${t.ancien_prix.replace(/\/.*/, '')} → ${t.nouveau_prix}, ${t.variation}` : t.nouveau_prix}`,
      t.impact_mensuel && a.impact_mensuel > 0 ? `${t.impact_mensuel} de plus par mois` : null,
      t.prix_moins_cher && a.ecart_pct > 3 ? `moins cher chez ${a.fournisseur_moins_cher} : ${t.prix_moins_cher} (${t.ecart} d'écart, ${t.economie_mensuelle} par mois)` : null,
    ].filter(Boolean).join(', '),
    sources: [
      `Facture ${a.fournisseur}${a.numero_document ? ' n° ' + a.numero_document : ''} du ${t.date_facture}`,
      t.ancien_prix ? `prix précédent ${t.ancien_prix} le ${t.date_ancien_prix}` : null,
      t.prix_moins_cher ? `${a.fournisseur_moins_cher} ${t.prix_moins_cher} le ${t.date_prix_moins_cher}` : null,
    ].filter(Boolean).join(' · '),
    doutes: 'Même qualité et même conditionnement ? (AOP ou standard, taux de matière grasse, format) À vérifier avant de décider.',
    message_negociation: `Bonjour,\n\nSur votre facture du ${t.date_facture}, le prix de « ${a.libelle_exact} » est passé à ${t.nouveau_prix}${t.ancien_prix ? ` contre ${t.ancien_prix} le ${t.date_ancien_prix}` : ''}. Pouvons-nous en parler pour revenir à un tarif plus proche du précédent ?\n\nMerci d'avance,\nCordialement`,
  };
  const champ = (nom) => (typeof r[nom] === 'string' && r[nom].trim() && fiable(r[nom], ok) ? r[nom].trim() : modele[nom]);
  const verifie = ['alerte', 'sources', 'doutes', 'message_negociation'].every((n) => champ(n) === (r[n] ?? '').trim());
  return {
    json: {
      numero_document: a.numero_document,
      date_document: a.date_document,
      produit: a.produit,
      fournisseur: a.fournisseur,
      unite_base: a.unite_base,
      ancien_prix: a.ancien_prix,
      date_ancien_prix: a.date_ancien_prix,
      nouveau_prix: a.nouveau_prix,
      variation_pct: a.variation_pct,
      quantite_30j: a.quantite_30j,
      impact_mensuel: a.impact_mensuel,
      fournisseur_moins_cher: a.fournisseur_moins_cher,
      prix_moins_cher: a.prix_moins_cher,
      date_prix_moins_cher: a.date_prix_moins_cher,
      ecart_pct: a.ecart_pct,
      economie_mensuelle: a.economie_mensuelle,
      alerte: champ('alerte'),
      sources: champ('sources'),
      doutes: champ('doutes'),
      message_negociation: signer(champ('message_negociation')),
      redaction_ia_conservee: verifie,
    },
  };
});
