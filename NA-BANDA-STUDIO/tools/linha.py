# resolve montagem.json + tempo.json -> src/cenas.json (inicio e fim de cada plano, em segundos)
import json,sys
p=sys.argv[1];M=json.load(open(p+"/montagem.json"))["cenas"];T=json.load(open(p+"/src/tempo.json"));F={f["id"]:f for f in T["falas"]};o=[]
for c in M:
    e=c["em"]
    if e[0] is None:a=e[1]
    elif e[1] is None:a=F[e[0]]["b"]+e[2]
    else:
        w,_,n=e[1].partition("#");a=[x for x in F[e[0]]["pal"] if x[0]==w][int(n or 1)-1][1]+e[2]
    o.append({"id":c.get("id",c["clip"]),"clip":c["clip"],"de":c.get("de",0),"a":round(a,3)})
for i,c in enumerate(o):c["b"]=o[i+1]["a"] if i+1<len(o) else T["dur"]
json.dump(o,open(p+"/src/cenas.json","w"),indent=0)
for c in o:print(c["id"],c["a"],"%.2f"%(c["b"]-c["a"]))
