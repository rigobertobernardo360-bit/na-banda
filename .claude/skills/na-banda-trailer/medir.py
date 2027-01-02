# medir.py <video.mp4> <folha.webp> : folha de contacto (meio e fim de cada plano, com o tempo), cortes e som. Nao altera o video.
import sys,re,io,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
V,O=sys.argv[1:3];r=lambda *a:subprocess.run(a,capture_output=True)
D=float(r('ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',V).stdout)
C=[0]+[float(x) for x in re.findall(r'pts_time:([\d.]+)',r('ffmpeg','-i',V,'-vf',"scale=320:-1,select='gt(scene,0.12)',metadata=print:file=-",'-an','-f','null','-').stdout.decode())]+[D]
print('planos:',' '.join(f'{a:.2f}({b-a:.1f}s)' for a,b in zip(C,C[1:])))
y=np.frombuffer(r('ffmpeg','-v','error','-i',V,'-ac','2','-ar','16000','-f','f32le','-').stdout,'f4').reshape(-1,2).mean(1);db=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-6)
print('som por meio segundo:',' '.join(f'{i/16000:.1f}:{db(y[i:i+8000]):.0f}' for i in range(0,len(y),8000)))
e=r('ffmpeg','-i',V,'-af','ebur128=peak=true','-vn','-f','null','-').stderr.decode();print('volume geral',re.findall(r'I:\s+(\S+) LUFS',e)[-1],'LUFS; pico',re.findall(r'Peak:\s+(\S+) dBFS',e)[-1],'dB')
T=[0]+[t for a,b in zip(C,C[1:]) for t in((a+b)/2,max(a,b-.15))];I=[]
for t in T: b=r('ffmpeg','-v','error','-ss',f'{t:.2f}','-i',V,'-frames:v','1','-f','image2pipe','-c:v','png','-').stdout;I.append(Image.open(io.BytesIO(b)).convert('RGB') if b else None)
w=380;h=round(w*I[0].height/I[0].width);n=4 if w>h else 8;f=Image.new('RGB',(n*w,-(-len(T)//n)*(h+20)),'#101216');d=ImageDraw.Draw(f);ft=ImageFont.load_default(14)
for i,(t,m) in enumerate(zip(T,I)):
    x,z=i%n*w,i//n*(h+20);d.text((x+4,z+2),f'{t:.1f} s',font=ft,fill='#e8c478')
    if m: f.paste(m.resize((w-4,h)),(x,z+20))
f.save(O,quality=78)
