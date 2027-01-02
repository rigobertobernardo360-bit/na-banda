// CONDUZIR LEVE, parte "predios". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={predios:0}
// Duas poupanças, as duas só mudam a ORDEM em que se pinta (o que está mais perto primeiro, para o que fica tapado não se pintar):
//  1. cidade: dentro de cada peça repetida, da mais perto para a mais longe, cada vez que o corta() refaz a lista
//  2. Cidade Nova: as peças repetidas pintam-se antes do chão, que fica em boa parte tapado por elas
(window.novoLeve ??= {}).predios = X => {
const NOMES = ['S', 'Cy', 'Sp', 'Co', 'Pr', 'Vd', 'Lz', 'Pt', 'Pf', 'Cp', 'Fl', 'Gr', 'Cn'], NG = 48, CONTA = new Int32Array(NG);
const MEU = new Map(); // malha -> { v: versão depois de ordenar, n, m, c: cópia de antes, para repor }
let ORD = [], novas = null, nFilhos = 0, cedo = [], grupo = new Uint8Array(0), destino = new Int32Array(0);

// reparte as peças i0..i1 por distância (contagem, sem criar listas) e escreve-as por essa ordem
function junta(A, i0, i1, px, pz) {
  CONTA.fill(0);
  for (let i = i0; i < i1; i++) {
    const o = i * 16, meio = .5 * Math.max(Math.abs(A[o]) + Math.abs(A[o + 8]), Math.abs(A[o + 2]) + Math.abs(A[o + 10]));
    const d = Math.max(0, Math.hypot(A[o + 12] - px, A[o + 14] - pz) - meio);
    const g = Math.min(NG - 1, Math.sqrt(d) | 0); grupo[i] = g; CONTA[g]++;
  }
  for (let g = 0, s = i0; g < NG; g++) { const n = CONTA[g]; CONTA[g] = s; s += n; }
  for (let i = i0; i < i1; i++) destino[i] = CONTA[grupo[i]]++;
}
function ordena(m, sombra, cm) {
  const im = m.instanceMatrix, ic = m.instanceColor, n = m.count;
  let q = MEU.get(m);
  if (q && q.v === im.version && q.n === n) return;
  if (!q) MEU.set(m, q = { m: new Float32Array(im.array.length), c: new Float32Array(ic.array.length) });
  q.n = n; q.v = im.version;
  if (n < 2) { q.feito = 0; return; }
  const A = q.m, C = q.c, B = im.array, D = ic.array;
  for (let i = 0; i < n * 16; i++) A[i] = B[i];
  for (let i = 0; i < n * 3; i++) C[i] = D[i];
  if (grupo.length < n) { grupo = new Uint8Array(n * 2); destino = new Int32Array(n * 2); }
  // as primeiras "corte" peças são as que fazem sombra: ordenam-se à parte, para continuarem a ser as primeiras
  const corte = sombra == null ? n : Math.min(sombra, n), px = cm.position.x, pz = cm.position.z;
  junta(A, 0, corte, px, pz); junta(A, corte, n, px, pz);
  for (let i = 0; i < n; i++) {
    const j = destino[i];
    for (let k = 0; k < 16; k++) B[j * 16 + k] = A[i * 16 + k];
    D[j * 3] = C[i * 3]; D[j * 3 + 1] = C[i * 3 + 1]; D[j * 3 + 2] = C[i * 3 + 2];
  }
  im.needsUpdate = ic.needsUpdate = true; q.v = im.version; q.feito = 1;
}
function repoeOrdem() {
  for (const [m, q] of MEU) {
    const im = m.instanceMatrix, ic = m.instanceColor;
    if (!q.feito || q.v !== im.version) continue; // o corta() já a refez: está na ordem dele
    for (let i = 0; i < q.n * 16; i++) im.array[i] = q.m[i];
    for (let i = 0; i < q.n * 3; i++) ic.array[i] = q.c[i];
    im.updateRange = { offset: 0, count: q.n * 16 }; ic.updateRange = { offset: 0, count: q.n * 3 };
    im.needsUpdate = ic.needsUpdate = true;
  }
  MEU.clear();
}
// Cidade Nova: só as cópias opacas (prédios, árvores, mobília de rua); as transparentes ficam como estão
function adianta(sc) {
  if (novas === sc && nFilhos === sc.children.length) return;
  repoeCedo(); novas = sc; nFilhos = sc.children.length;
  sc.traverse(o => {
    if (!o.isInstancedMesh || o.userData.o === undefined || o.material.transparent || !o.material.depthWrite) return;
    cedo.push([o, o.renderOrder]); o.renderOrder = -.5;
  });
}
function repoeCedo() { for (const [o, r] of cedo) o.renderOrder = r; cedo = []; novas = null; }
const desfaz = () => { repoeOrdem(); repoeCedo(); };

return {
  quadro(sc, cm, dt, nova) {
    if (!X.on()) { if (MEU.size || novas) desfaz(); return; }
    if (nova) { adianta(sc); return; }
    if (novas) { cedo = []; novas = null; } // a Cidade Nova já fechou: não a prender na memória
    const lv = X.v3()?.lv; if (!lv) return;
    if (ORD.lv !== lv) { ORD = NOMES.map(k => lv[k]); ORD.lv = lv; }
    for (const q of ORD) {
      ordena(q.m, q.m.nS, cm);
      if (q.lo) ordena(q.lo, null, cm);
    }
  },
  desfaz
};
};
