// O SILENCIO: o crime, em 3D. A sombra de capuz, o fumo, a rua e a casa. Luz e sombra proprias, leves (um so passe).
// window.sbPalco(A) cria o palco; window.sbSombra(P) e window.sbFumo(P, o) servem tambem a chegada do detetive.
// window.sbCrime(n, A) devolve as cenas no formato de sempre {d, cer, luz, cam, at, n, txt}.
// A = funcoes do motor. Obrigatorias: V3 (sc, re), atF, nota22, chia, susto, baque, vibra, calm. O resto e opcional.
(() => {
  const TAU = Math.PI * 2, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mis = (a, b, k) => a + (b - a) * lim(k), sua = k => (k = lim(k), k * k * (3 - 2 * k)), ent = (k, a, b) => sua((k - a) / (b - a));
  const OX = -9000, OZ = -4000, DZ = -5000; // a origem das cenas antigas e, longe dela, o palco
  const cor = s => [1, 3, 5].map(i => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);
  const NL = 7;
  // ---------- pecas de construcao: tudo numa so malha ----------
  const obra = H => {
    const p = [], n = [], c = [], e = [], M = new H.Matrix4(), Q = new H.Quaternion(), E = new H.Euler(), v = new H.Vector3(), N3 = new H.Matrix3(), K = {};
    const mete = (g, co, em) => { const a = g.attributes, q = cor(co); N3.getNormalMatrix(M);
      for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(M); p.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(N3).normalize(); n.push(v.x, v.y, v.z); c.push(...q); e.push(em) } };
    const geo = (k, f) => { if (!K[k]) { const g = f(); K[k] = g.index ? g.toNonIndexed() : g } return K[k] }, pos = (x, y, z, w, h, d, rx, ry, rz) => M.compose(new H.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new H.Vector3(w, h, d));
    const o = { b: (x, y, z, w, h, d, co, q = {}) => { pos(x, y, z, w, h, d, q.rx || 0, q.ry || 0, q.rz || 0); mete(geo('b', () => new H.BoxGeometry(1, 1, 1)), co, q.em || 0); return o },
      c: (x, y, z, r, h, co, q = {}) => { pos(x, y, z, r, h, q.r2 || r, q.rx || 0, q.ry || 0, q.rz || 0); mete(geo('c' + (q.t ?? 1), () => new H.CylinderGeometry(q.t ?? 1, 1, 1, 12)), co, q.em || 0); return o },
      s: (x, y, z, w, h, d, co, q = {}) => { pos(x, y, z, w, h, d, 0, 0, 0); mete(geo('s', () => new H.SphereGeometry(1, 12, 8)), co, q.em || 0); return o },
      fio: (a, b, f, r, co) => { let u = a; for (let i = 1; i < 9; i++) { const t = i / 8, w = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * t - (j == 1 ? Math.sin(t * Math.PI) * f : 0)), d = new H.Vector3(w[0] - u[0], w[1] - u[1], w[2] - u[2]), l = d.length(); M.compose(new H.Vector3((u[0] + w[0]) / 2, (u[1] + w[1]) / 2, (u[2] + w[2]) / 2), Q.setFromUnitVectors(new H.Vector3(0, 1, 0), d.normalize()), new H.Vector3(r, l, r)); mete(geo('f', () => new H.CylinderGeometry(1, 1, 1, 4)), co, 0); u = w } return o },
      geo: () => { const g = new H.BufferGeometry(), f = (k, a, s) => g.setAttribute(k, new H.BufferAttribute(new Float32Array(a), s)); f('position', p, 3); f('normal', n, 3); f('co', c, 3); f('em', e, 1); return g } };
    return o };
  const LUZ = `uniform vec4 lp[${NL}];uniform vec3 lc[${NL}];uniform vec3 ceu,chao,lua,luad,fo;uniform vec2 nev;
   vec3 luzes(vec3 w,vec3 n,float s0){vec3 r=mix(chao,ceu,n.y*.5+.5)+lua*max(0.,dot(n,luad));for(int i=0;i<${NL};i++){vec3 d=lp[i].xyz-w;float l=length(d),a=lp[i].w/(lp[i].w+l);a*=a;a*=a;r+=lc[i]*a*(max(0.,dot(n,d/l))*.88+.12)*(i==0?s0:1.);}return r;}
   vec3 fim(vec3 c){c*=1.45;c=c/(1.+c*.38);return pow(max(c,vec3(0.)),vec3(.4545));}`;
  const palco = A => {
    if (palco.P && palco.P.sc == A.V3.sc) { palco.P.A = A; return palco.P }
    const H = window.THREE, sc = A.V3.sc, re = A.V3.re, g = new H.Group(), leve = !!(typeof A.leve == 'function' ? A.leve() : A.leve ?? window.nbLeve), calmo = () => { const A = palco.P.A; return !!(typeof A.calm == 'function' ? A.calm() : A.calm) };
    g.position.set(OX, 0, OZ + DZ); g.visible = false; sc.add(g);
    // ruido macio para sujar paredes e rasgar o fumo
    const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; { const x = cv.getContext('2d'), d = x.createImageData(S, S), b = new Float32Array(S * S); let sd = 9; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      for (let f = 4, a = .5; f < 65; f *= 2, a *= .56) { const q = Array.from({ length: f * f }, rr); for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const u = i * f / S, v = y * f / S, a0 = u | 0, b0 = v | 0, s = sua(u - a0), t = sua(v - b0), k = (m, n) => q[(n % f) * f + m % f]; b[y * S + i] += a * mis(mis(k(a0, b0), k(a0 + 1, b0), s), mis(k(a0, b0 + 1), k(a0 + 1, b0 + 1), s), t) } }
      for (let i = 0; i < S * S; i++) { const v = lim((b[i] - .25) / .62) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255 } x.putImageData(d, 0, 0) }
    const ru = new H.CanvasTexture(cv); ru.wrapS = ru.wrapT = H.RepeatWrapping;
    const U = { lp: { value: Array.from({ length: NL }, () => new H.Vector4(0, -999, 0, 1)) }, lc: { value: Array.from({ length: NL }, () => new H.Vector3()) }, ceu: { value: new H.Vector3() }, chao: { value: new H.Vector3() }, lua: { value: new H.Vector3() }, luad: { value: new H.Vector3(0, .5, -.8).normalize() }, fo: { value: new H.Vector3() }, nev: { value: new H.Vector2(300, 1500) }, ru: { value: ru }, t: { value: 0 }, sm: { value: null }, sv: { value: new H.Matrix4() }, so: { value: 0 }, sr: { value: 900 }, org: { value: new H.Vector3(OX, 0, OZ + DZ) } };
    const mat = (o, u = {}) => new H.ShaderMaterial({ ...o, uniforms: Object.assign(u, U) });
    const mChao = mat({ vertexShader: `attribute vec3 co;attribute float em;uniform vec3 org;varying vec3 w,n,c;varying float e,z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz-org;n=normalize(mat3(modelMatrix)*normal);c=co;e=em;vec4 v=viewMatrix*q;z=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform sampler2D ru,sm;uniform mat4 sv;uniform vec3 org;uniform float so,sr;varying vec3 w,n,c;varying float e,z;${LUZ}
       float som(){if(so<.01)return 1.;vec4 q=sv*vec4(w+org,1.);if(q.w<=0.)return 1.;vec2 u=q.xy/q.w*.5+.5;if(u.x<.01||u.y<.01||u.x>.99||u.y>.99)return 1.;float d=q.w/sr-.012,s=0.,r=.0042,h=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)*6.28;for(int i=0;i<8;i++){float a=h+float(i)*2.4,b=r*sqrt((float(i)+.5)/8.);s+=step(d,texture2D(sm,u+vec2(cos(a),sin(a))*b).r);}return mix(1.,s*.125,so);}
       void main(){vec3 m=normalize(n),a=abs(m);vec2 u=a.y>.6?w.xz:a.x>a.z?w.zy:w.xy;float g=texture2D(ru,u*.0052).r*.7+texture2D(ru,u*.031).r*.5;vec3 k=c*(.5+g*.72);
       float pz=a.y>.6&&w.y<.3&&w.x>-44.&&w.x<44.&&w.z<400.&&c.b>.06?smoothstep(.5,.66,texture2D(ru,w.xz*.0061+.3).r):0.;
       vec3 o=k*luzes(w,m,som());if(pz>0.){vec3 v=normalize(w+org-cameraPosition),r=reflect(v,vec3(0.,1.,0.));vec3 h=vec3(0.);for(int i=0;i<${NL};i++){vec3 d=lp[i].xyz-w;float f=max(0.,dot(r,normalize(d)));h+=lc[i]*pow(f,70.)*.09;}o=mix(o,o*.5+h+fo*(.35+.9*pow(1.-max(0.,r.y),4.)),pz*.85);}
       o+=c*e;o=mix(o,fo,smoothstep(nev.x,nev.y,z));gl_FragColor=vec4(fim(o),1.);}` });
    // ceu: um fundo em degrade, com o brilho da cidade ao fundo
    const mCeu = mat({ depthWrite: false, side: H.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;vec4 v=viewMatrix*vec4(position*3000.+cameraPosition,1.);gl_Position=projectionMatrix*v;}', fragmentShader: `uniform sampler2D ru;uniform vec3 cz;varying vec3 d;${LUZ}void main(){vec3 q=normalize(d);float h=max(0.,q.y);vec3 c=mix(fo,cz,smoothstep(0.,.55,h));c*=.8+.5*texture2D(ru,q.xz/(h+.35)*.25).r;gl_FragColor=vec4(fim(c),1.);}` }, { cz: { value: new H.Vector3(.006, .012, .035) } });
    const ceu = new H.Mesh(new H.SphereGeometry(1, 24, 12), mCeu); ceu.frustumCulled = false; ceu.renderOrder = -20; g.add(ceu);
    // brilhos: halos e cones de luz, somados a imagem
    const gBr = new H.PlaneGeometry(1, 1), mBr = () => mat({ transparent: true, depthWrite: false, blending: H.AdditiveBlending, vertexShader: 'uniform vec2 ta;varying vec2 u;void main(){u=uv*2.-1.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*ta;v.z+=6.;gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform vec3 k;varying vec2 u;void main(){float r=max(0.,1.-length(u));gl_FragColor=vec4(k*(r*r*r+.6*pow(r,9.)),1.);}' }, { k: { value: new H.Vector3() }, ta: { value: new H.Vector2(90, 90) } });
    const halo = (pai, x, y, z, w, h = w) => { const m = new H.Mesh(gBr, mBr()); m.position.set(x, y, z); m.material.uniforms.ta.value.set(w, h); m.frustumCulled = false; m.renderOrder = 3; pai.add(m); return m.material.uniforms.k.value };
    const gCo = new H.CylinderGeometry(.06, 1, 1, 20, 1, true); gCo.translate(0, -.5, 0);
    const cone = (pai, x, y, z, r, h) => { const m = new H.Mesh(gCo, mat({ transparent: true, depthWrite: false, side: H.DoubleSide, blending: H.AdditiveBlending, vertexShader: 'varying float y,f;void main(){y=-position.y;vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(normal.x,0.,normal.z));f=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform vec3 k;varying float y,f;void main(){gl_FragColor=vec4(k*pow(max(0.,1.-y),1.4)*f*f*.30,1.);}' }, { k: { value: new H.Vector3() } })); m.position.set(x, y, z); m.scale.set(r, h, r); m.renderOrder = 3; pai.add(m); return m.material.uniforms.k.value };
    // mapa de sombra da luz 0
    const T = leve ? 256 : 512, alvo = new H.WebGLRenderTarget(T, T, { minFilter: H.NearestFilter, magFilter: H.NearestFilter }), csS = new H.PerspectiveCamera(60, 1, 2, 900), scS = new H.Scene(), cS0 = new H.Color(); U.sm.value = alvo.texture;
    const P = { H, sc, re, g, U, mat, LUZ, leve, calmo, obra: () => obra(H), mChao, halo, cone, scS, A, cen: {}, fig: [],
      luz(i, x, y, z, c, k, r = 120) { U.lp.value[i].set(x, y, z, r); const q = typeof c == 'string' ? cor(c) : c; U.lc.value[i].set(q[0] * k, q[1] * k, q[2] * k) },
      amb(ce, ch, lu, fo, a = 300, b = 1500) { U.ceu.value.set(...ce); U.chao.value.set(...ch); U.lua.value.set(...lu); U.fo.value.set(...fo); U.nev.value.set(a, b) },
      faz(k, f) { return P.cen[k] ??= (() => { const q = new H.Group(); g.add(q); const r = f(q) || {}; r.g = q; return r })() },
      malha(pai, o, m = mChao) { const q = new H.Mesh(o.geo(), m); q.frustumCulled = false; pai.add(q); return q },
      // chama-se no principio de cada at(): mostra o palco so enquanto ha cena
      abre(k) { U.t.value = performance.now() / 1e3 % 1e3; for (let i = 0; i < NL; i++) U.lc.value[i].set(0, 0, 0); U.so.value = 0; for (const q in P.cen) P.cen[q].g.visible = q == k; for (const f of P.fig) { f.g.visible = false; if (f.s) f.s.visible = false } g.visible = true; requestAnimationFrame(() => g.visible = false) },
      // sombra verdadeira da luz 0, virada para (x,y,z). chama-se no fim do at()
      sombra(x, y, z, fov = 60, f = 1) { const l = U.lp.value[0], o = U.org.value; csS.fov = fov; csS.position.set(l.x + o.x, l.y, l.z + o.z); csS.up.set(0, 1, 0); csS.lookAt(x + o.x, y, z + o.z); csS.updateProjectionMatrix(); csS.updateMatrixWorld(); csS.matrixWorldInverse.copy(csS.matrixWorld).invert(); U.sv.value.multiplyMatrices(csS.projectionMatrix, csS.matrixWorldInverse); U.so.value = f;
        const a = re.getRenderTarget(), al = re.getClearAlpha(), au = re.shadowMap.needsUpdate; re.getClearColor(cS0); re.shadowMap.needsUpdate = false; re.setClearColor(0xffffff, 1); re.setRenderTarget(alvo); re.clear(); re.render(scS, csS); re.setRenderTarget(a); re.setClearColor(cS0, al); re.shadowMap.needsUpdate = au } };
    // quem pisa a luz: a mesma malha, pintada com a distancia
    P.mSom = (vs, u = {}) => new H.ShaderMaterial({ side: H.DoubleSide, uniforms: u, vertexShader: vs, fragmentShader: 'varying float z;void main(){gl_FragColor=vec4(vec3(z/900.),1.);}' });
    return palco.P = P };

  // ======== A SOMBRA: capuz, manto que ondula, maos compridas. Preta, sem cara ========
  const figura = H => { const v = [], b = [], nn = [], N = 30;
    const junta = (A, bo) => { const I = A.length, J = A[0].length, nm = A.map((l, i) => l.map((p, j) => { const f = (m, n) => A[Math.max(0, Math.min(I - 1, m))][((n % (J - 1)) + J - 1) % (J - 1)], a = f(i + 1, j), c = f(i - 1, j), d = f(i, j + 1), e = f(i, j - 1), u = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], w = [d[0] - e[0], d[1] - e[1], d[2] - e[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l) }));
      for (let i = 0; i < I - 1; i++) for (let j = 0; j < J - 1; j++) for (const [m, n] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { v.push(...A[m][n]); nn.push(...nm[m][n]); b.push(bo) } };
    // uma so silhueta, do bico do capuz ao chao: capuz em bico, ombros caidos, capa inteira. [altura, meia largura, meia fundura]
    const PF = [[0, 20.5, 16], [6, 19.6, 14.6], [16, 18.6, 12.6], [28, 17.4, 11], [38, 16.4, 9.8], [44, 15.7, 9.2], [48, 14.9, 8.8], [50.6, 13.4, 8.2], [52.6, 11, 7.6], [54.4, 8.6, 7.2], [56, 7, 7], [58, 6.5, 7.1], [60.5, 6.5, 7.3], [63, 6.1, 7], [65.4, 5.1, 6], [67.4, 3.7, 4.6], [69, 2.1, 2.8], [70.2, .7, 1], [70.6, .05, .05]];
    junta(PF.map(([y, rz, rx], i) => Array.from({ length: N + 1 }, (_, j) => { const t = j / N * TAU, f = lim((46 - y) / 40), d = 1 + Math.sin(t * 7 + y * .02) * .06 * f + Math.sin(t * 13 + 1) * .025 * f, ra = y < 1 ? Math.sin(t * 11) * 1.2 + 1 : 0; let x = Math.cos(t) * rx * d - 1.5 * (1 - y / 60); if (y > 55 && y < 66 && Math.cos(t) > .55) x -= (Math.cos(t) - .55) * 5; if (y > 60) x -= (y - 60) * .14; return [x, y + ra, Math.sin(t) * rz * d] })), 0);
    // mangas e dedos, desenhados ao longo de -y a partir do ombro
    for (const s of [-1, 1]) { const L = s < 0 ? 1 : 2, T = [[2, 5.2], [-6, 4.8], [-15, 4.9], [-23, 6], [-26, 6.8]]; junta(T.map(([y, r]) => Array.from({ length: 11 }, (_, j) => { const t = j / 10 * TAU; return [Math.cos(t) * r, y, Math.sin(t) * r * .85] })), L);
      const os = (a, c, r, q = r * .5) => junta([[a, r], [c, q]].map(([p, r]) => Array.from({ length: 6 }, (_, j) => { const t = j / 5 * TAU; return [p[0] + Math.cos(t) * r, p[1], p[2] + Math.sin(t) * r] })), L);
      os([0, -23, 0], [0, -30, 0], 1.5, 1.7); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 1.05; os([.2, -29.5, u], [1.4, -34, u * 1.5], .55, .48); os([1.4, -34, u * 1.5], [.2, -38.5 - (i == 1 || i == 2 ? 1 : 0), u * 1.9], .48, .14) } os([.6, -27, -s * 1.4], [2.8, -32, -s * 3.2], .6, .2) }
    const g = new H.BufferGeometry(); for (const [k, a, q] of [['position', v, 3], ['normal', nn, 3], ['bo', b, 1]]) g.setAttribute(k, new H.BufferAttribute(new Float32Array(a), q)); return g };
  const VF = `attribute float bo;uniform vec4 br;uniform vec3 mo;varying float z;
   mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
   vec3 corpo(vec3 p,inout vec3 n){if(bo>.5){float s=bo<1.5?-1.:1.;p*=smoothstep(.15,.6,bo<1.5?br.x:br.z);mat3 m=rx(-s*(bo<1.5?br.y:br.w))*rz(bo<1.5?br.x:br.z);p=m*p+vec3(.5,48.,s*9.);n=m*n;}
    float h=max(0.,1.-p.y/50.);p.x-=h*h*mo.y*7.;p.x+=sin(mo.x*2.+p.z*.16+p.y*.07)*h*1.7;p.z+=sin(mo.x+p.x*.2+p.y*.05)*h*2.1+sin(mo.x)*.7*mo.y*(p.y/60.);p.x+=mo.z*p.y*.01;p.y+=abs(sin(mo.x))*.8*mo.y*step(4.,p.y);return p;}`;
  const sombra = P => { const { H } = P, geo = palco.gF ??= figura(H), u = { br: { value: new H.Vector4(.12, .12, .12, .12) }, mo: { value: new H.Vector3() }, op: { value: 1 }, ri: { value: 1 } };
    const m = new H.Mesh(geo, P.mat({ side: H.DoubleSide, vertexShader: VF + 'uniform vec3 org;varying vec3 w,n,e;varying float py;void main(){vec3 q=normal;vec3 p=corpo(position,q);py=p.y;vec4 a=modelMatrix*vec4(p,1.);w=a.xyz-org;n=mat3(modelMatrix)*q;e=cameraPosition-a.xyz;vec4 v=viewMatrix*a;z=-v.z;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform sampler2D ru;uniform float t,op,ri;varying vec3 w,n,e;varying float py,z;${P.LUZ}void main(){float r=texture2D(ru,vec2(w.x+w.z,w.y)*.017+vec2(t*.03,-t*.07)).r;if(r+py*.085<.42||r>op*1.3)discard;vec3 m=normalize(n),v=normalize(e);if(dot(m,v)<0.)m=-m;float f=pow(1.-max(0.,dot(m,v)),3.5);vec3 l=luzes(w,m,1.);vec3 c=vec3(.0004,.0005,.0008)+min(l,vec3(1.2))*(.0004+f*.028*ri);c=mix(c,fo,smoothstep(nev.x,nev.y,z)*.35);gl_FragColor=vec4(fim(c),1.);}` }, u));
    const s = new H.Mesh(geo, P.mSom(VF + 'void main(){vec3 q=normal;vec4 v=viewMatrix*modelMatrix*vec4(corpo(position,q),1.);z=-v.z;gl_Position=projectionMatrix*v;}', u));
    // no mundo das sombras as pecas usam a posicao do mundo
    m.frustumCulled = s.frustumCulled = false; P.g.add(m); P.scS.add(s); const f = { g: m, s, u,
      // x,z: lugar; an: para onde olha; o.ph passada, o.mv 0..1, o.y, o.e tamanho, o.br bracos [frente, abertos, frente, abertos], o.op 0..1 (desfaz-se), o.so so a sombra, o.ss sem sombra, o.lua realce
      poe(x, z, an, o = {}) { const e = o.e || 1; m.position.set(x, o.y || 0, z); s.position.set(x + OX, o.y || 0, z + OZ + DZ); for (const q of [m, s]) { q.rotation.y = -an; q.scale.setScalar(e); q.visible = true } if (o.so) m.visible = false; if (o.ss) s.visible = false; u.br.value.set(...(o.br || [.1, .1, .1, .1])); u.mo.value.set(o.ph ?? P.U.t.value * 1.3, o.mv || 0, o.inc || 0); u.op.value = o.op ?? 1; u.ri.value = o.lua ?? 1 } }; P.fig.push(f); return f };

  // ======== O FUMO: poucas folhas macias, sem estado (a mesma cena da sempre o mesmo fumo) ========
  // sbFumo(P,{n, cor, al, tam:[nasce, morre], vida, sobe, abre, luz})  ->  .poe(t, t => [x,y,z] donde sai, {al, v:[x,y,z] vento})
  const fumo = (P, o = {}) => { const { H } = P, n = Math.max(6, Math.round((o.n || 40) * (P.leve ? .55 : 1))), vida = o.vida || 4, [t0, t1] = o.tam || [12, 34], al = o.al ?? .6, sobe = o.sobe ?? 2, abre = o.abre ?? 10, g = new H.InstancedBufferGeometry(), pl = new H.PlaneGeometry(1, 1), ps = new Float32Array(n * 4), pa = new Float32Array(n * 2);
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv); const aP = new H.InstancedBufferAttribute(ps, 4), aA = new H.InstancedBufferAttribute(pa, 2); g.setAttribute('ip', aP); g.setAttribute('ia', aA); g.instanceCount = n;
    const u = { k: { value: new H.Vector3(...(o.cor ? cor(o.cor) : [.002, .0025, .004])) }, lz: { value: o.luz ?? .03 } }, m = new H.Mesh(g, P.mat({ transparent: true, depthWrite: false, vertexShader: `attribute vec4 ip;attribute vec2 ia;uniform float lz;uniform vec3 org,k;varying vec2 u,s;varying float a;varying vec3 c;${P.LUZ}void main(){float r=ia.y*6.28+ip.w*.006*(ia.y-.5);u=uv*2.-1.;s=vec2(ia.y*7.3,ia.y*3.1);vec2 q=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy;vec4 w=modelMatrix*vec4(ip.xyz,1.);vec4 v=viewMatrix*w;v.xy+=q*ip.w*vec2(1.25,.8);a=ia.x;c=k+luzes(w.xyz-org,vec3(0.,.6,0.),1.)*lz;c=mix(c,fo,smoothstep(nev.x,nev.y,-v.z)*.7);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform sampler2D ru;uniform float t;varying vec2 u,s;varying float a;varying vec3 c;${P.LUZ}void main(){float r=length(u);float n=texture2D(ru,u*.17+s+vec2(0.,-t*.018)).r*.65+texture2D(ru,u*.39+s.yx+vec2(t*.02,0.)).r*.45;float k=smoothstep(1.,.15,r+(.55-n)*.9)*smoothstep(1.,.75,r)*a;if(k<.004)discard;gl_FragColor=vec4(fim(c),k);}` }, u));
    m.frustumCulled = false; m.renderOrder = o.ordem ?? 5; P.g.add(m); const h = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) };
    const f = { g: m, u, poe(t, de, q = {}) { const A = (q.al ?? 1) * al, v = q.v || [0, 0, 0]; for (let i = 0; i < n; i++) { const fa = i / n * vida, id = Math.floor((t + fa) / vida), age = t + fa - id * vida, k = age / vida, tb = t - age, r = h(i + id * 7.13), a = h(i * 1.7 + id * 3.1) * TAU, p = de(tb, r, i), b = Math.sqrt(h(i * 2.3 + id)) * abre * (.35 + k * .9);
      ps[i * 4] = p[0] + Math.cos(a) * b + v[0] * age; ps[i * 4 + 1] = Math.max(1, p[1] + sobe * age * (.5 + r) + v[1] * age); ps[i * 4 + 2] = p[2] + Math.sin(a) * b + v[2] * age; ps[i * 4 + 3] = mis(t0, t1, Math.sqrt(k)) * (.75 + r * .5); pa[i * 2] = A * sua(k * 7) * (1 - k) ** 1.1 * (p[3] ?? 1); pa[i * 2 + 1] = r } aP.needsUpdate = aA.needsUpdate = true; m.visible = true } }; P.fig.push(f); return f };
  Object.assign(window, { sbPalco: palco, sbSombra: sombra, sbFumo: fumo });

  // ======== sons ========
  const som = A => { const n = A.nota22 || (() => { }), c = A.chia || (() => { }), S = {
    grilos: (d, v = 1) => { for (let t = 0; t < d - .3; t += .62) for (let j = 0; j < 3; j++) n(4300 + (t * 10 % 3) * 60, .045, .010 * v, 'sine', 4250, t + j * .07) },
    radio: (d, v = 1) => { const M = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 740, 587, 494, 440]; for (let i = 0; i * .3 < d - .2; i++) { n(M[i % 16], .26, .022 * v, 'triangle', M[i % 16], i * .3); if (i % 2 == 0) n(M[i % 16] / 4, .24, .03 * v, 'triangle', M[i % 16] / 4, i * .3) } c(d, .006 * v, 3200) },
    apaga: at => { c(.07, .3, 2200, at); n(92, .5, .32, 'sine', 32, at) }, passos: (k, v = 1, e = .95) => { for (let i = 0; i < k; i++) { n(74, .2, .2 * v, 'sine', 40, .2 + i * e); c(.34, .02 * v, 420, .3 + i * e) } },
    grave: (d, v = 1) => { n(41, d, .24 * v, 'sine', 37); n(61.5, d, .05 * v, 'triangle', 58) }, cresce: (d, at = 0) => { n(58, d, .2, 'sawtooth', 160, at); n(932, d, .018, 'sine', 1180, at); n(988, d, .018, 'sine', 1230, at) },
    porta: (at = 0) => { n(210, 1.2, .022, 'sawtooth', 128, at); n(330, .8, .012, 'sawtooth', 410, at + .35) }, peito: (k, e = .8) => { for (let i = 0; i < k; i++) { n(60, .16, .36, 'sine', 38, i * e); n(54, .18, .26, 'sine', 34, i * e + .19) } } }; return S };

  // ======== A RUA ========
  const CAND = [150, 10, -130, -270, -410];
  const rua = P => P.faz('rua', g => { const o = P.obra(), am = '#ffb45a';
    o.b(0, -1, -500, 88, 2, 1700, '#4c5058'); for (const s of [-1, 1]) { o.b(s * 57, 1, -500, 26, 4, 1700, '#8d877c'); o.b(s * 260, -.6, -500, 400, 2, 1700, '#6b5a44') } for (let z = 200; z > -900; z -= 56) o.b(0, .15, z, 2, .1, 24, '#a8a698');
    const PT = ['#c98a4a', '#5f93a8', '#c9b48a', '#b0604a', '#7aa07a', '#d0a860', '#8f7aa0'];
    const casa = (s, z, w, h, c, lu) => { const x = s * 130, f = s * 90; o.b(x, h / 2, z, 80, h, w, c); o.b(x, h + 2, z, 88, 4, w + 8, '#6f665a'); o.b(f - s * .2, 5, z, 1.5, 10, w, '#5a4636');
      for (const u of [-w * .28, w * .28]) { o.b(f - s * .5, 44, z + u, 2, 26, 24, '#3d3226'); o.b(f - s * 1.2, 44, z + u, 2, 22, 20, lu && u < 0 ? '#ffc46a' : '#131a24', { em: lu && u < 0 ? 1.5 : 0 }); for (let i = 0; i < 4; i++) o.b(f - s * 3, 44, z + u - 7.5 + i * 5, .8, 24, .8, '#15171b'); o.b(f - s * 3, 44, z + u, .8, .8, 22, '#15171b') }
      o.b(f - s * .6, 24, z, 2, 48, 24, '#4a2f1d'); o.b(f - s * 1.4, 24, z, 2, 44, 20, '#70462a'); o.s(f - s * 3, 23, z + 7, 1.2, 1.2, 1.2, '#c9a13a'); o.b(f - s * 7, 54, z, 16, 2, 34, '#7a6f62');
      if (h > 100) for (const u of [-w * .28, w * .28]) o.b(f - s * .5, 94, z + u, 2, 24, 22, '#131a24');
      o.c(x + 14, h + 14, z + w * .25, 11, 22, '#2b4a66'); o.b(x - 20, h + 9, z - w * .2, 2, 16, 2, '#555555'); o.c(x - 20, h + 20, z - w * .2, 8, 2, '#c9ced3', { rz: 1 }) };
    [[-1, 60, 120, 74, 0], [-1, -80, 130, 112, 1], [-1, -226, 130, 72, 2], [-1, -376, 136, 118, 3], [-1, -520, 120, 76, 4], [-1, -660, 130, 110, 5], [1, 96, 130, 112, 5], [1, -50, 130, 70, 6], [1, -196, 130, 80, 3], [1, -340, 126, 116, 0], [1, -484, 130, 74, 1], [1, -624, 130, 104, 2]].forEach(([s, z, w, h, c], i) => casa(s, z, w, h, PT[c], i == 2 || i == 9));
    for (const z of [-870, -980]) for (let i = 0; i < 9; i++) { const h = 130 + (i * 73 + (-z & 63)) % 170, x = -420 + i * 105; o.b(x, h / 2, z, 84, h, 60, '#39404e'); for (let j = 0; j < 7; j++) o.b(x - 30 + (j * 37 + i * 11) % 60, 30 + (j * 53 + i * 29) % (h - 40), z + 31, 6, 8, 1, '#ffcf80', { em: .8 }) }
    const X = [], K = []; CAND.forEach((z, i) => { const s = i % 2 ? 1 : -1, x = s * 50; o.c(x, 62, z, 1.7, 124, '#3b4048'); o.b(x - s * 13, 123, z, 28, 2, 2.6, '#3b4048'); o.b(x - s * 27, 121.6, z, 15, 3, 7, '#2b2f36'); X.push([x - s * 27, 117, z]) });
    for (let i = 0; i < 4; i++) for (const q of [0, 5]) o.fio([-52 * (i % 2 ? -1 : 1), 118 - q, CAND[i]], [-52 * (i % 2 ? 1 : -1), 118 - q, CAND[i + 1]], 12, .35, '#14161b');
    // candongueiro parado, azul e branco
    { const x = 31, z = -74; o.b(x, 17, z, 25, 20, 62, '#2a78c0'); o.b(x, 33, z - 2, 23, 15, 54, '#e9edf0'); o.b(x, 34, z + 25.2, 20, 10, 1, '#141b25'); o.b(x - 11.8, 34, z - 2, 1, 9, 46, '#141b25'); o.b(x, 34, z - 29.4, 20, 9, 1, '#141b25'); for (const u of [-1, 1]) for (const v of [-20, 20]) o.c(x + u * 11, 6.5, z + v, 6.5, 4, '#15171b', { rz: Math.PI / 2 }); for (const u of [-8, 8]) { o.b(x + u, 17, z - 31.3, 4, 5, 1, '#7a1410'); o.b(x + u, 17, z + 31.3, 5, 5, 1, '#cfd8e0') } }
    for (const [x, z, k] of [[-66, -310, 1.1], [68, -120, 1], [-68, 130, 1]]) { o.c(x, 34 * k, z, 3.4, 68 * k, '#4a3524'); for (let i = 0; i < 9; i++) o.s(x + Math.cos(i * 2.4) * 17, (74 + (i % 3) * 9) * k, z + Math.sin(i * 2.4) * 17, 15, 11, 15, ['#2f5a2c', '#3a6a30', '#274d2a'][i % 3]) }
    for (const [x, z] of [[-62, -10], [62, -250]]) { o.c(x, 10, z, 8, 20, '#31553f', { t: .95 }); o.s(x, 21, z, 8, 3, 8, '#1f2b26') }
    P.malha(g, o); const ba = X.map(() => null); X.forEach((p, i) => { const l = P.obra(); l.b(p[0], p[1] + 2.4, p[2], 12, 1.4, 5.4, '#ffe0a0', { em: 3 }); ba[i] = P.malha(g, l); K.push([P.halo(g, ...p, 120), P.cone(g, p[0], p[1], p[2], 62, 118)]) });
    const jl = P.obra(); jl.b(-88.6, 44, -116.4, .6, 21, 19, '#ffc46a', { em: 1.6 }); jl.b(-87.6, 44, -116.4, .6, 21, .9, '#3d3226'); jl.b(-87.6, 44, -116.4, .6, .9, 19, '#3d3226'); const jan = P.malha(g, jl), ja = P.halo(g, -84, 44, -116, 74), po = P.obra(); po.b(-88, 23, -80, .8, 44, 20, '#020305'); const pab = P.malha(g, po);
    const LU = P.halo(g, 0, 130, -860, 1000, 620);
    return { X, casa(l, p) { jan.visible = l > .05; ja.set(.34 * l, .17 * l, .04 * l); pab.visible = !!p }, // acende cada candeeiro com on(i) de 0 a 1
      luzes(on, lu = 1) { X.forEach((p, i) => { const k = on(i), q = cor(am); P.luz(i + 1, ...p, am, k * 9, 105); K[i][0].set(q[0] * k * .8, q[1] * k * .7, q[2] * k * .7); K[i][1].set(q[0] * k * .6, q[1] * k * .6, q[2] * k * .6); ba[i].visible = k > .05 }); LU.set(.16 * lu, .26 * lu, .46 * lu) } } });
  const noiteRua = (P, k = 1) => { P.U.luad.value.set(.1, .55, -.82).normalize(); P.amb([.035 * k, .055 * k, .115 * k], [.012 * k, .014 * k, .022 * k], [.10 * k, .16 * k, .30 * k], [.030 * k, .056 * k, .115 * k], 260, 1250) };

  // ======== A SALA: x de -110 a 110, z de -90 (porta e janela) a 130 ========
  const SAL = P => P.faz('sala', g => { const o = P.obra(), pa = '#8fa898', r = '#5d4630';
    o.b(0, -1, 20, 230, 2, 230, '#7a4a34'); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) o.b(-100 + i * 25, .4, -78 + j * 25, 24.4, .3, 24.4, '#a8805c');
    o.b(-96, 52, -92, 32, 104, 4, pa); o.b(18, 52, -92, 72, 104, 4, pa); o.b(98, 52, -92, 32, 104, 4, pa); o.b(-50, 17, -92, 64, 34, 4, pa); o.b(-50, 92, -92, 64, 24, 4, pa); o.b(68, 92, -92, 32, 24, 4, pa); // parede com janela e porta
    o.b(-112, 52, 20, 4, 104, 230, pa); o.b(112, 52, 20, 4, 104, 230, pa); o.b(0, 105, 20, 230, 3, 230, '#6b675e'); for (const x of [-109, 109]) o.b(x, 5, 20, 2, 10, 224, r); o.b(-26, 5, -89, 140, 10, 2, r);
    for (const [x, y, w, h] of [[-50, 80, 68, 3], [-50, 34, 72, 4], [-83, 57, 3, 48], [-17, 57, 3, 48], [-50, 57, 1.6, 46]]) o.b(x, y, -89, w, h, 4, r); for (let i = 0; i < 7; i++) o.b(-78 + i * 9.3, 57, -95, .8, 46, .8, '#101216');
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) o.c(-50 + s * (40 - i * 3.6), 55, -85 + (i % 2) * 1.6, 2.6, 58, '#8a3a32'); o.b(-50, 86, -85, 92, 1.6, 1.6, '#c9a13a');
    for (const [x, y, w, h] of [[50, 41, 4, 82], [86, 41, 4, 82], [68, 82, 40, 4]]) o.b(x, y, -89, w, h, 5, r);
    // la fora, a rua azul
    o.b(0, 0, -190, 700, 1, 200, '#3a4048'); o.b(-180, 40, -300, 160, 80, 20, '#4a5466'); o.b(20, 54, -310, 150, 108, 20, '#3f4a5e'); o.b(190, 36, -300, 150, 72, 20, '#4a5466');
    // movel do radio
    o.b(14, 15, -80, 50, 30, 17, '#5a3820'); o.b(14, 30.8, -80, 54, 1.6, 20, '#7a5233'); for (const x of [2, 26]) { o.b(x, 15, -71, 22, 24, 1, '#6d4428'); o.s(x + (x > 9 ? -8 : 8), 16, -70, 1, 1, 1, '#c9a13a') } o.b(14, 40, -81, 28, 17, 9, '#6b3a1c'); o.b(8, 40, -76.2, 13, 13, .6, '#c9a878'); for (let i = 0; i < 5; i++) o.b(8, 35.4 + i * 2.3, -75.8, 12, .7, .6, '#6b4a2c'); o.c(21, 36, -76, 2.2, 1.4, '#e9dcc0', { rx: Math.PI / 2 }); o.c(25, 54, -83, .25, 20, '#c9ced3', { rz: -.3 });
    o.b(-109, 62, -40, 1.5, 26, 34, '#c9a13a'); o.b(-108.4, 62, -40, 1.5, 22, 30, '#3f6a80');
    // cadeirao da vitima, de frente para nos
    const c = '#7a3b32'; o.b(-16, 9, 12, 28, 12, 26, c); o.b(-16, 22, -2, 27, 32, 6, c); o.c(-16, 38, -2, 3, 27, c, { rz: Math.PI / 2 }); for (const s of [-1, 1]) { o.b(-16 + s * 14, 13, 11, 4.5, 17, 24, '#6a312a'); o.c(-16 + s * 14, 21.5, 11, 2.8, 24, '#6a312a', { rx: Math.PI / 2 }) } o.b(-16, 16.4, 14, 24, 4, 24, '#8d4a3e'); o.b(-16, .9, 40, 90, .8, 66, '#6b2f2a'); o.b(-16, 1.1, 40, 78, .8, 54, '#b08a58');
    o.b(-58, 10, 20, 22, 20, 22, '#6b4429'); o.c(-58, 21, 20, 5, 1, '#e9dcc0'); o.c(-58, 27, 20, 1, 12, '#c9a13a');
    P.malha(g, o); const ab = P.obra(); ab.c(-58, 38, 20, 11, 13, '#ffcf8a', { em: 1.5, t: .62 }); const aba = P.malha(g, ab), ap = P.obra(); ap.c(-58, 38, 20, 11, 13, '#8a6a48', { t: .62 }); const apa = P.malha(g, ap);
    const d0 = P.obra(); d0.b(22, 43, -76, 9, 5, .6, '#ffb040', { em: 2 }); const dial = P.malha(g, d0), pt = P.obra(); pt.b(16, 40, 0, 32, 80, 2.4, '#70462a'); pt.b(16, 58, 1.5, 22, 28, 1, '#5a3820'); pt.b(16, 22, 1.5, 22, 26, 1, '#5a3820'); pt.s(28, 38, 3, 1.5, 1.5, 1.5, '#d8a940'); const porta = P.malha(g, pt); porta.position.set(52, 0, -90);
    const hA = P.halo(g, -58, 40, 20, 90), hR = P.halo(g, 22, 43, -72, 26), hP = P.halo(g, 68, 60, -290, 420, 300);
    return { porta, luzes(a, rd = 1, fora = 1, pf = 0) { const q = cor('#ffb870'); P.luz(1, -58, 46, 22, '#ffb870', a * 7.5, 80); hA.set(q[0] * a * .8, q[1] * a * .8, q[2] * a * .8); aba.visible = a > .08; apa.visible = !aba.visible; dial.visible = rd > .1; P.luz(2, 22, 44, -66, '#ffa040', rd * 2.4, 26); hR.set(.5 * rd, .26 * rd, .05 * rd); P.luz(3, -50, 90, -170, '#7fa8ff', fora * 5, 120); hP.set(.07 * fora, .12 * fora, .26 * fora); porta.rotation.y = pf * 1.9 } } });
  const noiteSala = (P, k = 1) => { P.U.luad.value.set(.2, .5, .84).normalize(); P.amb([.05 * k, .055 * k, .075 * k], [.03 * k, .026 * k, .026 * k], [.03 * k, .036 * k, .06 * k], [.035, .06, .12], 420, 900) };
  // a vitima so como sombra (sentada): para a parede
  const sentado = P => P.sent ??= (() => { const { H } = P, o = P.obra(); o.s(0, 46, 0, 5.4, 6.4, 5.4, '#000000'); o.c(0, 40, 0, 2.2, 6, '#000000'); o.s(0, 30, 0, 6, 11, 9.4, '#000000'); for (const s of [-1, 1]) o.s(3, 28, s * 9, 3, 9, 2.6, '#000000'); o.b(-9, 20, 0, 6, 34, 34, '#000000'); o.b(4, 12, 0, 30, 14, 34, '#000000'); const m = new H.Mesh(o.geo(), P.mSom('varying float z;void main(){vec4 v=modelViewMatrix*vec4(position,1.);z=-v.z;gl_Position=projectionMatrix*v;}')); m.frustumCulled = false; P.scS.add(m); const f = { g: m, poe(x, z, an, e = 1) { m.position.set(x + OX, 0, z + OZ + DZ); m.rotation.y = -an; m.scale.setScalar(e); m.visible = true } }; P.fig.push(f); return f })();

  const aura = (P, x, y, z, w, h, c) => { const q = S0(P), m = q.aum; m.visible = true; m.position.set(x, y, z); m.material.uniforms.ta.value.set(w, h); q.au.set(...c) };
  const NOITES = [], S0 = P => P.s0 ??= { a: sombra(P), f: fumo(P, { n: 70, al: .8, tam: [18, 62], vida: 4.8, abre: 15, sobe: 4, luz: .30, cor: '#1a2230', ordem: 6 }), pr: fumo(P, { n: 46, al: .5, tam: [18, 52], vida: 3.2, abre: 15, sobe: 4, luz: .012, ordem: 7 }), nv: fumo(P, { n: 30, al: .34, tam: [90, 180], vida: 11, abre: 60, sobe: 1, cor: '#2c3a54', luz: .10, ordem: 4 }), au: P.halo(P.g, 0, 0, 0, 10), aum: P.g.children[P.g.children.length - 1] };
  // luzes do motor para os bonecos dele (a vitima), a condizer com o palco
  const LV = { rua: { e: .5, s: .9, sc: '#9db8ff', h: .5, hc: '#6f8fd0', fo: '#101c30' }, sala: { e: .78, s: 1.5, sc: '#ffd2a0', h: .95, hc: '#d8bda0', gr: '#8a705c', fo: '#101c30' } };
  const cena = (A, d, k0, cam, at, q = {}) => ({ d, cer: 'det', luz: q.luz || LV[k0], cam: k => { const c = cam(k); return [c[0], c[1], c[2] + DZ, c[3], c[4], c[5] + DZ, c[6]] }, at: (k, b, X) => { const P = palco(A); (k0 == 'rua' ? rua : SAL)(P); S0(P).aum.visible = false; P.abre(k0); const G = A.G; if (G && G.ev == 'chuva') { G.ev = null; requestAnimationFrame(() => { if (A.G == G) G.ev ??= 'chuva' }) } at(k, k * d, P, (w, x, z, ...r) => b(w, x, z + DZ, ...r), X) }, n: q.n, txt: q.txt, preto: 2 }); // preto 2: nunca escurece, e tira a chuva e os relampagos do motor

  // ======== NOITE 1: a rua dos candeeiros ========
  NOITES[0] = A => { const S = som(A), vi = A.vitP || 'h4', vib = A.vibra || (() => { }), rp = f => { try { f?.() } catch { } }, depois = (f, ms) => { const fi = A.G?.fi; setTimeout(() => { if (A.G?.fi == fi) f() }, ms) }, per = () => !!(typeof A.calm == 'function' ? A.calm() : A.calm);
    const zA = t => -452 + t * 62, LIG = CAND, quando = z => (z + 34 + 452) / 62; // a hora a que ela passa por cada candeeiro
    const nevoa = (q, t, al = 1, zf = 99) => q.nv.poe(t + 40, (tb, r, i) => [Math.sin(i * 3.1) * 95, 5, 40 - i * 21, 40 - i * 21 > zf ? .18 : 1], { al, v: [3, 0, 2] });
    return [
      // 1. a rua, de cima para baixo. Ao fundo, alguem. Os candeeiros morrem a passagem
      cena(A, 7.2, 'rua', k => [mis(-16, 7, sua(k)), mis(92, 13, sua(k * 1.25)), mis(170, 74, sua(k)), 0, mis(36, 36, k), mis(-240, -150, k), 46], (k, t, P) => { const c = rua(P), q = S0(P), z = zA(t); noiteRua(P, 1.15); c.casa(.9, 0); c.luzes(i => { const u = t - quando(LIG[i]); return u < 0 ? 1 : per() ? lim(1 - u * 3) : u < .34 ? (Math.sin(u * 70) > 0 ? .9 : .1) : 0 });
        aura(P, 0, 46, z - 120, 300, 240, [.10, .17, .32]); q.a.poe(0, z, Math.PI / 2, { ph: t * 3.3, mv: 1, lua: 1.2 }); q.f.poe(t + 9, (tb, r, i) => [(i % 2 ? 1 : -1) * r * 30, 4, z - 4 + (tb - 9 - t) * 16], { v: [0, 0, -2], al: 1.1 }); q.pr.poe(t + 9, (tb, r, i) => [(i % 2 ? 1 : -1) * r * 16, 2, z + 6 + (tb - 9 - t) * 12], { al: 1.5 }); nevoa(q, t, 1, z - 10); P.luz(0, 0, 210, -780, '#8fb4ff', 10, 420); P.sombra(0, 20, z + 60, 40, .9) },
        { txt: 'Luanda, duas da manhã.', n: () => { S.grilos(3.2); S.grave(7, .7); S.passos(7, .8); LIG.forEach(z => { const t = quando(z); if (t > 0 && t < 7.1) S.apaga(t) }); vib([0, 900, 40, 2200, 50, 2200, 60]) } }),
      // 2. rente ao chao: o manto, o fumo, e o ultimo candeeiro
      cena(A, 3.8, 'rua', k => [mis(-20, -12, k), mis(7, 10, k), mis(76, 62, k), mis(-4, -3, k), mis(16, 44, sua(k)), mis(-30, -6, k), 50], (k, t, P) => { const c = rua(P), q = S0(P), z = -74 + t * 15; noiteRua(P, 1.25); c.casa(0, 0); c.luzes(i => i == 0 ? (t < 3.2 ? 1 : per() ? lim((3.7 - t) * 2) : Math.sin(t * 60) > 0 ? .8 : .05) : 0, 1.5);
        aura(P, 0, 52, z - 90, 330, 300, [.26, .42, .74]); q.a.poe(-4, z, Math.PI / 2, { ph: t * 2.9, mv: 1, lua: 1.3 }); q.f.poe(t + 9, (tb, r, i) => [-4 + (i % 2 ? 1 : -1) * (6 + r * 40), 5, -74 + (tb - 9) * 15], { v: [0, 0, 6], al: 1.15 }); q.pr.poe(t + 9, (tb, r, i) => [-4 + (i % 2 ? 1 : -1) * r * 24, 2, -66 + (tb - 9) * 15], { v: [0, 0, 8], al: 1.5 }); nevoa(q, t, 1.2, z - 10); P.luz(0, 20, 110, -230, '#9fc0ff', 14, 200); P.sombra(-4, 10, z + 30, 56) },
        { n: () => { S.passos(4, 1.3, .84); S.grave(3.6); S.peito(4); S.apaga(3.2); vib([60, 700, 60, 700, 70, 700, 90]) } }),
      // 3. em casa. O radio toca; atras dele, na janela, ela passa e para. O radio cala-se
      cena(A, 5.8, 'sala', k => [mis(14, -4, sua(k)), mis(50, 47, k), mis(112, 88, sua(k)), mis(-24, -24, k), 44, -10, 42], (k, t, P, b) => { const c = SAL(P), q = S0(P), ra = t < 4.3 ? 1 : 0; noiteSala(P); c.luzes(t > 4.3 && t < 4.9 && !per() ? .45 + Math.sin(t * 50) * .3 : .82, ra, 1.3, 0); aura(P, -67, 68, -230, 330, 260, [.30, .48, .82]);
        b(A.atF(vi), -16, 12, Math.PI / 2, 0, 0, { sent: 1, y: 12 }); const x = t < 3.3 ? mis(-140, -47, (t - 1.2) / 2.1) : -47; q.a.poe(x, -128, mis(0, Math.PI / 2, (t - 3.1) / .8), { ph: Math.min(t, 3.4) * 2.6, mv: t < 3.3 ? 1 : .15, lua: .5, y: 8 }); P.luz(0, -50, 120, -260, '#8fb0ff', 9, 150); P.luz(4, -16, 66, 60, '#ffc890', 1.2, 50) },
        { txt: 'O rádio tocava baixinho.', n: () => { S.radio(4.3); S.grilos(4.2, .6); depois(() => { S.apaga(0); vib([180]) }, 4300) } }),
      // 4. silencio. A porta abre-se atras dele. So o coracao. Depois, ela
      cena(A, 4.9, 'sala', k => [mis(-50, -43, sua(k)), mis(47, 48, k), mis(92, 80, sua(k)), mis(22, 30, sua(k)), mis(44, 45, k), -66, 44], (k, t, P, b) => { const c = SAL(P), q = S0(P), ap = ent(t, .7, 2.9), vi1 = t > 3.05; noiteSala(P, .9); c.luzes(.55, 0, 1.6, ap); aura(P, 133, 72, -190, 300, 270, [.46 * ap, .72 * ap, 1.1 * ap]);
        b(A.atF(vi), -16, 12, Math.PI / 2, 0, 0, { sent: 1, y: 12 }); if (vi1) q.a.poe(68, mis(-112, -74, (t - 3.05) / 2), Math.PI / 2 + .35, { ph: t * 2, mv: .5, lua: .9 }); q.f.poe(t + 9, (tb, r) => [68 + (r - .5) * 24, 3, -104], { v: [-4, 0, 17], al: ent(t, 1.1, 2.4) * .8 }); P.luz(0, 74, 84, -230, '#a8c6ff', 22 * (.3 + ap), 150); P.luz(4, -16, 66, 60, '#ffc890', 1, 50); P.sombra(50, 20, -40, 62) },
        { n: () => { S.porta(.6); S.peito(3, .86); depois(() => { rp(A.susto); vib([500]) }, 3050) } }),
      // 5. o ataque so na parede: a sombra dele, pequena; a dela, a crescer. Corte a negro
      cena(A, 4.1, 'sala', k => [mis(-52, -40, sua(k)), mis(46, 50, k), mis(36, 28, k), 110, mis(50, 56, k), mis(18, 12, k), 58], (k, t, P) => { const c = SAL(P), q = S0(P), g = sua(t / 3.3), fe = ent(t, 3.35, 3.75), lz = 1; noiteSala(P, .62); c.luzes(0, 0, .5, 1);
        P.luz(0, -66, 24, 22, '#ffb060', (per() ? 1 : 1 + Math.sin(t * 31) * .05) * 26 * (t < 3.9 ? 1 : Math.max(0, 1 - (t - 3.9) * 5)), 130); sentado(P).poe(18, 4, -Math.PI / 2 + .06, .8);
        q.a.poe(mis(44, 6, g), mis(46, 27, g) - fe * 5, -Math.PI / 2, { so: 1, mv: .3, ph: t * 2, inc: fe * 14, e: mis(.66, .74, g), br: [mis(.2, 1.7, ent(t, 1, 2.8)) - fe * .4, mis(.1, .25, g), mis(.2, 2.5, ent(t, 1, 2.8)) - fe * 1.1, mis(.1, .3, g)] }); q.pr.poe(t + 9, (tb, r, i) => [104 - r * 14, 4, -40 + i * 4], { al: ent(t, 1.6, 4), v: [0, 9, 0] }); P.sombra(110, 50, 16, 78, lz) },
        { n: () => { S.cresce(3.3); S.peito(6, .54); depois(() => { rp(A.baque); rp(A.susto); vib([700]) }, 3450) } }),
      { d: 2.4, cer: 'det', preto: .0001, cont: ['O SILÊNCIO', 'Primeira noite'], luz: LV.sala, n: () => { rp(A.baque); S.grave(2.2, 1.3) } },
      // 6. a casa em silencio: a luz apaga-se, o fumo sai pela porta, ela vai-se embora
      cena(A, 5.6, 'rua', k => [mis(22, 30, sua(k)), mis(22, 34, k), mis(20, 36, sua(k)), mis(-34, -20, k), mis(36, 36, k), mis(-110, -150, k), 52], (k, t, P) => { const c = rua(P), q = S0(P), z = -84 - t * 27, x = u => mis(-62, -6, ent(u, 0, 2.6)); noiteRua(P, 1.3); c.casa(t < 1.1 ? 1 : t < 1.5 && !per() ? (Math.sin(t * 60) > 0 ? .7 : 0) : 0, 1); c.luzes(i => i == 3 ? (per() ? .6 : Math.sin(t * 9) * Math.sin(t * 23) > .3 ? .2 : .7) : 0, 1.6);
        aura(P, 0, 46, z - 130, 330, 260, [.15, .25, .46]); q.a.poe(x(t), z, -Math.PI / 2 + .3 * (1 - ent(t, 1, 2.8)), { ph: t * 2.9, mv: 1, lua: 1.1, op: 1 - ent(t, 4.3, 5.6) * .7 }); q.f.poe(t + 9, (tb, r, i) => i % 3 ? [x(tb - 9), 4, -84 - (tb - 9) * 27 + 6] : [-82, 4, -80 + (r - .5) * 18], { v: [2, 0, 2] }); q.pr.poe(t + 9, (tb, r) => [x(tb - 9) + (r - .5) * 20, 2, -84 - (tb - 9) * 27], { al: .6 }); nevoa(q, t, 1.2); P.luz(0, 10, 200, -760, '#8fb4ff', 12, 400); P.sombra(-20, 10, z + 50, 40, .9) },
        { txt: 'E a casa ficou em silêncio.', n: () => { S.passos(6, .7); S.apaga(1.1); vib([40]) } })
    ] };
  window.sbCrime = (n, A) => (NOITES[n] || NOITES[0])(A);
})();
