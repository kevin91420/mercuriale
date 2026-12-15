# Génère toutes les images du film (slides opaques, calques transparents pour les plans IA, sous-titres)
import asyncio, os, json, html
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__))
A = "file://" + D + "/assets/"
os.makedirs(D + "/out", exist_ok=True)

SECTIONS = ["Valeur business et temps gagné", "Jugement humain dès la conception", "Conception et fiabilité",
            "Frugalité et accessibilité", "Expérience utilisateur", "Documentation et IA responsable"]

CSS = """
:root{--farine:#F4F3EF;--encre:#17171C;--beurre:#FFC93C;--beurre-c:#FFF1C7;--fr:#B81D51;--fr-c:#FCE4EC;--pi:#12704A;--pi-c:#DDF3E8;--my:#4A5CF0;--my-c:#E6E9FE;--gris:#6B6A73;}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;font-family:Figtree,sans-serif;color:var(--encre);position:relative}
body.plein{background:var(--farine)}
body.vide{background:transparent}
.bt{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.02em}
.mono{font-family:'DM Mono',monospace}
.prog{position:absolute;left:0;right:0;top:0;height:10px;display:flex;gap:6px;padding:0}
.prog i{flex:1;background:rgba(23,23,28,.12)}
.prog i.fait{background:var(--encre)} .prog i.ici{background:var(--beurre)}
body.vide .prog i{background:rgba(255,255,255,.28)} body.vide .prog i.fait{background:#fff} body.vide .prog i.ici{background:var(--beurre)}
.tete{position:absolute;left:72px;right:72px;top:44px;display:flex;align-items:center;justify-content:space-between}
.marque{display:flex;align-items:center;gap:14px;font-family:'Bricolage Grotesque';font-weight:700;font-size:32px}
.logo{width:40px;height:40px;border-radius:11px;background:var(--beurre);display:inline-block}
.chip{font-weight:700;font-size:24px;padding:10px 20px;border-radius:999px;background:var(--encre);color:#fff}
.chip b{color:var(--beurre);margin-right:8px}
body.vide .marque{color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.zone{position:absolute;left:72px;right:72px;top:130px;bottom:150px}
.phone{border-radius:58px;border:14px solid var(--encre);overflow:hidden;background:#fff;box-shadow:0 40px 80px rgba(23,23,28,.22),0 8px 20px rgba(23,23,28,.12);background-size:100% auto;background-position:top center;background-repeat:no-repeat}
.carte{background:#fff;border-radius:28px;padding:30px 36px;box-shadow:0 10px 30px rgba(23,23,28,.07)}
.pill{display:inline-block;padding:8px 18px;border-radius:999px;font-weight:700}
.note{color:var(--gris);font-size:24px}
.papier{background:#fff;box-shadow:0 30px 60px rgba(23,23,28,.18);border-radius:6px}
"""

FONTS = '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">'

def page(body, sec, vide=False, extra=""):
    prog = ""
    if sec:
        prog = '<div class="prog">' + "".join(
            f'<i class="{"ici" if k+1==sec else ("fait" if k+1<sec else "")}"></i>' for k in range(6)) + "</div>"
    tete = ""
    if sec is not None:
        chip = f'<span class="chip"><b>{sec}</b>{SECTIONS[sec-1]}</span>' if sec else ""
        tete = f'<div class="tete"><span class="marque"><span class="logo"></span>Mercuriale</span>{chip}</div>'
    return f'<!doctype html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}{extra}</style></head><body class="{"vide" if vide else "plein"}">{prog}{tete}{body}</body></html>'

def ph(img, w, h=None, style=""):
    h = h or int(w * 2532 / 1170)
    return f'<div class="phone" style="width:{w}px;height:{h}px;background-image:url({A}{img});{style}"></div>'

S = {}  # nom -> (html, transparent?)

