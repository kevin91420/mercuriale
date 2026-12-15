// 10 · Totaux de la semaine (calculs en code, jamais par l'IA)
const alertes = $('10 · Hausses de la semaine').all().map((i) => i.json).filter((a) => a && a.produit);
const decisions = $('10 · Décisions de la semaine').all().map((i) => i.json).filter((d) => d && d.choix);
const euros = (n) => Math.round(n).toLocaleString('fr-FR') + ' €';
const hausseMensuelle = alertes.reduce((s, a) => s + Math.max(0, Number(a.impact_mensuel) || 0), 0);
const economiesPossibles = alertes.reduce((s, a) => s + Math.max(0, Number(a.economie_mensuelle) || 0), 0);
const parChoix = { 'Négocier': 0, 'Changer de fournisseur': 0, 'Garder': 0 };
decisions.forEach((d) => { parChoix[d.choix] = (parChoix[d.choix] ?? 0) + 1; });
const decide = new Set(decisions.map((d) => d.alerte_id));
const enAttente = alertes.filter((a) => !decide.has(a.id));
const lignes = alertes
  .sort((a, b) => (Number(b.impact_mensuel) || 0) - (Number(a.impact_mensuel) || 0))
  .map((a) => ({ produit: a.produit, fournisseur: a.fournisseur, alerte: a.alerte, impact: a.impact_mensuel !== null ? euros(a.impact_mensuel) : '—', decision: decisions.find((d) => d.alerte_id === a.id)?.choix ?? 'en attente' }));
return [{
  json: {
    semaine_du: $now.minus({ days: 7 }).toFormat('dd/MM/yyyy'),
    nb_alertes: alertes.length,
    hausse_mensuelle_txt: euros(hausseMensuelle),
    economies_possibles_txt: euros(economiesPossibles),
    nb_negocier: parChoix['Négocier'],
    nb_changer: parChoix['Changer de fournisseur'],
    nb_garder: parChoix['Garder'],
    nb_en_attente: enAttente.length,
    lignes,
  },
}];
