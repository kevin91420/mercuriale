// 3 · Contrôle du JSON renvoyé par Gemini (aucun calcul ici)
const envoi = $('1 · Préparer le document').first();
const tentative = $runIndex + 1;
// Récupère le texte produit par Gemini, quelle que soit la forme de la réponse
const textes = [];
const collecter = (v) => {
  if (typeof v === 'string') textes.push(v);
  else if (Array.isArray(v)) v.forEach(collecter);
  else if (v && typeof v === 'object') Object.values(v).forEach(collecter);
};
collecter($json);
const brut = textes.filter((t) => t.includes('{')).sort((a, b) => b.length - a.length)[0] ?? '';
let extraction = null;
let erreur = '';
try {
  const sansBalises = brut.replace(/```(?:json)?/gi, '');
  const debut = sansBalises.indexOf('{');
  const fin = sansBalises.lastIndexOf('}');
  extraction = JSON.parse(sansBalises.slice(debut, fin + 1));
  if (!Array.isArray(extraction.lignes) || extraction.lignes.length === 0) {
    erreur = 'Aucune ligne de produit trouvée.';
    extraction = null;
  }
} catch (e) {
  erreur = 'Réponse illisible : ' + (brut ? brut.slice(0, 200) : 'vide');
}
return [{
  json: { ...envoi.json, json_valide: extraction !== null, tentative, erreur, extraction },
  binary: envoi.binary,
}];
