# Controlo automatico: python controlo.py video.mp4 [pasta_projecto]. Cria folhas de fotogramas em previews/controlo.
import sys,subprocess as sp,json,os,re,difflib,unicodedata
v=sys.argv[1];pj=sys.argv[2] if len(sys.argv)>2 else None;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=R+"/previews/controlo";os.makedirs(O,exist_ok=True);mau=[]
def diz(n,ok,x):print(("OK   " if ok else "FALHA"),n,x);ok or mau.append(n)
i=json.loads(sp.run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",v],capture_output=True,text=True).stdout);V=next(s for s in i["streams"] if s["codec_type"]=="video");A=next(s for s in i["streams"] if s["codec_type"]=="audio");d=float(i["format"]["duration"])
diz("imagem",(V["width"],V["height"],V["codec_name"],V["pix_fmt"])==(1080,1920,"h264","yuv420p") or V["height"] in(1350,),f'{V["width"]}x{V["height"]} {V["codec_name"]} {V["pix_fmt"]} {V["r_frame_rate"]}');diz("duracao",15<=d<=60,f"{d:.2f} s");diz("audio",A["codec_name"]=="aac" and A["sample_rate"]=="48000",f'{A["codec_name"]} {A["sample_rate"]} {int(A.get("bit_rate",0))//1000}k')
e=sp.run(["ffmpeg","-hide_banner","-i",v,"-vf","scale=270:-2,blackdetect=d=0.06:pix_th=0.06,freezedetect=n=0.0004:d=0.3","-af","ebur128=peak=true,silencedetect=n=-45dB:d=1","-f","null","-"],capture_output=True,text=True).stderr
I=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",e)[-1]);P=float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS",e)[-1]);diz("volume",abs(I+14)<=1,f"{I} LUFS");diz("pico",P<=-.8,f"{P} dBTP")
pr=[x for x in re.findall(r"black_start:([\d.]+)",e) if float(x)<d-.6];diz("sem negros",not pr,pr);fr=re.findall(r"freeze_start: ([\d.]+)",e);diz("sem paragens",not fr,fr);si=re.findall(r"silence_start: ([\d.]+)",e);diz("sem silencios longos",not si,si)
if pj:
    from faster_whisper import WhisperModel
    import numpy as np
    m=WhisperModel(os.environ.get("WHISPER","/home/user/tools/models/faster-whisper-large-v3-turbo-ct2"),device="cpu",compute_type="int8",cpu_threads=4);y=np.frombuffer(sp.run(["ffmpeg","-v","error","-i",v,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
    tx=" ".join(s.text for s in m.transcribe(y,language="pt",beam_size=2)[0]);N=lambda s:re.sub(r"\W+"," ","".join(c for c in unicodedata.normalize("NFD",s.lower()) if not unicodedata.combining(c))).split()
    g=" ".join(f["t"] for f in json.load(open(pj+"/guiao.json"))["falas"]);r=difflib.SequenceMatcher(None,N(g),N(tx)).ratio();diz("voz entendida sobre a musica",r>.8,f"{r:.2f} | {tx}")
sp.run(["ffmpeg","-v","error","-y","-i",v,"-vf","fps=1,scale=216:-2,tile=10x6","-frames:v","1",O+"/segundo-a-segundo.jpg"])
print("RESULTADO:","APROVADO nos testes automaticos" if not mau else "REFAZER: "+", ".join(mau))
