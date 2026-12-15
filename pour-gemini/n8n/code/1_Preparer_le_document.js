// 1 · Prépare le document envoyé : type, fournisseur saisi, fichier, format.
// Entrées possibles : le formulaire n8n, l'écran Scanner de la mini-app, ou le circuit e-mail automatique (via la même route que l'app).
const viaFormulaire = $('1 · Import du document').isExecuted;
const source = viaFormulaire ? $('1 · Import du document').first() : $('App · Envoi de document (POST)').first();
const f = viaFormulaire ? source.json : (source.json.body ?? {});
const pick = (...keys) => { for (const k of keys) if (f[k] !== undefined && f[k] !== null && f[k] !== '') return f[k]; return ''; };
const bin = source.binary ?? {};
const cle = Object.keys(bin)[0];
if (!cle) throw new Error('Aucun fichier reçu.');
const fichier = bin[cle];
const typeSaisi = String(pick('Type', 'type') || 'Facture');
return [{
  json: {
    type_document: typeSaisi.toLowerCase().startsWith('facture') ? 'facture' : 'mercuriale',
    type_saisi: typeSaisi,
    fournisseur_saisi: String(pick('Fournisseur', 'fournisseur')).trim().slice(0, 120),
    mime: fichier.mimeType ?? '',
    nom_fichier: fichier.fileName ?? '',
    source: viaFormulaire ? 'formulaire' : pick('source') === 'email' ? 'email' : 'app',
    tentative: 1,
  },
  binary: { document: fichier },
}];
