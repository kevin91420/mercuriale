// 10 · Mise en forme du rapport : les chiffres viennent du code, le résumé de Gemini
const t = $('10 · Totaux de la semaine').first().json;
const textes = [];
const collecter = (v) => { if (typeof v === 'string') textes.push(v); else if (Array.isArray(v)) v.forEach(collecter); else if (v && typeof v === 'object') Object.values(v).forEach(collecter); };
collecter($json);
const resume = (textes.sort((a, b) => b.length - a.length)[0] ?? '').trim();
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lignes = t.lignes.map((l) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(l.alerte)}</td><td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${esc(l.impact)}/mois</td><td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(l.decision)}</td></tr>`).join('');
const html = `<div style="font-family:Arial,sans-serif;color:#17171C;max-width:600px">
<h2 style="margin:0 0 4px">Mercuriale · votre point du lundi</h2>
<p style="margin:0 0 16px;color:#666">Semaine depuis le ${esc(t.semaine_du)}</p>
<p style="font-size:28px;margin:0"><b>+${esc(t.hausse_mensuelle_txt)}</b> par mois</p>
<p style="margin:4px 0 16px;color:#666">${t.nb_alertes} hausse(s) détectée(s) · ${esc(t.economies_possibles_txt)} d'économies possibles par mois · ${t.nb_en_attente} en attente de décision</p>
<p>${esc(resume).replace(/\n/g, '<br>')}</p>
${t.lignes.length ? `<table style="border-collapse:collapse;width:100%;font-size:14px"><tr><th align="left">Alerte</th><th align="right">Impact</th><th align="left">Décision</th></tr>${lignes}</table>` : ''}
<p style="margin-top:16px;color:#666">Décisions : ${t.nb_negocier} négocier · ${t.nb_changer} changer · ${t.nb_garder} garder.</p>
</div>`;
return [{ json: { sujet: `Mercuriale · +${t.hausse_mensuelle_txt}/mois de hausses cette semaine`, html } }];
