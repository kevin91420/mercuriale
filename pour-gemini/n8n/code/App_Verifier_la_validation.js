// App · Vérifie la réponse envoyée par l'app (valider, refuser, ou message vu)
const b = $json.body ?? {};
const id = Number(b.id);
const reponse = String(b.reponse ?? '');
if (!Number.isInteger(id) || id <= 0) throw new Error('Demande inconnue');
if (!['valider', 'refuser', 'vu'].includes(reponse)) throw new Error('Réponse inconnue : ' + reponse);
return [{ json: { id, reponse, complements: String(b.complements ?? '').slice(0, 500) } }];
