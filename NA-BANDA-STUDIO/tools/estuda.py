# estuda.py video... -> transcricao, cortes, volume e tom da voz de uma referencia (para aprender a tecnica)
import sys,subprocess as sp,re,numpy as np,librosa,os
from faster_whisper import WhisperModel
m=WhisperModel(os.environ.get("WHISPER","/home/user/tools/models/faster-whisper-large-v3-turbo-ct2"),device="cpu",compute_type="int8",cpu_threads=3)
for v in sys.argv[1:]:
    r=sp.run(["ffmpeg","-hide_banner","-i",v,"-vf","select='gt(scene,0.25)',showinfo","-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr
    c=[float(x) for x in re.findall(r"pts_time:([\d.]+)",r)];y=np.frombuffer(sp.run(["ffmpeg","-v","error","-i",v,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32);d=len(y)/16000
    f,vo,_=librosa.pyin(y[:16000*25],fmin=60,fmax=300,sr=16000)
    print("==",os.path.basename(v),f"{d:.0f}s cortes {len(c)} ({d/(len(c)+1):.1f}s) LUFS",re.findall(r"I:\s+(-?[\d.]+) LUFS",r)[-1],"tom",int(np.nanmedian(f[vo]) if vo.any() else 0))
    s=list(m.transcribe(y,beam_size=1,vad_filter=True)[0]);print(f"{sum(len(x.text.split()) for x in s)/d*60:.0f} palavras/min |"," ".join(x.text.strip() for x in s),flush=True)
