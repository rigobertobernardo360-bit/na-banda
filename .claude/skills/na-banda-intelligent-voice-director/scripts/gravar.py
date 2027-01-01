#!/usr/bin/env python3
"""Prepara a lista de tomas que faltam e chama o motor.
Uso: gravar.py [filtro...]   (NB_MAX=n limita quantas partes; repete até não faltar nada)
Grava a toma 1 de tudo; avaliar.py marca as más e a passagem seguinte grava outra semente."""
import json, os, subprocess, sys
from comum import *
E = elenco(); notas = {}
if os.path.exists(f"{OBRA}/notas.json"): notas = json.load(open(f"{OBRA}/notas.json"))
SOT = ["Brazilian Portuguese accent, ", "native Portuguese accent from Lisbon, "]   # a partir da 4.ª toma pede-se o sotaque
# escrito como se diz: o motor deixa de ler a palavra "a espanhola" (morada -> murada, beco -> bécu)
import re
# a partir da 6.a toma, a voz continua a melhor toma que ja tem (a mais portuguesa): mantem a voz e perde o "espanhol"
def guias():
    G = {}
    for x in falas([]):
        v = E[x["quem"]]["ref"]
        for i, p in enumerate(x["partes"]):
            for s in __import__("glob").glob(toma(x, i, v, "[0-9]")):
                n = notas.get(os.path.basename(s))
                if n and n["passa"] and n["acerto"] >= .97 and 2.2 <= n["fala"] <= 7 and n["cps"] < 17: G.setdefault(v, []).append((n.get("sotaque", 0) + min(n["fala"], 5) * .03, s, p["t"]))
    return {k: [q[1:] for q in sorted(l, reverse=True)[:4]] for k, l in G.items()}
GU = guias() if int(os.environ.get("NB_TOMAS", 3)) > 5 else {}
def comoSeDiz(t):
    t = re.sub(r"(?<=[a-zà-ú])o(s?)\b", r"u\1", t); t = re.sub(r"(?<=[bcdfghjlmnprstvxz])e(s?)\b", r"i\1", t)
    for a, b in (("morada", "murada"), ("doutor", "dôutôr"), ("Era ", "Éra "), ("era ", "éra "), (" e ", " i "), ("Beco", "Bécu"), ("Becu", "Bécu"), ("porque", "purque"), ("Porque", "Purque"), ("ontem", "ontãe"), ("homem", "homãe")): t = t.replace(a, b)
    return t
MAXT = int(os.environ.get("NB_TOMAS", 3)); L = []
for x in falas(sys.argv[1:]):
    v = E[x["quem"]]; ref = f"{AQUI}/vozes/{v['ref']}"
    for i, p in enumerate(x["partes"]):
        for n in range(1, MAXT + 1):
            s = toma(x, i, v["ref"], n); k = os.path.basename(s)
            if not os.path.exists(s) and s not in {t['saida'] for t in L}:
                L.append(dict(saida=s, texto=comoSeDiz(p["t"]) if n > 4 else p["t"], estilo=SOT[n % 2] * (n > 3) + p["como"], ref=ref, semente=100 * n + 7))
                if n > 5 and GU.get(v["ref"]): q = GU[v["ref"]][n % len(GU[v["ref"]])]; L[-1].update(guia=q[0], guia_texto=q[1], estilo="", texto=p["t"])
                break
            if not os.path.exists(s) or k not in notas or notas[k]["passa"]: break
L = L[: int(os.environ.get("NB_MAX", 10**6))]
print(len(L), "tomas por gravar", flush=True)
if L:
    os.makedirs(f"{OBRA}/tomas", exist_ok=True)
    json.dump(L, open(f"{OBRA}/fila.json", "w"), ensure_ascii=False)
    subprocess.run([sys.executable, f"{AQUI}/scripts/motor.py", f"{OBRA}/fila.json"], check=True)
