// O Silêncio: leitor do filme de abertura. Não toca no progresso do caso: recebe o que precisa em X e chama X.fim(visto) uma só vez.
// Ficheiros em anuncios/: rua.webp (1.ª imagem), rua.mp4 (normal), rua-lv.mp4 (rede ou telefone fraco), rua-sv.mp4 (som suave)
(() => {
  const ESPERA = 6e3, FALAS = [[34.3, 39.3, [[34.3, 'Quando'], [34.82, 'o'], [34.98, 'medo'], [35.35, 'se'], [35.58, 'calar…'], [37.2, 'é', 1], [37.33, 'porque'], [37.78, 'eu'], [37.97, 'cheguei.']]], [39.7, 45, [[39.85, 'Reza'], [40.9, 'para'], [41.19, 'que'], [41.43, 'o'], [41.55, 'próximo'], [42.02, 'silêncio'], [43.06, 'não', 1], [43.33, 'seja'], [43.67, 'o'], [43.81, 'teu.']]]];
  // efeitos suaves: um véu preto que sobe e desce devagar. Os apagões e o golpe do título chegam já cobertos
  const VEU = [[0, .24], [6, .24], [7.5, .42], [11, .42], [13.5, .26], [21.5, .26], [23.3, .84], [26.5, .84], [29.5, .36], [33, .24], [44.3, .3], [45.1, .7], [46.7, .2], [50, .2]];
  const veu = t => { for (let i = 1; i < VEU.length; i++) if (t < VEU[i][0]) { const [a, x] = VEU[i - 1], [b, y] = VEU[i], k = (t - a) / (b - a); return x + (y - x) * k * k * (3 - 2 * k); } return .2; };
  const CSS = `#rff{position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;font-family:Rubik,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;transition:opacity .35s}
#rff.sai{opacity:0}#rff>video,#rff>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:none}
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
  let aberto = null;

  // X: {base, v, vol(), mudo(), suave, guarda(bool), fraco, cala(bool), fim(visto)}
  window.ruaFilme = X => {
    if (aberto) return false;
    const u = f => X.base + f + '?v=' + X.v, c = navigator.connection || {};
    const leve = !!(X.fraco || c.saveData || /2g|3g/.test(c.effectiveType || '') || c.downlink && c.downlink < 1.6);
    const D = el('div'), img = el('img'), V = el('div', 'rfv'), L = el('p', 'rfl'), T = el('div', 'rft'), C = el('i', 'rfc'), P = el('button', 'rfp', 'Toque para começar'), S = el('button', 'rfs'), J = el('button', '', 'Saltar');
    let suave = !!X.suave, v = null, nv = null, acabou = 0, comecou = 0, lv = leve, inteiro = 0, ini = performance.now(), ult = ini, tp = -1, parado = 0, raf = 0, tq = 0, blobs = [];
    const ctl = new AbortController();
    D.id = 'rff'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-label', 'Filme de abertura: O Silêncio');
    const st = el('style'); st.textContent = CSS;
    img.alt = ''; img.onerror = () => img.remove(); img.src = u('rua.webp'); L.setAttribute('aria-live', 'polite');
    S.append(el('i'), 'Efeitos suaves'); S.setAttribute('aria-pressed', suave); P.hidden = true;
    T.append(S, J); D.append(st, img, V, L, C, P, T);

    // no iPhone o volume não se muda por aqui: com o som baixo usa-se a versão de som suave
    const pv = document.createElement('video'); pv.volume = .5; const fixo = pv.volume !== .5;
    const vol = () => Math.max(0, Math.min(1, X.vol()));
    const qual = () => suave || fixo && vol() < .5 ? 'rua-sv.mp4' : lv ? 'rua-lv.mp4' : 'rua.mp4';
    const acerta = q => { q.muted = !!X.mudo() || vol() < .03; q.volume = vol(); };
    const mata = q => { if (!q) return; q.onerror = q.onended = q.ontimeupdate = q.onloadedmetadata = null; try { q.pause(); q.removeAttribute('src'); q.load(); } catch { } q.remove(); };
    const toca = q => { const r = q.play(); r?.catch(e => { if (e.name == 'NotAllowedError' && q == v && !acabou) pede(comecou ? 'Toque para continuar' : 'Toque para começar'); }); };
    const pede = t => { parado = 1; P.textContent = t; P.hidden = false; C.hidden = true; D.classList.remove('q'); };
    const novo = f => {
      const q = document.createElement('video'); q.playsInline = true; q.setAttribute('playsinline', ''); q.setAttribute('webkit-playsinline', ''); q.disablePictureInPicture = true; q.preload = 'auto'; acerta(q); q.src = f; D.insertBefore(q, V); return q;
    };
    const fim = visto => {
      if (acabou) return; acabou = 1; cancelAnimationFrame(raf); clearInterval(tq); ctl.abort(); document.removeEventListener('visibilitychange', some); removeEventListener('pagehide', some); removeEventListener('keydown', tecla, true);
      mata(v); mata(nv); D.classList.add('sai'); D.style.pointerEvents = 'none'; blobs.forEach(b => URL.revokeObjectURL(b)); aberto = null; X.cala(false);
      setTimeout(() => D.remove(), 380); try { X.fim(!!visto); } catch (e) { console.error(e); }
    };
    // segunda tentativa: se o telefone não conseguir ler aos bocados, descarrega o ficheiro leve inteiro
    const erro = async () => {
      if (acabou) return; if (comecou || inteiro++) return fim(comecou && v.currentTime > 30);
      ini = performance.now() + 12e3; // iPhone: o servidor não dá o vídeo aos bocados; 18 s para o ficheiro leve, com Saltar à mão
      try { const r = await fetch(u(suave ? 'rua-sv.mp4' : 'rua-lv.mp4'), { signal: ctl.signal }); if (!r.ok) throw 0; const b = URL.createObjectURL(await r.blob()); blobs.push(b); if (acabou) return; v.src = b; if (!parado) toca(v); } catch { fim(0); }
    };
    const liga = q => { q.onerror = erro; q.onended = () => fim(1); };
    const mudou = () => { // troca de versão a meio, sem parar a imagem que está a passar
      mata(nv); nv = null;
      if (!comecou) { inteiro = 0; ini = performance.now(); v.src = u(qual()); if (!parado) toca(v); return; }
      const a = v, n = nv = novo(u(qual())); let salto = 0; n.onerror = () => { if (nv == n) { mata(n); nv = null; if (suave) a.volume = vol() * .45; } };
      n.onloadedmetadata = () => { n.currentTime = a.currentTime + .25; salto = 1; };
      n.ontimeupdate = () => { if (!salto || n.seeking || n.readyState < 3 || nv != n || acabou) return; n.ontimeupdate = null; nv = null; v = n; n.classList.add('on'); liga(n); mata(a); tp = -1; if (parado) n.pause(); };
      if (!parado) toca(n);
    };
    const retoma = () => { P.hidden = true; parado = 0; C.hidden = !!comecou; ini = ult = performance.now(); X.cala(true); toca(v); if (nv) toca(nv); calmo(); };
    const some = e => { if (acabou || e.type != 'pagehide' && !document.hidden) return; v.pause(); nv?.pause(); pede(comecou ? 'Toque para continuar' : 'Toque para começar'); };
    const tecla = e => { e.stopPropagation(); if (e.key == 'Escape') { e.preventDefault(); fim(1); } };
    let tc = 0; const calmo = () => { D.classList.remove('q'); clearTimeout(tc); tc = setTimeout(() => parado || D.classList.add('q'), 3500); };
    const passo = () => {
      raf = requestAnimationFrame(passo); const t = v.currentTime;
      if (!comecou && t > 0 && v.readyState > 1 && !v.paused) { comecou = 1; v.classList.add('on'); C.hidden = true; ult = performance.now(); calmo(); }
      const a = comecou ? t : 0; V.style.opacity = suave ? veu(a).toFixed(3) : 0;
      const f = comecou && FALAS.find(q => a >= q[0] && a < q[1]); // cada palavra aparece quando ele a diz
      if (f && L.f != f) { L.f = f; L.replaceChildren(...f[2].flatMap(w => [...(w[2] ? [document.createElement('br')] : []), el('span', '', w[1]), ' '])); }
      if (f) f[2].forEach((w, k) => L.querySelectorAll('span')[k].classList.toggle('on', a >= w[0] - .05)); L.classList.toggle('on', !!f);
    };
    // vigia: 6 s para arrancar, 8 s parado a meio. Nunca prende ninguém
    const vigia = () => {
      if (parado) return; const n = performance.now(); X.cala(true);
      if (!comecou) { if (n - ini > ESPERA) return fim(0); if (!lv && !inteiro && n - ini > 2800 && v.readyState < 2) { const q = qual(); lv = true; if (qual() != q) { v.src = u(qual()); toca(v); } } return; }
      acerta(v); if (v.currentTime != tp) { tp = v.currentTime; ult = n; } else if (n - ult > 8e3) fim(tp > 30);
    };
    J.onclick = () => fim(1); P.onclick = retoma;
    S.onclick = () => { suave = !suave; S.setAttribute('aria-pressed', suave); X.guarda(suave); mudou(); calmo(); };
    for (const k of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'click', 'wheel']) D.addEventListener(k, e => { e.stopPropagation(); if (k == 'pointerdown' && !parado) calmo(); }, { passive: true });
    document.addEventListener('visibilitychange', some); addEventListener('pagehide', some); addEventListener('keydown', tecla, true);
    aberto = D; document.body.append(D); X.cala(true); v = novo(u(qual())); liga(v); toca(v); passo(); tq = setInterval(vigia, 400); J.focus({ preventScroll: true });
    return true;
  };
})();
