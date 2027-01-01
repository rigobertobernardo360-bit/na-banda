#!/usr/bin/env python3
"""Montagem: escolhe a melhor toma de cada parte, aplica ritmo, volume e pausas dirigidas,
iguala o nível e grava sons/x/<id>.mp3 + sons/x/mapa.json. Actualiza a tabela VOZ do index.html
quando a frase já tinha gravação. Uso: montar.py [filtro...] [--sem-jogo]"""
import glob, hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from comum import *
SR = 48000

def melhor(x, i, ref, notas):
    L = [(k, notas.get(os.path.basename(k))) for k in glob.glob(toma(x, i, ref, "[0-9]"))]
    L = [(k, n) for k, n in L if n]
    return max(L, key=lambda q: (q[1]["passa"], q[1]["acerto"]), default=(None, None))

def apara(y, lim=-42, folga=.05):
    q = int(SR * .01); r = np.array([np.sqrt(np.mean(y[i:i + q] ** 2)) for i in range(0, len(y) - q, q)])
    a = np.flatnonzero(20 * np.log10(r / (r.max() + 1e-9) + 1e-9) > lim); f = int(SR * folga)
    return y[max(0, a[0] * q - f): min(len(y), (a[-1] + 1) * q + 2 * f)]

def monta(x, ref, notas):
    out, aviso = [], []
    for i, p in enumerate(x["partes"]):
        k, n = melhor(x, i, ref, notas)
        if not k: return None, ["sem toma"]
        if not n["passa"]: aviso.append(f"parte {i}: {n['ouviu']}")
        y, sr = sf.read(k, dtype="float32")
        if p.get("ritmo", 1) != 1:
            b = subprocess.run(["ffmpeg", "-v", "error", "-i", k, "-af", f"atempo={p['ritmo']}", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
            y = np.frombuffer(b, np.float32).copy()
        y = apara(y); f = int(SR * .012); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        act = y[np.abs(y) > np.abs(y).max() * .06]; rms = np.sqrt(np.mean(act ** 2))
        # aproxima os níveis sem apagar a dinâmica: um sussurro continua mais baixo do que uma ordem
        y *= (.12 / rms) ** .75 * 10 ** (p.get("vol", 0) / 20)
        out.append(y)
        if i < len(x["partes"]) - 1: out.append(np.zeros(int(SR * p.get("pausa", 350) / 1000), np.float32))
    return np.concatenate(out), aviso

def main():
    args = [a for a in sys.argv[1:] if a[0] != "-"]; E = elenco(); notas = json.load(open(f"{OBRA}/notas.json"))
    d = f"{JOGO}/sons/x"; os.makedirs(d, exist_ok=True); m = f"{d}/mapa.json"
    mapa = json.load(open(m, encoding="utf8")) if os.path.exists(m) else {}
    html = open(f"{JOGO}/index.html", encoding="utf8").read(); troc = maus = 0
    for x in falas(args):
        y, av = monta(x, E[x["quem"]]["ref"], notas)
        if y is None or av:
            maus += 1; print("FORA", x["id"], x["texto"], av); continue   # fica a gravação antiga ou o texto
        w = f"{OBRA}/{x['id']}.wav"; sf.write(w, y, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-af", "highpass=f=55,acompressor=threshold=-20dB:ratio=2:attack=8:release=160:makeup=2,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=32000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "56k", "-map_metadata", "-1", f"{d}/{x['id']}.mp3"], check=True)
        mapa[chave(x["texto"])] = x["id"]; dur = round(len(y) / SR, 2)
        for t in (x["texto"], f'"{x["texto"]}"'):
            a = json.dumps(t, ensure_ascii=False)
            html, n = re.subn(re.escape(a) + r':\["[a-z]+/[a-z0-9]+",[\d.]+\]', lambda _: f'{a}:["x/{x["id"]}",{dur}]', html); troc += n
    json.dump(mapa, open(m, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    v = hashlib.md5(open(m, "rb").read() + b"".join(open(f, "rb").read() for f in sorted(glob.glob(f"{d}/*.mp3")))).hexdigest()[:8]
    html = re.sub(r"x/mapa\.json\?v=[0-9a-f]+", f"x/mapa.json?v={v}", html)
    html = re.sub(r"(k\+'\.mp3\?v=)[0-9a-z]+(')", rf"\g<1>{v}\2", html, count=1)
    if "--sem-jogo" not in sys.argv: open(f"{JOGO}/index.html", "w", encoding="utf8").write(html)
    print(f"{len(mapa)} falas no mapa; {troc} trocas em VOZ; {maus} de fora; versão {v}")

if __name__ == "__main__":
    main()
