# Monte le film : segments -> concat -> voix -> sous-titres
import json, subprocess, os, sys
D = os.path.dirname(os.path.abspath(__file__))
P = "/Users/kevinaubouin/agent ia boulangerie/video-jury/"
CLIPS = P + "plans-ia/"; VO = P + "voix-off/"
FPS = 30; TEMPO = 1.05; LEAD = 0.12
os.makedirs(D + "/seg", exist_ok=True)
beats = json.load(open(D + "/timeline.json")); subs = json.load(open(D + "/subs.json"))

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(" ".join(cmd)); print(r.stderr[-2000:]); sys.exit(1)

ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]
segs, t_acc, f_acc = [], 0.0, 0
for b in beats:
    for i, s in enumerate(b["shots"]):
        t_acc += s["dur"]; nf = round(t_acc * FPS) - f_acc; f_acc += nf; d = nf / FPS
        out = D + f"/seg/{b['k']:02d}_{i}.mp4"; segs.append(out)
        if os.path.exists(out) and "--force" not in sys.argv: continue
        ov = ["-i", D + f"/out/{s['ov']}.png"] if s["ov"] else []
        if s["type"] == "clip":
            f = s["src"]; src_d = 5.04
            k = d / src_d
            base = f"[0:v]setpts={max(k,1):.4f}*PTS,fps={FPS},scale=1920:1080,tpad=stop_mode=clone:stop_duration=3[v]"
            cmd = ["ffmpeg", "-y", "-i", CLIPS + f + ".mp4"] + ov
        elif s["type"] == "img":
            src = D + (f"/out/{s['src']}.png" if s["src"].startswith("s") else f"/assets/{s['src']}.png")
            base = (f"[0:v]scale=3840:2160,zoompan=z='1+0.03*on/{nf}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={nf}:s=1920x1080:fps={FPS}[v]")
            cmd = ["ffmpeg", "-y", "-i", src] + ov
        else:  # pan
            base = f"[0:v]crop=1920:1080:0:'(ih-oh)*min(1\\,t/{d:.3f})',fps={FPS}[v]"
            cmd = ["ffmpeg", "-y", "-loop", "1", "-t", f"{d+0.5:.3f}", "-i", D + f"/assets/{s['src']}.png"] + ov
        fc = base + (";[v][1:v]overlay=0:0[w]" if s["ov"] else "")
        cmd += ["-filter_complex", fc, "-map", "[w]" if s["ov"] else "[v]", "-frames:v", str(nf)] + ENC + [out]
        run(cmd); print("segment", os.path.basename(out), f"{d:.2f}s", flush=True)

open(D + "/seg/list.txt", "w").write("".join(f"file '{x}'\n" for x in segs))
run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", D + "/seg/list.txt", "-c", "copy", D + "/muet.mp4"])
total = f_acc / FPS
print("vidéo muette", total)

# voix : chaque phrase posée à son instant, 5 % plus rapide
cmd = ["ffmpeg", "-y"]; fl = []
for j, b in enumerate(beats):
    cmd += ["-i", VO + b["vo"]]
    ms = int((b["start"] + LEAD) * 1000)
    fl.append(f"[{j}:a]atempo={TEMPO},aresample=48000,adelay={ms}|{ms}[a{j}]")
fl.append("".join(f"[a{j}]" for j in range(len(beats))) + f"amix=inputs={len(beats)}:normalize=0,apad,atrim=0:{total:.3f},loudnorm=I=-16:TP=-1.5:LRA=11[out]")
cmd += ["-filter_complex", ";".join(fl), "-map", "[out]", "-ac", "2", "-c:a", "aac", "-b:a", "192k", D + "/voix.m4a"]
run(cmd); print("voix ok")

# sous-titres incrustés + fondu d'ouverture et de fin
cmd = ["ffmpeg", "-y", "-i", D + "/muet.mp4", "-i", D + "/voix.m4a"]
fl, last = [], "[0:v]"
for j, s in enumerate(subs):
    cmd += ["-i", D + f"/out/sub_{j:03d}.png"]
    fl.append(f"{last}[{j+2}:v]overlay=0:0:enable='between(t,{s['a']},{s['b']})'[s{j}]"); last = f"[s{j}]"
fl.append(f"{last}fade=t=in:st=0:d=0.6,fade=t=out:st={total-1.0:.3f}:d=1.0[vf]")
cmd += ["-filter_complex", ";".join(fl), "-map", "[vf]", "-map", "1:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "copy", "-movflags", "+faststart", D + "/final.mp4"]
run(cmd); print("final ok")

# fichier .srt pour YouTube
def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}".replace(",1000", ",999")
open(D + "/sous-titres.srt", "w").write("\n".join(f"{j+1}\n{ts(s['a'])} --> {ts(s['b'])}\n{s['t']}\n" for j, s in enumerate(subs)))
print("srt ok")
