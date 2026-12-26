// Servidor do Na Banda: quem esta online, conversas, chamadas e ofertas do gestor.
import { DurableObject } from 'cloudflare:workers';
import { createHash } from 'node:crypto';

const CHEFE = '9281fe3c1dd1cd5b36317a76145b2ce423da7e1d2f4fca789985c14e46eec122';
const BAIRROS = ['Cazenga','Viana','Sambizanga','Maianga','Rangel','Kilamba','Cacuaco','Benguela','Huambo','Lubango'];
const VIVO = 60e3, MSG = 180e3, MAX_ON = 120;
const sha = s => createHash('sha256').update(s).digest('hex');
const PROIB = /(\d[\s.\-_()]*){7,}|https?:|www\.|\.(com|net|org|ao|me)\b/i;
const RESERV = /na\s*banda|gestor|admin|moderador|netlify/i;
const txt = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, n);
const num = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a };
const cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST,OPTIONS', 'cache-control': 'no-store', 'content-type': 'application/json' };
const resp = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: cab });
const TIPOS = new Set(['liga', 'atende', 'recusa', 'msg', 'fim', 'convite']);

// le, muda e grava; se alguem gravou no meio, tenta outra vez
export async function muda(st, k, f, vazio) {
  for (let i = 0; i < 9; i++) {
    const r = await st.getWithMetadata(k, { type: 'json', consistency: 'strong' });
    const d = r?.data ?? vazio(), ok = f(d);
    if (!ok) return { d, ok: true };
    const w = await st.setJSON(k, d, r ? { onlyIfMatch: r.etag } : { onlyIfNew: true });
    if (w?.modified !== false) return { d, ok: true };
    await new Promise(s => setTimeout(s, 25 + Math.random() * 90 * (i + 1)));
  }
  return { d: null, ok: false };
}

