"""Partes comuns: ler direcções, expandir variantes, chave do jogo."""
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOGO = os.path.abspath(os.path.join(AQUI, "..", "..", ".."))
RAIZ = os.environ.get("NB_VOZ", "/tmp/voz")
OBRA = os.path.join(RAIZ, "obra")
JOVEM = {"m": ("Meu jovem", "meu jovem"), "f": ("Minha jovem", "minha jovem")}

def elenco():
    return json.load(open(f"{AQUI}/elenco.json", encoding="utf8"))

def cenas(filtro=()):
    for f in sorted(glob.glob(f"{AQUI}/direcoes/*.json")):
        if not filtro or any(x in os.path.basename(f) for x in filtro):
            yield os.path.basename(f), json.load(open(f, encoding="utf8"))

def troca(s, g):
    return s.replace("{j}", JOVEM[g][0]).replace("{J}", JOVEM[g][1])

def chave(t):
    """Igual a vxK() no index.html: é por aqui que o jogo encontra a gravação."""
    t = re.sub(r'["“”«»]', "", t)
    return re.sub(r"\s+", " ", t).strip()

def falas(filtro=()):
    """Devolve cada fala já com as variantes de género do jogador ({j}/{J}) abertas."""
    for f, d in cenas(filtro):
        for x in d["falas"]:
            dupla = "{j}" in x["texto"] or "{J}" in x["texto"]
            for g in ("mf" if dupla else "m"):
                y = dict(x, cena=f, id=x["id"] + ("f" if dupla and g == "f" else ""))
                y["texto"] = troca(x["texto"], g)
                y["partes"] = [dict(p, t=troca(p["t"], g)) for p in x["partes"]]
                yield y

def impressao(fala, i, ref):
    """Identifica uma parte: se o texto, o estilo ou a voz mudarem, volta a gravar."""
    p = fala["partes"][i]
    return hashlib.sha1(json.dumps([p["t"], p["como"], ref], ensure_ascii=False).encode()).hexdigest()[:8]

def toma(fala, i, ref, n):
    return f"{OBRA}/tomas/{impressao(fala, i, ref)}-{n}.wav"   # partes iguais gravam-se uma só vez
