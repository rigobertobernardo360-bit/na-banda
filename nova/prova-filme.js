// A recolha de provas em filme (O Silêncio, noite 1). A sala anda em volta contínua; toca-se num ponto, vê-se o detetive a ir até lá, depois a prova de perto e o texto do jogo.
// Não sabe nada do caso: recebe tudo em X. Se faltar o filme da sala chama X.falha(), e o jogo fica com a investigação de sempre.
// Cada filme F vive em anuncios/: F.webp (1.ª imagem), F.mp4 e F-lv.mp4 (rede ou telefone fraco), todos mudos. Descarrega-se inteiro (o iPhone precisa) e só quando faz falta.
(() => {
  if (window.provaFilme) return;
  // A LISTA. Só se usa o que estiver aqui. Sem 'p11-sala' isto fica todo desligado.
  const TEM = new Set(['p11-sala', 'p11-cadeirao', 'p11-janela', 'p11-porta', 'p11-chao', 'p11-radio', 'p11-o-fuligem']); // 'p11-sala','p11-cadeirao','p11-janela','p11-radio','p11-porta','p11-chao','p11-o-cadeirao','p11-o-fuligem',...
  // centro e raio de cada sítio, em fracções do filme ao alto (provas/sitios.json). fuligem: centro e largura do vulto dentro de p11-o-fuligem
  const SIT = { cadeirao: [.441, .576, .161], janela: [.369, .352, .146], radio: [.718, .518, .106], porta: [.853, .457, .122], chao: [.737, .692, .147], fuligem: [0.5, 0.36, 0.46] };
  // rasto -> [sítios que servem, filme de perto, escurecer]
  const CH = ['chao', 'porta'], PO = ['porta', 'radio', 'chao'], TIPO = {
    corpo: [['cadeirao'], 'cadeirao'], desenho: [['janela'], 'fuligem'], mao: [['radio'], 'copo'], sap: [CH, 'passos'], alt: [['porta', 'chao'], 'passos'], san: [CH, 'sangue'],
    'tra:candongueiro': [CH, 'bilhete'], tra: [['porta'], 'pneu'], 'of:padaria': [CH, 'po'], 'of:obra': [CH, 'po', 1], 'of:carpintaria': [CH, 'aparas'], 'of:pesca': [CH, 'escamas'], 'of:oficina': [PO, 'tinta'], 'of:gráfica': [PO, 'tinta']
  };
  const tipo = q => TIPO[q.tp ? q.tp[0] + ':' + q.tp[1] : q.p] || TIPO[q.tp?.[0]] || [CH, ''];
  // um sítio para cada prova, nunca dois no mesmo. Se duas usam o mesmo filme de perto, a segunda vai ao espelho (vira)
  const arruma = l => { const t = l.map(tipo), anda = (i, u) => { if (i == l.length) return []; for (const s of t[i][0]) if (!u.includes(s)) { const r = anda(i + 1, [...u, s]); if (r) return [s, ...r]; } return null; }, r = anda(0, []) || l.map((_, i) => ['cadeirao', 'janela', 'chao', 'porta', 'radio'][i % 5]); return l.map((q, i) => ({ q, s: r[i], vira: t.findIndex(z => z[1] == t[i][1]) < i, f: t[i][1] && 'p11-o-' + t[i][1], esc: t[i][2], dese: q.p == 'desenho' })); };
  const CSS = `body:has(#pvf) #aviso{display:none!important}#pvf{position:fixed;inset:0;background:#000;overflow:hidden;font-family:Rubik,sans-serif;color:#fff;touch-action:manipulation;user-select:none;-webkit-user-select:none}#pvf[hidden]{display:none}
#pvf .pvq{position:absolute;inset:0;pointer-events:none}#pvf .pvq>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}@media(min-aspect-ratio:3/4){#pvf .pvq>*{object-fit:contain}}
#pvf video{opacity:0;transition:opacity .35s}#pvf video.on{opacity:1}#pvf video.vira{transform:scaleX(-1)}#pvf video.esc{filter:brightness(.55) grayscale(.6)}
#pvf .pvs{position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(#0000,#000000a8);pointer-events:none}#pvf .pvu{position:absolute;inset:0;background:#000;opacity:.3;pointer-events:none}
#pvf canvas{position:absolute;opacity:0;transition:opacity .9s .25s;pointer-events:none}#pvf canvas.on{opacity:.86}
#pvf button{min-height:0;margin:0;padding:0;border:0;box-shadow:none;background:none;color:#fff;font-family:inherit}#pvf button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#pvf .pvp{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;transition:opacity .3s}#pvf .pvp::before{content:'';position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle,#fff6dcf2 0 9%,#ffe7ab73 24%,#ffdf9a24 48%,#ffdf9a00 70%);animation:pvb 2.6s infinite ease-in-out}
#pvf .pvp.v::before{inset:15px;background:#0c1f3fb3;border:1px solid #ffffff59;animation:none}#pvf .pvp.v::after{content:'';position:absolute;left:21.5px;top:18.5px;width:4px;height:7px;border:solid #fff;border-width:0 1.6px 1.6px 0;transform:rotate(42deg)}#pvf .pvp.a::before{animation-duration:.7s}
#pvf.f .pvp,#pvf.f .pvb{opacity:0;pointer-events:none;visibility:hidden}@keyframes pvb{50%{opacity:.5;transform:scale(.84)}}
#pvf .pvb{position:absolute;left:10px;right:10px;bottom:max(12px,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:6px;transition:opacity .3s}
#pvf .pvb button,#pvf .pvm{position:relative;height:34px;padding:0 12px;border-radius:17px;border:1px solid #ffffff2e;background:#0c1f3fbf;font:500 12px/1 Rubik,sans-serif;white-space:nowrap;min-width:0;overflow:visible}#pvf .pvb button::after,#pvf .pvm::after{content:'';position:absolute;inset:-7px 0}
#pvf .pvb .n::before{content:'';display:inline-block;width:6px;height:6px;margin:0 6px 1px 0;border-radius:50%;background:#ffc94d}#pvf .pvb .t{background:#1259c0;border-color:#1259c0}@media(max-width:340px){#pvf .pvb{gap:4px;left:6px;right:6px}#pvf .pvb button{padding:0 9px;font-size:11px}}
#pvf .pvm{position:absolute;left:12px;top:max(10px,env(safe-area-inset-top));height:32px}#pvf.f .pvm{visibility:hidden}
#pvf .pvl{position:absolute;left:0;right:0;bottom:max(20px,env(safe-area-inset-bottom));text-align:center;font:500 12px Rubik,sans-serif;color:#ffffffa6;text-shadow:0 1px 3px #000;pointer-events:none}
#pvf .pvc{position:absolute;left:10px;right:10px;bottom:max(12px,env(safe-area-inset-bottom));max-width:420px;margin:0 auto;box-sizing:border-box;max-height:44%;overflow:auto;padding:13px 14px;border:1px solid #ffffff2e;border-radius:22px;background:#0c1f3fd9;box-shadow:0 10px 30px #06122a59;animation:pve .22s cubic-bezier(.2,.8,.3,1);scrollbar-width:none}@keyframes pve{from{opacity:0;transform:translateY(14px)}}
#pvf .pvc b{display:block;font:700 16px/1.25 Rubik,sans-serif;margin:0 0 5px}#pvf .pvc p{margin:0;font:400 13.5px/1.42 Rubik,sans-serif}#pvf .pvc small{display:block;margin-top:7px;font:500 12px/1.35 Rubik,sans-serif;color:#ffd98a}#pvf .pvc button{display:block;width:100%;height:42px;margin-top:10px;border-radius:13px;background:#1259c0;font:600 13.5px Rubik,sans-serif}
#pvf .pvz{position:absolute;left:50%;bottom:22%;width:64px;height:2px;margin-left:-32px;border-radius:1px;background:#ffffff26;overflow:hidden;pointer-events:none}#pvf .pvz::after{content:'';position:absolute;inset:0;width:40%;background:#ffffffb0;animation:pvz 1.4s infinite ease-in-out}@keyframes pvz{from{transform:translateX(-100%)}to{transform:translateX(260%)}}
#pvf [hidden],#pvf:not([hidden])~#fsb{display:none!important}@media(prefers-reduced-motion:reduce){#pvf .pvp::before,#pvf .pvz::after,#pvf .pvc{animation:none}}`;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const c = navigator.connection || {}, leve = X => !!(X.fraco || c.saveData || /2g|3g/.test(c.effectiveType || '') || c.downlink && c.downlink < 1.6);
  // filmes em memória: nome -> {p, url, ctl}. Ficam só a sala, o que está a passar e o que se segue. MAU: o que falhou duas vezes não se pede mais
  const M = new Map(), MAU = {}, larga = f => { const q = M.get(f); if (!q) return; M.delete(f); q.ctl.abort(); if (q.url) URL.revokeObjectURL(q.url); };
  const traz = (X, f) => {
    if (!f || !TEM.has(f) || MAU[f] > 1) return { p: Promise.resolve(null) }; let q = M.get(f); if (q) return q; q = { ctl: new AbortController() }; M.set(f, q); const lv = leve(X);
    const um = n => fetch(X.base + n + '.mp4?v=' + X.v, { signal: q.ctl.signal }).then(r => r.ok ? r.blob() : Promise.reject(Error(n)));
    q.p = um(f + (lv ? '-lv' : '')).catch(e => q.ctl.signal.aborted ? Promise.reject(e) : um(f + (lv ? '' : '-lv'))).then(b => M.get(f) == q ? q.url = URL.createObjectURL(b) : null).catch(() => { if (M.get(f) == q) { M.delete(f); MAU[f] = (MAU[f] || 0) + 1; } return null; }); return q;
  };
  const ate = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]);
  let S = null; // a sessão aberta
  // O SOM, à parte do vídeo, no motor de som do jogo (por isso obedece ao volume "suspense", ao mudo, e não pede nada de novo ao iPhone). sons/provas/F.mp3 e F-suave.mp3.
  // A sala toca sem fim, mais baixa enquanto se vê um filme; o resto toca uma vez. Ficheiro em falta é silêncio.
  // O ficheiro da sala traz 0,3 s repetidos em cada ponta: a volta faz-se lá dentro, longe do silêncio que o mp3 junta no princípio e no fim
  const VOLTA = [.2, 6.2], BAIXA = .38, BU = new Map(), SOM = { m: null, sala: null, um: null, vez: 0, deu: [] };
  const nomeS = (X, f) => f + (X.suave ? '-suave' : '');
  const trazS = (X, f) => {
    const c = X.som?.ctx(), n = nomeS(X, f); if (!c || !f) return { p: Promise.resolve(null) }; let q = BU.get(n); if (q) return q; BU.set(n, q = {});
    q.p = fetch(X.som.base + n + '.mp3?v=' + X.v).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const r = c.decodeAudioData(b, ok, no); r?.catch?.(no); })).then(b => q.b = b).catch(() => null); return q;
  };
  const para1 = (q, t = .07) => { if (!q) return; const c = q.g.context, n = c.currentTime; try { q.g.gain.cancelScheduledValues(n); q.g.gain.setTargetAtTime(0, n, t / 3); q.s.stop(n + t * 1.6); } catch { } q.s.onended = () => { try { q.g.disconnect(); } catch { } }; };
  const no = (X, b, v) => { const c = X.som.ctx(); if (SOM.m?.context != c) { SOM.m = c.createGain(); SOM.m.connect(X.som.saida()); } const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(SOM.m); return { s, g }; };
  const calado = s => !s || S != s || s.D.hidden || document.hidden || !s.X.som?.ctx() || s.X.som.cala();
  // acerta o som com o que se está a ver. Corre a cada mudança e a cada 0,2 s
  function soa() {
    const s = S; if (calado(s)) { para1(SOM.sala); para1(SOM.um); SOM.sala = SOM.um = null; SOM.parou = 1; return; }
    const X = s.X, c = X.som.ctx(), alvo = s.est == 'sala' ? 1 : BAIXA; if (SOM.m) SOM.m.gain.value = X.som.mudo() ? 0 : 1;
    if (!SOM.sala) { const q = trazS(X, 'p11-sala'); if (q.b) { const z = SOM.sala = no(X, q.b, 0); z.s.loop = true; z.s.loopStart = VOLTA[0]; z.s.loopEnd = VOLTA[1]; z.s.start(0, VOLTA[0]); SOM.alvo = -1; if (X.som.mudo()) SOM.m.gain.value = 0; } else if (!q.li) { q.li = 1; q.p.then(soa); } }
    if (SOM.sala && SOM.alvo != alvo) { SOM.sala.g.gain.setTargetAtTime(alvo, c.currentTime, SOM.alvo < 0 ? .4 : .18); SOM.alvo = alvo; }
    if (SOM.parou) { const a = s.cam, meio = a && s.est == 'anda' && s.vid == a.v && !a.v.ended; if (!meio || !a.v.paused) { SOM.parou = 0; if (meio) umS(s, a.f, a.v); } } // voltou ao jogo a meio de uma caminhada
  }
  // o som de um filme, a partir do ponto em que a imagem vai. Se chegar tarde de mais, fica calado
  function umS(s, f, v) { calaUm(); const vez = SOM.vez, q = trazS(s.X, f), toca = b => { if (!b || SOM.vez != vez || calado(s) || s.vid != v || v.paused || v.currentTime > b.duration - .2 || v.currentTime > 1 && v.loop) return; const z = SOM.um = no(s.X, b, 1); SOM.m.gain.value = s.X.som.mudo() ? 0 : 1; z.s.start(0, v.currentTime); SOM.deu.push(nomeS(s.X, f)); }; q.b ? toca(q.b) : q.p.then(toca); }
  const calaUm = () => { SOM.vez++; para1(SOM.um); SOM.um = null; };

  // X: {id, base, v, fraco, suave, provas(): [{n,p,tp,t,o,v}], gente(): [{n,f,v}], ve(q), falha(), menu(), caderno(), desenho(largura): canvas, volta(), vivo(), som: {base, ctx(), saida(), mudo(), cala(), acorda()}}
  function abre(X) {
    if (S && S.X.id === X.id) { S.X = X; mostra(); return true; } if (S) fecha(); if (!ha()) return false;
    const D = el('div'), Q = el('div', 'pvq'), U = el('div', 'pvu'), img = el('img'), Z = el('i', 'pvz'), B = el('div', 'pvb'), Me = el('button', 'pvm', 'Menu'), L = el('div', 'pvl', 'Toque para saltar'), st = el('style');
    D.id = 'pvf'; D.setAttribute('role', 'group'); D.setAttribute('aria-label', 'A sala de onde levaram a vítima'); st.textContent = CSS; img.alt = ''; img.onerror = () => img.remove(); img.src = X.base + 'p11-sala.webp?v=' + X.v; L.hidden = true; U.hidden = !X.suave;
    Q.append(img); D.append(st, Q, U, el('div', 'pvs'), Z, B, Me, L); const ref = document.getElementById('hud'); ref ? ref.after(D) : document.body.append(D);
    const s = S = { X, D, Q, Z, B, L, est: 'sala', l: arruma(X.provas()), vid: null, vez: 0, pontos: [] };
    s.l.forEach(o => { const b = el('button', 'pvp'); b.setAttribute('aria-label', 'Ver: ' + o.q.n); b.onpointerdown = () => prepara(s, o); b.onclick = e => { e.stopPropagation(); vai(s, o); }; o.b = b; s.pontos.push(b); D.append(b); });
    Me.onclick = e => { e.stopPropagation(); esconde(s); s.X.menu(); };
    D.onclick = () => { if (s.est == 'anda') { if (performance.now() - s.ini > 300) s.salta?.(); } else if (s.est == 'perto') { if (performance.now() - s.ini > 450) volta(s); } else if (s.vid?.paused) s.vid.play().catch(() => { }); };
    for (const k of ['pointerdown', 'touchend', 'click']) D.addEventListener(k, () => { X.som?.acorda(); if (k != 'pointerdown') soa(); }, { capture: true, passive: true }); // o toque que o jogo usa para ligar o som não sai daqui
    for (const k of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'click', 'wheel']) D.addEventListener(k, e => e.stopPropagation(), { passive: true });
    document.addEventListener('visibilitychange', some); addEventListener('keydown', tecla, true); addEventListener('resize', poe); s.tq = setInterval(vigia, 200);
    poe(); marca(s); sala(s); soa(); return true;
  }
  const falha = s => { if (S != s) return; const X = s.X; fecha(); X.falha(); };
  const tira = v => { if (!v) return; try { v.pause(); v.removeAttribute('src'); v.load(); } catch { } v.remove(); };
  // troca a imagem: a antiga só sai quando a nova já anda. Nunca há mais de dois vídeos ao mesmo tempo
  const poeV = (s, url, o = {}) => new Promise(ok => {
    const v = el('video', (o.esc ? 'esc ' : '') + (o.vira ? 'vira' : '')), a = s.vid; let feito = 0; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true; v.loop = !!o.loop; v.preload = 'auto';
    for (const q of s.Q.querySelectorAll('video')) if (q != a) tira(q); s.vid = v;
    const fim = r => { if (feito) return; feito = 1; clearTimeout(t); if (r) { v.classList.add('on'); if (o.som && !v.paused) { if (!o.loop) s.cam = { f: o.som, v }; umS(s, o.som, v); } setTimeout(() => a != s.vid && tira(a), 380); } else if (s.vid == v) { s.vid = a; tira(v); } else tira(v); ok(r ? v : null); }, t = setTimeout(() => fim(v.paused && v.readyState > 1), 4e3);
    v.onplaying = () => 'requestVideoFrameCallback' in v ? v.requestVideoFrameCallback(() => fim(1)) : fim(1); v.onerror = () => fim(0); s.Q.append(v); v.src = url;
    if (!document.hidden) v.play().catch(e => { if (e.name == 'NotAllowedError') fim(1); }); // poupança de bateria no iPhone: fica a 1.ª imagem, tudo o resto funciona
  });
  async function sala(s) {
    const vez = ++s.vez; if (!s.vid) s.Z.hidden = false; const q = traz(s.X, 'p11-sala'), u = q.url || await ate(q.p, 15e3); if (S != s || s.vez != vez) return;
    const v = u && await poeV(s, u, { loop: 1 }); if (S != s || s.vez != vez) return; s.Z.hidden = true; if (!v) { larga('p11-sala'); if (!s.viu) return falha(s); } else s.viu = 1; prepara(s, s.l.find(o => !o.q.v));
  }
  // adianta só uma prova: o caminho e a imagem de perto. O resto sai da memória
  function prepara(s, o) { const fica = ['p11-sala', s.agora && 'p11-' + s.agora.s, s.agora?.f, o && 'p11-' + o.s, o?.f]; for (const f of [...M.keys()]) if (!fica.includes(f)) larga(f); for (const n of [...BU.keys()]) if (!fica.some(f => f && nomeS(s.X, f) == n)) BU.delete(n); if (!o || S != s) return; if (!o.q.v) trazS(s.X, 'p11-' + o.s); trazS(s.X, o.f); s.alvo = o; if (o.q.v) return void traz(s.X, o.f); traz(s.X, 'p11-' + o.s).p.then(() => S == s && s.alvo == o && traz(s.X, o.f)); }
  async function vai(s, o) {
    if (s.est != 'sala') return; s.est = 'anda'; s.agora = o; const vez = ++s.vez, vivo = () => S == s && s.vez == vez; prepara(s, o); o.b.classList.add('a'); let u = null;
    if (!o.q.v) { const q = traz(s.X, 'p11-' + o.s), t = setTimeout(() => vivo() && (s.Z.hidden = false), 700); s.ini = 1e15; u = q.url || await ate(q.p, 9e3); clearTimeout(t); if (!vivo()) return; }
    o.b.classList.remove('a'); s.Z.hidden = true; s.D.classList.add('f'); s.ini = performance.now();
    if (u) {
      const salta = new Promise(r => s.salta = r); s.L.hidden = false; soa();
      const v = await Promise.race([poeV(s, u, { som: 'p11-' + o.s }), salta.then(() => 0)]); if (!vivo()) return;
      if (v && !v.paused) await Promise.race([salta, new Promise(r => { v.onended = r; s.ult = performance.now(); s.pos = -1; s.para = r; })]); s.para = s.salta = null; if (!vivo()) return; s.L.hidden = true; calaUm();
    }
    perto(s, o, vez);
  }
  async function perto(s, o, vez) {
    const vivo = () => S == s && s.vez == vez; s.est = 'perto'; s.ini = performance.now(); soa(); const novo = !o.q.v; if (novo) { o.q.v = true; try { s.X.ve(o.q); } catch (e) { console.error(e); } }
    const C = el('div', 'pvc'), b = el('button', '', 'Voltar à sala'); C.append(el('b', '', o.q.n), el('p', '', o.q.t), el('small', '', 'No caderno: ' + o.q.o), b); b.onclick = e => { e.stopPropagation(); volta(s); }; s.C = C;
    const q = traz(s.X, o.f), u = q.url || await ate(q.p, 1200); if (!vivo()) return; s.D.append(C); C.setAttribute('role', 'status'); s.ini = performance.now();
    const w = u || await ate(q.p, 9e3); if (!vivo()) return; const v = w && await poeV(s, w, { loop: 1, esc: o.esc, vira: o.vira, som: o.f }); if (!vivo()) return;
    if (o.dese) { s.des = s.X.desenho(); s.des.dataset.l = v ? '' : '1'; s.Q.after(s.des); poe(); requestAnimationFrame(() => s.des?.classList.add('on')); }
    larga('p11-' + o.s); prepara(s, s.l.find(z => !z.q.v)); // enquanto se lê, vem a prova seguinte
  }
  function volta(s) { if (s.est != 'perto') return; s.C?.remove(); s.C = null; s.des?.remove(); s.des = null; s.est = 'sala'; s.agora = null; s.D.classList.remove('f'); calaUm(); soa(); marca(s); sala(s); s.X.volta?.(); }
  function marca(s) {
    const P = s.X.provas(); s.l.forEach((o, i) => { o.q = P[i]; o.b.classList.toggle('v', !!o.q.v); o.b.setAttribute('aria-label', (o.q.v ? 'Ver outra vez: ' : 'Ver: ') + o.q.n); });
    const n = P.filter(q => q.v).length, tudo = n == P.length, k = el('button', tudo ? 't' : '', tudo ? 'Guardar as provas' : 'Caderno · ' + n + ' de ' + P.length); k.onclick = e => { e.stopPropagation(); s.X.caderno(); };
    s.B.replaceChildren(k, ...s.X.gente().map(z => { const b = el('button', z.v ? '' : 'n', z.n); b.setAttribute('aria-label', 'Falar com ' + z.n); b.onclick = e => { e.stopPropagation(); z.f(); }; return b; }));
  }
  // dos pontos do filme para o ecrã, com o filme cortado (ao alto) ou inteiro (deitado)
  function poe() {
    const s = S; if (!s) return; const W = innerWidth, H = innerHeight, k = W / H >= .75 ? Math.min(W / 9, H / 16) : Math.max(W / 9, H / 16), w = k * 9, h = k * 16, x0 = (W - w) / 2, y0 = (H - h) / 2, lim = (a, b, c) => Math.max(b, Math.min(c, a));
    s.l.forEach(o => { const [x, y] = SIT[o.s]; o.b.style.left = lim(x0 + x * w, 28, W - 28) + 'px'; o.b.style.top = lim(y0 + y * h, 70, H - 84) + 'px'; });
    if (s.des) { const [x, y, l] = s.des.dataset.l ? SIT.janela : SIT.fuligem, a = (s.des.dataset.l ? .36 : l) * w; Object.assign(s.des.style, { width: a + 'px', height: a * 1.4 + 'px', left: lim(x0 + x * w - a / 2, 8, W - a - 8) + 'px', top: y0 + y * h - a * .7 + 'px' }); }
  }
  // vigia: nada prende ninguém. Filme parado a meio acaba; jogo que mudou de sítio fecha isto
  function vigia() {
    const s = S; if (!s) return; if (!s.X.vivo()) return fecha(); soa(); if (s.D.hidden || document.hidden || s.est != 'anda' || !s.para || !s.vid) return;
    const n = performance.now(); if (s.vid.currentTime != s.pos) { s.pos = s.vid.currentTime; s.ult = n; } else if (n - s.ult > 3e3) s.para();
  }
  const some = () => { const s = S; if (!s || s.D.hidden) return; soa(); if (document.hidden) s.vid?.pause(); else if (!s.vid?.ended) { s.ult = performance.now(); s.vid?.play()?.catch(() => { }); } };
  const tecla = e => { const s = S; if (!s || e.key != 'Escape' || s.D.hidden || s.est == 'sala') return; e.stopPropagation(); e.preventDefault(); s.est == 'anda' ? s.salta?.() : volta(s); };
  const esconde = s => { if (s.est != 'sala') return; s.vez++; s.D.hidden = true; soa(); for (const q of s.Q.querySelectorAll('video')) tira(q); s.vid = null; s.Z.hidden = true; for (const f of [...M.keys()]) if (f != 'p11-sala') larga(f); };
  function mostra() { const s = S; if (s.est != 'sala') return; const h = s.D.hidden; s.D.hidden = false; poe(); marca(s); if (h) { sala(s); soa(); } }
  function fecha() { const s = S; if (!s) return; S = null; soa(); BU.clear(); clearInterval(s.tq); document.removeEventListener('visibilitychange', some); removeEventListener('keydown', tecla, true); removeEventListener('resize', poe); for (const q of s.Q.querySelectorAll('video')) tira(q); s.D.remove(); for (const f of [...M.keys()]) larga(f); }
  const ha = () => TEM.has('p11-sala');
  window.provaFilme = {
    ha, abre, fecha, esconde: () => S && esconde(S), aberta: () => !!S,
    // começa já a descarregar a sala, antes de ser precisa
    adianta: X => { if (ha()) traz(X, 'p11-sala'); },
    arruma, TEM, SIT, SOM, get estado() { return S && { est: S.est, mem: [...M.keys()], v: S.Q.querySelectorAll('video').length, l: S.l.map(o => [o.q.n, o.s, o.f, !!o.q.v]) }; }
  };
})();