export function aplica(E, id, b, chefe, agora) {
  let mudou = false; const erros = [];
  for (const k in E.on) if (agora - E.on[k].t > VIVO) { delete E.on[k]; mudou = true }
  const ms = E.ms.filter(m => agora - m.t < MSG); if (ms.length != E.ms.length) { E.ms = ms; mudou = true }
  if (E.ban.includes(id) && !chefe) return { mudou, ban: true, erros };
  const p = b.p || {}, a = E.on[id];
  if (b.sair) { if (a) { delete E.on[id]; mudou = true } return { mudou, erros } }
  let n = txt(p.n, 16); if (!n || PROIB.test(n) || (!chefe && RESERV.test(n))) n = 'Jogador';
  const q = { n, b: BAIRROS.includes(p.b) ? p.b : '', x: num(p.x, 0, 3500), y: num(p.y, 0, 3500), a: +(Number(p.a) || 0).toFixed(2), pa: /^(ao|ca|br|fr|us)$/.test(p.pa) ? p.pa : 'ao', mo: num(p.mo, 0, 3), at: txt(p.at, 8), c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#1673d1', pp: /^[a-z]{1,3}\d?$/.test(p.pp) ? p.pp : 'eu', em: txt(p.em, 30), wp: num(p.wp, 0, 1e6), wk: txt(p.wk, 10) };
  if (p.say && Number.isFinite(+p.say.t)) { const s = txt(p.say.s, 60); if (s && !PROIB.test(s)) q.say = { s, t: +p.say.t } }
  if (chefe) q.ch = 1; if (a?.nv || b.novo) q.nv = 1;
  if (!a && Object.keys(E.on).length >= MAX_ON) return { mudou, cheio: true, erros };
  const igual = a && ['n', 'b', 'at', 'pa', 'mo', 'c', 'pp', 'em', 'wp'].every(k => a[k] == q[k]) && Math.hypot(a.x - q.x, a.y - q.y) < 6 && a.say?.t == q.say?.t && !!a.nv == !!q.nv;
  if (!igual || agora - a.t > 22e3) { E.on[id] = { ...q, t: agora, r: a?.r || [] }; mudou = true }
  const eu = E.on[id];
  for (const m of (Array.isArray(b.e) ? b.e : []).slice(0, 6)) {
    const c = txt(m.c, 24); if (!c || E.ms.some(z => z.de == id && z.c == c) || E.ge.some(z => z.id == id && z.c == c)) continue;
    eu.r = (eu.r || []).filter(t => agora - t < 60e3); if (eu.r.length >= 30) { erros.push('calma'); break }
    const x = txt(m.x, 140); if (x && PROIB.test(x)) { erros.push('proibido'); continue }
    if (m.k == 'geral') { if (x) { E.ge.push({ id, c, n: eu.n, b: eu.b, s: x, t: agora, ch: chefe ? 1 : 0 }); E.ge = E.ge.slice(-50); eu.r.push(agora); mudou = true } continue }
    if (m.k == 'queixa') { const pa = txt(m.para, 16); E.q.push({ de: id, dn: eu.n, id: pa, n: txt(m.n, 16), s: x, t: agora }); E.q = E.q.slice(-40); eu.r.push(agora); mudou = true; continue }
    if (chefe && m.k == 'expulsa') { const pa = txt(m.para, 16); if (pa && pa != id) { E.ban = [...new Set([...E.ban, pa])].slice(-500); delete E.on[pa]; E.ge = E.ge.filter(z => z.id != pa); mudou = true } continue }
    if (chefe && m.k == 'perdoa') { E.ban = E.ban.filter(z => z != m.para); mudou = true; continue }
    if (!TIPOS.has(m.k) && !(chefe && m.k == 'oferta')) continue;
    const pa = txt(m.para, 16); if (!E.on[pa] || pa == id) { erros.push('offline'); continue }
    const z = { i: ++E.seq, c, de: id, para: pa, k: m.k, x, n: eu.n, b: eu.b, t: agora }; if (chefe) z.ch = 1;
    if (m.k == 'oferta') { const o = m.o || {}; z.o = o.t == 'emp' ? { t: 'emp', i: num(o.i, 0, 20) } : { t: 'din', v: num(o.v, 1000, 100000) } }
    if (m.k == 'convite') z.x = txt(m.x, 8);
    E.ms.push(z); if (E.ms.length > 400) E.ms = E.ms.slice(-400); eu.r.push(agora); mudou = true;
  }
  return { mudou, erros };
}

export async function trata(st, b, agora = Date.now()) {
  if (typeof b?.k != 'string' || !/^[0-9a-f]{32}$/.test(b.k)) return resp({ erro: 'chave' }, 400);
  const id = sha('jog:' + b.k).slice(0, 12), chefe = typeof b.ad == 'string' && sha('na-banda:' + b.ad.trim().toUpperCase()) == CHEFE;
  let novo = false;
  const vazio = () => ({ on: {}, ms: [], ge: [], ban: [], q: [], seq: 1 });
  if (b.s) { // primeira ligacao desta sessao: anota no livro de entradas
    await muda(st, 'livro', L => { const z = L[id]; novo = !z || agora - z.p0 < 12 * 3600e3; L[id] = { n: txt(b.p?.n, 16), b: txt(b.p?.b, 24), pp: txt(b.p?.pp, 3), p0: z?.p0 || agora, p1: agora, v: (z?.v || 0) + 1 }; const ks = Object.keys(L); if (ks.length > 3000) ks.sort((x, y) => L[x].p1 - L[y].p1).slice(0, 300).forEach(k => delete L[k]); return true }, () => ({}));
  }
  if (b.apaga) { // o jogador apagou o perfil: tira tudo
    await muda(st, 'livro', L => L[id] ? delete L[id] : false, () => ({}));
    await muda(st, 'placar', L => L.l?.[id] ? delete L.l[id] : false, () => ({ l: {} }));
    await muda(st, 'estado', E => { delete E.on[id]; E.ge = E.ge.filter(z => z.id != id); E.ms = E.ms.filter(m => m.de != id && m.para != id); return true }, vazio);
    return resp({ id, apagado: 1 });
  }
  let r = {}; const { d: E, ok } = await muda(st, 'estado', E => { r = aplica(E, id, { ...b, novo }, chefe, agora); return r.mudou }, vazio);
  if (!ok) return resp({ id, tenta: 1 });
  if (r.ban) return resp({ id, ban: 1 });
  const u = Number(b.u) || 0, sai = { id, ch: chefe ? 1 : 0, on: [], ms: E.ms.filter(m => m.para == id && m.i > u).map(({ c, t, ...m }) => ({ ...m, h: agora - t })), seq: E.seq, erros: r.erros };
  for (const k in E.on) if (k != id) { const { r: _, wk, ...v } = E.on[k]; sai.on.push({ id: k, ...v }) }
  if (r.cheio) sai.cheio = 1;
  if (b.g) sai.ge = E.ge.map(({ c, ...m }) => m);
  if (b.s || b.r) { const wk = txt(b.p?.wk, 10); if (/^\d{4}-\d\d-\d\d$/.test(wk)) { const { d } = await muda(st, 'placar', L => { if (L.wk && L.wk > wk) return false; if (L.wk != wk) { L.wk = wk; L.l = {} } const w = num(b.p?.wp, 0, 1e6), z = L.l[id]; if (z && z.wp == w && z.n == b.p.n && z.b == b.p.b) return false; if (!w && !z) return false; L.l[id] = { n: txt(b.p.n, 16), b: BAIRROS.includes(b.p.b) ? b.p.b : '', wp: w }; const ks = Object.keys(L.l); if (ks.length > 1500) ks.sort((x, y) => L.l[x].wp - L.l[y].wp).slice(0, 200).forEach(k => delete L.l[k]); return true }, () => ({ wk, l: {} })); if (d) { sai.wk = d.wk; sai.pl = Object.entries(d.l).map(([i, v]) => ({ id: i, ...v })).sort((x, y) => y.wp - x.wp).slice(0, 200) } } }
  if (chefe && b.livro) { const L = await st.get('livro', { type: 'json', consistency: 'strong' }) || {}; sai.livro = Object.entries(L).map(([i, v]) => ({ id: i, ...v })).sort((x, y) => y.p0 - x.p0).slice(0, 200); sai.total = Object.keys(L).length; sai.q = E.q; sai.bans = E.ban }
  return resp(sai);
}

// Guarda tudo em memoria e escreve no disco com calma: as posicoes na rua so de 30 em 30 segundos.
export class Banda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.m = new Map(); this.v = 0; this.sujo = new Set();
    ctx.blockConcurrencyWhile(async () => { for (const k of ['estado', 'livro', 'placar']) { const t = await ctx.storage.get(k); if (t) this.m.set(k, JSON.parse(t)) } });
    this.st = {
      getWithMetadata: async k => this.m.has(k) ? { data: this.m.get(k), etag: '1' } : null,
      get: async k => this.m.get(k) ?? null,
      setJSON: async (k, d) => { this.m.set(k, d); this.sujo.add(k); if (await ctx.storage.getAlarm() == null) await ctx.storage.setAlarm(Date.now() + 30e3); return { modified: true } },
    };
  }
  async alarm() { const l = [...this.sujo]; this.sujo.clear(); for (const k of l) await this.ctx.storage.put(k, JSON.stringify(this.m.get(k))) }
  async fetch(req) {
    try {
      const b = JSON.parse(await req.text()), r = await trata(this.st, b);
      if (b.apaga || (Array.isArray(b.e) && b.e.some(m => /^(queixa|expulsa|perdoa)$/.test(m?.k)))) await this.alarm();
      return r;
    } catch (e) { console.error(e); return resp({ erro: 'servidor' }, 500) }
  }
}

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname != '/api/banda') return new Response('Nao existe', { status: 404 });
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: cab });
    if (req.method != 'POST') return resp({ banda: 'viva' });
    const t = await req.text(); if (t.length > 6000) return resp({ erro: 'grande' }, 413);
    try { return await env.BANDA.get(env.BANDA.idFromName('luanda')).fetch('https://banda/', { method: 'POST', body: t }) }
    catch (e) { console.error(e); return resp({ erro: 'servidor' }, 500) }
  }
};
