// 4 · Prépare l'e-mail de validation (checkpoint 1), à la charte Mercuriale.
// Mise en forme seulement : les chiffres viennent de l'étape 4.
const d = $json;
const C = { encre: '#17171C', farine: '#F4F3EF', beurre: '#FFC93C', framboise: '#E5386D', framboiseClair: '#FDE8EF', gris: '#6B6B73', grisClair: '#9A9AA2' };
const POLICE = "font-family:Figtree,'Helvetica Neue',Helvetica,Arial,sans-serif;";
const MONO = "font-family:'DM Mono',Menlo,Consolas,monospace;";
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const eur = (n) => Number(n).toFixed(2).replace('.', ',') + ' €';
const eurRond = (n) => Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const unite = { kg: 'kg', L: 'L', unite: 'unité' };
const dateFr = (s) => String(s ?? '').slice(0, 10).split('-').reverse().join('/');
const nb = (n) => String(n).replace('.', ',');

const totalHT = d.lignes.reduce((s, l) => s + (Number(l.montant_ht) || 0), 0);
const typeTxt = d.type_document === 'facture' ? 'Facture' : 'Mercuriale';
const lignes = d.lignes.map((l) => {
  const fond = l.doute ? C.framboiseClair : C.farine;
  const prix = l.prix_par_unite_base !== null && l.prix_par_unite_base !== undefined
    ? `<span style="font-size:17px;font-weight:700;color:${C.encre}">${eur(l.prix_par_unite_base)}</span><span style="font-size:12px;color:${C.gris}">/${unite[l.unite_base] ?? l.unite_base}</span>`
    : `<span style="font-size:12px;font-weight:700;color:${C.framboise}">à compléter</span>`;
  const detail = l.quantite !== null && l.prix_unitaire_ht !== null ? ` · ${nb(l.quantite)} × ${eur(l.prix_unitaire_ht)}` : '';
  const doute = l.doute ? `<br><span style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:${C.framboise}">À vérifier : ${esc(l.motif_doute)}</span>` : '';
  return `<tr><td style="padding:12px 14px;background:${fond};border-radius:14px 0 0 14px;text-align:left;vertical-align:top"><span style="font-size:15px;font-weight:700;color:${C.encre}">${esc(l.produit)}</span><br><span style="${MONO}font-size:11px;color:${C.grisClair}">${esc(l.libelle_exact)}${detail}</span>${doute}</td><td style="padding:12px 14px;background:${fond};border-radius:0 14px 14px 0;text-align:right;vertical-align:top;white-space:nowrap">${prix}</td></tr><tr><td colspan="2" style="height:6px;line-height:6px;font-size:1px">&nbsp;</td></tr>`;
}).join('');

const statut = d.nb_doutes
  ? `<span style="display:inline-block;padding:4px 10px;border-radius:99px;background:${C.framboiseClair};color:${C.framboise};font-size:12px;font-weight:700">${d.nb_doutes} ligne${d.nb_doutes > 1 ? 's' : ''} à vérifier</span>`
  : `<span style="display:inline-block;padding:4px 10px;border-radius:99px;background:#E3F6EC;color:#1E8A57;font-size:12px;font-weight:700">Tout est lisible</span>`;

const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${POLICE}text-align:left;color:${C.encre};border-collapse:separate">`
  + `<tr><td colspan="2" style="padding-bottom:14px"><span style="display:inline-block;padding:5px 10px;border-radius:8px;background:${C.beurre};color:${C.encre};font-size:11px;font-weight:800;letter-spacing:1px">MERCURIALE</span><span style="font-size:12px;color:${C.gris};padding-left:8px">Lecture à valider</span></td></tr>`
  + `<tr><td colspan="2" style="font-size:24px;font-weight:800;line-height:1.2;color:${C.encre}">J'ai lu ${d.nb_lignes} ligne${d.nb_lignes > 1 ? 's' : ''}.</td></tr>`
  + `<tr><td colspan="2" style="padding:8px 0 16px">${statut}</td></tr>`
  + `<tr><td colspan="2" style="padding:12px 14px;border:1px solid #E6E4DE;border-radius:14px;font-size:13px;color:${C.gris};line-height:1.6"><b style="color:${C.encre};font-size:14px">${esc(d.fournisseur)}</b><br>${typeTxt}${d.numero_document ? ' n° ' + esc(d.numero_document) : ''} · ${dateFr(d.date_document)}${totalHT ? ` · Total HT ${eurRond(totalHT)}` : ''}</td></tr>`
  + `<tr><td colspan="2" style="height:12px;line-height:12px;font-size:1px">&nbsp;</td></tr>`
  + lignes
  + (d.nb_doutes ? `<tr><td colspan="2" style="padding:12px 14px;background:#EDEFFE;border-radius:14px;font-size:13px;line-height:1.55;color:${C.encre}"><b style="color:#4A5CF0">Une info manque ?</b><br>Cliquez sur « Répondre », puis écrivez-la dans le champ prévu. Exemple : <i>${esc((d.lignes.find((l) => l.doute) || {}).produit || 'Oeufs entiers liquides')} = 10 L</i>. Mercuriale recalcule le prix au kilo ou au litre.</td></tr><tr><td colspan="2" style="height:8px;line-height:8px;font-size:1px">&nbsp;</td></tr>` : '')
  + `<tr><td colspan="2" style="padding-top:10px;font-size:13px;color:${C.gris};text-align:center">Rien n'est enregistré sans votre validation.</td></tr>`
  + `</table>`;

const sujet = `À valider · ${d.fournisseur}${d.numero_document ? ' n° ' + d.numero_document : ''} du ${dateFr(d.date_document)} · ${d.nb_lignes} ligne${d.nb_lignes > 1 ? 's' : ''}${d.nb_doutes ? `, ${d.nb_doutes} à vérifier` : ''}`;
return [{ json: { ...d, sujet_validation: sujet, html_validation: html } }];
