// CONDUZIR LEVE, parte "letreiros". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={letreiros:0}
// Um painel que não está no ecrã continua a descodificar o vídeo (cerca de 2/3 do custo de o ter ligado). Aqui pára-se, e volta antes de se ver.
// O envio à placa gráfica já está certo (o three só envia quadros novos e só quando o painel se desenha): não se mexe.
// Os ecrãs do carro poupam-se no index.html (pintaD e pintaE não redesenham o que não mudou).
(window.novoLeve ??= {}).letreiros = X => {
const FOLGA = .35, ESPERA = .6, VOZ = 230, VOZ_N = 75, ESP = 800;   // folga à volta do ecrã (radianos, ~20°) · segundos sem se ver antes de parar · de onde se ouve a voz · até onde se distingue no retrovisor
let esf = null, T3 = null, tras = null;
// dentro do carro há o retrovisor (mesma câmara do index.html): o que lá se vê também conta
const espelho = p => { const T = window.THREE, r = tras ??= new T.PerspectiveCamera(26, 320 / 86, 2, 1900), ca = Math.cos(p.a), sa = Math.sin(p.a); r.position.set(p.x - ca * 34, 40, p.y - sa * 34); r.lookAt(p.x - ca * 200, 30, p.y - sa * 200); r.updateMatrixWorld(true); return r };
// a caixa que envolve o painel inteiro, com a luz que ele deita no chão (medida uma vez: os painéis não mexem)
const caixa = g => { let c = esf.get(g); if (!c) { const T = window.THREE; g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g); c = []; for (let i = 0; i < 8; i++) c.push(new T.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); esf.set(g, c) } return c };
// só não se vê se os oito cantos ficam todos do mesmo lado de fora do ecrã alargado
const ve = (cm, C, folga = FOLGA) => {
  const t = Math.tan(cm.fov * Math.PI / 360) / (cm.zoom || 1), h = Math.min(1.5, Math.atan(t * cm.aspect) + folga), v = Math.min(1.5, Math.atan(t) + folga);
  const ch = Math.cos(h), sh = Math.sin(h), cv = Math.cos(v), sv = Math.sin(v); let fora = 31;
  for (const q of C) { const { x, y, z } = T3.copy(q).applyMatrix4(cm.matrixWorldInverse); fora &= (x * ch + z * sh > 0 ? 1 : 0) | (z * sh - x * ch > 0 ? 2 : 0) | (y * cv + z * sv > 0 ? 4 : 0) | (z * sv - y * cv > 0 ? 8 : 0) | (z > 0 ? 16 : 0); if (!fora) return true }
  return false;
};
const solta = q => { if (!q.lv) return; q.lv = 0; q.lt = 0; if (q.on) q.v?.play().catch(() => { }) };
const desfaz = () => { const F = X.aps?.()?.f; for (const k in F) { F[k].lt = 0; solta(F[k]) } };
return {
  quadro(sc, cm, dt, nova) {
    const A = X.aps?.(); if (!A) return; if (!X.on()) return desfaz();
    const L = nova ? A.N : A.L; let c = null, p = null, r = null;
    for (const k in A.f) {
      const q = A.f[k]; if (!q.on || !q.v || q.lv && !q.v.paused) { q.lv = q.lt = 0; continue }
      if (!c) { c = cm; esf ??= new WeakMap(); T3 ??= new window.THREE.Vector3(); c.updateMatrixWorld(); p = nova ? A.pn?.() : X.carro(); if (!nova && X.dentro()) r = espelho(p) }
      let visto = false, sabe = false;
      for (const l of L || []) {
        if (l.k !== k) continue; if (!l.g) { visto = true; break } sabe = true;
        // com voz e ao alcance do ouvido, o vídeo não pára: a voz acompanha-o
        if (A.voz?.(k) && p && Math.hypot(l.x - p.x, l.y - p.y) < (nova ? VOZ_N : VOZ) || ve(c, caixa(l.g)) || r && Math.hypot(l.x - p.x, l.y - p.y) < ESP && ve(r, caixa(l.g), .15)) { visto = true; break }
      }
      if (visto || !sabe) { q.lt = 0; solta(q); continue }
      // só se pára um vídeo que já está a ser mostrado (parar antes do primeiro quadro deixaria a capa)
      if (q.lv || q.u.value !== q.tx || q.v.paused) continue;
      if ((q.lt = (q.lt || 0) + Math.min(.1, dt)) >= ESPERA) { q.lv = 1; q.v.pause() }
    }
  },
  desfaz };
};
