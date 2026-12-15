// 5 · Prépare la demande de validation affichée dans l'app (plus d'e-mail).
// L'exécution s'arrête ensuite au nœud « Attendre » jusqu'à la réponse du patron dans l'app.
const d = $('4 · Normalisation des prix').first().json;
const src = $('1 · Préparer le document').first().json;
return [{
  json: {
    genre: 'lecture',
    statut: 'en_attente',
    execution_id: String($execution.id),
    resume_url: $execution.resumeUrl,
    source: src.source || 'app',
    type_document: d.type_document,
    fournisseur: d.fournisseur,
    numero_document: d.numero_document,
    date_document: d.date_document,
    nom_fichier: src.nom_fichier || null,
    nb_lignes: d.nb_lignes,
    nb_doutes: d.nb_doutes + (d.avertissements || []).length,
    message: (d.avertissements || []).join(' ') || null,
    lignes: d.lignes.map((l) => ({
      produit: l.produit, libelle_exact: l.libelle_exact, quantite: l.quantite, prix_unitaire_ht: l.prix_unitaire_ht,
      montant_ht: l.montant_ht, unite_base: l.unite_base, prix_par_unite_base: l.prix_par_unite_base, doute: l.doute, motif_doute: l.motif_doute,
    })),
  },
}];
