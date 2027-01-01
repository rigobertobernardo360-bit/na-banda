#!/usr/bin/env python3
"""Confere a direcção antes de gastar tempo a gravar. Uso: validar.py [filtro...]"""
import re, sys
from comum import *
E = elenco(); html = open(f"{JOGO}/index.html", encoding="utf8").read()
erros, avisos, vistos = [], [], {}
CAMPOS = ("intencao", "emocao", "suspense", "intensidade", "enfase", "partes")
pal = lambda s: re.findall(r"\w+", s.lower())
for f, d in cenas(sys.argv[1:]):
    if not d.get("arco") or not d.get("contexto"):
        erros.append(f"{f}: falta contexto ou arco")
    ult, igual = None, 0
    for x in d["falas"]:
        q = f"{f}:{x['id']}"
        for c in CAMPOS:
            if c not in x: erros.append(f"{q}: falta {c}")
        if x["quem"] not in E: erros.append(f"{q}: personagem sem voz: {x['quem']}")
        nu = x["texto"].replace("#", "")
        if nu not in html and nu.replace('"', '\\"') not in html and not x.get("fora"):
            avisos.append(f"{q}: o texto não aparece tal e qual no jogo: {x['texto']}")
        if not any(p.get("dito") for p in x["partes"]) and not x.get("fala_diferente"):
            a, b = pal(x["texto"]), pal(" ".join(p["t"] for p in x["partes"]))
            if a != b and not re.search(r"\d|[A-Z]{2}", x["texto"]):
                erros.append(f"{q}: partes não batem com o texto")
        for e in x.get("enfase", []):
            if e.lower() not in x["texto"].lower(): erros.append(f"{q}: ênfase fora do texto: {e}")
        est = tuple(p["como"] for p in x["partes"])
        igual = igual + 1 if est == ult else 0; ult = est
        if igual >= 2: avisos.append(f"{q}: três falas seguidas com a mesma interpretação")
        if x["id"] in vistos: erros.append(f"{q}: id repetido em {vistos[x['id']]}")
        vistos[x["id"]] = f
print(f"{len(vistos)} falas; {len(erros)} erros; {len(avisos)} avisos")
print("\n".join(["ERRO " + e for e in erros] + ["aviso " + a for a in avisos]))
sys.exit(bool(erros))