# ---------- calques sur plans IA ----------
S["o01"] = (page('''<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(23,23,28,.82) 0%,rgba(23,23,28,.35) 55%,rgba(23,23,28,0) 75%)"></div>
<div style="position:absolute;left:110px;top:330px;color:#fff">
<div style="display:flex;align-items:center;gap:26px"><span class="logo" style="width:84px;height:84px;border-radius:22px"></span><span class="bt" style="font-size:150px;font-weight:800;line-height:1">Mercuriale</span></div>
<div style="font-size:46px;font-weight:600;margin-top:34px;max-width:900px;line-height:1.25">L'agent qui surveille les prix des fournisseurs d'une boulangerie.</div>
<div style="font-size:26px;margin-top:30px;opacity:.8">Kevin · Corto · Evan · Faly — HETIC « AI Agents for Founders »</div></div>''', None, True), True)

def bandeau_haut(sec, titre=None):
    t = f'<div style="position:absolute;left:72px;bottom:190px;color:#fff;font-size:64px;font-weight:800;max-width:1100px;line-height:1.1;text-shadow:0 4px 30px rgba(0,0,0,.6)" class="bt">{titre}</div>' if titre else ""
    return page('<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,23,28,.55) 0%,rgba(23,23,28,0) 22%,rgba(23,23,28,0) 55%,rgba(23,23,28,.6) 100%)"></div>' + t, sec, True)

S["o02"] = (bandeau_haut(1, "Farine, beurre, crème, sucre…"), True)
S["o03"] = (bandeau_haut(1, "Des formats tous différents"), True)
S["o07"] = (bandeau_haut(2, "L'agent fait le travail long.<br>Il ne décide jamais."), True)
S["o21"] = (bandeau_haut(5, "Photo → vérifier → décider"), True)
S["o23"] = (page('''<div style="position:absolute;inset:0;background:rgba(23,23,28,.6)"></div>
<div style="position:absolute;left:0;right:0;top:300px;text-align:center;color:#fff">
<div style="display:inline-flex;align-items:center;gap:24px"><span class="logo" style="width:76px;height:76px;border-radius:20px"></span><span class="bt" style="font-size:130px;font-weight:800">Mercuriale</span></div>
<div class="bt" style="font-size:64px;font-weight:700;margin-top:26px">L'agent lit. <span style="color:var(--beurre)">Le patron décide.</span></div>
<div style="font-size:30px;margin-top:40px;opacity:.9">Kevin · Corto · Evan · Faly — HETIC « AI Agents for Founders »</div>
<div style="font-size:22px;margin-top:22px;opacity:.7">Plans d'ambiance générés par IA (Higgsfield). Les écrans de l'app et de n8n sont réels.</div></div>''', None, True), True)

# ---------- slides ----------
S["s02"] = (page('''<div class="zone" style="display:flex;align-items:center;gap:90px">
<div><div class="bt" style="font-size:330px;font-weight:800;line-height:.9">28<span style="font-size:200px"> %</span></div>
<div style="height:26px;background:var(--beurre);width:620px;margin-top:-50px;border-radius:6px;position:relative;z-index:-1"></div></div>
<div style="max-width:760px"><div style="font-size:52px;font-weight:700;line-height:1.2">du chiffre d'affaires d'une boulangerie part en matières premières.</div>
<div style="display:flex;gap:14px;margin-top:40px;flex-wrap:wrap;font-size:30px">
<span class="pill" style="background:var(--beurre-c)">Farine 46 %</span><span class="pill" style="background:var(--my-c)">Beurre, lait, œufs, sucre ≈ 30 %</span></div>
<div class="note" style="margin-top:36px">des achats alimentaires · étude FranceAgriMer 2022</div></div></div>''', 1), False)

