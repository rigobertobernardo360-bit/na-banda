// Quantas zonas compensam? Uso: node .claude/ferramentas/mede-zonas.js bairro,largo  (explicado em .claude/CONDUZIR.md)
const M=require('./mede-conduzir.js');
(async()=>{const solta=await M.fila(),j=await M.abreRua();
for(const n of process.argv[2].split(',')){await M.monta(j,{s:M.SITIOS[n],hora:12,modo:'tras'});
console.log(n,JSON.stringify(await j.ev(()=>{
 const H=THREE,re=V3.re,sc=V3.sc,cm=V3.cm,g=re.getContext(),px=new Uint8Array(4);sc.updateMatrixWorld();
 const um=()=>{re.shadowMap.needsUpdate=false;const t=__agora();re.render(sc,cm);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);return __agora()-t},med=()=>Math.round([um(),um(),um(),um(),um()].sort((a,b)=>a-b)[2]);
 const R={longe:{}},f0=cm.far;um();for(const d of [f0,2400,1600,1000,600,f0]){cm.far=d;cm.updateProjectionMatrix();R.longe[d+(R.longe[d]!=null?'b':'')]=med()}cm.far=f0;cm.updateProjectionMatrix();cm.updateMatrixWorld();
 const fr=new H.Frustum().setFromProjectionMatrix(new H.Matrix4().multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse));
 // malhas fixas soltas e peças repetidas: cada triângulo ou peça vai para a zona do seu centro
 const T=[];let tot=0;const v=new H.Vector3();const mat=o=>(Array.isArray(o.material)?o.material[0]:o.material).uuid;
 for(const o of sc.children)if(o!=V3.cupula)o.traverseVisible(q=>{if(!q.isMesh||q.isSkinnedMesh||!q.geometry.attributes.position)return;const G=q.geometry,P=G.attributes.position,I=G.index,n=Math.min((I?I.count:P.count),G.drawRange.count)/3;
  if(q.isInstancedMesh){const a=q.instanceMatrix.array;for(let i=0;i<q.count;i++)T.push([a[i*16+12]+q.matrixWorld.elements[12],a[i*16+14]+q.matrixWorld.elements[14],n,mat(q)]);return}
  for(let i=0;i<n;i+=1){v.set(0,0,0);for(let k=0;k<3;k++){const x=I?I.getX(i*3+k):i*3+k;v.x+=P.getX(x)/3;v.y+=P.getY(x)/3;v.z+=P.getZ(x)/3}v.applyMatrix4(q.matrixWorld);T.push([v.x,v.z,1,mat(q)])}});
 const L=3560;R.pecas=T.length;R.zonas={};
 for(const k of [1,2,3,4,6,8]){const Z=new Map();let soma=0;for(const [x,z,n,m] of T){const a=Math.max(0,Math.min(k-1,x/L*k|0)),b=Math.max(0,Math.min(k-1,z/L*k|0)),c=a*k+b;let q=Z.get(c);if(!q)Z.set(c,q={t:0,m:new Set,a,b});q.t+=n;q.m.add(m);soma+=n}
  let t=0,ch=0,zv=0;for(const q of Z.values()){const s=L/k,B=new H.Box3(new H.Vector3(q.a*s-60,-20,q.b*s-60),new H.Vector3((q.a+1)*s+60,420,(q.b+1)*s+60));if(fr.intersectsBox(B)){t+=q.t;ch+=q.m.size;zv++}}R.zonas[k*k]={zonas_a_vista:zv,chamadas:ch,tri:Math.round(t),tri_total:Math.round(soma)}}
 return R})).replace(/},"/g,'},\n  "'))}
await j.fecha();solta()})().catch(e=>{console.error(e);process.exit(1)})
