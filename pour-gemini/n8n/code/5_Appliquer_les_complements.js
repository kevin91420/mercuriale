// 5 · Applique ce que le patron a complété au checkpoint 1 (ex. « Oeufs entiers liquides = 10 L »).
// Recalcule le prix au kg / L en code. Sans complément, les lignes restent celles de l'étape 4.
const base = $('4 · Normalisation des prix').first().json;
const rep = $('5 · Validé ?').first().json;
const texte = String(rep.body?.complements ?? rep.data?.['Compléter une ligne à vérifier'] ?? '').trim();
const VERS_BASE = { kg: ['kg', 1], g: ['kg', 0.001], l: ['L', 1], litre: ['L', 1], litres: ['L', 1], cl: ['L', 0.01], ml: ['L', 0.001] };
const mots = (s) => new Set(String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m.length > 2));
const arrondi = (n) => Math.round(n * 10000) / 10000;
const douteuses = base.lignes.filter((l) => l.doute);
const appliques = [];
const lignes = base.lignes.map((l) => ({ ...l }));
for (const morceau of texte.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean)) {
  const mm = morceau.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|litres?|cl|ml)\b/i);
  if (!mm) continue;
  const [uBase, coef] = VERS_BASE[mm[2].toLowerCase()];
  const valeur = Number(mm[1].replace(',', '.')) * coef;
  const nom = morceau.split(/[=:]/)[0];
  const M = mots(nom);
  let cible = douteuses.length === 1 && (!/[=:]/.test(morceau) || !M.size) ? douteuses[0] : null;
  if (!cible) cible = douteuses.find((l) => [...mots(l.produit + ' ' + l.libelle_exact)].some((x) => M.has(x)));
  if (!cible) continue;
  const l = lignes.find((x) => x.libelle_exact === cible.libelle_exact && x.produit === cible.produit);
  const q = Number(l.quantite), n = Number(l.nb_unites_par_colis) || 1, mt = Number(l.montant_ht), pu = Number(l.prix_unitaire_ht);
  const prix = q > 0 && Number.isFinite(mt) ? mt / (q * valeur * n) : pu / (valeur * n);
  Object.assign(l, { poids_ou_volume_unitaire: valeur, unite_contenance: uBase, unite_base: uBase, quantite_base: q > 0 ? arrondi(q * valeur * n) : null, prix_par_unite_base: arrondi(prix), doute: false, motif_doute: `complété par le patron : ${morceau}` });
  appliques.push(l.produit);
}
const commun = { fournisseur: base.fournisseur, numero_document: base.numero_document, date_document: base.date_document };
const lignesAEnregistrer = base.lignes_a_enregistrer.map((e, i) => {
  const l = lignes[i];
  if (!appliques.includes(l.produit)) return e;
  return base.type_document === 'facture'
    ? { ...commun, ...l }
    : { ...e, unite_base: l.unite_base, prix_par_unite_base: l.prix_par_unite_base, doute: false, motif_doute: l.motif_doute };
});
return [{ json: { ...base, lignes, lignes_a_enregistrer: lignesAEnregistrer, nb_doutes: lignes.filter((l) => l.doute).length, complements: appliques } }];
