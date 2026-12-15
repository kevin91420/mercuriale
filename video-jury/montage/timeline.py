# Calcule la timeline : durée de chaque phrase, plans, sous-titres
import json, subprocess, os, re
D = os.path.dirname(os.path.abspath(__file__))
VO = "/Users/kevinaubouin/agent ia boulangerie/video-jury/voix-off/"
TEMPO = 1.05      # voix 3 % plus rapide
GAP = 0.30        # silence après chaque phrase
LEAD = 0.12       # la voix démarre un peu après l'image

TXT = {
1: "Mercuriale, c'est un agent qui surveille les prix des fournisseurs d'une boulangerie.",
2: "Dans une boulangerie, les matières premières, c'est environ 28 % du chiffre d'affaires. Farine, beurre, crème, sucre.",
3: "Le problème : les fournisseurs changent leurs prix souvent, par petites touches, et sur des formats différents. Une plaque de 2 kg, un bidon de 10 L, un sac de 25 kg.",
4: "Pour voir une hausse, il faut tout ramener au kilo et comparer. Personne n'a le temps. Donc les hausses passent inaperçues.",
5: "Exemple de notre jeu de test : le beurre passe de 8,20 € à 9,30 € le kilo. Plus 13 %. Sur 220 kg par mois, ça fait 242 € de plus. Chaque mois.",
6: "À la main, un contrôle de facture prend 45 minutes. Avec Mercuriale, 6 minutes. Près de 2 heures gagnées par semaine. C'est une estimation, qu'on doit encore chronométrer.",
7: "L'agent fait le travail long : lire, recopier, calculer, comparer. Mais il ne décide jamais.",
8: "Rien n'est enregistré sans la patronne. Elle voit ce que l'agent a lu, ligne par ligne. Les lignes douteuses sont en rose, avec la raison. Elle valide, corrige, ou refuse.",
9: "On l'a testé : sur une photo floue, Gemini a lu un faux numéro de facture, sans signaler de doute. La patronne a refusé. Aucun prix n'est entré dans la base.",
10: "Ensuite, c'est elle qui choisit : négocier, changer de fournisseur, ou garder. L'agent ne voit ni la qualité du beurre, ni sa relation avec le fournisseur.",
11: "Et s'il y a un message à envoyer, c'est elle qui l'envoie. Mercuriale n'envoie jamais rien à un fournisseur.",
12: "Le cerveau, c'est un workflow n8n. Gemini lit le document. Tout le reste, c'est du code.",
13: "Le code vérifie que quantité × prix = montant, la contenance, la date. C'est lui qui calcule les prix au kilo et les hausses. L'IA ne calcule rien.",
14: "Gemini rédige l'alerte. Mais si elle contient un chiffre qui n'existe pas dans nos calculs, le texte est remplacé.",
15: "Les erreurs sont prévues. Un document illisible : deux essais, puis un message clair. Une facture envoyée deux fois : bloquée. Un double clic sur Valider : la deuxième réponse est refusée.",
16: "On a testé chaque cas, et chaque résultat a son numéro d'exécution comme preuve. Une limite, quand même : une autre équipe a refait le projet, et chez elle, plusieurs factures ont échoué à la lecture. On cherche encore la cause.",
17: "On a choisi des outils gratuits. Gemini Flash, le modèle le plus léger, avec les crédits inclus dans n8n. Supabase et Vercel en version gratuite. Les prix du marché viennent de l'INSEE, gratuitement, une seule fois par jour.",
18: "Le modèle ne sert qu'à lire et à rédiger. Et tout le projet se refait à partir d'une notice : l'export du workflow, sans aucun secret, et un jeu de 13 documents de test.",
19: "Pour la patronne, Mercuriale, c'est une app sur son téléphone. Rien à installer. Trois onglets.",
20: "Le matin, elle ouvre Aujourd'hui : ce qui attend sa validation, et les hausses. En une ligne : ce qui a monté, de combien, et combien ça coûte par mois.",
21: "Pas de tableau à lire. Pas de jargon. Elle prend la photo, elle vérifie, elle décide.",
22: "On a tout documenté : ce qu'on a testé, ce qui marche, et ce qui ne marche pas encore. Les factures du test sont fictives. La photo de la facture part chez Google pour la lecture : il faudra le dire au boulanger. Et le jeu de test est trop propre, on l'a écrit nous-mêmes : il faut maintenant tester sur de vraies factures froissées.",
23: "Mercuriale lit, calcule et prévient. Le boulanger garde la main.",
}

