// 4 · Compare la mercuriale reçue avec celles déjà enregistrées (même fournisseur, même date).
// Doublon seulement si TOUS ses prix sont déjà là à l'identique.
const doc = $('4 · Normalisation des prix').first().json;
const deja = $('4 · Chercher une mercuriale identique').all().map((i) => i.json).filter((r) => r && r.libelle_exact);
const nouvelles = doc.lignes_a_enregistrer.filter((l) => l.prix_par_unite_base !== null && l.prix_par_unite_base !== undefined);
const pareil = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const trouve = (l) => deja.some((r) => pareil(r.libelle_exact, l.libelle_exact) && Math.abs(Number(r.prix_par_unite_base) - Number(l.prix_par_unite_base)) < 0.001);
const nb = nouvelles.filter(trouve).length;
return [{ json: { deja_recue: nouvelles.length > 0 && nb === nouvelles.length, nb_lignes_deja: nb } }];
