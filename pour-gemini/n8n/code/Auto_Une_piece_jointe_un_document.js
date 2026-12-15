// Auto · Chaque pièce jointe (PDF ou image) d'un e-mail de tarif devient un document Mercuriale.
// Envoyé ensuite au même circuit que l'app : lecture, validation dans l'app, enregistrement.
const sortie = [];
for (const item of $input.all()) {
  const sujet = String(item.json.subject ?? '');
  const type = /facture/i.test(sujet) ? 'Facture' : 'Mercuriale, catalogue ou devis';
  for (const b of Object.values(item.binary ?? {})) {
    if (!/^(application\/pdf|image\/)/.test(b.mimeType || '')) continue;
    sortie.push({ json: { type, sujet, expediteur: item.json.from?.text ?? '' }, binary: { document: b } });
  }
}
return sortie;
