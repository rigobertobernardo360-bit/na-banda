// CONDUZIR LEVE, parte "sombras". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={sombras:0}
// 1) Refazer o mapa: não se desenha o que fica fora do quadrado do sol (não podia deixar sombra), nem peças repetidas de fora,
//    as bolas dos carros fazem sombra com menos triângulos, e o quadrado anda em pontos inteiros do mapa, para a borda das sombras não tremer.
// 2) Receber sombra: window.nbSombraChunk(H) muda o cálculo por ponto antes de os materiais se fazerem. Quem liga ou desliga em
//    andamento é o sun.shadow.radius (o PCFSoft não o usa): 1 = como dantes, 2 = poupado.
window.nbSombraChunk = H => {
  const C = H.ShaderChunk; if (C.nbSombra) return;
  const troca = (k, a, b) => { if (C[k].split(a).length != 2) return console.warn('sombra ' + k); C[k] = C[k].replace(a, () => b) };
  // face virada contra o sol: a luz directa já é zero, não vale a pena ir ao mapa
  troca('lights_fragment_begin', 'directionalLightShadow = directionalLightShadows[ i ];\n\t\tdirectLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ?',
    'directionalLightShadow = directionalLightShadows[ i ];\n\t\t#ifdef CLEARCOAT\n\t\tbool nbSol = true;\n\t\t#else\n\t\tbool nbSol = directionalLightShadow.shadowRadius < 1.5 || dot( geometry.normal, directLight.direction ) > 0.0;\n\t\t#endif\n\t\tdirectLight.color *= all( bvec3( directLight.visible, receiveShadow, nbSol ) ) ?');
  // PCFSoft: se os quatro cantos e o meio da zona que se ia ler dizem o mesmo, as outras dez leituras não mudam nada
  const P = C.shadowmap_pars_fragment, i = P.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), f = P.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i), a = P.indexOf('shadow = (', i);
  if (i < 0 || f < 0 || a < 0 || a > f) return console.warn('sombra pcf');
  const todo = P.slice(a, f);
  C.shadowmap_pars_fragment = P.slice(0, a) + `float nbM = -1.0;
			if ( shadowRadius > 1.5 ) {
				float a = texture2DCompare( shadowMap, uv - texelSize, shadowCoord.z );
				float b = texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z );
				float c = texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z );
				float d = texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z );
				float e = texture2DCompare( shadowMap, uv, shadowCoord.z );
				float g = texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z );
				float s = a + b + c + d + e + g;
				if ( s < 0.5 || s > 5.5 ) nbM = e;
			}
			if ( nbM >= 0.0 ) shadow = nbM;
			else ` + todo + P.slice(f);
  C.nbSombra = 1;
};
(window.novoLeve ??= {}).sombras = X => {
  const H = () => window.THREE;
  let re = null, rb = null, sm = null, sr = null, antes = null, sol = null, cenaSol = null, bolas = null, baixa = null, vez = 0;
  const caixas = new WeakMap(), pecas = new Set(), copias = new WeakMap(); let refeitas = 0;
  // folga: só o material da sombra pode mexer os pontos; o normal não conta no mapa
  const folga = o => { const d = o.customDepthMaterial; return d && d.onBeforeCompile !== H().Material.prototype.onBeforeCompile ? 60 : 2 };
  let F, B, b0, M, V;
  // a caixa no mundo de tudo o que o objecto desenha; null = não sei, desenha-se
  const caixa = (o, g) => {
    if (o.isSkinnedMesh) return null;
    const p = g.attributes.position; if (!p) return null;
    if (!g.boundingBox || g.userData.nbV !== p.version) { g.computeBoundingBox(); g.userData.nbV = p.version }
    let c = caixas.get(o); if (!c) caixas.set(o, c = { b: new (H().Box3)(), m: new Float64Array(16), iv: -1, n: -1, g: null, gv: -1 });
    const e = o.matrixWorld.elements, n = o.isInstancedMesh ? o.count : 1, iv = o.isInstancedMesh ? o.instanceMatrix.version : 0;
    const de = o.isInstancedMesh ? o.instanceMatrix : null; let igual = c.de === de && c.g === g && c.gv === p.version && c.n === n && c.iv === iv; for (let i = 0; igual && i < 16; i++) if (c.m[i] !== e[i]) igual = false;
    if (!igual) {
      c.de = de; c.g = g; c.gv = p.version; c.n = n; c.iv = iv; c.m.set(e); c.b.makeEmpty();
      if (!o.isInstancedMesh) c.b.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      else { const A = o.instanceMatrix.array; for (let i = 0; i < n; i++) { M.fromArray(A, i * 16).premultiply(o.matrixWorld); c.b.union(b0.copy(g.boundingBox).applyMatrix4(M)) } }
      c.b.expandByScalar(folga(o));
    }
    return c.b;
  };
  const ligaRe = r => {
    re = r; const T = H(); F = new T.Frustum(); B = new T.Box3(); b0 = new T.Box3(); M = new T.Matrix4(); V = new T.Vector3();
    rb = re.renderBufferDirect; antes = function (cam, cena, g, mat, o, grp) {
      if (cena === null && cam.isOrthographicCamera && X.on()) { // cena nula = é o desenho do mapa de sombras
        if (o.isInstancedMesh && o.instanceMatrix.count >= 8) pecas.add(o);
        const c = caixa(o, g); if (c) { F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!F.intersectsBox(c)) return }
      }
      return rb.apply(this, arguments);
    }; re.renderBufferDirect = antes;
    sm = re.shadowMap; const r0 = sm.render; sr = function (luzes, ...a) {
      if (!sm.needsUpdate || !X.on()) return r0.call(this, luzes, ...a);
      const L = [], G = (bolas || []).map(o => { const g = o.geometry; o.geometry = baixa; return [o, g] });
      try { if (luzes.length == 1 && luzes[0] === sol) aparta(L); return r0.call(this, luzes, ...a) }
      finally { for (const [o, g] of G) o.geometry = g; for (const [o, m, n, ns] of L) { o.instanceMatrix = m; o.count = n; if (ns != null) o.nS = ns } }
    }; sr.r0 = r0; sm.render = sr;
  };
  // das peças repetidas, o mapa só recebe as que tocam no quadrado do sol: vão numa cópia da lista, reenviada só quando muda
  // quando o jogo larga a memória gráfica de uma peça (LGZ.sai), larga-se também a cópia
  const ouve = new WeakSet(), larga = o => { if (ouve.has(o)) return; ouve.add(o); o.addEventListener('dispose', () => copias.delete(o)) };
  const aparta = L => {
    if (++refeitas % 300 == 0) pecas.clear(); // não guardar para sempre o que já saiu da cidade
    if (!pecas.size) return;
    const T = H(); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); sol.shadow.updateMatrices(sol);
    const P = sol.shadow.getFrustum().planes;
    for (const o of pecas) {
      const de = o.instanceMatrix, n = o.nS != null && o.nS < o.count ? o.nS : o.count, g = o.geometry;
      if (!o.castShadow || !n) continue;
      if (!g.boundingSphere) g.computeBoundingSphere();
      let c = copias.get(o);
      if (!c || c.a.array.length !== de.array.length) copias.set(o, c = { a: new T.InstancedBufferAttribute(new Float32Array(de.array.length), 16), ix: new Int32Array(de.count), n: -1, v: -1 }), larga(o);
      const A = de.array, E = o.matrixWorld.elements, S = g.boundingSphere, C = S.center, mar = folga(o), mundo = o.matrixWorld.getMaxScaleOnAxis();
      let k = 0, mudou = c.v !== de.version;
      for (let i = 0; i < n; i++) {
        const j = i * 16, x = A[j] * C.x + A[j + 4] * C.y + A[j + 8] * C.z + A[j + 12], y = A[j + 1] * C.x + A[j + 5] * C.y + A[j + 9] * C.z + A[j + 13], z = A[j + 2] * C.x + A[j + 6] * C.y + A[j + 10] * C.z + A[j + 14];
        V.set(x, y, z).applyMatrix4(o.matrixWorld);
        // tamanho: a soma dos três eixos chega sempre (mesmo com a peça torta)
        const r = S.radius * mundo * (Math.hypot(A[j], A[j + 1], A[j + 2]) + Math.hypot(A[j + 4], A[j + 5], A[j + 6]) + Math.hypot(A[j + 8], A[j + 9], A[j + 10])) + mar;
        let dentro = true; for (let p = 0; dentro && p < 6; p++) if (P[p].distanceToPoint(V) < -r) dentro = false;
        if (dentro) { if (c.ix[k] !== i) { c.ix[k] = i; mudou = true } k++ }
      }
      if (k === n) continue; // estão todas: fica como está
      if (mudou || c.n !== k) { const B = c.a.array; for (let q = 0; q < k; q++) B.set(A.subarray(c.ix[q] * 16, c.ix[q] * 16 + 16), q * 16); c.n = k; c.v = de.version; c.a.updateRange.count = Math.max(1, k) * 16; c.a.needsUpdate = true }
      L.push([o, de, o.count, o.nS]); o.instanceMatrix = c.a; o.count = k; if (o.nS != null) o.nS = k;
    }
  };
  // as bolas (rodas, cabeças) têm 352 triângulos cada; para a sombra chegam 108
  const procuraBolas = sc => { const T = H(); baixa ??= new T.SphereGeometry(1.025, 10, 7); bolas = sc.children.filter(o => o.isInstancedMesh && o.castShadow && o.geometry.type == 'SphereGeometry' && o.geometry.parameters.radius == 1 && o.geometry.parameters.widthSegments > 10) };
  // o quadrado do sol anda só em pontos inteiros do mapa
  const acerta = () => {
    const s = sol.shadow.camera, t = sol.target.position, T = H();
    const z = new T.Vector3().subVectors(sol.position, t).normalize(), x = new T.Vector3(0, 1, 0).cross(z).normalize(), y = new T.Vector3().crossVectors(z, x);
    const px = (s.right - s.left) / sol.shadow.mapSize.x, py = (s.top - s.bottom) / sol.shadow.mapSize.y, a = t.dot(x), b = t.dot(y);
    V.set(0, 0, 0).addScaledVector(x, Math.round(a / px) * px - a).addScaledVector(y, Math.round(b / py) * py - b);
    if (V.lengthSq() < 1e-8) return;
    t.add(V); sol.position.add(V); sol.target.updateMatrixWorld();
  };
  let estava = null;
  return {
    quadro(sc, cm, dt, nova) {
      const V3 = X.v3(); if (!V3?.re || !H()) return;
      if (!re) ligaRe(V3.re);
      if (sc !== cenaSol) { cenaSol = sc; pecas.clear(); sol = sc.children.find(o => o.isDirectionalLight && o.castShadow !== undefined && o.shadow) || null; bolas = null; vez = 0 }
      const on = X.on(); if (on !== estava) { estava = on; re.shadowMap.needsUpdate = true }
      if (!sol) return;
      sol.shadow.radius = on ? 2 : 1;
      if (!on) return;
      if (!bolas || !bolas.length && vez++ % 120 == 0) procuraBolas(sc);
      if (sol.castShadow) acerta();
    },
    desfaz() {
      if (sol) sol.shadow.radius = 1;
      if (re) { if (re.renderBufferDirect === antes) re.renderBufferDirect = rb; if (sm.render === sr) sm.render = sr.r0; re.shadowMap.needsUpdate = true }
      pecas.clear(); re = sol = cenaSol = bolas = null; estava = null;
    }
  };
};