S["s03"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:80px">
<div class="papier" style="width:640px;height:800px;background:url({A}t01.png) top/100% auto no-repeat #fff"></div>
<div style="flex:1"><div class="bt" style="font-size:60px;font-weight:800;line-height:1.1;margin-bottom:40px">Une facture, trois formats.</div>
<div style="display:flex;flex-direction:column;gap:22px;font-size:38px">
<div class="carte" style="display:flex;justify-content:space-between"><span>Beurre · <b>plaque de 2 kg</b></span><span class="mono">16,40 €</span></div>
<div class="carte" style="display:flex;justify-content:space-between"><span>Farine · <b>sac de 25 kg</b></span><span class="mono">20,25 €</span></div>
<div class="carte" style="display:flex;justify-content:space-between"><span>Œufs · <b>bidon de 10 L</b></span><span class="mono">17,00 €</span></div></div>
<div class="note" style="margin-top:30px">Facture T01 du jeu de test (fictive)</div></div></div>''', 1), False)

S["s04"] = (page('''<div class="zone" style="display:flex;flex-direction:column;justify-content:center;gap:26px">
<div class="bt" style="font-size:64px;font-weight:800;margin-bottom:16px">Pour comparer, il faut tout ramener au kilo.</div>
<div class="mono" style="font-size:48px;display:flex;flex-direction:column;gap:18px">
<div>16,40 € ÷ 2 kg &nbsp;= <b style="background:var(--beurre);padding:0 12px">8,20 €/kg</b></div>
<div>20,25 € ÷ 25 kg = <b style="background:var(--beurre);padding:0 12px">0,81 €/kg</b></div>
<div>17,00 € ÷ 10 L &nbsp;= <b style="background:var(--beurre);padding:0 12px">1,70 €/L</b></div></div>
<div style="font-size:40px;margin-top:30px">… pour chaque produit, chaque facture, chaque fournisseur.</div>
<div class="bt" style="font-size:72px;font-weight:800;color:var(--fr)">Personne n'a le temps.</div></div>''', 1), False)

S["s05"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:110px;padding-left:60px">
{ph("ph_beurre.png",380)}
<div><div class="note" style="font-size:28px;font-weight:600">Beurre de tourage 82 % · Grossiste Leduc</div>
<div class="bt" style="font-size:110px;font-weight:800;line-height:1.05;margin-top:10px">8,20 → 9,30 €<span style="font-size:60px">/kg</span></div>
<span class="pill" style="background:var(--fr-c);color:var(--fr);font-size:44px;margin-top:20px">+13,4 %</span>
<div class="bt" style="font-size:150px;font-weight:800;line-height:1;margin-top:40px;color:var(--fr)">+242 €<span style="font-size:60px;color:var(--encre)"> par mois</span></div>
<div class="note" style="margin-top:14px">sur 220 kg achetés en 30 jours · résultat réel de notre test, dans l'app</div></div></div>''', 1), False)

S["s06"] = (page('''<div class="zone" style="display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
<div class="note" style="font-size:34px;font-weight:600">Un contrôle de facture</div>
<div style="display:flex;align-items:center;gap:60px;margin-top:20px">
<div class="bt" style="font-size:180px;font-weight:800;color:#B9B7B0;text-decoration:line-through;text-decoration-thickness:12px">45 min</div>
<div class="bt" style="font-size:120px;font-weight:800">→</div>
<div class="bt" style="font-size:230px;font-weight:800;background:var(--beurre);padding:0 40px;border-radius:30px">6 min</div></div>
<div style="font-size:46px;font-weight:700;margin-top:50px">≈ 2 h gagnées par semaine (3 contrôles)</div>
<span class="pill" style="background:var(--my-c);color:var(--my);font-size:28px;margin-top:30px">Estimation · encore à chronométrer chez de vrais boulangers</span></div>''', 1), False)

S["s07"] = (page('''<div class="zone" style="display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">
<div class="carte" style="padding:50px"><div class="note" style="font-weight:700;font-size:28px">L'AGENT</div>
<div class="bt" style="font-size:66px;font-weight:800;line-height:1.25;margin-top:16px">Lit<br>Recopie<br>Calcule<br>Compare<br>Rédige</div></div>
<div class="carte" style="padding:50px;background:var(--encre);color:#fff"><div style="font-weight:700;font-size:28px;color:var(--beurre)">LA PATRONNE</div>
<div class="bt" style="font-size:66px;font-weight:800;line-height:1.25;margin-top:16px">Valide<br>Décide<br>Envoie</div>
<div style="font-size:30px;margin-top:26px;opacity:.85">Sans elle : aucun prix enregistré,<br>aucun message envoyé.</div></div></div>''', 2), False)

