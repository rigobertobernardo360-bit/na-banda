import json,sys,collections,os
F=sys.argv[1];d=json.load(open(f'/tmp/lab/dir-{F}.json'));g=collections.OrderedDict()
for k in d:
    if os.path.exists(f'/tmp/lab/c/{F}/{k}.mp4') and len(sys.argv)<3: continue
    g.setdefault(k.split('-')[0],[]).append(k)
print(' '.join(','.join(v[i:i+4]) for v in g.values() for i in range(0,len(v),4)))
