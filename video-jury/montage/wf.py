import json, html, asyncio
from playwright.async_api import async_playwright
w=json.load(open("../at2b/Mercuriale_workflow.json"))
ns=w["nodes"]; pos={n["name"]:n["position"] for n in ns}
OX,OY=200,800  # offset
COL={1:"rgba(255,201,60,.18)",2:"rgba(255,140,60,.18)",3:"rgba(150,30,40,.45)",4:"rgba(30,110,60,.45)",5:"rgba(45,70,200,.55)",6:"rgba(100,40,200,.5)",7:"rgba(70,70,70,.5)"}
BOR={3:"#a3333f",4:"#2e8a55",5:"#4f6cf0",6:"#8a55f0",7:"#666"}
ICON={"code":("{ }","#9ad6a4"),"if":("IF","#f2c14e"),"supabase":("DB","#3ecf8e"),"googleGemini":("AI","#8fb8ff"),"lmChatGoogleGemini":("G","#8fb8ff"),"agent":("AI","#8fb8ff"),"httpRequest":("HTTP","#c9a7ff"),"set":("✎","#bbb"),"wait":("⏸","#f2d16b"),"merge":("⇉","#bbb"),"splitOut":("⇶","#bbb"),"removeDuplicates":("≡","#bbb"),"noOp":("→","#bbb"),"webhook":("⚡","#ff9f7a"),"gmailTrigger":("@","#ff6b6b"),"scheduleTrigger":("⏰","#ff9f7a")}
parts=[]
for n in ns:
    if n["type"].endswith("stickyNote"):
        p=n["parameters"]; x,y=n["position"]; c=p.get("color",7)
        title=p.get("content","").split("\n")[0].replace("## ","")
        parts.append(f'<div class="st" style="left:{x+OX}px;top:{y+OY}px;width:{p.get("width")}px;height:{p.get("height")}px;background:{COL.get(c)};border-color:{BOR.get(c,"#555")}"><b>{html.escape(title)}</b></div>')
svg=[]
def anchor(name, side):
    x,y=pos[name]; return (x+OX+(100 if side=="out" else 0), y+OY+50)
for src,outs in w["connections"].items():
    for kind,lists in outs.items():
        for lst in lists:
            for t in lst or []:
                if src not in pos or t["node"] not in pos: continue
                if kind=="main":
                    x1,y1=anchor(src,"out"); x2,y2=anchor(t["node"],"in")
                    dx=max(60,abs(x2-x1)/2)
                    svg.append(f'<path d="M{x1},{y1} C{x1+dx},{y1} {x2-dx},{y2} {x2},{y2}" class="c"/>')
                else:
                    sx,sy=pos[src]; tx,ty=pos[t["node"]]
                    svg.append(f'<path d="M{sx+OX+50},{sy+OY} C{sx+OX+50},{sy+OY-60} {tx+OX+50},{ty+OY+160} {tx+OX+50},{ty+OY+100}" class="c ai"/>')
for n in ns:
    if n["type"].endswith("stickyNote"): continue
    x,y=n["position"]; k=n["type"].split(".")[-1]
    ic,col=ICON.get(k,("•","#bbb"))
    hl=' hl' if n["name"].startswith("8 · Vérifier") else ''
    parts.append(f'<div class="nd{hl}" data-n="{html.escape(n["name"])}" style="left:{x+OX}px;top:{y+OY}px"><span style="color:{col}">{ic}</span></div><div class="lb" style="left:{x+OX-40}px;top:{y+OY+106}px">{html.escape(n["name"])}</div>')
H=f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#1d1d1f;width:3100px;height:5700px;position:relative;font-family:Figtree;
background-image:radial-gradient(#3a3a3c 1.4px,transparent 1.4px);background-size:22px 22px}}
.st{{position:absolute;border:2px solid;border-radius:10px;box-sizing:border-box;padding:18px 22px;color:#fff;font-size:30px}}
.st b{{font-weight:700}}
svg{{position:absolute;left:0;top:0}}
.c{{fill:none;stroke:#8a8a8f;stroke-width:3}} .ai{{stroke-dasharray:8 8;stroke:#8fb8ff}}
.nd{{position:absolute;width:100px;height:100px;border-radius:18px;background:#2b2b2e;border:3px solid #6b6b70;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:30px}}
.nd.hl{{border-color:#FFC93C;box-shadow:0 0 0 6px rgba(255,201,60,.35),0 0 40px rgba(255,201,60,.6)}}
.lb{{position:absolute;width:180px;text-align:center;color:#e8e8ea;font-size:15px;line-height:1.2}}
</style></head><body><svg width="3100" height="5700">{"".join(svg)}</svg>{"".join(parts)}</body></html>'''
open("wf.html","w").write(H)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":3100,"height":5700},device_scale_factor=1.5)
        await pg.goto("file://"+__import__("os").path.abspath("wf.html")); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="wf_full.png",full_page=True)
        await b.close()
asyncio.run(main())
