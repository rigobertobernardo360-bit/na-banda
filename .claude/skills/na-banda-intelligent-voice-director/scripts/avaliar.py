#!/usr/bin/env python3
"""O ouvido: transcreve cada toma, compara com o texto e mede a interpretação.
Marca 'passa': false quando há palavras erradas, silêncio, corte ou ritmo impossível.
Uso: avaliar.py [filtro...]"""
import difflib, glob, json, os, re, sys, unicodedata, warnings
warnings.filterwarnings("ignore")
import librosa, numpy as np
from faster_whisper import WhisperModel
from comum import *
from sotaque import nota as sotaque

_U = "zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezasseis dezassete dezoito dezanove".split()
_D = "- - vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split()
_C = "- cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split()
def extenso(n):
    if n < 20: return _U[n]
    if n < 100: return _D[n // 10] + (" e " + _U[n % 10] if n % 10 else "")
    if n == 100: return "cem"
    if n < 1000: return _C[n // 100] + (" e " + extenso(n % 100) if n % 100 else "")
    if n < 10000: return ("" if n < 2000 else _U[n // 1000] + " ") + "mil" + (" e " + extenso(n % 1000) if n % 1000 else "")
    return str(n)
def limpa(t):
    t = re.sub(r"(\d+)\s*[h:]\s*(\d+)", r"\1 e \2", t)
    t = re.sub(r"\d+", lambda m: extenso(int(m[0])), t.lower())
    t = unicodedata.normalize("NFD", t); t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"entas\b", "entos", t); t = re.sub(r"\bduas\b", "dois", t); t = re.sub(r"\buma\b", "um", t); t = re.sub(r"quan[sz]as", "kwanzas", t)
    return re.sub(r"[^a-z0-9]+", "", t)

def mede(W, p, txt):
    y, _ = librosa.load(p, sr=16000); d = len(y) / 16000
    db = 20 * np.log10(librosa.feature.rms(y=y)[0] + 1e-6); act = db > db.max() - 32
    i = np.flatnonzero(act); fala = max(.1, (i[-1] - i[0] + 1) * 512 / 16000)
    seg, _ = W.transcribe(np.concatenate([np.zeros(4800, np.float32), y, np.zeros(4800, np.float32)]), language="pt", beam_size=3, condition_on_previous_text=False, temperature=0)
    ouviu = " ".join(s.text.strip() for s in seg); a, b = limpa(txt), limpa(ouviu)
    ac = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
    f0, v, _ = librosa.pyin(y, fmin=50, fmax=420, sr=16000); q = f0[v] if v.any() else np.array([0.])
    cps = len(txt) / fala
    r = dict(texto=txt, ouviu=ouviu, acerto=round(ac, 2), fala=round(fala, 2), cps=round(cps, 1),
             f0=round(float(np.median(q))), vozeado=round(float(v.mean()), 2),
             corte=bool(db[-3:].max() > db.max() - 12))
    # frases muito curtas dão pouco contexto ao Whisper: aí basta metade
    r["passa"] = bool(ac >= (.55 if len(a) < 9 else .8) and 4 <= cps <= 24 and not r["corte"])
    r["sotaque"] = sotaque(p)[0]
    # uma fala curta tem poucos sons para decidir: só se recusa o que é mesmo espanhol
    if r["sotaque"] < (.5 if len(a) > 14 else .25): r["passa"] = False
    return r

def main():
    notas = json.load(open(f"{OBRA}/notas.json")) if os.path.exists(f"{OBRA}/notas.json") else {}
    E = elenco(); W = None; novas = 0
    for x in falas(sys.argv[1:]):
        for i, p in enumerate(x["partes"]):
            for s in sorted(glob.glob(toma(x, i, E[x["quem"]]["ref"], "[0-9]"))):
                k = os.path.basename(s)
                if k in notas: continue
                W = W or WhisperModel(f"{RAIZ}/m/whisper", device="cpu", compute_type="int8", cpu_threads=int(os.environ.get("NB_FIOS", 4)))
                n = notas[k] = mede(W, s, p["t"]); novas += 1
                if not n["passa"]: print("REPETIR", k, n["acerto"], n["cps"], "sotaque", n["sotaque"], "corte" if n["corte"] else "", "|", p["t"], "->", n["ouviu"], flush=True)
                if novas % 10 == 0: json.dump(notas, open(f"{OBRA}/notas.json", "w"), ensure_ascii=False, indent=0)
    json.dump(notas, open(f"{OBRA}/notas.json", "w"), ensure_ascii=False, indent=0)
    print(f"{novas} novas; {sum(n['passa'] for n in notas.values())}/{len(notas)} tomas passam")

if __name__ == "__main__":
    main()
