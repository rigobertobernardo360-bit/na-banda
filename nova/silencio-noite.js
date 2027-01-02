// O SILENCIO, noites jogadas: cada noite e uma sequencia (abrir, procurar no escuro, esconder, falar, ligar), nao um menu.
// As falas e a ordem das cenas vem fechadas nos dados (D.F), com a chave da noite. Aqui so estao as maos, a luz e o som.
window.novaNoite = K => {
  const { X, S, G, h, tx, IMG, calmo, leve } = K, { nota, chia, vibra, beep, foto, save } = X, TAU = Math.PI * 2;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mis = (a, b, k) => a + (b - a) * k, sua = k => (k = lim(k, 0, 1), k * k * (3 - 2 * k)), IM = {};
  // imagem que falha ou tarda 6 s: a cena segue com um fundo escuro, e a imagem entra nesse fundo quando chegar
  const im = n => { const m = IM[n] ??= { k: 0 }; if (!m.p) m.p = new Promise(ok => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 16; c.height = 9; g.fillStyle = '#1b2332'; g.fillRect(0, 0, 16, 9); c.dep = []; let dado = 0; const da = x => { dado ||= x; ok(x) }, t0 = setTimeout(da, 6e3, c);
    m.tenta = () => { clearTimeout(m.t); if (m.ok || m.vai) return; m.vai = 1; const i = new Image();
      i.onload = () => { m.ok = 1; m.vai = 0; clearTimeout(t0); if (dado) { c.width = i.width; c.height = i.height; g.drawImage(i, 0, 0); c.dep.forEach(f => f()) } else da(i) };
      i.onerror = () => { m.vai = 0; clearTimeout(t0); da(c); const s = [2, 5, 10][m.k++]; if (s) m.t = setTimeout(m.tenta, s * 1e3) }; i.src = IMG(n) }; m.tenta() }); else if (!m.ok && !m.vai) { m.k = 0; m.tenta() } return m.p };
  addEventListener('online', () => { for (const k in IM) if (!IM[k].ok) { IM[k].k = 0; IM[k].tenta() } });
  const moldura = (n, st = '') => { const e = h('i', {}), f = () => { e.style.cssText = 'background-image:url(' + IMG(n) + ');' + st }; f(); im(n).then(i => i.dep?.push(() => { e.style.backgroundImage = 'none'; requestAnimationFrame(f) })); return e };
  let V = null;
  const vivo = v => V == v && v.viv && !document.hidden; // nada toca nem vibra depois de sair, nem com o telefone noutra coisa
  document.addEventListener('visibilitychange', () => { if (document.hidden && V?.viv) { X.vxPara(); vibra(0) } });

  // ======== sons: graves, secos, nunca altos de repente. Cada um tem legenda nas cenas ========
  const SO = {
    passo: (v = 1, at = 0) => { nota(92, .13, .16 * v, 'sine', 46, at); chia(.07, .03 * v, 700, at) },
    passos: (n = 3, v = 1) => { for (let i = 0; i < n; i++) SO.passo(v * (.6 + i / n * .4), i * .62) },
    ranger: () => { nota(190, .5, .016, 'sawtooth', 120); nota(150, .7, .02, 'triangle', 210, .2) },
    porta: () => { nota(240, 1.1, .013, 'sawtooth', 130); nota(82, .5, .12, 'sine', 50, 1) },
    baque: () => { nota(62, 1.5, .26, 'sine', 30); chia(.2, .07, 260) }, corte: () => { nota(48, 2.6, .28, 'sine', 30); nota(51, 2.6, .07, 'triangle', 33) },
    tum: (v = 1) => { nota(60, .16, .26 * v, 'sine', 40); nota(54, .18, .18 * v, 'sine', 34, .2) },
    tecla: () => { chia(.03, .16, 2600); nota(210, .05, .07, 'square', 120); nota(85, .1, .12, 'sine', 50) },
    vibra: () => { nota(145, .3, .05, 'sawtooth', 138); nota(145, .3, .05, 'sawtooth', 138, .46); vibra([300, 160, 300]) },
    respira: () => { chia(1.1, .05, 800); chia(.9, .035, 480, 1.35) }, clique: () => { chia(.04, .12, 1900); nota(320, .05, .05, 'square', 180) },
    estala: () => { chia(.09, .1, 1500); nota(110, .25, .12, 'sine', 50) }, mar: () => { chia(3.4, .035, 240); chia(2.6, .025, 420, 1.6) },
    foguete: () => { nota(300, .7, .012, 'sine', 900); chia(.5, .05, 500, .75); nota(70, .6, .12, 'sine', 36, .75) }, longe: () => { nota(2350, .6, .009, 'sine', 2380, .3); nota(2350, 1, .006, 'sine', 2310, 1.2) }, lata: () => { nota(392, .5, .04, 'triangle', 392); nota(523, .7, .04, 'triangle', 523, .13) }
  };

  // ======== o palco: uma tela, uma legenda, ate tres botoes ========
  function palco(a) {
    const cv = h('canvas', { class: 'nfc', 'aria-hidden': 'true' }), sub = h('div', { class: 'nfs', 'aria-live': 'polite' }), bt = h('div', { class: 'nfb' }), leg = h('p', { class: 'nfl' }), ln = h('canvas', { class: 'nfo', width: 360, height: 40, 'aria-hidden': 'true' }), dd = h('span', { class: 'nfd', 'aria-hidden': 'true', hidden: true }, h('i', {}, '👆🏾')), ex = h('div', { class: 'nfx' });
    const sa = h('button', { type: 'button', class: 'nfz', 'aria-label': 'Sair. A noite fica guardada', onclick: () => { sai(); K.capa() } }, '×'), sk = h('button', { type: 'button', class: 'nfk', hidden: true, onclick: e => { e.stopPropagation(); V.salta?.() } }, 'Saltar');
    const d = h('div', { class: 'nf' }, cv, h('div', { class: 'nfv' }), ex, ln, leg, h('div', { class: 'nfp' }, sub, bt), dd, sa, sk); K.poe(d);
    V = { a, d, cv, sub, bt, leg, ln, dd, ex, sk, g: cv.getContext('2d'), lg: ln.getContext('2d'), t: 0, u: 0, E: [], des: null, fd: 0, som: 0, chi: 0, ch: 0, lt: 99, viv: 1, P: { x: 0, y: 0, b: 0, v: 0 }, ant: document.createElement('canvas'), par: 0, tre: 0, cla: 0, ocioso: 0, alvo: null };
    const q = V, med = () => { q.W = d.clientWidth; q.H = d.clientHeight; q.q = Math.min(devicePixelRatio || 1, leve ? 1 : 1.6); cv.width = q.W * q.q; cv.height = q.H * q.q; }; med(); q.med = med; addEventListener('resize', med);
    const pos = e => { const r = d.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = q.P, t = performance.now(), dt = Math.max(8, t - (p.t || 0)); if (p.b) p.v = Math.max(p.v, Math.hypot(x - p.x, y - p.y) / dt * 1e3 / Math.min(q.W, q.H)); p.x = x; p.y = y; p.t = t; p.to = e.pointerType == 'touch'; q.ocioso = 0 };
    d.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; q.P.t = 0; q.P.b = 0; pos(e); q.P.b = 1; q.P.v = 0; q.P.ini = [q.P.x, q.P.y]; try { d.setPointerCapture(e.pointerId) } catch { } q.baixo?.() });
    d.addEventListener('pointermove', e => { if (q.P.b || e.pointerType == 'mouse') pos(e) }); const so = e => { if (!q.P.b) return; q.P.b = 0; q.solta?.(); if (q.toca && e.type == 'pointerup' && Math.hypot(q.P.x - q.P.ini[0], q.P.y - q.P.ini[1]) < 16) q.toca() }; d.addEventListener('pointerup', so); d.addEventListener('pointercancel', so);
    d.tabIndex = -1; d.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); q.P.b = 1; q.P.k = 1; q.P.x = lim((q.P.x || q.W / 2) + k[0] * 22, 0, q.W); q.P.y = lim((q.P.y || q.H / 2) + k[1] * 22, 0, q.H); q.ocioso = 0 } else if ((e.key == ' ' || e.key == 'Enter') && e.target == d) { e.preventDefault(); q.toca?.() } });
    d.focus({ preventScroll: true }); requestAnimationFrame(passo); return V;
  }
  const sai = () => { if (V) { V.viv = 0; removeEventListener('resize', V.med) } X.vxPara() };
  function passo(ts) {
    const q = V; if (!q?.viv) return; if (!q.d.isConnected) return sai(); requestAnimationFrame(passo); if (document.hidden) { q.u = 0; return } if (q.u && ts - q.u < (leve ? 31 : 15)) return;
    const dt = Math.min(.1, (ts - (q.u || ts)) / 1e3), g = q.g; q.u = ts; q.t += dt; q.ocioso += dt;
    if (q.chi > .01 && (q.ch -= dt) < 0) { q.ch = .42; chia(1, .016 * q.chi * (.8 + Math.random() * .4), 2100 + Math.random() * 900); Math.random() < .25 && chia(.04, .03 * q.chi, 3800) }
    g.setTransform(q.q, 0, 0, q.q, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, q.W, q.H); g.save();
    if (q.tre > 0) { q.tre -= dt; if (!calmo) g.translate((Math.random() - .5) * 14 * q.tre, (Math.random() - .5) * 14 * q.tre) } q.des?.(g, q.W, q.H, dt); g.restore();
    if (q.fd > 0) { g.globalAlpha = sua(q.fd); g.drawImage(q.ant, 0, 0, q.W, q.H); g.globalAlpha = 1; q.fd -= dt / (q.fv || .7) }
    if (q.cla > 0) { g.fillStyle = 'rgba(226,234,255,' + (calmo ? .12 : .5) * q.cla + ')'; g.fillRect(0, 0, q.W, q.H); q.cla -= dt * 2.2 }
    linha(q, dt); dedo(q); q.P.v *= Math.exp(-dt * 9); const E = q.E; q.E = []; for (const e of E) e(dt) || q.E.push(e);
  }
  // a linha de som: o que se ouve, e o barulho que a pessoa faz
  function linha(q, dt) { const g = q.lg; g.clearRect(0, 0, 360, 40); if (!q.lv) return; q.lt = mis(q.lt > 9 ? 0 : q.lt, q.som, Math.min(1, dt * 9)); const a = .06 + q.lt; g.strokeStyle = q.lt > .72 ? '#ff5a48' : '#d8c9a8'; g.globalAlpha = .55 + Math.min(.45, a); g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= 360; x += 3) { const e = Math.sin(x / 360 * Math.PI), y = 20 + e * a * (Math.sin(x * .11 + q.t * 13) * 11 + Math.sin(x * .31 - q.t * 21) * 7); x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.globalAlpha = 1 }
  // o dedo so aparece a quem parou uns segundos; sem o Kota Jojo, ao fim de 12
  function dedo(q) { const A = q.alvo?.(), d = q.dd; if (!A || q.ocioso < Math.max(K.ligado() ? 0 : 12, q.esp0 || 5)) return d.hidden = true; let [x, y, x2, y2] = A; if (x2 != null) { const k = calmo ? .5 : sua((q.t % 2.4) / 1.7); x = mis(x, x2, k); y = mis(y, y2, k) } d.hidden = false; d.style.transform = 'translate(' + Math.round(lim(x - 8, 4, q.W - 40)) + 'px,' + Math.round(lim(y - 2, 4, q.H - 44)) + 'px)' }
  const meio = e => { const r = e.getBoundingClientRect(), d = V.d.getBoundingClientRect(); return [r.right - d.left - 26, r.top - d.top + r.height * .62] };

  // ======== tempo e texto ========
  const esp = s => new Promise(ok => { let t = 0; V.E.push(dt => (t += dt) >= s && (ok(), 1)) });
  const ate = f => new Promise(ok => V.E.push(dt => f(dt) && (ok(), 1)));
  const leg = t => { const e = V.leg; e.textContent = t || ''; e.classList.remove('on'); void e.offsetWidth; t && e.classList.add('on') };
  const limpa = () => { V.sub.replaceChildren(); V.bt.replaceChildren() };
  // uma frase de cada vez: passa sozinha, ou com um toque
  async function diz(t, q, o = {}) {
    t = tx(t); if (!t || q == 'j' && !K.ligado() && !o.fx) return; if (q == 'j' && !K.ligado()) q = 0; const v = V, cj = q == 'j' && o.cf !== 0 && !Z().fi.cj && (Z().fi.cj = 1), n = q == 'eu' ? 'Você' : q && q != 'j' ? G[q][0].replace(/^(Inspetor-chefe|Agente) /, '') : '';
    v.sub.replaceChildren(h('p', { class: q == 'j' ? 'j' : q ? 'f' : '' }, q == 'j' ? foto('jojo') : null, h('span', {}, n ? h('b', {}, n) : null, t, cj ? h('button', { type: 'button', class: 'nfj', onclick: e => { e.stopPropagation(); beep(620, .07); K.dispensa(); v.sub.replaceChildren(); v.pas?.() } }, 'Já estou preparad' + (/^m/.test(X.P().pers) ? 'a' : 'o')) : null)));
    X.vxPara(); const vo = X.vxDiz(t); let fim = 0, lon = 1.5 + t.length * .052, tt = 0; if (o.fica) return; v.toca = v.pas = () => { if (tt > .35) fim = 1 };
    await ate(dt => { tt += dt; if (vo) { const u = X.vxDur(); lon = u ? u + .6 : 20 } return fim || tt > lon }); v.toca = v.pas = null; if (!o.nl) v.sub.replaceChildren(); X.vxPara();
  }
  // ate tres escolhas; com o.s a janela fecha-se sozinha (nunca para quem pede menos movimento)
  const escolhe = (L, o = {}) => new Promise(ok => {
    const v = V, B = L.map(([t, x, c]) => h('button', { type: 'button', class: c || '', onclick: () => { beep(470, .05); fim(x) } }, t)); v.bt.className = 'nfb' + (L.length == 2 && L.every(z => z[0].length < 19) ? ' d' : '') + (o.s ? ' s' : ''); v.bt.replaceChildren(...B); v.ocioso = 0; v.alvo = () => B.length == 1 || o.al ? meio(B[0]) : null; let t = 0, f = 0;
    const fim = x => { if (f) return; f = 1; v.bt.replaceChildren(); v.alvo = null; ok(x) }; if (o.s && !calmo) { v.bt.style.setProperty('--s', o.s + 's'); v.E.push(dt => f || (t += dt) > o.s && (fim(null), 1)) }
  });
  // imagem a cobrir o ecra, com foco em (x, y) e aproximacao z
  const cobre = (g, i, W, H, x, y, z) => { const e = Math.max(W / i.width, H / i.height) * z, w = i.width * e, a = i.height * e; g.drawImage(i, lim(W / 2 - x * w, W - w, 0), lim(H / 2 - y * a, H - a, 0), w, a) };
  const troca = (f, s = .7) => { const v = V; v.ant.width = v.cv.width; v.ant.height = v.cv.height; try { v.ant.getContext('2d').drawImage(v.cv, 0, 0) } catch { } v.fd = 1; v.fv = s || .01; v.des = f };
  async function plano(n, de, a, s = 6, o = {}) { const i = n && await im(n); let t = 0; troca((g, W, H, dt) => { if (!i) return; t += dt; const k = calmo ? 1 : sua(t / s), z = de.map((q, j) => mis(q, a[j], k)), b = calmo ? 0 : Math.sin(t * 1.1) * .0025; cobre(g, i, W, H, z[0], z[1] + b, z[2]); if (o.esc) { g.fillStyle = 'rgba(0,0,0,' + o.esc + ')'; g.fillRect(0, 0, W, H) } }, o.f) }

  // ======== passos pequenos que as cenas usam, escritos nos dados ========
  const OP = {
    im: (n, de, a, s, o) => plano(n, de, a || de, s, o), n: t => diz(t), j: t => diz(t, 'j'), ja: t => diz(t, 'j'), f: (w, t) => diz(t, w), e: esp, l: t => leg(t), s: (n, ...a) => SO[n](...a), chi: v => { V.chi = v }, preto: s => troca(null, s ?? .25), treme: s => { V.tre = s }, claro: () => { V.cla = 1 },
    p: async id => { K.ganha(id) }, b: async t => { await escolhe([[t, 1]]) }, fi: (k, x) => { Z().fi[k] = x; save() }, perg: async (t, L) => { diz(t, 0, { fica: 1 }); const r = await escolhe(L.map((z, i) => [z[0], i]).filter(z => z[0]), { s: 7 }); V.sub.replaceChildren(); await corre(L[r ?? L.length - 1][1]) },
    se: (k, x, A, B) => corre((Array.isArray(x) ? x.includes(Z().fi[k] ?? null) : (Z().fi[k] ?? null) == x) ? A : B || []),
    tit: async (p, t) => { V.ex.replaceChildren(h('div', { class: 'nft' }, h('small', {}, p), h('h2', {}, t))); await esp(3.2); V.ex.replaceChildren() }
  };
  async function corre(L) { const v = V; for (const [k, ...a] of L || []) { await OP[k](...a); if (v != V || !v.viv) return new Promise(() => { }) } }
  const Z = () => { const z = S().a[V.a.n]; z.fi ??= {}; return z };
  const pistas = L => Array.isArray(L) ? L[0] == 'p' && typeof L[1] == 'string' ? [L] : L.flatMap(pistas) : [];
  const jogo = t => { V.lv = 1; V.sub.replaceChildren(h('p', { class: 'i' }, t)) };

  // ======== as cenas ========
  const T = {
    ops: o => corre(o.l),
    // procurar no escuro: a luz vai com o dedo. Depressa faz barulho, e o barulho muda alguma coisa
    async luz(o) {
      const v = V, z = Z(), P = v.P, I = await im(o.im), J = o.im2 && await im(o.im2), M = document.createElement('canvas'), m = M.getContext('2d'), cm = { x: o.c?.[0] ?? .5, y: o.c?.[1] ?? .5 }, L = { x: v.W / 2, y: v.H * .45, k: 0 }, ach = new Set(z.ac?.[o.id] || []); let oc = 0, ev = null, ba = z.fi.b || 0, fr = 0, som = 0, no = 0, tt = 0, ac = -1, fe = 0, sf = 0; ach.delete(undefined);
      const geo = () => { const e = Math.max(v.W / I.width, v.H / I.height) * (o.z || 1), w = I.width * e, a = I.height * e; return [w, a, -cm.x * (w - v.W), -cm.y * (a - v.H)] }, al = k => { const [w, a, x, y] = geo(), q = o.al[k]; return [x + q.x * w, y + q.y * a, q.r * a] };
      const des = (g, W, H, dt) => {
        const [w, a] = geo(); let [, , x, y] = geo(); tt += dt; fe = Math.max(0, fe - dt);
        if (!oc) {
          if ((sf += dt) > 6 && o.ins && !v.sub.firstChild && ob() >= 0) jogo(o.ins);
          const tx0 = P.b || P.x ? P.x : W / 2, ty0 = P.b || P.x ? P.y - (P.to ? 64 : 0) : H * .45; if (P.b || !P.to && P.x) { L.x = mis(L.x, tx0, Math.min(1, dt * 9)); L.y = mis(L.y, ty0, Math.min(1, dt * 9)) }
          const d = (L.x / W - .5) * 2, d2 = (L.y / H - .5) * 2, f = q => ac >= 0 ? 0 : Math.sign(q) * Math.max(0, Math.abs(q) - .42) / .58; /* com uma pista debaixo da luz, a sala espera */ if (P.b || !P.to && P.x) { cm.x = lim(cm.x + f(d) * dt * .62 * W / Math.max(60, w - W) * 1.05, 0, 1); cm.y = lim(cm.y + f(d2) * dt * .5, 0, 1) }[, , x, y] = geo();
          // barulho: so conta a pressa
          if (o.ba) { som = lim(som + Math.max(0, Math.min(P.v, 7) - 1.5) * dt * .5 - dt * .16, 0, 1); v.som = Math.min(1, som + Math.min(.25, P.v * .05)); if (som > .97 && no <= 0 && ev) { som = .2; no = 7; ev(['b']) } no -= dt } else if (o.ouve) { const [ax, ay] = al(0), d = Math.hypot(ax - L.x, ay - L.y); v.som = lim(1.05 - d / (W * 1.3), .05, 1); if ((fr -= dt) < 0) { fr = 1.15; chia(.5, .012 + .05 * v.som ** 2, 1300); nota(130, .2, .03 * v.som ** 2, 'triangle', 100) } }
          let pe = -1, pd = 1e9; o.al.forEach((q, k) => { if (ach.has(q.id) || q.por && !z.fi.pa) return; const [ax, ay, r] = al(k), d = Math.hypot(ax - L.x, ay - L.y); if (d < Math.max(34, r) && d < pd) { pd = d; pe = k } }); if (pe >= 0 && pe == ac && P.v < 2.2) { L.k += dt / .75; if (L.k >= 1 && ev) { L.k = 0; ev(['a', pe]) } } else L.k = Math.max(0, L.k - dt * 2); ac = pe;
        }
        const i = z.fi.pa && J || I, tr = fe > 0 && !calmo ? (Math.sin(tt * 47) > .1 ? .1 : .8) : 1, R = Math.min(W, H) * (o.r || .34) * (1 + Math.sin(tt * 1.7) * .012); g.drawImage(i, x, y, w, a); g.fillStyle = 'rgba(4,8,20,' + Math.min(.62, o.esc || .62) + ')'; g.fillRect(0, 0, W, H);
        const s = leve ? .5 : .75; if (M.width != Math.round(W * s)) { M.width = Math.round(W * s); M.height = Math.round(H * s) } m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, M.width, M.height); m.drawImage(i, x * s, y * s, w * s, a * s); m.globalCompositeOperation = 'lighter'; m.globalAlpha = o.br ?? .7; m.drawImage(i, x * s, y * s, w * s, a * s); m.globalAlpha = 1; m.globalCompositeOperation = 'destination-in';
        const q = m.createRadialGradient(L.x * s, L.y * s, R * .15 * s, L.x * s, L.y * s, R * s); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.62, 'rgba(0,0,0,.82)'); q.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = q; m.fillRect(0, 0, M.width, M.height); g.globalAlpha = tr; g.drawImage(M, 0, 0, W, H); g.globalAlpha = 1;
        if (L.k > .04) { g.strokeStyle = '#ffd9a0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(L.x, L.y, 30, -Math.PI / 2, -Math.PI / 2 + TAU * L.k); g.stroke() }
      };
      const ob = () => o.al.findIndex(q => q.o && !ach.has(q.id)), vol = () => { oc = sf = 0; P.v = 0; som *= .4; v.lv = 1; v.ocioso = 0; v.des != des && troca(des); v.alvo = () => { const k = ob(); if (k < 0) return null; const [x, y] = al(k), q = P.to ? 64 : 0; return [L.x, L.y + q, lim(x, 24, v.W - 30), lim(y, 30, v.H - 120) + q] } };
      troca(des, 1); vol(); oc = 1; await corre(o.ini); vol(); if (o.ins) { jogo(o.ins); let mo = 0; v.E.push(dt => (P.b && (mo += dt), mo > 2.5 && (v.sub.querySelector('.i') && v.sub.replaceChildren(), 1))) }
      // quem nao ve o ecra encontra os mesmos sitios por botoes
      const sr = h('div', { class: 'nfr' }, ...o.al.filter(q => !q.por).map(q => h('button', { type: 'button', onclick: () => ev?.(['a', o.al.indexOf(q)]) }, 'Apontar a luz: ' + q.t))); v.d.append(sr);
      const mais = () => { if (ob() < 0 && o.seg && o.al.some(q => !q.por && !q.o && !ach.has(q.id))) { v.bt.className = 'nfb'; v.bt.replaceChildren(h('button', { type: 'button', class: 'l', onclick: () => ev?.(['f']) }, o.seg)) } }; mais();
      for (;;) {
        if (o.al.every(q => q.por || ach.has(q.id))) break; const e = await new Promise(ok => { ev = ok }); ev = null; if (e[0] == 'f') break; oc = 1; v.alvo = null; v.lv = 0; v.bt.replaceChildren(); v.sub.replaceChildren();
        if (e[0] == 'b') { v.lv = 1; z.fi.b = ++ba; save(); fe = 1.4; vibra(70); v.tre = .25; await corre(o.ba[Math.min(ba, o.ba.length) - 1]) }
        else { const q = o.al[e[1]]; if (ach.has(q.id)) { vol(); continue } ach.add(q.id); (z.ac ??= {})[o.id] = [...ach]; save(); SO.clique(); await corre(q.l); const n = [...ach].filter(k => o.al.find(w => w.id == k)?.o).length; if (q.o && o.ev?.[n]) { vol(); oc = 1; v.alvo = null; await esp(.8); await corre(o.ev[n]) } }
        vol(); mais();
      }
      sr.remove(); v.lv = 0; v.alvo = null; v.bt.replaceChildren(); const td = o.al.every(q => q.por || ach.has(q.id)); await corre(td && o.tudo || o.fim); if (td && o.tudo) await corre(o.fim);
    },
    // esconder: luz apagada, dedo quieto, passos a chegar. Mexer nao perde: mostra outra coisa
    async esconde(o) {
      const v = V, P = v.P, z = Z(), I = await im(o.im), J = await im(o.im2); let t = 0, pr = 0, fr = .2, me = 0, br = 0, pa = 0, fl = 0, lx = 0, ly = 0, am = 0; await corre(o.ini); P.b = 0;
      const des = (g, W, H, dt) => { const k = sua(pr), q = o.p, e = Math.max(W / I.width, H / I.height) * 1.25, w = I.width * e, a = I.height * e, x = lim(W / 2 - q[0] * w, W - w, 0), y = lim(H * .46 - q[1] * a, H - a, 0); g.drawImage(fl > 0 ? J : I, x, y, w, a); { /* a macaneta fica sempre a vista; o resto da sala e que escurece */ const px = x + q[0] * w, py = y + q[1] * a, E = g.createRadialGradient(px, py, 20, px, py, Math.max(W, H) * .5), u = fl > 0 ? .1 : 1; E.addColorStop(0, 'rgba(4,8,20,' + .02 * u + ')'); E.addColorStop(.35, 'rgba(4,8,20,' + .2 * u + ')'); E.addColorStop(1, 'rgba(4,8,20,' + .62 * u + ')'); g.fillStyle = E; g.fillRect(0, 0, W, H) } fl -= dt;
        // a luz que entra por baixo da porta
        const dx = x + q[0] * w, dy = y + q[2] * a, l = q[3] * w, s = g.createRadialGradient(dx, dy, 2, dx, dy, l * (1.2 + k)); s.addColorStop(0, 'rgba(255,168,70,' + k * .75 + ')'); s.addColorStop(1, 'rgba(255,168,70,0)'); g.save(); g.translate(0, dy * .88); g.scale(1, .12); g.fillStyle = s; g.fillRect(0, dy - l * 3, W, l * 6); g.restore();
        if (P.b) { const r = 34 + Math.sin(v.t * 5) * 4; g.strokeStyle = br > 0 ? '#ff6a58' : '#d8c9a8'; g.lineWidth = 2.5; g.beginPath(); g.arc(P.x, P.y, r, 0, TAU); g.stroke(); g.globalAlpha = .9; g.beginPath(); g.arc(P.x, P.y, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * pr); g.stroke(); g.globalAlpha = 1 } };
      troca(des, .1); v.chi = 0; v.lv = 1; jogo(o.ins); v.ocioso = 3; v.alvo = () => P.b ? null : [v.W / 2, v.H * .62]; v.d.setAttribute('aria-label', o.ins);
      await ate(dt => { if (P.k) P.b = 1; if (!P.b) { t += dt; v.som = .06; if (t > 14) return 1; return pr > .05 && (pr += dt / 30, 0) } if (!am) { am = 1; lx = P.x; ly = P.y; v.sub.replaceChildren(); leg(o.leg[0]) }
        const d = Math.hypot(P.x - lx, P.y - ly); lx = P.x; ly = P.y; me = lim(me + d * .02 - dt * .35, 0, 1); v.som = me + .05; if (me > .8 && br <= 0) { me = 0; br = 2.2; z.fi.me = (z.fi.me || 0) + 1; SO.ranger(); leg(o.leg[1]); vibra(60); fl = calmo ? 0 : .16 } if (br > 0) { br -= dt; return 0 }
        pr += dt / 9; if ((fr -= dt) < 0) { fr = 1.05 - pr * .3; SO.passo(.35 + pr * .8); setTimeout(() => vivo(v) && SO.tum(.5 + pr * .5), 380); vibra(20) } if (pr > .55 && !pa) { pa = 1; SO.porta(); leg(o.leg[2]) } return pr >= 1 });
      v.lv = 0; v.alvo = null; P.b = 0; await corre(o.fim);
    },
    // uma pessoa a frente, grande, no escuro: duas perguntas a vista, e a hora certa de apertar
    async gente(o) {
      const v = V, z = Z(), I = await im(o.im), J = await im(o.im2); let pe = 0, zo = 1, t = 0; const des = (g, W, H, dt) => { t += dt; zo = mis(zo, pe ? 1.06 : 1, dt); const b = calmo ? 0 : Math.sin(t * 1.35) * .004; cobre(g, pe ? J : I, W, H, .5 + (calmo ? 0 : Math.sin(t * .37) * .006), .47 + b, 1.03 * zo); g.fillStyle = 'rgba(0,0,0,' + (pe ? .22 : .06) + ')'; g.fillRect(0, 0, W, H) }, per = x => { if (pe != x) { pe = x; troca(des, .35) } };
      await corre(o.ini); troca(des, .5); for (const x of o.ab) await diz(...(Array.isArray(x) ? [x[1], x[0]] : [x, o.w])); const fe = new Set;
      while (fe.size < o.q.length) {
        const A = o.q.map((q, i) => i).filter(i => !fe.has(i)).slice(0, 2), i = A.length > 1 || fe.size ? await escolhe(A.map(i => [o.q[i].p, i]), { al: 1 }) : await escolhe([[o.q[A[0]].p, A[0]]]), q = o.q[i]; fe.add(i); for (const l of q.l) await diz(l, o.w); if (q.id) K.ganha(q.id);
        if (q.h) { per(1); const c = v.chi; v.chi = 0; v.sub.replaceChildren(h('p', { class: 'f' }, h('span', {}, h('b', {}, G[o.w][0]), q.h.t))); SO.tum(.7); const r = await escolhe([[q.h.b || 'Insistir', 1, 'v'], ['Deixar passar', 0]], { s: 6 }); v.sub.replaceChildren(); if (r) { vibra(40); SO.tum(); for (const l of q.h.l) await diz(l, o.w); z.fi['ap' + o.w] = 1 + (z.fi['ap' + o.w] || 0); if (q.h.id) K.ganha(q.h.id) } else for (const l of q.h.n || []) await diz(l, o.w); v.chi = c; per(0) }
        for (const l of q.j || []) await diz(l, 'j');
      }
      await corre(o.fim);
    },
    // o telefone de quem joga, com a hora de Luanda de agora. Duas recusas: a noite segue, e a pista da chamada nao se perde
    async fone(o) {
      const v = V, hl = () => { const d = new Date(K.agora() + 36e5); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') }; await corre(o.ini); let n = 0;
      for (;;) { v.ex.replaceChildren(h('div', { class: 'nff' + (calmo ? '' : ' v') }, h('small', {}, hl()), h('b', {}, o.nome), h('span', {}, 'a ligar...'))); let vi = 1; const toca = () => { if (!vi || V != v || !v.viv) return; if (!document.hidden) { SO.vibra(); leg('[o telefone vibra]') } setTimeout(toca, 2300) }; toca(); const r = await escolhe([['Atender', 1, 'v'], ['Não atender', 0]], { al: 1 }); vi = 0; v.ex.replaceChildren(); if (r) break; if (n++) { leg(''); SO.clique(); troca(null, .5); for (const [k, id] of pistas(o.op[0])) K.ganha(id); return esp(1) } await corre(o.nao) }
      troca(null, .2); let t = 0, f = 1, re = 0; const des = (g, W, H, dt) => { t += dt; g.strokeStyle = '#c8382c'; g.lineWidth = 2; g.beginPath(); const a = (.25 + .75 * Math.max(0, Math.sin(t * 2.1))) * f; for (let x = 0; x <= W; x += 4) { const e = Math.sin(x / W * Math.PI), y = H * .42 + e * a * (Math.sin(x * .05 + t * 7) * 20 + Math.sin(x * .13 - t * 9) * 12); x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); if (f && (re -= dt) < 0) { re = 3; SO.respira() } }; v.des = des; leg(o.leg); await esp(3.4);
      const r = await escolhe(o.op.map((q, i) => [q[0], i])); if (o.op[r][2]) { let s = 0; v.toca = null; await ate(dt => (s += dt) > o.op[r][2]) } Z().fi[o.id] = r; save(); await corre(o.op[r][1]); f = 0; SO.clique(); leg(o.des); await esp(1.8); await corre(o.op[r][3]);
    },
    // afinar o som da gravacao: a frase so se percebe quando o dedo encontra o sitio
    async afina(o) {
      const v = V, P = v.P, I = await im(o.im); await corre(o.ini); let x0 = .5, al = .5, cl = 0, t = 0, i = 0, fe = 0; P.b = 0; P.x = 0;
      const des = (g, W, H, dt) => { t += dt; cobre(g, I, W, H, .56, .5, 1.25); g.fillStyle = 'rgba(3,6,12,.84)'; g.fillRect(0, 0, W, H); const y0 = H * .36, r = (1 - cl) * 34; g.lineWidth = 2; for (const [c, q, a] of [['rgba(255,255,255,.28)', r, 0], [cl > .7 ? '#8ff0cf' : '#e0c894', r * .35, 1]]) { g.strokeStyle = c; g.beginPath(); for (let x = 0; x <= W; x += 3) { const e = Math.sin(x / W * Math.PI), y = y0 + e * ((a ? Math.sin(x * .07 + t * 6) * 24 * (.3 + cl) : 0) + (Math.random() - .5) * q * 2); x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
        const y = H * .56, L = W * .12, D = W * .76; g.fillStyle = '#ffffff2e'; g.fillRect(L, y, D, 3); for (let k = 0; k <= 24; k++) g.fillRect(L + D * k / 24, y - (k % 4 ? 5 : 9), 1.5, k % 4 ? 5 : 9); g.fillStyle = cl > .7 ? '#8ff0cf' : '#ff5a48'; g.beginPath(); g.arc(L + D * x0, y + 1, 13, 0, TAU); g.fill() };
      troca(des); v.lv = 0; jogo(o.ins); v.ocioso = 2; v.alvo = () => [v.W * (.12 + .76 * x0), v.H * .56 + 4, v.W * (.12 + .76 * al), v.H * .56 + 4]; let sr = h('input', { type: 'range', min: 0, max: 100, class: 'nfi', 'aria-label': o.ins }); sr.oninput = () => { x0 = sr.value / 100; fe = 1 }; v.ex.replaceChildren(sr);
      for (const [q, w] of o.l) { al = q; let se = 0; v.ocioso = 0; await ate(dt => { if (P.b) { x0 = lim((P.x / v.W - .12) / .76, 0, 1); fe = 1 } const d = Math.abs(x0 - al), c = lim(1.15 - d * 5.2, 0, 1); cl = mis(cl, fe ? c : 0, Math.min(1, dt * 7)); v.chi = 1.3 * (1 - cl) + .05; if (d < .05 && fe) se += dt; else se = Math.max(0, se - dt); return se > .5 }); vibra(25); nota(660, .12, .03, 'sine', 660); v.chi = .08; cl = 1; v.alvo = null; await diz(w); i++; cl = .2; v.alvo = () => [v.W * (.12 + .76 * x0), v.H * .56 + 4, v.W * (.12 + .76 * al), v.H * .56 + 4] }
      v.ex.replaceChildren(); v.alvo = null; v.chi = 0; await corre(o.fim);
    },
    // reconstruir a noite: o ponteiro vai com o dedo, e a sala conta o que se passou
    async horas(o) {
      const v = V, P = v.P, I = await im(o.im); await corre(o.ini); let hr = o.de, mx = 0, t = 0, lu = 1, fo = [], ult = -1, pr = null; P.b = 0; const c = () => [v.W / 2, v.H * .4, Math.min(v.W * .36, v.H * .24)], an = q => (q % 12) / 12 * TAU - Math.PI / 2;
      const des = (g, W, H, dt) => { t += dt; cobre(g, I, W, H, .5, .5, 1.15); lu = mis(lu, hr < 22 ? 1 : 0, Math.min(1, dt * 5)); g.fillStyle = 'rgba(3,5,12,' + mis(.9, .5, lu) + ')'; g.fillRect(0, 0, W, H); fo = fo.filter(f => (f.t += dt) < 1.4); for (const f of fo) { const q = g.createRadialGradient(f.x * W, f.y * H, 2, f.x * W, f.y * H, W * .5); q.addColorStop(0, f.c + Math.round(150 * (1 - f.t / 1.4)).toString(16).padStart(2, '0')); q.addColorStop(1, f.c + '00'); g.fillStyle = q; g.fillRect(0, 0, W, H) }
        const [x, y, r] = c(); g.fillStyle = 'rgba(8,11,18,.8)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#d8c9a8'; g.lineWidth = 2; g.stroke(); for (let k = 0; k < 12; k++) { const q = k / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(q) * r * .88, y + Math.sin(q) * r * .88); g.lineTo(x + Math.cos(q) * r * .96, y + Math.sin(q) * r * .96); g.stroke() } g.strokeStyle = '#ff5a4880'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r * .96, an(o.de), an(hr)); g.stroke(); g.lineCap = 'round'; g.strokeStyle = '#efe6d0'; g.lineWidth = 3; const m = hr % 1 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(m) * r * .78, y + Math.sin(m) * r * .78); g.stroke(); g.lineWidth = 7; const q = an(hr); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * r * .52, y + Math.sin(q) * r * .52); g.stroke(); g.fillStyle = '#ff5a48'; g.beginPath(); g.arc(x + Math.cos(q) * r * .96, y + Math.sin(q) * r * .96, 12, 0, TAU); g.fill();
        g.fillStyle = '#efe6d0'; g.font = '600 17px Rubik,sans-serif'; g.textAlign = 'center'; const u = hr % 24; g.fillText(String(Math.floor(u)).padStart(2, '0') + 'h' + String(Math.floor(u % 1 * 60)).padStart(2, '0'), x, y + r * .42) };
      troca(des); jogo(o.ins); v.ocioso = 2; v.alvo = () => { const [x, y, r] = c(), a = an(hr), b = an(Math.min(o.ate, hr + 1.3)); return [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r] };
      const E = o.ev; let pre = 0; const mao = e => { if (e.key == 'ArrowRight' || e.key == 'ArrowDown') hr = Math.min(o.ate, hr + .1) }; v.d.addEventListener('keydown', mao);
      await ate(dt => { if (P.b && !P.k) { const [x, y] = c(); let a = (Math.atan2(P.y - y, P.x - x) + Math.PI / 2) / TAU * 12, d = ((a - hr % 12) % 12 + 18) % 12 - 6; if (d > 0 && d < 4) hr = Math.min(o.ate, hr + Math.min(d, dt * .95)) } E.forEach(([q, l, s], i) => { if (hr >= q && ult < i) { ult = i; v.sub.replaceChildren(h('p', {}, l)); s && SO[s]?.(); vibra(25); if (s == 'foguete' && !calmo) for (let k = 0; k < 5; k++) setTimeout(() => vivo(v) && (fo.push({ x: .3 + Math.random() * .4, y: .2 + Math.random() * .2, c: ['#ffb050', '#7fc8ff', '#ff6a8a'][k % 3], t: 0 }), k && SO.foguete()), k * 420) } }); v.chi = hr > 23.2 ? .5 : 0; return hr >= o.ate - .002 });
      v.d.removeEventListener('keydown', mao); v.alvo = null; v.chi = 0; SO.baque(); v.tre = .4; await esp(1.6); await corre(o.fim);
    },
    // o quadro: seis fotografias e um fio vermelho que vai com o dedo
    async quadro(o) {
      const v = V, s = S(), z = Z(), I = await im(o.im); await corre(o.ini); const F = o.f.filter(q => s.c.includes(q[0])), B = {}; let de = null, er = 0, mau = null, feitos = [], ok9 = null, LI = v.a.li; const cx = h('div', { class: 'nfq' }, ...F.map(([id, i, x, y, zz]) => B[id] = h('button', { type: 'button', 'data-i': id, onclick: () => tc(id) }, moldura(i, 'background-size:' + zz + '%;background-position:' + x + '% ' + y + '%'), h('span', {}, K.P0[id][0])))); v.ex.replaceChildren(cx);
      const p = id => { const r = B[id].getBoundingClientRect(), d = v.d.getBoundingClientRect(); return [r.left - d.left + r.width / 2, r.top - d.top + 7] }, fio = (g, a, b, c = '#d3241a') => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 22, ...b); g.stroke() };
      const fg = h('canvas', { class: 'nfg', 'aria-hidden': 'true' }); v.ex.append(fg); const g2 = fg.getContext('2d'); let px = 0;
      const des = (g, W, H, dt) => { cobre(g, I, W, H, .5, .5, 1.1); g.fillStyle = 'rgba(5,4,6,.55)'; g.fillRect(0, 0, W, H); if (fg.width != Math.round(W * v.q)) { fg.width = Math.round(W * v.q); fg.height = Math.round(H * v.q) } g2.setTransform(v.q, 0, 0, v.q, 0, 0); g2.clearRect(0, 0, W, H); g2.lineCap = 'round'; for (const [a, b] of feitos) fio(g2, p(a), p(b)); if (de) fio(g2, p(de), px ? [v.P.x, v.P.y] : p(de)); if (mau) { mau.t += dt; g2.globalAlpha = Math.max(0, 1 - mau.t * 1.6); const a = p(mau.a), b = p(mau.b), m = (a[1] + b[1]) / 2 + mau.t * 160; fio(g2, a, [a[0] + 14, m], '#8a2a22'); fio(g2, b, [b[0] - 14, m], '#8a2a22'); g2.globalAlpha = 1; if (mau.t > .7) mau = null } for (const a of Object.keys(B)) { const [x, y] = p(a); g2.fillStyle = a == de ? '#ffc81f' : '#d3241a'; g2.beginPath(); g2.arc(x, y, a == de ? 7 : 5, 0, TAU); g2.fill() } };
      const marca = () => { for (const k in B) B[k].classList.toggle('on', k == de) }, liga = (a, b) => { de = null; px = 0; marca(); ok9?.([a, b]) }, tc = id => { if (cx.dataset.a) { cx.dataset.a = ''; return } beep(480, .04); v.ocioso = 0; if (!de) { de = id; marca() } else if (de == id) { de = null; marca() } else liga(de, id) };
      cx.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || !ok9) return; const q = e.pointerId; cx.dataset.a = ''; const at = de, id = b.dataset.i, r = v.d.getBoundingClientRect(), mv = e => { if (e.pointerId != q) return; v.P.x = e.clientX - r.left; v.P.y = e.clientY - r.top; v.ocioso = 0; if (!px && Math.hypot(e.clientX - x0, e.clientY - y0) > 14) { px = 1; de = id; marca() } }, x0 = e.clientX, y0 = e.clientY, up = e => { if (e.pointerId != q) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!px) return; const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.nfq button'); px = 0; cx.dataset.a = c == b ? '1' : ''; if (c && c != b && e.type == 'pointerup') liga(id, c.dataset.i); else { de = null; marca() } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up) });
      troca(des); const nov = () => LI.find(l => F.some(q => q[0] == l[0]) && F.some(q => q[0] == l[1]) && !feitos.some(f => f[2] == l[2]));
      while (nov()) {
        const l = nov(); jogo(feitos.length ? o.ins2 : o.ins); v.ocioso = 0; v.lv = 0; v.esp0 = feitos.length && er < 2 ? 14 : 5; v.alvo = () => de && !px ? (de == l[0] || de == l[1] ? [p(de == l[0] ? l[1] : l[0])[0], p(de == l[0] ? l[1] : l[0])[1] + 40] : null) : px ? null : [p(l[0])[0], p(l[0])[1] + 40, p(l[1])[0], p(l[1])[1] + 40];
        const [a, b] = await new Promise(ok => { ok9 = ok }); ok9 = null; v.alvo = null; const q = LI.find(l => l[0] == a && l[1] == b || l[0] == b && l[1] == a);
        if (!q || feitos.some(f => f[2] == q[2])) { if (!q) { mau = { a, b, t: 0 }; er++; SO.estala(); vibra(50); if (!z.f) { s.te++; save() } } v.sub.replaceChildren(); const m = o.mal[(er - 1 + o.mal.length) % o.mal.length]; await diz(q ? 'Estas duas já estão ligadas.' : m, 'j', { fx: 1 }); continue }
        er = 0; feitos.push([a, b, q[2]]); if (!s.l.includes(q[2])) s.l.push(q[2]); if (!s.c.includes(q[2])) s.c.push(q[2]); save(); v.sub.replaceChildren(); SO.baque(); SO.lata(); vibra([40, 60, 120]); v.cla = 1; v.tre = .6; cx.classList.add('t'); setTimeout(() => cx.classList.remove('t'), 600); [a, b].forEach(k => B[k].classList.add('c')); await esp(.9); for (const t of o.bem[q[2]]) await (Array.isArray(t) ? diz(t[1], t[0]) : diz(t));
      }
      v.esp0 = 0; v.alvo = null; await esp(.4); v.ex.replaceChildren(); await corre(o.fim);
    },
    // em quem confia? um toque. A noite seguinte lembra-se
    async confia(o) {
      const v = V, s = S(); await corre(o.ini); const r = await new Promise(ok => { const B = o.w.map(k => h('button', { type: 'button', onclick: () => { beep(440, .06); ok(k) } }, moldura(o.imw[k]), h('b', {}, G[k][0].replace(/^(Dra\.|Dona) /, '')))); diz(o.tx, 0, { fica: 1 }); v.ex.replaceChildren(h('div', { class: 'nfw' }, ...B)) });
      v.ex.replaceChildren(); v.sub.replaceChildren(); (s.cf ??= {})[v.a.n] = r; save(); await corre(o.r[r]); await corre(o.fim);
    },
    // a maquina de escrever, a mensagem e o corte
    async fim(o) {
      const v = V, z = Z(); await corre(o.ini); let n = 0, t = 0; const I = await im(o.im), gl = Array.from({ length: o.n }, () => 'NRHMKBEX'[Math.random() * 8 | 0]), des = (g, W, H, dt) => { t += dt; const z = 1.02 + (calmo ? 0 : Math.min(.2, t * .016)), e = Math.max(W / I.width, H / I.height) * z, w = I.width * e, a = I.height * e, x = lim(W / 2 - w / 2, W - w, 0), y = lim(H / 2 - .47 * a, H - a, 0); g.drawImage(I, x, y, w, a);
        // as letras ficam desfocadas: ve-se que ha uma palavra, nao se le qual
        g.save(); g.font = '700 ' + w * .085 + 'px monospace'; g.textAlign = 'center'; g.shadowColor = '#120d08'; g.shadowBlur = w * .034 * v.q; g.shadowOffsetX = 9000 * v.q; for (let k = 0; k < n; k++) for (let q = 0; q < 3; q++) g.fillText(gl[k], x + w * (.5 + (k - (o.n - 1) / 2) * .088) - 9000, y + a * .487); g.restore() };
      troca(des, .1); leg(o.leg); for (let k = 0; k < o.n; k++) { await esp(k ? .55 + (k == o.n - 1 ? .7 : 0) : 1); n++; SO.tecla(); v.tre = .12; vibra(18) } await esp(1.3); await corre(o.meio);
      const hl = new Date(K.agora() + 36e5).toISOString().slice(11, 16); SO.vibra(); v.ex.replaceChildren(h('div', { class: 'nff m' }, h('small', {}, hl), h('b', {}, o.de), h('span', {}, tx(o.m[0])))); await esp(2.6); SO.tum(); v.ex.firstChild.append(h('span', {}, (z.fi.b || 0) + (z.fi.me || 0) ? o.m[2] : o.m[1])); await esp(3.2); v.ex.replaceChildren(); v.des = null; v.fd = 0; SO.corte(); vibra(300); await esp(2.2);
    }
  };

  // ======== a noite inteira ========
  async function joga(a, F, fim) {
    const s = S(), z = s.a[a.n] ??= { v: [] }; z.fi ??= {}; if (z.cn == null || z.cn >= F.L.length) { z.cn = 0; z.ac = {}; z.fi = {} } save(); palco(a); const v = V; F.im?.slice(0, 3).forEach(im);
    for (let i = z.cn; i < F.L.length; i++) {
      const q = F.L[i]; z.cn = i; save(); limpa(); v.ex.replaceChildren(); v.alvo = null; v.lv = 0; v.esp0 = 0; v.chi = q.chi ?? 0; v.P.b = 0; v.P.k = 0; leg(''); F.L[i + 1] && [F.L[i + 1].im, F.L[i + 1].im2].forEach(n => n && im(n));
      const sl = new Promise(ok => { v.salta = ok }); v.sk.hidden = !q.pula; const d = await Promise.race([T[q.t](q).then(() => 0), q.pula ? sl.then(() => 1) : new Promise(() => { })]); if (V != v || !v.viv) return; if (d) { v.E = []; X.vxPara(); v.toca = v.pas = null }
    }
    for (const l of a.lo) { K.visto(a.n, 'l' + l.id); l.pt.forEach((_, i) => K.visto(a.n, l.id + i)) } for (const f of a.fa) { K.visto(a.n, 'f' + f.w); f.q.forEach((_, i) => K.visto(a.n, 'q' + f.w + i)) }
    z.f = 1; z.cn = F.L.length; save(); limpa(); v.sk.hidden = true; v.ex.replaceChildren(); fim(v);
  }
  // o fim: uma frase, e o que abre a seguir
  function cartao(v, L, B) { v.ex.replaceChildren(h('div', { class: 'nft f' }, ...L.map(([k, t]) => h(k, {}, t)))); v.bt.className = 'nfb'; v.bt.replaceChildren(...B.map(([t, f, c]) => h('button', { type: 'button', class: c || '', onclick: () => { beep(520, .05); sai(); f() } }, t))) }

  if (!document.getElementById('nfcss')) document.head.append(h('style', { id: 'nfcss' }, `.nf{position:fixed;max-width:none!important;margin:0!important;inset:0;overflow:hidden;background:#000;touch-action:none;user-select:none;-webkit-user-select:none;outline:0;z-index:3}.nfc{position:absolute;inset:0;width:100%;height:100%}.nfv{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 78% at 50% 42%,#0000 58%,#0009 100%),linear-gradient(#0007,#0000 14%,#0000 64%,#000b)}
.nfp{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 42px);padding:0 16px;display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:none}.nfp button{pointer-events:auto}.nfs{width:100%;max-width:460px;min-height:50px;display:flex;align-items:flex-end;justify-content:center}.nfs p{margin:0;font:500 17.5px/1.38 Rubik,sans-serif;text-align:center;text-shadow:0 1px 3px #000,0 0 14px #000;animation:nfa .3s both;text-wrap:balance}.nfs b{display:block;font-size:13px;font-weight:600;color:#ffc27a;margin-bottom:1px}.nfs .i{font-size:15.5px;color:#f0e4c6}.nfs .j{display:flex;gap:9px;align-items:center;text-align:left;background:#eee9dbf2;color:#17130d;border-radius:14px;padding:7px 13px 7px 8px;font-size:14.5px;line-height:1.33;text-shadow:none;text-wrap:pretty}.nfs .j>:first-child{flex:none;width:36px!important;height:36px!important;border-radius:50%;object-fit:cover}.nfj{display:block;border:0;background:none;padding:3px 0 1px;min-height:26px;font-size:13px!important;color:#57503f!important;text-decoration:underline}
.nfb{width:100%;max-width:420px;display:grid;gap:8px}.nfb.d{grid-template-columns:1fr 1fr}.nfb button{border:1px solid #ffffff2b;border-radius:13px;min-height:46px;padding:8px 14px;background:#10151ddb;font-size:15px!important;font-weight:500!important;animation:nfa .35s both}.nfb .v{background:#c8281d;border-color:#0000}.nfb .l{min-height:40px;justify-self:center;padding:6px 18px;font-size:13.5px!important}.nfb.s .v{position:relative;overflow:hidden}.nfb.s .v:after{content:"";position:absolute;left:0;bottom:0;height:3px;width:100%;background:#fff;transform-origin:0 0;animation:nfs var(--s,6s) linear both}@keyframes nfs{to{transform:scaleX(0)}}@keyframes nfa{from{opacity:0;transform:translateY(6px)}}
.nfo{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 2px);width:min(92%,420px);height:36px;transform:translateX(-50%);pointer-events:none}.nfl{position:absolute;left:54px;right:54px;top:calc(env(safe-area-inset-top) + 17px);margin:0;text-align:center;font:400 13.5px/1.3 Rubik,sans-serif;color:#d5dbe4;opacity:0;pointer-events:none;text-shadow:0 1px 4px #000}.nfl.on{animation:nfl 4.2s both}@keyframes nfl{0%{opacity:0}8%,80%{opacity:1}100%{opacity:0}}.nfz,.nfk{position:absolute;top:calc(env(safe-area-inset-top) + 8px);border:0;background:#0006;min-width:40px;height:40px;border-radius:20px;color:#dfe5ee!important}.nfz{left:10px;font-size:22px!important}.nfk{right:10px;padding:0 14px;font-size:13px!important}.nfk[hidden],.nfd[hidden]{display:none}
.nfd{position:absolute;left:0;top:0;font-size:28px;line-height:1;pointer-events:none;z-index:6;filter:drop-shadow(0 2px 5px #000)}.nfd i{font-style:normal;display:block;animation:nfd .8s infinite alternate ease-in-out}@keyframes nfd{to{transform:translateY(-5px)}}.nfx{position:absolute;inset:0;pointer-events:none}.nfx button,.nfx input{pointer-events:auto}.nfr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.nfi{position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0}
.nft{position:absolute;left:20px;right:20px;top:38%;text-align:center;animation:nfa 1s both}.nft small{color:#ffc27a;font-size:13.5px}.nft h2{margin:4px 0;font:600 27px/1.2 Rubik,sans-serif;text-wrap:balance}.nft p{margin:6px 0 0;color:#b9c3d0;font-size:15px}
.nff{position:absolute;left:50%;top:24%;width:min(76%,290px);transform:translateX(-50%);background:#0c0f15f2;border:1px solid #ffffff26;border-radius:22px;padding:20px 18px 22px;text-align:center;box-shadow:0 18px 50px #000;display:grid;gap:5px}.nff small{font-size:30px;font-weight:300;color:#f2ede0}.nff b{font-size:17px;font-weight:600;margin-top:8px}.nff span{font-size:14px;color:#a8b2c0}.nff.v{animation:nfv .12s infinite alternate}@keyframes nfv{from{margin-left:-2px}to{margin-left:2px}}.nff.m{text-align:left;top:11%}.nff.m small{font-size:13px;color:#a8b2c0}.nff.m b{margin:0;font-size:13px;color:#ff8a7a}.nff.m span{font-size:16.5px;color:#fff;animation:nfa .4s both}
.nfq{position:absolute;left:50%;top:max(58px,10vh);transform:translateX(-50%);width:min(94%,420px);display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px 10px}.nfq button{border:0;background:#efe9da;color:#17130d!important;padding:6px 6px 7px;border-radius:3px;box-shadow:0 7px 16px #000a;touch-action:none;display:block;text-align:left}.nfq button:nth-child(odd){transform:rotate(-2deg)}.nfq button:nth-child(3n+2){transform:rotate(1.6deg) translateY(12px)}.nfq i{display:block;height:min(21vh,150px);background-color:#111;background-repeat:no-repeat}.nfq span{display:block;font-size:13px;line-height:1.2;min-height:32px;margin-top:5px;font-weight:500}.nfq .on{box-shadow:0 0 0 3px #ffc81f,0 7px 16px #000a}.nfq .c{box-shadow:0 0 0 3px #d3241a,0 7px 16px #000a}.nfq.t{animation:nft .09s 6 alternate}@keyframes nft{from{margin-left:-5px}to{margin-left:5px}}.nfg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.nfw{position:absolute;left:50%;top:22%;transform:translateX(-50%);width:min(94%,440px);display:grid;grid-template-columns:repeat(3,1fr);gap:9px;align-items:start}.nfw button{border:0;background:none;padding:0;font-size:14px!important}.nfw i{display:block;height:min(38vh,210px);border-radius:14px;background:#111 center 30%/cover;box-shadow:inset 0 0 0 1px #ffffff26;margin-bottom:7px}
@media (max-height:480px){.nfp{bottom:calc(env(safe-area-inset-bottom) + 20px);gap:7px}.nfs{min-height:0}.nfo{height:22px}.nfq{width:min(88%,660px);grid-template-columns:repeat(6,1fr);top:46px}.nfq i{height:26vh}.nfw{top:12%;width:min(60%,420px)}.nfw i{height:38vh}.nft{top:24%}.nff{top:8%;padding:12px 16px}.nfb{grid-auto-flow:column;grid-auto-columns:1fr}}@media (prefers-reduced-motion:reduce){.nf *{animation-duration:.01s!important;animation-iteration-count:1!important}.nfl.on{animation:none;opacity:1}}`));
  return { joga, cartao, sai };
};
