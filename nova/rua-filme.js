// Leitor dos filmes do jogo. Não toca no progresso do caso: recebe o que precisa em X e chama X.fim(visto, quantos) uma só vez.
// Cada filme F vive em anuncios/: F.webp (1.ª imagem), F.mp4 (720x1280), F-lv.mp4 (480x854, rede ou telefone fraco) e, com sv:1, F-sv.mp4 (som suave)
(() => {
  // A LISTA. Só passa o que estiver aqui; o que faltar fica com as cenas antigas do jogo.
  // O Silêncio é o caso 11. Noite 1: 'c11-1' (vítima homem) e 'c11-1f' (vítima mulher). Noites 2 a 6, pelo lugar do corpo: 'c11-flor', 'c11-praia', 'c11-disco', 'c11-apart', 'c11-armz'.
  // Casos 1 a 10: 'c4' serve todas as noites, 'c4-2' só a noite 2.
  // Chegada do detetive: 'h11-1' (caso e noite) ou h0, a comum (não serve aos casos 4 e 5 nem à noite 1 do caso 3).
  // Exemplo: 'c11-1': {}, 'h11-1': {}, 'c11-praia': {}, h0: {}
  // Facultativo: leg = fala palavra a palavra [de, até, [[tempo, palavra, 1 se muda de linha]]]; veu = escuro dos efeitos suaves [tempo, 0 a 1]
  const FILMES = {
    rua: {
      sv: 1,
      leg: [[34.3, 39.3, [[34.3, 'Quando'], [34.82, 'o'], [34.98, 'medo'], [35.35, 'se'], [35.58, 'calar…'], [37.2, 'é', 1], [37.33, 'porque'], [37.78, 'eu'], [37.97, 'cheguei.']]], [39.7, 45, [[39.85, 'Reza'], [40.9, 'para'], [41.19, 'que'], [41.43, 'o'], [41.55, 'próximo'], [42.02, 'silêncio'], [43.06, 'não', 1], [43.33, 'seja'], [43.67, 'o'], [43.81, 'teu.']]]],
      veu: [[0, .24], [6, .24], [7.5, .42], [11, .42], [13.5, .26], [21.5, .26], [23.3, .84], [26.5, .84], [29.5, .36], [33, .24], [44.3, .3], [45.1, .7], [46.7, .2], [50, .2]]
    },
    'c11-1': {
      sv: 1,
      leg: [[15.35, 20.0, [[15.35, "Quando"], [15.87, "o"], [16.03, "medo"], [16.4, "se"], [16.63, "calar…"], [18.25, "é", 1], [18.38, "porque"], [18.83, "eu"], [19.02, "cheguei."]]], [27.4, 32.2, [[27.45, "Reza"], [28.5, "para"], [28.79, "que"], [29.03, "o"], [29.15, "próximo"], [29.62, "silêncio"], [30.66, "não", 1], [30.93, "seja"], [31.27, "o"], [31.41, "teu."]]]]
    },
    'h11-1': { sv: 1 },
  };
  const ESPERA = 12e3, VEU0 = [[0, .3], [9999, .3]];
  const veu = (t, VEU) => { for (let i = 1; i < VEU.length; i++) if (t < VEU[i][0]) { const [a, x] = VEU[i - 1], [b, y] = VEU[i], k = (t - a) / (b - a); return x + (y - x) * k * k * (3 - 2 * k); } return .2; };
  const CSS = `#rff .rfs[hidden]{display:none!important}#rff .rft button:last-child{margin-left:auto}#rff{position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;font-family:Rubik,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;transition:opacity .35s}
#rff.sai{opacity:0}#rff.sem{background:#000000b0}#rff>video,#rff>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:none}
@media(min-aspect-ratio:3/4){#rff>video,#rff>img{object-fit:contain}}
#rff>video{opacity:0}#rff>video.on{opacity:1}#rff .rfv{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
#rff .rft{position:absolute;left:12px;right:12px;top:max(10px,env(safe-area-inset-top));display:flex;justify-content:space-between;gap:8px;transition:opacity .6s}#rff.q .rft{opacity:.38}
#rff button{position:relative;min-height:0;height:32px;margin:0;padding:0 12px;border:1px solid #ffffff2e;border-radius:16px;box-shadow:none;background:#05080f8c;color:#fff;font:500 12px/1 Rubik,sans-serif;display:flex;align-items:center;gap:7px;white-space:nowrap}
#rff button::after{content:'';position:absolute;inset:-7px}#rff button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#rff .rfs i{width:22px;height:12px;border-radius:6px;background:#ffffff40;position:relative;transition:background .2s}#rff .rfs i::after{content:'';position:absolute;left:2px;top:2px;width:8px;height:8px;border-radius:50%;background:#fff;transition:transform .2s}
#rff .rfs[aria-pressed=true] i{background:#2f6fc4}#rff .rfs[aria-pressed=true] i::after{transform:translateX(10px)}
#rff .rfl{position:absolute;left:22px;right:22px;bottom:calc(20% + env(safe-area-inset-bottom));margin:0;text-align:center;color:#fff;font:500 20px/1.45 Rubik,sans-serif;letter-spacing:.01em;text-shadow:0 1px 3px #000,0 0 10px #000;opacity:0;transition:opacity .4s;pointer-events:none}#rff .rfl.on{opacity:1}#rff .rfl span{opacity:0;transition:opacity .22s}#rff .rfl span.on{opacity:1}
#rff .rfp{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);height:42px;padding:0 20px;border-radius:21px;font-size:13.5px}#rff .rfp[hidden]{display:none}
#rff .rfc{position:absolute;left:50%;bottom:8%;width:64px;height:2px;margin-left:-32px;border-radius:1px;background:#ffffff26;overflow:hidden;opacity:0;animation:rfa .4s 1s forwards}#rff .rfc::after{content:'';position:absolute;inset:0;width:40%;background:#ffffffb0;animation:rfb 1.4s infinite ease-in-out}#rff .rfc[hidden]{display:none}
@keyframes rfa{to{opacity:1}}@keyframes rfb{from{transform:translateX(-100%)}to{transform:translateX(260%)}}
@media(prefers-reduced-motion:reduce){#rff .rfc::after{animation:none;width:100%}}`;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  let aberto = null, preso = null;
  // elementos de vídeo que se voltam a usar: o iPhone só deixa tocar com som os que já arrancaram com um toque
  const POOL = [], abencoa = () => { while (POOL.length < 3) POOL.push(document.createElement('video')); for (const q of POOL) if (!q.isConnected && !q.src) { q.play()?.catch(() => { }); q.pause(); } };
  // filmes que já vêm a caminho: nome do ficheiro -> {p, url, ctl}
  const VEM = new Map(), larga = q => { q.ctl.abort(); if (q.url) URL.revokeObjectURL(q.url); };
  const traz = (url, f) => { let q = VEM.get(f); if (q) return q; for (const [k, z] of VEM) if (k != f) { larga(z); VEM.delete(k); } q = { ctl: new AbortController() }; VEM.set(f, q); q.p = fetch(url, { signal: q.ctl.signal }).then(r => r.ok ? r.blob() : Promise.reject()).then(b => q.url = URL.createObjectURL(b)).catch(() => { if (VEM.get(f) == q) VEM.delete(f); return null; }); return q; };

  // X: {l: [filmes seguidos], pre: filme a adiantar, segura: fica a preto à espera do filme seguinte, base, v, vol(), mudo(), suave, guarda(bool), fraco, cala(bool), fim(visto, quantos)}
  window.ruaFilme = X => {
    if (aberto) return false; abencoa();
    const LI = X.l || ['rua']; let qi = 0, F = LI[0], px = null, pf = '', pl = 0; const def = () => FILMES[F] || {};
    const u = f => X.base + f + '?v=' + X.v, c = navigator.connection || {};
    const leve = !!(X.fraco || c.saveData || /2g|3g/.test(c.effectiveType || '') || c.downlink && c.downlink < 1.6);
    const D = el('div'), img = el('img'), V = el('div', 'rfv'), L = el('p', 'rfl'), T = el('div', 'rft'), C = el('i', 'rfc'), P = el('button', 'rfp', 'Toque para começar'), S = el('button', 'rfs'), J = el('button', '', 'Saltar');
    let suave = !!X.suave, v = null, nv = null, acabou = 0, comecou = 0, lv = leve, inteiro = 0, ini = performance.now(), ult = ini, tp = -1, parado = 0, raf = 0, tq = 0, blobs = [];
    const ctl = new AbortController();
    D.id = 'rff'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-label', F == 'rua' ? 'Filme de abertura: O Silêncio' : 'Filme do caso'); if (!preso) D.className = 'sem';
    const st = el('style'); st.textContent = CSS;
    img.alt = ''; img.onerror = () => img.remove(); img.onload = () => D.classList.remove('sem'); img.src = u(F + '.webp'); L.setAttribute('aria-live', 'polite');
    S.append(el('i'), 'Efeitos suaves'); S.setAttribute('aria-pressed', suave); P.hidden = true;
    S.hidden = true; T.append(S, J); D.append(st, img, V, L, C, P, T);

    // no iPhone o volume não se muda por aqui: com o som baixo usa-se a versão de som suave
    const pv = document.createElement('video'); pv.volume = .5; const fixo = pv.volume !== .5;
    const vol = () => Math.max(0, Math.min(1, X.vol())) * (suave && !def().sv ? .45 : 1);
    const qual = (f = F) => f + ((suave || fixo && vol() < .5) && FILMES[f]?.sv ? '-sv' : lv ? '-lv' : '') + '.mp4';
    const acerta = q => { q.muted = !!X.mudo() || vol() < .03; q.volume = vol(); };
    const mata = q => { if (!q) return; q.onerror = q.onended = q.ontimeupdate = q.onloadedmetadata = null; try { q.pause(); q.removeAttribute('src'); q.load(); } catch { } q.remove(); };
    const toca = q => { const r = q.play(); r?.catch(e => { if (e.name == 'NotAllowedError' && q == v && !acabou) pede(comecou || qi ? 'Toque para continuar' : 'Toque para começar'); }); };
    const pede = t => { parado = 1; P.textContent = t; P.hidden = false; C.hidden = true; D.classList.remove('q'); };
    const novo = f => {
      const q = POOL.find(z => !z.isConnected) || document.createElement('video'); q.className = ''; delete q.dataset.f; q.playsInline = true; q.setAttribute('playsinline', ''); q.setAttribute('webkit-playsinline', ''); q.disablePictureInPicture = true; q.preload = 'auto'; acerta(q); D.insertBefore(q, V); if (f) q.src = f; return q;
    };
    const fim = visto => {
      if (acabou) return; acabou = 1; cancelAnimationFrame(raf); clearInterval(tq); ctl.abort(); document.removeEventListener('visibilitychange', some); removeEventListener('pagehide', some); removeEventListener('keydown', tecla, true);
      mata(v); mata(nv); mata(px); mata(velho); blobs.forEach(b => URL.revokeObjectURL(b)); aberto = null; for (const [k, z] of VEM) if (k != X.pre && !k.startsWith(X.pre + '-') && k != X.pre + '.mp4') { larga(z); VEM.delete(k); }
      const sai = () => { D.style.pointerEvents = 'none'; D.classList.add('sai'); setTimeout(() => D.remove(), 380); };
      if (X.segura && visto) { // o filme seguinte vem já a seguir: fica o escuro, sem mostrar o jogo pelo meio. Ninguém fica preso: 7 s
        img.remove(); T.remove(); P.remove(); L.remove(); V.remove(); C.hidden = false; C.style.animation = 'none'; C.style.opacity = 1; const r = setInterval(() => X.cala(true), 300), z = preso = { D, solta(ja) { if (preso != z) return; preso = null; clearInterval(r); clearTimeout(z.t); if (ja) setTimeout(() => D.remove(), 60); else { X.cala(false); sai(); } } }; z.t = setTimeout(() => z.solta(), 7e3);
      } else { X.cala(false); sai(); }
      try { X.fim(!!visto, qi); } catch (e) { console.error(e); }
    };
    // segunda tentativa: se o telefone não conseguir ler aos bocados, descarrega o ficheiro leve inteiro
    const erro = async () => {
      if (acabou) return; if (comecou || inteiro++) return quase() ? segue() : fim(0);
      ini = performance.now() + 12e3; // iPhone: o servidor não dá o vídeo aos bocados; 18 s para o ficheiro leve, com Saltar à mão
      const w = v; try { const r = await fetch(u(suave && def().sv ? F + '-sv.mp4' : F + '-lv.mp4'), { signal: ctl.signal }); if (!r.ok) throw 0; const b = URL.createObjectURL(await r.blob()); blobs.push(b); if (acabou || w != v) return; v.src = b; if (!parado) toca(v); } catch { if (w == v) fim(0); }
    };
    const quase = () => comecou && v.currentTime > (v.duration || 45) * .65;
    const liga = q => { q.onerror = erro; q.onended = segue; };
    // filmes seguidos: o próximo descarrega inteiro enquanto este passa e fica pronto por baixo; a última imagem só sai quando o novo já anda
    const adianta = () => {
      const g = LI[qi + 1] || X.pre; if (!g) return; const f = qual(g); if (pf == f) return; pf = f; mata(px); px = null; const q = traz(u(f), f);
      if (LI[qi + 1]) q.p.then(b => { if (acabou || !b || pf != f || px || F == g) return; VEM.delete(f); blobs.push(b); px = novo(b); px.dataset.f = f; px.onerror = () => { mata(px); px = null; }; });
    };
    const segue = () => {
      if (acabou) return; if (!LI[qi + 1]) { qi++; return fim(1); }
      qi++; F = LI[qi]; const a = v, f = qual(); if (nv) { mata(nv); nv = null; } a.onerror = a.onended = null; L.classList.remove('on'); pl = 0;
      const n = px || novo(u(f)); px = null; if (!n.src.startsWith('blob')) { const z = VEM.get(f); if (z) { larga(z); VEM.delete(f); } } pf = '';
      n.onerror = null; v = n; comecou = 0; inteiro = 0; tp = -1; ini = ult = performance.now(); liga(n); acerta(n); n.style.zIndex = ''; velho = a; if (n.error) erro(); else if (!parado) toca(n);
    };
    let velho = null;
    const mudou = () => { // troca de versão a meio, sem parar a imagem que está a passar
      mata(nv); nv = null; if (comecou) adianta(); if (v.dataset.f == qual()) return acerta(v);
      if (!comecou) { inteiro = 0; ini = performance.now(); v.src = u(qual()); v.dataset.f = qual(); if (!parado) toca(v); return; }
      const a = v, n = nv = novo(u(qual())); n.dataset.f = qual(); let salto = 0; n.onerror = () => { if (nv == n) { mata(n); nv = null; if (suave) a.volume = vol() * .45; } };
      n.onloadedmetadata = () => { n.currentTime = a.currentTime + .25; salto = 1; };
      n.ontimeupdate = () => { if (!salto || n.seeking || n.readyState < 3 || nv != n || acabou) return; n.ontimeupdate = null; nv = null; v = n; n.classList.add('on'); liga(n); mata(a); tp = -1; if (parado) n.pause(); };
      if (!parado) toca(n);
    };
    const retoma = () => { P.hidden = true; parado = 0; C.hidden = !!comecou; ini = ult = performance.now(); X.cala(true); toca(v); if (nv) toca(nv); calmo(); };
    const some = e => { if (acabou || e.type != 'pagehide' && !document.hidden) return; v.pause(); nv?.pause(); pede(comecou || qi ? 'Toque para continuar' : 'Toque para começar'); };
    const tecla = e => { e.stopPropagation(); if (e.key == 'Escape') { e.preventDefault(); J.onclick(); } };
    let tc = 0; const calmo = () => { D.classList.remove('q'); clearTimeout(tc); tc = setTimeout(() => parado || D.classList.add('q'), 3500); };
    const passo = () => {
      raf = requestAnimationFrame(passo); const t = v.currentTime;
      if (!comecou && t > 0 && v.readyState > 1 && !v.paused) { comecou = 1; v.classList.add('on'); D.classList.remove('sem'); mata(velho); velho = null; img.remove(); C.hidden = true; v.dataset.f ||= qual(); ult = performance.now(); calmo(); }
      const a = comecou ? t : 0; V.style.opacity = suave ? veu(a, def().veu || VEU0).toFixed(3) : 0; if (!pl && comecou && (t > 2.5)) { pl = 1; adianta(); }
      const f = comecou && def().leg?.find(q => a >= q[0] && a < q[1]); // cada palavra aparece quando ele a diz
      if (f && L.f != f) { L.f = f; L.replaceChildren(...f[2].flatMap(w => [...(w[2] ? [document.createElement('br')] : []), el('span', '', w[1]), ' '])); }
      if (f) f[2].forEach((w, k) => L.querySelectorAll('span')[k].classList.toggle('on', a >= w[0] - .05)); L.classList.toggle('on', !!f);
    };
    // vigia: 12 s para arrancar, 8 s parado a meio. Nunca prende ninguém. O tempo em que o telefone esteve preso a montar a cidade não conta
    let vz = ini; const vigia = () => {
      const n = performance.now(), g = n - vz - 400; vz = n; if (g > 400) { ini += g; ult += g; }
      if (parado) return; X.cala(true);
      if (!comecou) { if (n - ini > ESPERA) return fim(0); if (!lv && !inteiro && n - ini > 2800 && v.readyState < 2) { const q = qual(); lv = true; if (qual() != q) { v.src = u(qual()); v.dataset.f = qual(); toca(v); } } if (qi && n - ini > 700) C.hidden = false; return; }
      acerta(v); if (v.currentTime != tp) { tp = v.currentTime; ult = n; } else if (n - ult > 8e3) quase() ? segue() : fim(0);
    };
    J.onclick = () => { abencoa(); qi = LI.length; fim(1); }; P.onclick = () => { abencoa(); retoma(); };
    S.onclick = () => { abencoa(); suave = !suave; S.setAttribute('aria-pressed', suave); X.guarda(suave); mudou(); calmo(); };
    for (const k of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'click', 'wheel']) D.addEventListener(k, e => { e.stopPropagation(); if (k == 'pointerdown' && !parado) calmo(); }, { passive: true });
    document.addEventListener('visibilitychange', some); addEventListener('pagehide', some); addEventListener('keydown', tecla, true);
    aberto = D; document.body.append(D); X.cala(true); preso?.solta(1);
    { const f = qual(), q = VEM.get(f); v = novo(q?.url || (q && fixo ? '' : u(f))); if (q?.url) { blobs.push(q.url); VEM.delete(f); } v.dataset.f = f; liga(v);
      if (q && !q.url) { if (fixo) { ini += 12e3; inteiro = 1; const w = v; w.onerror = null; q.p.then(b => { if (acabou || w != v || w.dataset.f != f) return; if (b) { blobs.push(b); VEM.delete(f); } liga(w); w.src = b || u(f); if (!parado) toca(w); }); } else { larga(q); VEM.delete(f); } }
      if (v.src) toca(v); }
    passo(); tq = setInterval(vigia, 400); J.focus({ preventScroll: true });
    return true;
  };
  // os filmes de um caso numa noite: [crime, chegada], [crime] se não houver chegada que sirva, ou null. v = caso (1 a 11), n = noite, mu = vítima mulher, lo = lugar do corpo
  ruaFilme.par = (v, n, mu, lo) => {
    const ha = l => l.find(f => FILMES[f]), c = ha(v == 11 ? n == 1 ? [mu ? 'c11-1f' : 'c11-1'] : ['c11-' + n, 'c11-' + lo] : ['c' + v + '-' + n, 'c' + v]);
    const h = ha(['h' + v + '-' + n, ...(v == 4 || v == 5 || v == 3 && n == 1 ? [] : ['h0'])]); return c ? h ? [c, h] : [c] : null;
  };
  ruaFilme.solta = () => preso?.solta();
})();