S["s08"] = (page(f'''<div class="zone" style="display:flex;align-items:center;justify-content:center;gap:120px">
<div style="text-align:center">{ph("valider_t01.png",380,790,"background-size:100% auto")}<div style="font-size:30px;font-weight:700;margin-top:24px;color:var(--fr)">Ligne douteuse : en rose, avec la raison</div></div>
<div style="text-align:center">{ph("ph_valider_t08.png",380,790)}<div style="font-size:30px;font-weight:700;margin-top:24px">Tout est lisible : elle vérifie</div></div>
<div><div class="bt" style="font-size:70px;font-weight:800;line-height:1.3">Valider<br>Corriger<br><span style="color:var(--fr)">Refuser</span></div>
<div class="note" style="margin-top:20px;max-width:420px">« Rien n'est enregistré sans votre validation. »</div></div></div>''', 2), False)

S["s09"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:70px">
<div class="papier" style="width:560px;height:700px;background:url({A}t09.png) top/100% auto no-repeat #fff;transform:rotate(-3deg)"></div>
<div style="flex:1;display:flex;flex-direction:column;gap:18px;font-size:0">
<div class="carte" style="border-left:12px solid var(--fr);padding:22px 32px"><div style="font-size:26px;font-weight:700;color:var(--fr)">EXÉC. 174 · PHOTO FLOUE</div>
<div style="font-size:32px;font-weight:600;margin-top:6px;line-height:1.3">Gemini lit <span class="mono">F-2024-1252</span> au lieu de <span class="mono">F-2026-1252</span>, sans signaler de doute.</div></div>
<div class="carte" style="border-left:12px solid var(--pi);padding:22px 32px"><div style="font-size:26px;font-weight:700;color:var(--pi)">EXÉC. 177 · LA PATRONNE REFUSE</div>
<div style="font-size:32px;font-weight:600;margin-top:6px">Aucun prix n'entre dans la base.</div></div>
<div style="background:#1d1d1f;border-radius:20px;padding:16px"><img src="{A}trace266.png" style="width:100%;max-height:330px;object-fit:contain;display:block;border-radius:10px"></div>
<div class="note" style="font-size:22px">Trace n8n d'un autre refus (exéc. 266) : le chemin finit sur « 5 · Refusé ».</div></div></div>''', 2), False)

S["s10"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:110px;padding-left:60px">
{ph("ph_beurre_bas.png",380)}
<div><div class="bt" style="font-size:66px;font-weight:800;line-height:1.15">Elle choisit.</div>
<div style="display:flex;flex-direction:column;gap:16px;margin-top:30px;font-size:40px;font-weight:700">
<div class="carte" style="background:var(--beurre)">Négocier avec Leduc</div><div class="carte">Passer chez Bocage <span style="color:var(--pi);font-size:28px">209 € de moins par mois</span></div><div class="carte">Garder Leduc</div></div>
<div style="font-size:32px;margin-top:34px;max-width:900px;line-height:1.35"><b>Ce que l'agent ne voit pas :</b> la qualité du beurre (AOP ?), la relation avec le fournisseur, les délais.</div></div></div>''', 2), False)

S["s11"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:110px;padding-left:60px">
{ph("ph_message.png",380)}
<div style="max-width:980px"><div class="bt" style="font-size:84px;font-weight:800;line-height:1.1">Mercuriale n'envoie <span style="color:var(--fr)">jamais</span> rien à un fournisseur.</div>
<div style="font-size:38px;margin-top:40px;line-height:1.35">Elle prépare un message. La patronne le relit, le copie et l'envoie elle-même… si elle le veut.</div></div></div>''', 2), False)

