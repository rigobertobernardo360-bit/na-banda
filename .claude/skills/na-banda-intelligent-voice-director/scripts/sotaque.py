#!/usr/bin/env python3
"""Sotaque: escreve os sons que se ouvem e diz quanto soam a portugues (1) ou a espanhol (0).
Portugues: vogais fechadas no fim (u, i mudo, a fechado), nasais, sons ch/j, e e o abertos. Espanhol: a e o puros, s seco.
Uso: sotaque.py ficheiro...  ->  nota  ficheiro  sons"""
import json, os, sys
import numpy as np
D = os.environ.get("NB_FON", "/home/user/tools/models/fon"); _m = None
PT = ("ɐ", "ʊ", "ɨ", "ʃ", "ʒ", "ɛ", "ɔ", "z", "tʃ", "dʒ", "ŋ", "ɲ", "ʎ", "ũ", "õ", "ẽ", "ĩ", "eɪ", "oʊ", "ə", "ɪ"); ES = ("a", "e", "o", "x", "θ", "β", "ɣ")
def sons(f):
    global _m, V, torch
    import librosa, torch
    if _m is None:
        from transformers import Wav2Vec2ForCTC
        torch.set_num_threads(int(os.environ.get("NB_FIOS", 2))); _m = Wav2Vec2ForCTC.from_pretrained(D).eval(); V = {v: k for k, v in json.load(open(D + "/vocab.json")).items()}
    y, _ = librosa.load(f, sr=16000); x = torch.tensor((y - y.mean()) / (y.std() + 1e-7))[None].float()
    with torch.no_grad(): i = _m(x).logits[0].argmax(-1).tolist()
    o, p = [], None
    for k in i:
        if k != p and V[k] not in ("<pad>", "<s>", "</s>", "<unk>"): o.append(V[k])
        p = k
    return o
def nota(f):
    o = sons(f); p = sum(any(z.startswith(k) for k in PT) for z in o); e = sum(z.rstrip("ː") in ES for z in o)
    return round(p / max(1, p + e), 2), " ".join(o)
if __name__ == "__main__":
    for f in sys.argv[1:]:
        try: n, o = nota(f); print(n, f, o, flush=True)
        except Exception as x: print("ERRO", f, x, flush=True)