# plans : (type, source, durée ou None = le reste, options)
#   clip = plan IA (+ calque), img = image fixe avec léger zoom, pan = défilement vertical
SHOTS = {
1: [("clip", "1_fournil", None, "o01")],
2: [("clip", "2_factures", 5.0, "o02"), ("img", "s02", None, None)],
3: [("clip", "4_livraison", 5.0, "o03"), ("img", "s03", None, None)],
4: [("img", "s04", None, None)],
5: [("img", "s05", None, None)],
6: [("img", "s06", None, None)],
7: [("clip", "3_photo", 4.2, "o07"), ("img", "s07", None, None)],
8: [("img", "s08", None, None)],
9: [("img", "s09", None, None)],
10: [("img", "s10", None, None)],
11: [("img", "s11", None, None)],
12: [("pan", "wf_pan", None, "o12")],
13: [("img", "s13", None, None)],
14: [("img", "wf_n8", None, "o14")],
15: [("img", "s15", None, None)],
16: [("img", "s16", None, None)],
17: [("img", "s17", None, None)],
18: [("img", "s18", None, None)],
19: [("img", "s19", None, None)],
20: [("img", "s20", None, None)],
21: [("clip", "5_telephone", None, "o21")],
22: [("img", "s22a", 6.2, None), ("img", "s22b", None, None)],
23: [("clip", "6_boutique", None, "o23")],
}
TAIL = 1.6  # le titre de fin reste un peu après la dernière phrase

def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).strip())

def chunks(t, maxc=86):
    # coupe en phrases, puis regroupe en morceaux de 2 lignes maximum
    parts = re.split(r"(?<=[.:?!])\s+", t)
    out, cur = [], ""
    for p in parts:
        while len(p) > maxc:  # phrase trop longue : coupe à la virgule la plus proche du milieu
            cut = p.rfind(", ", 0, maxc)
            if cut < 25: cut = p.rfind(" ", 0, maxc)
            out.append((cur + " " + p[:cut + 1]).strip() if cur else p[:cut + 1].strip()); cur = ""
            p = p[cut + 1:].strip()
        if cur and len(cur) + 1 + len(p) > maxc:
            out.append(cur); cur = p
        else:
            cur = (cur + " " + p).strip()
    if cur: out.append(cur)
    return out

beats, subs, t = [], [], 0.0
for k in range(1, 24):
    v = dur(VO + f"vo{k:02d}.mp3") / TEMPO
    bd = LEAD + v + GAP + (TAIL if k == 23 else 0)
    shots, rest = [], bd
    fixed = sum(s[2] for s in SHOTS[k] if s[2])
    for typ, src, d, ov in SHOTS[k]:
        d = d if d else bd - fixed
        shots.append({"type": typ, "src": src, "dur": round(d, 3), "ov": ov})
    beats.append({"k": k, "start": round(t, 3), "dur": round(bd, 3), "vo": f"vo{k:02d}.mp3", "vo_dur": round(v, 3), "shots": shots})
    cs = chunks(TXT[k]); tot = sum(len(c) for c in cs); a = t + LEAD
    for c in cs:
        d = v * len(c) / tot
        subs.append({"t": c, "a": round(a, 3), "b": round(a + d - 0.04, 3)}); a += d
    t += bd

json.dump(beats, open(D + "/timeline.json", "w"), ensure_ascii=False, indent=1)
json.dump(subs, open(D + "/subs.json", "w"), ensure_ascii=False, indent=1)
print("durée totale %.1f s (%d:%02d), %d sous-titres" % (t, int(t // 60), int(t % 60), len(subs)))
for s in subs[:6]: print(s)
print(max(len(s["t"]) for s in subs))