S["s13"] = (page('''<div class="zone" style="display:flex;flex-direction:column;justify-content:center;gap:50px">
<div style="display:grid;grid-template-columns:1fr 70px 1.25fr 70px 1fr;align-items:center">
<div class="carte" style="background:var(--my-c);text-align:center"><div style="font-weight:800;color:var(--my);font-size:28px">GEMINI</div><div class="bt" style="font-size:48px;font-weight:800">lit la facture</div></div>
<div class="bt" style="font-size:60px;text-align:center">→</div>
<div class="carte" style="background:var(--encre);color:#fff;text-align:center"><div style="font-weight:800;color:var(--beurre);font-size:28px">LE CODE</div><div class="bt" style="font-size:48px;font-weight:800">vérifie et calcule</div></div>
<div class="bt" style="font-size:60px;text-align:center">→</div>
<div class="carte" style="background:var(--pi-c);text-align:center"><div style="font-weight:800;color:var(--pi);font-size:28px">SUPABASE</div><div class="bt" style="font-size:48px;font-weight:800">garde les prix</div></div></div>
<div class="carte mono" style="font-size:38px;line-height:1.7;margin:0 120px">
30 × 18,60 € = 558,00 € <b style="color:var(--pi)">✓ montant</b><br>
PLAQ BEUR … <b>2KG</b> → 2 kg <b style="color:var(--pi)">✓ contenance</b><br>
558,00 € ÷ (30 × 2 kg) = <b style="background:var(--beurre);padding:0 10px">9,30 €/kg</b> <b style="color:var(--pi)">← calculé par le code</b></div>
<div class="bt" style="font-size:56px;font-weight:800;text-align:center">L'IA ne calcule rien.</div></div>''', 3), False)

S["s15"] = (page('''<div class="zone" style="display:flex;flex-direction:column;justify-content:center;gap:30px">
<div class="bt" style="font-size:66px;font-weight:800;margin-bottom:10px">Les erreurs sont prévues.</div>
<div class="carte" style="display:flex;gap:30px;align-items:center;font-size:40px"><span class="pill" style="background:var(--my-c);color:var(--my)">Illisible</span><span>2 essais, puis un message clair</span></div>
<div class="carte" style="display:flex;gap:30px;align-items:center;font-size:40px"><span class="pill" style="background:var(--beurre-c)">Envoyée 2 fois</span><span>bloquée : « déjà dans À valider » <span class="note">exéc. 227</span></span></div>
<div class="carte" style="display:flex;gap:30px;align-items:center;font-size:40px"><span class="pill" style="background:var(--fr-c);color:var(--fr)">Double clic</span><span>la 2<sup>e</sup> réponse est refusée <span class="note">exéc. 173, 207</span></span></div></div>''', 3), False)

S["s16"] = (page('''<div class="zone" style="display:grid;grid-template-columns:1.25fr 1fr;gap:50px;align-items:center">
<div class="carte" style="font-size:32px;padding:36px 44px"><div style="font-weight:800;font-size:26px;color:var(--gris);margin-bottom:14px">CE QU'ON A TESTÉ · N° D'EXÉCUTION n8n</div>
<table style="width:100%;border-collapse:collapse;line-height:1.9">
<tr><td>Refuser une lecture</td><td class="mono" style="text-align:right">177 · 183 · 195 · 341</td></tr>
<tr><td>Valider deux fois</td><td class="mono" style="text-align:right">173 · 207</td></tr>
<tr><td>Décider deux fois</td><td class="mono" style="text-align:right">213 · 214 · 215</td></tr>
<tr><td>Fausse clé</td><td class="mono" style="text-align:right">200 · 205 · 308 · 366</td></tr>
<tr><td>Facture en double</td><td class="mono" style="text-align:right">227</td></tr>
<tr><td><b>Hausses crème, sucre, beurre</b></td><td style="text-align:right;color:var(--pi);font-weight:800">justes au centime</td></tr></table></div>
<div class="carte" style="background:var(--fr-c);border-left:14px solid var(--fr);padding:44px"><div style="font-weight:800;color:var(--fr);font-size:28px">UNE LIMITE</div>
<div style="font-size:40px;font-weight:700;line-height:1.3;margin-top:14px">Chez l'équipe qui a refait le projet, plusieurs factures en « lecture impossible ».</div>
<div style="font-size:32px;margin-top:20px">Cause pas encore trouvée.</div></div></div>''', 3), False)

