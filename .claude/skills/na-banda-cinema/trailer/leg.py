# legendas: aparecem com a voz
L=[l.split() for l in open('/tmp/blen/mix.txt') if len(l.split())>=3];s='';a='b'
for i,q in enumerate(L):
    s+=f"[{a}][{i+3}]overlay=0:0:enable='between(t,{float(q[1])-.05},{min(23.98,float(q[2])+.25)})'[c{i}];";a=f'c{i}'
print(s+f'[{a}]null',end='')
