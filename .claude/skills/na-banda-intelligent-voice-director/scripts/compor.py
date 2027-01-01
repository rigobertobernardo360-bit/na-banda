#!/usr/bin/env python3
"""Atalho para escrever direcções: transforma uma pauta (.pauta) em JSON.
Cabeçalho: cena:, contexto:, arco: a > b > c     Comentários: #
Fala:  id | quem | emoção | suspense | intensidade | intenção | ênfase1,ênfase2
       > texto dito {interpretação em inglês; pausa ms; x ritmo; vol dB}   (uma linha por parte)
O texto do jogo é a junção das partes, ou a linha "= texto exacto" quando o que se diz difere."""
import json, re, sys
for f in sys.argv[1:]:
    d = {"cena": "", "contexto": "", "arco": [], "falas": []}; x = None
    for l in open(f, encoding="utf8"):
        l = l.strip()
        if not l or l[0] == "#": continue
        if l[0] == "=": x["texto"] = l[1:].strip(); x["fala_diferente"] = True
        elif l[0] == ">":
            t, c = re.fullmatch(r">\s*(.*?)\s*\{(.*)\}", l).groups(); c = [q.strip() for q in c.split(";")]
            p = {"t": t, "como": c[0]}
            for q in c[1:]:
                if q.startswith("x"): p["ritmo"] = float(q[1:])
                elif q.startswith("vol"): p["vol"] = float(q[3:])
                else: p["pausa"] = int(q)
            x["partes"].append(p)
        elif l.startswith("cena:"): d["cena"] = l[5:].strip()
        elif l.startswith("contexto:"): d["contexto"] = l[9:].strip()
        elif l.startswith("arco:"): d["arco"] = [q.strip() for q in l[5:].split(">")]
        else:
            i, q, e, s, n, o, h = [z.strip() for z in l.split("|")]
            x = {"id": i, "quem": q, "texto": "", "intencao": o, "emocao": e, "suspense": int(s), "intensidade": int(n), "enfase": [z.strip() for z in h.split(",") if z.strip()], "partes": []}
            d["falas"].append(x)
    for x in d["falas"]:
        if not x["texto"]: x["texto"] = " ".join(p["t"] for p in x["partes"])
    json.dump(d, open(f.replace(".pauta", ".json"), "w"), ensure_ascii=False, indent=1); print(f, len(d["falas"]))
