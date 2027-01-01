#!/usr/bin/env python3
"""Tira as falas do Kalunga de uma historia (nova/h-*.js) e faz a direccao para gravar.
Formato na historia:  k{interpretacao em ingles}: parte | parte      Uso: historia.py nova/h-mil.js 09-mil"""
import hashlib, json, re, sys
from comum import *
s = open(sys.argv[1], encoding="utf8").read(); L = []; vi = set()
for m in re.finditer(r"k\{([^}]+)\}: (.+)", s):
    partes = [p.strip() for p in m[2].split("|")]; t = " ".join(partes)
    if t in vi: continue
    vi.add(t); n = int(re.search(r" t(\d)", s[:m.start()].rsplit("\n: ", 1)[-1].split("\n")[0] + " t3")[1])
    L.append(dict(id="kah" + hashlib.md5(t.encode()).hexdigest()[:7], quem="kalungaA", texto=t, intencao=m[1], emocao=m[1], suspense=n * 2, intensidade=n + 2, enfase=[],
        partes=[dict(t=p, como=m[1], pausa=420 + n * 110) for p in partes]))
json.dump(dict(cena=sys.argv[2], contexto="Historia do Kota Kalunga", arco=[], falas=L), open(f"{AQUI}/direcoes/{sys.argv[2]}.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "falas")
