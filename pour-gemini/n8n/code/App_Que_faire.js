// App · Décide quoi faire : relancer la lecture en attente, marquer un message comme vu, ou refuser (déjà traité)
const req = $('App · Vérifier la validation').first().json;
const row = $json ?? {};
let action = 'inconnue';
if (row.id) action = req.reponse === 'vu' ? 'vu' : row.statut === 'en_attente' ? 'reprendre' : 'deja';
return [{ json: {
  action, id: req.id, reponse: req.reponse, complements: req.complements, resume_url: row.resume_url || null,
  statut: req.reponse === 'valider' ? 'validee' : req.reponse === 'refuser' ? 'refusee' : 'vue',
  statut_actuel: row.statut || null,
} }];
