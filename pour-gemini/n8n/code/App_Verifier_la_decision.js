// App · Vérifie la décision envoyée par la mini-app avant de l'enregistrer
const corps = $json.body ?? {};
const choix = String(corps.choix ?? '').trim();
const alerteId = Number(corps.alerte_id);
const CHOIX = ['Négocier', 'Changer de fournisseur', 'Garder'];
if (!CHOIX.includes(choix)) throw new Error('Choix inconnu : ' + choix);
if (!Number.isInteger(alerteId) || alerteId <= 0) throw new Error('Alerte inconnue');
return [{ json: { alerte_id: alerteId, choix, produit: String(corps.produit ?? '').slice(0, 120), fournisseur: String(corps.fournisseur ?? '').slice(0, 120) } }];