TOOLS = [("n8n", "le workflow", "essai gratuit · ou auto-hébergé"), ("Gemini Flash", "lit et rédige", "modèle léger · crédits n8n"),
         ("Supabase", "la base", "offre gratuite"), ("Vercel", "l'app", "offre gratuite"), ("INSEE + BCE", "prix du marché", "gratuit · 1 fois par jour")]
S["s17"] = (page('<div class="zone" style="display:flex;flex-direction:column;justify-content:center"><div class="bt" style="font-size:66px;font-weight:800;margin-bottom:50px">Que des outils gratuits.</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:24px">' +
    "".join(f'<div class="carte" style="padding:36px 26px;text-align:center"><div class="bt" style="font-size:40px;font-weight:800">{a}</div><div style="font-size:28px;margin-top:8px">{b}</div><div class="pill" style="background:var(--pi-c);color:var(--pi);font-size:22px;margin-top:22px">{c}</div></div>' for a, b, c in TOOLS) +
    '</div><div style="font-size:34px;margin-top:50px;text-align:center">Le modèle ne sert qu\'à <b>lire</b> et à <b>rédiger</b>. Tout le reste, c\'est du code.</div></div>', 4), False)

thumbs = "".join(f'<div class="papier" style="width:150px;height:{170 if i%3 else 150}px;background:url({A}th_{i:02d}.png) top/100% auto no-repeat #fff"></div>' for i in range(10))
S["s18"] = (page(f'''<div class="zone" style="display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:40px;align-items:center">
<div class="carte" style="text-align:center;padding:50px 30px"><div class="bt" style="font-size:90px">📄</div><div class="bt" style="font-size:44px;font-weight:800">Une notice</div><div style="font-size:28px;margin-top:10px">étape par étape</div></div>
<div class="carte" style="text-align:center;padding:50px 30px;background:var(--encre);color:#fff"><div class="bt mono" style="font-size:70px;color:var(--beurre)">{{ }}</div><div class="bt" style="font-size:44px;font-weight:800">L'export n8n</div><div style="font-size:28px;margin-top:10px">114 nœuds · aucun secret</div></div>
<div><div style="display:flex;flex-wrap:wrap;gap:16px">{thumbs}</div><div class="bt" style="font-size:40px;font-weight:800;margin-top:24px">13 documents de test</div><div class="note">avec les résultats attendus au centime</div></div></div>''', 4), False)

S["s19"] = (page(f'''<div class="zone" style="display:flex;align-items:flex-start;justify-content:center;gap:80px;padding-top:10px">
<div style="text-align:center">{ph("ph_aujourdhui.png",330,714)}<div class="bt" style="font-size:36px;font-weight:800;margin-top:20px">Aujourd'hui</div></div>
<div style="text-align:center">{ph("ph_scanner.png",330,714)}<div class="bt" style="font-size:36px;font-weight:800;margin-top:20px">Scanner</div></div>
<div style="text-align:center">{ph("ph_mesprix.png",330,714)}<div class="bt" style="font-size:36px;font-weight:800;margin-top:20px">Mes prix</div></div></div>''', 5), False)

S["s20"] = (page(f'''<div class="zone" style="display:flex;align-items:center;gap:110px;padding-left:60px">
{ph("ph_aujourdhui.png",380)}
<div><div class="bt" style="font-size:72px;font-weight:800;line-height:1.1">En une ligne :</div>
<div style="display:flex;flex-direction:column;gap:20px;margin-top:36px;font-size:44px;font-weight:700">
<div><span class="pill" style="background:var(--beurre)">ce qui a monté</span> &nbsp;beurre de tourage</div>
<div><span class="pill" style="background:var(--fr-c);color:var(--fr)">de combien</span> &nbsp;8,20 → 9,30 €/kg · +13,4 %</div>
<div><span class="pill" style="background:var(--encre);color:#fff">combien par mois</span> &nbsp;+242 €</div></div></div></div>''', 5), False)

