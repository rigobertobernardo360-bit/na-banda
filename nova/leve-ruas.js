// CONDUZIR LEVE, parte "ruas". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={ruas:0}
// 1) O chão, as ruas e o mar passam a ser pintados DEPOIS das casas, e o céu em último: só se pinta o que fica mesmo à vista (medido: quase metade dos pontos).
//    Na Cidade Nova só o céu: lá, adiar o chão pintava MAIS pontos (medido).
// 2) O avião parado no aeroporto (28 peças que só diferem na cor) passa a um só desenho, com a cor em cada vértice.
(window.novoLeve ??= {}).ruas = X => {
// ordem: 0 (casas, peças, carros) < chão .5 < céu .9 < o que o jogo já põe em 1, 2 e 3; os transparentes são outra lista e não mudam
const CHAO = .5, CEU = .9, EST = new Map();   // uma ficha por cena (cidade e Cidade Nova)
const ficha = sc => { let e = EST.get(sc); if (!e) EST.set(sc, e = { ord: new Map(), ceu: null, juntas: new Map(), n: -1, t: 0 }); return e };
// céu da cidade: não escreve profundidade, por isso tudo o pintava por cima; em último, tem de ficar no fundo de tudo
const poeCeu = (e, c) => {
  if (c.material.depthWrite) { e.ceu = { c, ro: c.renderOrder }; c.renderOrder = CEU; return }   // Cidade Nova: a cúpula escreve profundidade, basta a ordem
  const m = c.material, f = m.onBeforeCompile, k = m.customProgramCacheKey, br = c.onBeforeRender, u = { value: 1 }, raio = c.geometry.parameters?.radius || 0;
  // só nas câmaras que alcançam o céu: no retrovisor e no ecrã do palco ele fica cortado pela distância, como sempre ficou
  c.onBeforeRender = (r, s, cam) => { u.value = raio * c.matrixWorld.getMaxScaleOnAxis() < cam.far ? 1 : 0 };
  m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.uniforms.nbCeu = u; s.vertexShader = 'uniform float nbCeu;\n' + s.vertexShader.replace(/}\s*$/, 'if(nbCeu>.5)gl_Position.z=gl_Position.w*.999999;}') };
  m.customProgramCacheKey = () => f.toString() + 'ceufim'; m.needsUpdate = true;
  e.ceu = { c, ro: c.renderOrder, m, f, k, br }; c.renderOrder = CEU;
};
const tiraCeu = e => { const q = e.ceu; if (!q) return; e.ceu = null; q.c.renderOrder = q.ro; if (q.m) { q.c.onBeforeRender = q.br; q.m.onBeforeCompile = q.f; q.m.customProgramCacheKey = q.k; q.m.needsUpdate = true } };
// peças que só diferem na cor, dentro de um grupo que nunca se mexe peça a peça
const assina = g => g.children.length >= 10 && g.children.every(o => { const m = o.material; return o.isMesh && !o.isInstancedMesh && !o.children.length && m.isMeshPhongMaterial }) ? g.children.filter(o => !o.userData.junta) : null;
const igual = (a, b) => { const m = a.material, n = b.material; return m.type == n.type && m.shininess === n.shininess && m.side == n.side && !m.map && !n.map && !m.transparent && !n.transparent && !m.vertexColors && !n.vertexColors && m.emissive.equals(n.emissive) && (!m.specular || m.specular.equals(n.specular)) && a.castShadow == b.castShadow && a.receiveShadow == b.receiveShadow && a.renderOrder == b.renderOrder };
const funde = L => {
  const P = [], N = [], C = [], I = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(); let base = 0;
  for (const o of L) {
    o.updateMatrix(); nm.getNormalMatrix(o.matrix); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color, ix = g.index;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b) }
    for (let i = 0, t = ix ? ix.count : p.count; i < t; i++) I.push(base + (ix ? ix.getX(i) : i));
    base += p.count;
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I);
  const m = L[0].material.clone(); m.color.setRGB(1, 1, 1); m.vertexColors = true;
  const q = new THREE.Mesh(g, m); q.userData.junta = 1; q.castShadow = L[0].castShadow; q.receiveShadow = L[0].receiveShadow; q.renderOrder = L[0].renderOrder; return q;
};
const solta = (g, j) => { g.remove(j.q); j.q.geometry.dispose(); j.q.material.dispose(); for (const o of j.L) o.visible = true };
const junta = (e, g) => {
  const j = e.juntas.get(g);
  if (j) { if (j.mat === j.L[0].material) { j.q.castShadow = j.L[0].castShadow; return } solta(g, j); e.juntas.delete(g) }   // a qualidade mudou os materiais: refaz
  const L = assina(g); if (!L) return;
  if (L.length < 10 || !L.every(o => o.visible && igual(o, L[0]))) return;
  const q = funde(L); g.add(q); for (const o of L) o.visible = false; e.juntas.set(g, { q, L, mat: L[0].material });
};
let cx = null;   // o three só chega depois deste ficheiro
const chaoDe = o => {
  const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.renderOrder || Array.isArray(m) || m.transparent || m.polygonOffset || !m.depthWrite) return false;
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox) return false;
  o.updateWorldMatrix(true, false); (cx ??= new THREE.Box3()).copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  return cx.max.y - cx.min.y < 12 && Math.max(cx.max.x - cx.min.x, cx.max.z - cx.min.z) > 300;
};
const ve = (sc, e, nova) => {
  for (const o of [...e.ord.keys()]) if (!o.parent) e.ord.delete(o);
  let ceu = nova ? null : X.v3()?.cupula, mau = false;
  sc.traverse(o => {
    const m = o.material; if (!m || Array.isArray(m)) return;
    if (nova && !ceu && o.parent === sc && o.isMesh && m.side === THREE.BackSide && o.geometry.parameters?.radius > 3000) ceu = o;
    if (o !== ceu && !m.transparent && (!m.depthWrite || !m.depthTest)) mau = true;
    if (!nova && !e.ord.has(o) && o !== ceu && chaoDe(o)) { e.ord.set(o, o.renderOrder); o.renderOrder = CHAO }
  });
  if (!nova) for (const g of sc.children) if (g.isGroup) junta(e, g);
  // um opaco que não escreva profundidade seria tapado pelo céu em último: nesse caso o céu fica onde estava
  if (mau || !ceu || ceu.parent !== sc) tiraCeu(e); else if (e.ceu?.c !== ceu) { tiraCeu(e); poeCeu(e, ceu) }
};
const desfaz = () => { for (const e of EST.values()) { tiraCeu(e); for (const [o, r] of e.ord) o.renderOrder = r; for (const [g, j] of e.juntas) solta(g, j) } EST.clear() };
return {
  quadro(sc, cm, dt, nova) {
    if (!X.on()) { if (EST.size) desfaz(); return }
    if (!nova && EST.size > 1) for (const s of [...EST.keys()]) if (s !== sc) EST.delete(s);   // a Cidade Nova já fechou: não a prender na memória
    const e = ficha(sc); e.t += dt;
    // só percorre a cena quando entra ou sai alguma coisa (no máximo 2 vezes por segundo) e de 3 em 3 segundos
    if (e.n < 0 || e.t > 3 || e.t > .5 && e.n !== sc.children.length) { e.t = 0; ve(sc, e, nova); e.n = sc.children.length }
  },
  desfaz
};
};
