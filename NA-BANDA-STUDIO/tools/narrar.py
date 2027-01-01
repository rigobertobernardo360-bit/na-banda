# Grava a narracao de um guiao com vozes sinteticas desenhadas de raiz (VoxCPM2, Apache 2.0). Nao imita ninguem real.
# python narrar.py guiao.json pasta n=voz_narrador.wav c=voz_vilao.wav [tomadas] [ids]
import sys,json,os,contextlib,io,soundfile as sf,torch
os.environ["TQDM_DISABLE"]="1";torch.set_num_threads(4)
from voxcpm import VoxCPM
g,out=sys.argv[1:3];V=dict(a.split("=") for a in sys.argv[3:] if "=" in a);R=[a for a in sys.argv[3:] if "=" not in a];N=int(R[0]) if R else 2;ids=R[1].split(",") if len(R)>1 else None
os.makedirs(out,exist_ok=True)
m=VoxCPM.from_pretrained(os.environ.get("VOXCPM","/home/user/tools/models/VoxCPM2"),load_denoiser=False,optimize=False,device="cpu")
for k in range(N):
  for f in json.load(open(g))["falas"]:
    if ids and f["id"] not in ids:continue
    p=f"{out}/{f['id']}_{k}.wav"
    if os.path.exists(p):continue
    torch.manual_seed(100+k*17);t=f["t"];t=f"({f['e']}){t}" if f["e"] else t
    with contextlib.redirect_stderr(io.StringIO()):w=m.generate(text=t,reference_wav_path=V[f["v"]],cfg_value=2.0,inference_timesteps=12,max_len=int(len(f["t"])*.8)+16)
    sf.write(p,w,m.tts_model.sample_rate);print(f["id"],k,round(len(w)/m.tts_model.sample_rate,1),flush=True)
