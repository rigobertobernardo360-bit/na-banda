#!/usr/bin/env python3
"""Tira as falas de um filme (nova/o-*.js) e faz a direccao para gravar: cada parte da frase leva a sua emocao.
Formato:  quem{emocao ;; emocao da 2.a parte}: parte | parte      {menina/rapaz} grava as duas formas.
Uso: filme.py nova/o-cem.js 20-cem '{"k":"kalungaA","t":"teresa"}'"""
import hashlib, json, re, sys
from comum import *
s = open(sys.argv[1], encoding="utf8").read(); V = json.loads(sys.argv[3]); L = []; vi = set()
LINGUA = ", native Brazilian Portuguese pronunciation, never Spanish"
def poe(q, como, x):
    for g in (1, 2) if re.search(r"\{[^{}/]+/[^{}]+\}", x) else (1,):
        y = re.sub(r"\{([^{}/]+)/([^{}]+)\}", lambda m: m[g], x); ps = [p.strip() for p in y.split("|")]; t = " ".join(ps)
        if (q, t) in vi: continue
        vi.add((q, t)); e = [c.strip() for c in como.split(";;")]
        L.append(dict(id="f" + q + hashlib.md5((q + t).encode()).hexdigest()[:7], quem=V[q], texto=t, intencao=como, emocao=como, suspense=3, intensidade=3, enfase=[],
            partes=[dict(t=p, como=e[min(i, len(e) - 1)] + LINGUA, pausa=430) for i, p in enumerate(ps)]))
for m in re.finditer(r"(?m)^(?:\[[^\]]*\]\s*)?(\w+)\{([^}]+)\}: (.+)$", s):
    if m[1] in V: poe(m[1], m[2], m[3])
for c in ("tel",):
    m = re.search(c + r":\[(.+?)\],\n", s)
    if m and "k" in V: [poe("k", "on the phone, low, mysterious, complicit, slow", t) for t in re.findall(r"'([^']+)'", m[1])]
m = re.search(r"tk:'([^']+)'", s)
if m and "k" in V: poe("k", "film trailer, deep, suspenseful ;; tense", " | ".join(re.split(r"(?<=\.) ", m[1])))
json.dump(dict(cena=sys.argv[2], contexto="Filme", arco=[], falas=L), open(f"{AQUI}/direcoes/{sys.argv[2]}.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "falas", sum(len(x["partes"]) for x in L), "partes")
