#!/usr/bin/env python3
"""Motor de voz: VoxCPM2 em CPU, com N trabalhadores a partilhar os mesmos pesos (fork).
Entrada: JSON com [{"saida","texto","estilo","ref"?,"semente"?,"cfg"?,"passos"?}]. Salta o que já existe."""
import json, multiprocessing as mp, os, sys, time
os.environ.setdefault("TQDM_DISABLE", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")
RAIZ = os.environ.get("NB_VOZ", "/tmp/voz")

def trabalha(m, fila, i):
    import numpy as np, soundfile as sf, torch
    torch.set_num_threads(1)
    sr = m.tts_model.sample_rate
    while True:
        t = fila.get()
        if t is None:
            return
        ini = time.time()
        try:
            torch.manual_seed(t.get("semente", 1)); np.random.seed(t.get("semente", 1))
            kw = {"reference_wav_path": t["ref"]} if t.get("ref") else {}
            if t.get("guia"): kw.update(prompt_wav_path=t["guia"], prompt_text=t["guia_texto"])   # continua uma toma boa da mesma voz: fica com o mesmo sotaque
            est = f"({t['estilo']})" if t.get("estilo") else ""
            w = m.generate(text=est + t["texto"], cfg_value=t.get("cfg", 2.0),
                           inference_timesteps=t.get("passos", 10), **kw)
            os.makedirs(os.path.dirname(t["saida"]) or ".", exist_ok=True)
            tmp = t["saida"] + f".{i}.wav"
            sf.write(tmp, w, sr); os.replace(tmp, t["saida"])
            print(f"ok {t['saida']} {len(w)/sr:.1f}s em {time.time()-ini:.0f}s", flush=True)
        except Exception as e:
            print(f"ERRO {t['saida']} {type(e).__name__}: {e}", flush=True)

def main():
    import torch
    torch.set_num_threads(1)          # antes do fork: nada de threads OpenMP no pai
    torch.set_grad_enabled(False)
    from voxcpm import VoxCPM
    n = int(os.environ.get("NB_TRAB", os.cpu_count() or 4))
    tarefas = [t for f in sys.argv[1:] for t in json.load(open(f, encoding="utf8"))]
    tarefas = [t for t in tarefas if not os.path.exists(t["saida"])]
    if not tarefas:
        return print("nada por gerar")
    # abre o modelo ja em meia precisao: sem isto o arranque gasta 10 GB em vez de 5 e a maquina mata-o
    import voxcpm.model.voxcpm2 as vm; C0 = vm.VoxCPM2Model.__init__; nn = torch.nn
    def leve(self, *a, **k):
        g = {c: c.__init__ for c in (nn.Linear, nn.Embedding)}
        for c, i0 in g.items():
            c.__init__ = lambda s, *x, _i=i0, **y: _i(s, *x, **{"dtype": torch.bfloat16, **y})
        try: C0(self, *a, **k)
        finally:
            for c, i0 in g.items(): c.__init__ = i0
    vm.VoxCPM2Model.__init__ = leve
    m = VoxCPM.from_pretrained(f"{RAIZ}/m/vox", load_denoiser=False, optimize=False,
                               device="cpu", local_files_only=True)
    # a cache original (8192 posições) é lida inteira em cada passo; uma fala usa menos de 400
    t = m.tts_model
    for lm in (t.base_lm, t.residual_lm):
        lm.setup_cache(1, 1024, t.device, next(lm.parameters()).dtype)
    c = mp.get_context("fork"); fila = c.Queue()
    for t in sorted(tarefas, key=lambda t: -len(t["texto"])):
        fila.put(t)
    for _ in range(n):
        fila.put(None)
    ps = [c.Process(target=trabalha, args=(m, fila, i)) for i in range(n)]
    [p.start() for p in ps]; [p.join() for p in ps]
    print("FIM", flush=True)

if __name__ == "__main__":
    main()
