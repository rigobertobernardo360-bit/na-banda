// Quantas zonas compensam, e pesa mais ter casas de cores diferentes? Uso: node .claude/ferramentas/mede-zonas.js bairro,largo  (explicado em .claude/CONDUZIR.md)
const M = require('./mede-conduzir.js');
const CONTAS = () => {
  const H = THREE, re = V3.re, sc = V3.sc, cm = V3.cm, g = re.getContext(), px = new Uint8Array(4); sc.updateMatrixWorld();
  const mats = o => Array.isArray(o.material) ? o.material : [o.material], R = {};
  const T = [], v = new H.Vector3(), nomes = new Map(), num = u => nomes.get(u) ?? (nomes.set(u, nomes.size), nomes.size - 1);
  for (const o of sc.children) if (o != V3.cupula) o.traverseVisible(q => {
    if (!q.isMesh || q.isSkinnedMesh || !q.geometry.attributes.position) return; const G = q.geometry, P = G.attributes.position, I = G.index, n = Math.min(I ? I.count : P.count, G.drawRange.count) / 3, m = num(mats(q)[0].uuid + (q.isInstancedMesh ? G.uuid : ''));
    if (q.isInstancedMesh) { const a = q.instanceMatrix.array; for (let i = 0; i < q.count; i++) { v.set(a[i * 16 + 12], a[i * 16 + 13], a[i * 16 + 14]).applyMatrix4(q.matrixWorld); T.push([v.x, v.z, n, m]) } return }
    for (let i = 0; i < n; i++) { v.set(0, 0, 0); for (let k = 0; k < 3; k++) { const x = I ? I.getX(i * 3 + k) : i * 3 + k; v.x += P.getX(x) / 3; v.y += P.getY(x) / 3; v.z += P.getZ(x) / 3 } v.applyMatrix4(q.matrixWorld); T.push([v.x, v.z, 1, m]) }
  });
  // cada divisão é uma lista de faixas: [até que z, [cortes em x]]; "ruas": cortes no meio das avenidas verdadeiras
  const gr = (nx, nz) => Array.from({ length: nz }, (_, i) => [3560 * (i + 1) / nz, Array.from({ length: nx - 1 }, (_, k) => 3560 * (k + 1) / nx)]);
  const D = { '1': gr(1, 1), '5 faixas': gr(1, 5), '5 (2+1+2)': [[1187, [1780]], [2373, []], [3560, [1780]]], '6 (2x3)': gr(2, 3), '6 (3x2)': gr(3, 2), '7 (2+3+2)': [[1187, [1780]], [2373, [1187, 2373]], [3560, [1780]]], '8 (2x4)': gr(2, 4), '8 (4x2)': gr(4, 2), '8 (3+2+3)': [[1187, [1187, 2373]], [2373, [1780]], [3560, [1187, 2373]]], '9 (3x3)': gr(3, 3), '9 (ruas)': [[YS[2], [XS[2], XS[4]]], [YS[4], [XS[2], XS[4]]], [1e9, [XS[2], XS[4]]]] };
  const c = cm.clone(), dir = cm.getWorldDirection(new H.Vector3()), fr = [0, 1, 2, 3].map(k => { const a = k * Math.PI / 2, x = car.x, z = car.y, p = cm.position.clone().sub(new H.Vector3(x, 0, z)).applyAxisAngle(new H.Vector3(0, 1, 0), a).add(new H.Vector3(x, 0, z)), d = dir.clone().applyAxisAngle(new H.Vector3(0, 1, 0), a); c.position.copy(p); c.lookAt(p.clone().add(d)); c.updateMatrixWorld(true); return new H.Frustum().setFromProjectionMatrix(new H.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)) });
  R.zonas = {};
  for (const k in D) {
    const Z = new Map(); for (const [x, z, n, m] of T) { let f = 0; while (f < D[k].length - 1 && z > D[k][f][0]) f++; let i = 0; for (const q of D[k][f][1]) if (x > q) i++; const id = f * 10 + i; let q = Z.get(id); if (!q) Z.set(id, q = { t: 0, m: new Set, b: [1e9, 1e9, -1e9, -1e9] }); q.t += n; q.m.add(m); const b = q.b; if (x < b[0]) b[0] = x; if (z < b[1]) b[1] = z; if (x > b[2]) b[2] = x; if (z > b[3]) b[3] = z }
    let t = 0, ch = 0, zv = 0; for (const f of fr) for (const q of Z.values()) if (f.intersectsBox(new H.Box3(new H.Vector3(q.b[0] - 40, -20, q.b[1] - 40), new H.Vector3(q.b[2] + 40, 420, q.b[3] + 40)))) { t += q.t; ch += q.m.size; zv++ }
    R.zonas[k] = { a_vista: zv / 4, chamadas: Math.round(ch / 4), mil_tri: Math.round(t / 4e3) };
  }
  // cores: quantos materiais só diferem na cor?
  const ass = m => { const o = [m.type, m.customProgramCacheKey?.()]; for (const k in m) { const x = m[k]; if (/^(uuid|id|name|version|color|userData|_listeners|__\w*)$/.test(k) || typeof x == 'function') continue; o.push(k + (x?.isTexture ? x.uuid : x?.isColor ? x.getHexString() : typeof x == 'object' ? JSON.stringify(x) : x)) } return o.join() + m.onBeforeCompile };
  const S = { malhas: 0, materiais: new Set, sem_cor: new Set, juntas: new Set }, cf = new H.Frustum().setFromProjectionMatrix(new H.Matrix4().multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse));
  const pk = new Map(); let pecas = 0, repet = 0; const cores = new Set;
  for (const o of sc.children) if (o != V3.cupula) o.traverseVisible(q => { if (!q.isMesh || q.isSkinnedMesh) return; if (q.isInstancedMesh) { if (!q.count) return; repet++; pecas += q.count; const a = q.instanceColor?.array; if (a) for (let i = 0; i < q.count; i++) cores.add([a[i * 3], a[i * 3 + 1], a[i * 3 + 2]].map(x => x.toFixed(3)).join()); return } if (q.frustumCulled && !cf.intersectsObject(q)) return; for (const m of mats(q)) { S.malhas++; S.materiais.add(m.uuid); const k = ass(m); S.sem_cor.add(k); S.juntas.add(k + q.castShadow + q.receiveShadow + q.renderOrder) } });
  R.cores = { malhas_soltas_a_vista: S.malhas, materiais: S.materiais.size, materiais_se_a_cor_fosse_por_ponto: S.sem_cor.size, chamadas_minimas_juntando_tudo: S.juntas.size, malhas_repetidas: repet, pecas_repetidas: pecas, cores_diferentes_nas_pecas: cores.size };
  // prova directa: as mesmas peças com as cores de hoje e, só nesta cópia de teste, todas da mesma cor
  const um = () => { re.shadowMap.needsUpdate = false; re.info.reset(); const t = __agora(); re.render(sc, cm); const n = re.info.render.calls; g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return [__agora() - t, n] }, L = []; for (const o of sc.children) o.traverseVisible(q => { if (q.isInstancedMesh && q.instanceColor && q.count) L.push([q.instanceColor, q.instanceColor.array.slice()]) });
  const A = [[], []]; let n = [0, 0]; um(); for (let i = 0; i < 7; i++) for (const k of [0, 1]) { for (const [a, o] of L) { k ? a.array.fill(.6) : a.array.set(o); a.needsUpdate = true } um(); const r = um(); A[k].push(r[0]); n[k] = r[1] } for (const [a, o] of L) { a.array.set(o); a.needsUpdate = true }
  const md = a => Math.round(a.sort((x, y) => x - y)[3]); R.prova = { cores_de_hoje: { ms: md(A[0]), chamadas: n[0] }, tudo_da_mesma_cor: { ms: md(A[1]), chamadas: n[1] } };
  return R;
};
(async () => {
  const solta = await M.fila(), j = await M.abreRua(); try { for (const n of (process.argv[2] || 'bairro').split(',')) { await M.monta(j, { s: M.SITIOS[n], hora: 12, modo: 'tras' }); console.log(JSON.stringify({ sitio: n, ...await j.ev(CONTAS) })) } } finally { await j.fecha(); solta() }
})().catch(e => { console.error(e); process.exit(1) });
