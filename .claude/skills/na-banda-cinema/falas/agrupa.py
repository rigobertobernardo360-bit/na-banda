# junta por cena os planos prontos (com boca) e ainda por filmar, ate 4 de cada vez
import json,os,sys,itertools
F=sys.argv[1];L=[q['id'][len(F)+1:] for q in json.load(open(f'/tmp/lab/{F}.json'))];L=[k for k in L if os.path.exists(f'/tmp/lab/boca/{F}-{k}.json') and not os.path.exists(f'/tmp/lab/c/{F}/{k}.mp4')]
L.sort(key=lambda k:(k.split('-')[0],int(k.split('-')[1])))
for _,g in itertools.groupby(L,lambda k:k.split('-')[0]):
    g=list(g);[print(','.join(g[i:i+4])) for i in range(0,len(g),4)]