S["s22a"] = (page(f'''<div class="zone" style="display:flex;align-items:center;justify-content:center;gap:60px">
{"".join(f'<div style="text-align:center"><div class="papier" style="width:380px;height:537px;background:url({A}pdf{i}-1.png) top/100% auto no-repeat #fff;transform:rotate({r}deg)"></div><div style="font-size:30px;font-weight:700;margin-top:30px">{t}</div></div>' for i, r, t in [(1, -3, "Journal des tests"), (2, 0, "Human Judgment"), (3, 3, "Responsible AI")])}
</div>''', 6), False)

S["s22b"] = (page('''<div class="zone" style="display:flex;flex-direction:column;justify-content:center;gap:28px">
<div class="bt" style="font-size:66px;font-weight:800;margin-bottom:10px">Honnête sur les limites.</div>
<div class="carte" style="font-size:40px;display:flex;gap:26px;align-items:center"><span class="pill" style="background:var(--pi-c);color:var(--pi)">Données</span>Toutes les factures du test sont fictives.</div>
<div class="carte" style="font-size:40px;display:flex;gap:26px;align-items:center"><span class="pill" style="background:var(--my-c);color:var(--my)">Confidentialité</span>La photo part chez Google pour la lecture : à dire au boulanger.</div>
<div class="carte" style="font-size:40px;display:flex;gap:26px;align-items:center"><span class="pill" style="background:var(--fr-c);color:var(--fr)">Biais</span>Jeu de test trop propre, écrit par nous : à tester sur de vraies factures.</div></div>''', 6), False)

# calques sur les vues n8n (fond sombre)
S["o12"] = (page('<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,23,28,.7) 0%,rgba(23,23,28,0) 18%)"></div><div style="position:absolute;right:72px;bottom:190px;background:var(--beurre);color:var(--encre);font-size:36px;font-weight:800;padding:18px 30px;border-radius:20px" class="bt">Le vrai workflow : 114 nœuds</div>', 3, True), True)
S["o14"] = (page('<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,23,28,.7) 0%,rgba(23,23,28,0) 18%)"></div><div style="position:absolute;right:72px;top:150px;background:#fff;color:var(--encre);font-size:34px;font-weight:600;padding:24px 34px;border-radius:22px;max-width:1000px;line-height:1.3"><b class="bt" style="font-size:38px">8 · Vérifier que les chiffres n\'ont pas bougé</b><br>Un chiffre de l\'alerte absent des calculs → le texte est remplacé.</div>', 3, True), True)

# ---------- sous-titres ----------
SUBS = json.load(open(D + "/subs.json"))
def sub_html(t):
    return f'<!doctype html><html><head><meta charset="utf-8">{FONTS}<style>body{{margin:0;width:1920px;height:1080px;background:transparent;font-family:Figtree;position:relative}}div{{position:absolute;left:50%;transform:translateX(-50%);bottom:38px;max-width:1560px;background:rgba(23,23,28,.86);color:#fff;font-size:40px;font-weight:600;line-height:1.3;padding:14px 30px;border-radius:16px;text-align:center}}</style></head><body><div>{html.escape(t)}</div></body></html>'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        for name, (h, transp) in S.items():
            open(D + f"/out/{name}.html", "w").write(h)
            await pg.goto("file://" + D + f"/out/{name}.html"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=D + f"/out/{name}.png", omit_background=transp)
        for i, t in enumerate(SUBS):
            open(D + "/out/sub.html", "w").write(sub_html(t["t"]))
            await pg.goto("file://" + D + "/out/sub.html"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(150)
            await pg.screenshot(path=D + f"/out/sub_{i:03d}.png", omit_background=True)
        await b.close()
asyncio.run(main())
print("ok", len(S), "images,", len(SUBS), "sous-titres")
