// CADA COISA NO SEU LUGAR: quando outro ecrã tapa a cidade, a cidade adormece. Assim o telefone não aquece a desenhar o que ninguém vê.
// Como se usa, para quem junta um lugar novo:
//  - Um ecrã que tapa tudo (fixo, do tamanho do ecrã, filho directo do body, fundo opaco) não precisa de nada: é reconhecido sozinho.
//  - ADORMECER: a cidade não se desenha e fica em memória. As contas do jogo (relógio, dinheiro, mensagens, chamadas, guardar) continuam, devagar.
//  - SAIR: LGZ.sai() solta também a memória gráfica da cidade. Não se refaz nada ao voltar: cada peça volta a subir sozinha quando for desenhada.
//    Chama-se uma vez ao entrar num lugar com imagem própria (sala de cinema, filme, caso). Não precisa de par: voltar é só voltar a desenhar.
//  - Vidro: folha que escurece mas deixa ver a cidade (LGZ.meio()): a cidade continua à vista, mais devagar.
// Se este ficheiro não carregar, o jogo funciona como dantes.
window.novosLugares = X => {
const D = document, H = D.documentElement, TAPA = 90, VER = 250, CEN = ['g', 'c', 'hud'], SAIR = ['ortv', 'bbd'], FICA = 2500; // SAIR: lugares que também soltam a memória, se a pessoa lá ficar mais de 2,5 segundos
let cima = null, vidro = null, parado = false, visto = 0, pend = 0, raf = 0, volta = null, libertos = 0, sol = 0, olho2 = null;
const est = D.createElement('style');
// escondido com "visibility": não muda medidas nem posições, só deixa de ser pintado e animado
est.textContent = 'html.lgz :is(#g,#c),html.lgz #hud,html.lgz #hud *{visibility:hidden!important}html.lgz #hud *{animation-play-state:paused!important}'; D.head.append(est);
const alfa = c => { const m = /^rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; const q = m[1].split(/[,/]/); return q.length > 3 ? +q[3] : 1 };
// 2 = tapa tudo, 1 = vidro escuro, 0 = não tapa
const quanto = e => {
  if (!e || e.hidden || CEN.includes(e.id)) return 0; const s = getComputedStyle(e);
  if (s.position != 'fixed' || s.display == 'none' || s.visibility != 'visible') return 0;
  const r = e.getBoundingClientRect(); if (r.left > .5 || r.top > .5 || r.right < innerWidth - .5 || r.bottom < innerHeight - .5) return 0;
  const g = s.backgroundImage, cores = /gradient/.test(g) && !/url\(/.test(g) ? g.match(/rgba?\([^)]+\)/g) || [] : [], a = Math.max(alfa(s.backgroundColor), cores.length ? Math.min(...cores.map(alfa)) : 0);
  if (a < .999) return a >= .35 && s.pointerEvents != 'none' ? 1 : 0;
  if (+s.opacity < .999 || s.transform != 'none' || s.clipPath != 'none' || parseFloat(s.borderTopLeftRadius) > 0) return 0;
  return e.getAnimations().some(q => q.playState == 'running') ? 0 : 2 };
const procura = () => { let v = null; const ja = new Set(); for (const q of D.elementsFromPoint(innerWidth / 2, innerHeight / 2)) { let e = q; while (e.parentElement && e.parentElement != D.body) e = e.parentElement; if (e.parentElement != D.body || ja.has(e)) continue; ja.add(e); const k = quanto(e); if (k == 2) return [e, null]; if (k) v ??= e } return [null, v] };
const muda = e => { if (e == cima) return; cima = e; olho2?.disconnect(); H.classList.toggle('lgz', !!e); clearTimeout(sol); if (e && SAIR.includes(e.id)) sol = setTimeout(() => cima == e && !D.hidden && sai(), FICA); if (e) { X.dormiu?.(); (olho2 ??= new MutationObserver(ve)).observe(e, { attributes: true }) } else acorda() };
// volta a ver o que está por cima. Com o jogo em segundo plano ou a mostrar o ecrã a outra pessoa, não se mexe
function ve() { visto = performance.now(); if (D.hidden) return; try { const [a, v] = X.livre() ? procura() : [null, null]; vidro = v; parado = !a && X.parado?.(); muda(a) } catch (e) { vidro = null; muda(null); console.error(e) } }
function acorda() { X.acordou?.(); if (pend) { clearTimeout(pend); pend = 0; if (volta && !raf) pedeJa() } }
const pedeJa = () => { raf = requestAnimationFrame(n => { raf = 0; volta(n) }) };
// no menu a cidade só se desenha de vez em quando: o motor anda devagar e acorda ao primeiro toque
addEventListener('click', () => { if (!parado) return; parado = false; visto = performance.now(); if (pend) { clearTimeout(pend); pend = 0; if (!raf) pedeJa() } }, true);
// uma folha só conta como tapada quando acaba de entrar
for (const k of ['animationend', 'transitionend']) addEventListener(k, e => { if (!cima && e.target.parentElement == D.body) ve() }, true);
new MutationObserver(L => { if (cima || L.some(q => q.addedNodes.length)) ve() }).observe(D.body, { childList: true });
// larga a memória gráfica do que está na cena. As imagens e as formas ficam guardadas e voltam a subir quando forem precisas
function larga(sc, re) {
  const G = new Set(), Tx = new Set(), poe = t => { const i = t?.isTexture && t.image; if (i && (i.data || i.nodeName && i.nodeName != 'VIDEO' || window.ImageBitmap && i instanceof ImageBitmap || Array.isArray(i))) Tx.add(t) };
  sc.traverse(o => { if (o.geometry) G.add(o.geometry); if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null } for (const m of [o.material, o.customDepthMaterial].flat()) if (m) { for (const k in m) poe(m[k]); if (m.uniforms) for (const k in m.uniforms) poe(m.uniforms[k].value) } });
  poe(sc.background); G.forEach(g => g.dispose()); Tx.forEach(t => t.dispose()); re.shadowMap.needsUpdate = true; libertos++; return [G.size, Tx.size] }
function sai() { const v = X.v3(); if (!v?.re) return 0; try { return larga(v.sc, v.re) } catch (e) { console.error(e); return 0 } }
return {
  tapado: () => !!cima, lento: () => !!cima || parado, meio: () => !!vidro, ve,
  // pede a próxima volta do motor: ao ritmo do ecrã, ou devagar quando a cidade está tapada
  pede(f) { volta = f; if (performance.now() - visto > VER) ve(); if (pend || raf) return; if (!cima && !parado) return pedeJa(); pend = setTimeout(() => { pend = 0; pedeJa() }, TAPA) },
  sai,
  get estado() { return { cima: cima?.id || cima?.className || '', vidro: vidro?.id || vidro?.className || '', libertos } } };
};
