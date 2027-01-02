// A KIESSE: a assessora que espreita por trás da caixa "Ir" e sugere o que fazer. Carrega só quando a caixa se abre.
// Tudo o que aprende sobre a pessoa fica no telefone dela (bandaBn). Nada sai daqui. Nunca sugere apostas.
// As frases são textos fixos porque são gravadas: sem nomes nem valores (esses vão na linha pequena, que não se fala).
// Mudar uma frase obriga a regravá-la: .claude/skills/na-banda-intelligent-voice-director/direcoes/60-kiesse.pauta e 61-kiesse-resto.pauta
window.novaKiesse = X => {
const { h } = X, P = () => X.P(), el = i => document.getElementById(i), DIA = 864e5;
const din = v => X.can() || v < 1e6 ? X.kz(Math.floor(v)) : X.ric(v), nu = (n, a, b) => n + ' ' + (n == 1 ? a : b);
const luanda = () => new Date(X.agora() + 36e5), hora = () => luanda().getUTCHours(), sem = () => luanda().getUTCDay();
const OLA = 'Sou a Kiesse. Vou ajudar a escolher o que fazer.';

// ---------- o que o jogo sabe desta pessoa. Um dado que falhe nunca cala a Kiesse ----------
function perfil(B) {
  const p = P(), J = X.J(), t0 = Date.now(), d = t0 / DIA, v = (f, z) => { try { return f() ?? z } catch (e) { console.error(e); return z } };
  const c = Object.fromEntries(Object.entries(B.c || {}).map(([k, [n, t]]) => [k, n * .5 ** ((d - t) / 5)]));
  const it = v(() => Object.values(p.wz?.it || {}), []), T = v(() => X.tenho(), p.kz), casa = J.CASAS[p.home] || {}, f = v(() => X.filmes(), []);
  const o = { p, T, c, H: hora(), D: sem(), can: X.can(), t0, kz: p.kz, e: p.emp?.k || '', banco: p.bank ? p.bank.v : -1, casa, rd: J.rd,
    ct: v(() => X.contas(), []), dp: v(() => X.prazo(), []), ms: v(() => X.msgs(), null), pod: v(() => X.pods(), false), caso: v(() => X.caso(), false), inv: v(() => J.inv, 0), on: v(() => X.amigos(), 0),
    pres: p.pr?.f == 'pres', camp: ['ass', 'camp'].includes(p.pr?.f), neg: p.neg | 0, prox: J.NEG[(p.neg | 0) + 1], cam: (p.tec?.cam || []).filter(q => q.at > t0).length, tecV: !!p.tec && !Object.values(p.tec.st || {}).some(q => q > 0), loja: it.length > 0, cheia: it.some(q => q.q > 0), vg: !!p.wz?.vg,
    carro: !!(p.gar?.length || p.carro), nam: p.nam?.[0], bebe: (p.grv || []).find(g => g.t + J.FMD <= t0), gra: p.grv?.length > 0, kids: p.kids | 0, meio: f.find(z => z.no), novo: f.find(z => !z.viu && !z.no),
    casas: Object.entries(J.CASAS).filter(([, q]) => q.buy && q.p == J.PA).map(([, q]) => q.buy).sort((a, b) => a - b), curso: J.CURSO[p.st], susp: p.susp > p.day, est: J.EST };
  o.livre = !o.e && !(o.neg > 0) && !p.tec && !o.pres && !(p.cad > 0) && T < 3e6;   // sem trabalho e sem nada que renda
  o.maior = casa.buy ? o.casas.find(q => q > casa.buy) : 0;
  const g = Object.entries(c).filter(q => q[1] >= 2.5).sort((a, b) => b[1] - a[1]).slice(0, 4).map(q => q[0]); o.gosta = k => g.includes(k); o.top = g;
  return o;
}

// ---------- as frases: [id, assunto, sítio, nível, botão, frase, quando é verdade, linha pequena]
// nível 4 urgente · 3 próximo passo deste perfil · 2 o que mais gosta ou a hora · 1 novidade
const turno = (o, ...k) => k.includes(o.e) && !o.susp;
const FR = [
['ct1','ct','ct',4,'Ver as contas','Tem contas por pagar. Se tratar disso agora, fica com o dia livre.',o=>o.ct.length,o=>nu(o.ct.length,'conta','contas')+' · '+din(o.ct.reduce((s,q)=>s+q.v,0))],
['ct2','ct','ct',4,'Ver as contas','Antes de gastar, vamos pagar as contas? Assim não há surpresas.',o=>o.ct.length,o=>nu(o.ct.length,'conta','contas')],
['dp1','dp','banco',4,'Ir buscar','O seu depósito chegou ao fim do prazo. O dinheiro já está à espera.',o=>o.dp.length],
['dp2','dp','banco',4,'Ir ao banco','Boa notícia: há um depósito pronto para levantar no banco.',o=>o.dp.length],
['iv1','iv','banco',4,'Ver quanto rendeu','O seu investimento chegou ao fim. Vamos ver como correu?',o=>o.p.inv&&o.inv>=1],
['re1','re','casa',4,'Ir para casa','A renda está quase a vencer. Convém guardar já esse dinheiro.',o=>o.p.home=='renda'&&o.p.rent>0&&o.p.rent<=2,o=>'Falta'+(o.p.rent==1?' 1 dia':'m '+o.p.rent+' dias')+' · '+din(o.rd)],
['ln1','ln','banco',4,'Ir ao banco','O prazo do empréstimo está a chegar. Vale a pena resolver isso já.',o=>o.p.loan&&o.p.loan.t-o.p.day<=2&&o.p.loan.t>o.p.day,o=>din(o.p.loan.v)],
['bb1','bb','hosp',4,'Ir ao hospital','Chegou o grande dia: o bebé vai nascer. Vamos ao hospital?',o=>o.bebe],
['pv1','pv','pod',4,'Ouvir agora','O PodCast está no ar agora mesmo. Ainda vai a tempo de ouvir.',o=>o.pod],
['vg1','vg','loja',4,'Continuar','A sua viagem de compras ao Dubai ficou a meio. Vamos acabar?',o=>o.vg],
['ms1','ms','chat',4,'Ler agora','Tem mensagens por ler. Alguém quer falar consigo.',o=>o.ms,o=>o.ms[1]+' por ler · '+o.ms[0]],
['ms2','ms','chat',4,'Ler agora','Há conversas à sua espera. Uma resposta curta já faz a diferença.',o=>o.ms,o=>o.ms[1]+' por ler · '+o.ms[0]],
['em1','em','trab',4,'Ver trabalhos','O primeiro passo é um trabalho. Há vagas abertas agora mesmo.',o=>o.livre],
['em2','em','trab',4,'Ver trabalhos','Com um salário certo, tudo o resto fica mais fácil. Vamos procurar?',o=>o.livre],
['em3','cn','conc',3,'Ver concursos','Os concursos do Estado estão sempre abertos. Quer tentar uma prova?',o=>o.livre],
// a profissão
['ca1','ca','lup',3,'Voltar ao caso','O seu caso ficou a meio. As pistas continuam à sua espera.',o=>o.caso],
['ca2','ca','lup',3,'Voltar ao caso','Deixou uma investigação em aberto. Voltamos a ela?',o=>o.caso],
['de1','tr','trab',3,'Ir investigar','Como detetive, tem um olhar que faz falta. Vamos a mais um caso?',o=>turno(o,'det')&&!o.caso],
['pm1','tr','trab',3,'Ir patrulhar','A banda fica mais segura consigo na rua. Vamos à patrulha?',o=>turno(o,'pm')],
['pr1','tr','trab',3,'Ir dar aula','A sua turma está à espera. Uma boa aula muda o dia de alguém.',o=>turno(o,'prof')],
['pr2','mt','esc',3,'Ir à escola','Dá aulas, mas ainda não escolheu a sua disciplina. Vamos à escola?',o=>o.e=='prof'&&!o.p.mat],
['am1','tr','trab',3,'Ir trabalhar','Na ambulância, cada minuto conta. Vamos a mais um turno?',o=>turno(o,'amb')],
['ob1','tr','trab',3,'Ir à obra','A Cidade Nova cresce com as suas mãos. Vamos à obra?',o=>!o.can&&turno(o,'obra')],
['ad1','tr','trab',3,'Ir ao tribunal','Alguém precisa de uma boa defesa. O tribunal espera por si.',o=>turno(o,'adv')],
['tx1','tr','trab',3,'Ir conduzir','Os passageiros contam consigo. Fazemos mais umas corridas?',o=>turno(o,'taxi')],
['mo1','tr','trab',3,'Fazer entregas','As entregas contam com a sua mota. Fazemos mais umas?',o=>turno(o,'moto')],
['rt1','tr','trab',3,'Ir trabalhar','A cozinha está acesa e o restaurante conta consigo. Vamos?',o=>turno(o,'coz','garcom')],
['vo1','tr','trab',3,'Ir voar','O avião está na pista. Só falta quem o saiba levar.',o=>turno(o,'voo')],
['tr1','tr','trab',3,'Ir trabalhar','Um turno agora deixa o bolso mais composto. Vamos trabalhar?',o=>o.e&&!o.susp],
['tr2','tr','trab',2,'Ir trabalhar','O seu trabalho é o que faz crescer tudo o resto. Mais um turno?',o=>o.e&&!o.susp],
['fa1','fa','trab',3,'Ir trabalhar','Tem faltado ao trabalho. Ainda vai a tempo de compor isso.',o=>o.e&&!o.susp&&o.p.falta>1,o=>nu(o.p.falta,'falta','faltas')+'. Com 5 perde o emprego'],
['su1','su','casa',3,'Ir para casa','O trabalho está em pausa por uns dias. É bom momento para descansar.',o=>o.e&&o.susp],
['cd1','cd','trab',3,'Trabalhar','Cada dia de trabalho limpa um pouco o seu registo. Vamos a isso?',o=>o.e&&!o.susp&&o.p.cad>0,o=>nu(o.p.cad,'dia','dias')+' para ficar limpo'],
['ps1','po','palac',3,'Ir ao palácio','O país conta com as suas decisões. O palácio espera por si.',o=>o.pres],
['cp1','po','sede',3,'Ir à sede','A sua candidatura está em andamento. Vamos falar com o povo?',o=>o.camp],
// estudos
['es1','es','esc',3,'Ir à escola','Já tem dinheiro para o próximo curso. Estudar abre vagas melhores.',o=>o.p.st<3&&o.kz>=o.curso&&!o.pres,o=>o.est[o.p.st+1]+' · '+din(o.curso)],
['es2','es','esc',3,'Ir à escola','Já dá aulas aos outros. Com mais um curso, vai ainda mais longe.',o=>o.e=='prof'&&o.p.st<3],
['es3','en','cemp',2,'Ver vagas','Com a sua licenciatura e a sua experiência, já pode trabalhar em engenharia.',o=>o.p.st==3&&o.p.xp>=8&&!o.can&&!['obra','pil'].includes(o.e)&&!o.pres&&!(o.p.cad>0)&&o.T<2e7],
// dinheiro e negócios
['bc1','bc','banco',3,'Abrir conta','Anda com dinheiro na mão e ainda não tem conta. No banco fica seguro.',o=>o.banco<0&&o.kz>=5e4,o=>'Na mão: '+din(o.kz)],
['mk1','mk','banco',3,'Guardar','Tem muito dinheiro no bolso. No banco, ele rende todos os dias.',o=>o.banco>=0&&o.kz>=3e5,o=>'Na mão: '+din(o.kz)],
['dz1','dz','banco',3,'Ver depósitos','O seu dinheiro pode render mais num depósito a prazo. Quer ver?',o=>o.banco>=1e6&&!o.p.dpz?.length&&!o.can,o=>'No banco: '+din(o.banco)],
['ng1','ng','emp',3,'Ver negócios','Já tem dinheiro para abrir a sua primeira cantina. Vamos ver como?',o=>!o.can&&!o.neg&&!o.p.tec&&!o.loja&&o.T>=3e5&&o.T<2e7,o=>'Tem '+din(o.T)],
['ng4','ng','emp',3,'Ver negócios','Tem dinheiro parado. Um negócio seu rende todos os dias. Vamos ver?',o=>!o.can&&!o.neg&&o.T>=2e7,o=>'Tem '+din(o.T)],
['ng2','ng','emp',3,'Ver o negócio','O seu negócio já pode crescer. Tem dinheiro para o próximo passo.',o=>!o.can&&o.neg>0&&o.prox&&o.T>=o.prox[1],o=>o.prox[0]+' · '+din(o.prox[1])],
['en1','lt','emp',3,'Ver a loja','Vem uma encomenda a caminho da sua loja. Vamos arranjar espaço?',o=>o.cam],
['sv1','lt','emp',3,'Encher a loja','A sua loja de tecnologia está sem produtos. Vamos encher as prateleiras?',o=>o.tecV&&!o.cam],
['lv1','lj','loja',3,'Encher a loja','A sua loja está sem produtos. Com a montra cheia, vende-se melhor.',o=>o.loja&&!o.cheia&&!o.vg],
['lj1','lj','loja',3,'Ir à loja','A sua loja tem produtos à venda. Vamos ver como correm as vendas?',o=>o.cheia&&!o.vg],
['lj2','an','tvb',2,'Ver a TV Banda','Quem tem loja precisa de ser visto. Já pensou num anúncio na TV Banda?',o=>o.cheia],
['lj3','ln2','loja',1,'Ver como é','Comprar barato e vender bem. Já pensou em ter a sua própria loja?',o=>!o.loja&&!o.can&&!o.vg&&o.p.day>2],
// casa e carro
['cs1','cs','imob',3,'Ver casas','Vive em casa da tia. Um quarto só seu seria um bom começo.',o=>o.p.home=='tia'&&o.T>=o.rd],
['cs2','cs','imob',3,'Ver casas','Paga renda, mas já tem dinheiro para uma casa própria. Quer ver?',o=>o.p.home=='renda'&&o.casas[0]&&o.T>=o.casas[0],o=>'Desde '+din(o.casas[0])],
['cs3','cs','imob',3,'Ver casas','O seu dinheiro já chega para uma casa maior. Vamos espreitar?',o=>o.maior&&o.T>=o.maior,o=>'Desde '+din(o.maior)],
['cs4','ch','casa',2,'Ir para casa','Tem uma casa só sua. Sabe bem passar lá um bocado.',o=>o.casa.buy],
['cr1','cr','car',3,'Ver carros','Já pode ter o seu próprio carro. Vamos ver o que há no stand?',o=>!o.can&&!o.carro&&o.T>=3e5],
['cr2','cv','cid',2,'Ir passear','Tem carro na garagem. Que tal uma volta pela Cidade Nova?',o=>!o.can&&o.carro],
['cr3','cv','gar',2,'Abrir a garagem','O seu carro está pronto para sair. Vamos dar uma volta?',o=>o.carro],
// as pessoas
['nm1','nm','fam',3,'Ver a dois','Há alguém especial na sua vida. Já pensaram no próximo passo?',o=>o.nam&&!o.p.nam.some(q=>q.cas)&&!o.gra],
['nm2','nm','fam',2,'Ver a família','Um casamento também se cuida. Um tempo a dois faz sempre bem.',o=>o.nam?.cas],
['nm3','kd','casa',2,'Ir para casa','As crianças gostam de companhia. Vamos passar por casa?',o=>o.kids>0],
['gr1','gr','fam',3,'Ver a família','Vem aí um bebé. Vamos ver como está a família?',o=>o.gra&&!o.bebe],
['on1','on','amig',3,'Ver quem está','Tem amigos no jogo agora. Vamos dizer olá?',o=>o.on>0,o=>nu(o.on,'contacto online','contactos online')],
['am0','co','amig',2,'Ver contactos','Ainda tem poucos contactos. Conhecer gente abre portas.',o=>(o.p.amr||[]).length<3&&o.p.day>1],
['tl1','tl','tel',2,'Telefonar','Uma chamada curta vale mais do que dez mensagens. Ligamos a alguém?',o=>(o.p.amr||[]).length>0],
// histórias e diversão
['fm1','fm','cine',3,'Continuar','Deixou um filme a meio. Vamos ver como acaba?',o=>!o.can&&o.meio,o=>o.meio.n],
['fn1','fn','cine',2,'Ver agora','Há uma novela que ainda não viu. É grátis, no Cine Banda.',o=>!o.can&&o.novo,o=>o.novo.n],
['ci1','fn','cine',2,'Ver novelas','Gosta de boas histórias. O Cine Banda tem sempre uma para si.',o=>!o.can&&o.gosta('cine')],
['pd1','pd','pod',2,'Ver o PodCast','Hoje é sexta-feira. O PodCast começa às vinte horas, não perca.',o=>o.D==5&&o.H<20&&!o.pod],
['pd2','pd','pod',2,'Ver o PodCast','Gosta de uma boa conversa. Vamos ver o que há no PodCast?',o=>o.gosta('pod')&&!o.pod],
['ft1','ft','fut',2,'Jogar à bola','Vejo que gosta de bola. Fazemos mais um jogo?',o=>o.gosta('fut')],
['ft2','ft','fut',2,'Jogar à bola','Já marcou golos aqui. Hoje cabe mais um, não cabe?',o=>o.p.fut?.g>0&&o.gosta('fut')],
['ft3','cl','lig',2,'Ver o clube','Quem gosta tanto de futebol merece um clube. Vamos ver o seu?',o=>o.gosta('fut')],
['rs1','rs','res',2,'Ir à praia','Gosta de praia, já reparei. O Resort está mesmo a pedir visita.',o=>o.gosta('res')],
['vi1','vi','via',2,'Viajar','Viajar combina consigo. Qual é o próximo destino?',o=>o.gosta('via')],
['no1','no','noi',2,'Ir dançar','Gosta de dançar, e faz muito bem. Vamos ver onde há música?',o=>o.gosta('noi')&&o.p.nn18],
['mc1','mc','merc',2,'Ver o mercado','Tem olho para boas compras. Vamos ver o que há no mercado?',o=>o.gosta('merc')],
['cd2','ci','cid',2,'Cidade Nova','Já conhece bem a Cidade Nova. Vamos ver o que mudou por lá?',o=>!o.can&&o.gosta('cid')],
['qk1','qk','qk',2,'Ir ao Quartel','No Quartel ganha quem pensa bem, e você gosta disso. Vamos?',o=>o.gosta('qk')],
// a hora do dia
['h1','hh','trab',2,'Ir trabalhar','Bom dia! Quem começa cedo ganha o dia. Vamos ao trabalho?',o=>o.H>4&&o.H<10&&o.e&&!o.susp],
['h2','ha','rest',2,'Ir almoçar','É hora de almoço. Uma boa refeição dá força para a tarde.',o=>o.H>11&&o.H<15],
['h3','hn','casa',2,'Ir para casa','Já é tarde. Uma noite bem dormida também é progresso.',o=>o.H>22||o.H<5],
['or1','or','ora',2,'Orar','Um momento de calma faz bem. Quer fazer a sua oração de hoje?',o=>o.p.ora?.d!=o.p.day&&(o.gosta('ora')||o.D==0)],
// novidades
['n1','vi','via',1,'Ver viagens','Ainda não viajou. Que tal conhecer outro país?',o=>!(o.p.viagens>0)&&!o.can],
['n2','rs','res',1,'Ir ao Resort','O Resort tem sol, mar e sossego. Uma pausa também faz parte.',o=>!o.gosta('res')],
['n3','my','lup',1,'Investigar','Há mistérios por resolver na banda. Quer pôr o seu olhar à prova?',o=>o.e!='det'],
['n4','qk','qk',1,'Ver o Quartel','O Quartel procura quem saiba pensar. Quer conhecer?',o=>!o.gosta('qk')],
['n5','mc','merc',1,'Ver o mercado','No mercado, os jogadores compram e vendem entre si. Vamos espreitar?',o=>!o.gosta('merc')],
['n6','ci','cid',1,'Cidade Nova','A Cidade Nova tem muito para ver. Fazemos um passeio?',o=>!o.can&&!o.gosta('cid')],
['n7','ft','fut',1,'Jogar à bola','Uma partida rápida de futebol anima qualquer dia. Vamos jogar?',o=>!o.gosta('fut')],
['n8','mi','mis',1,'Ver missões','Há sempre uma missão à sua medida, e com prémio. Quer ver?',()=>1],
['n9','sd','cant',3,'Ir ao Cantinho','Está longe de casa. No Cantinho de Angola matam-se as saudades.',o=>o.can]
];

// ---------- escolher ----------
// topos já ditos há pouco descansam; um assunto ignorado três vezes descansa 3 dias; as últimas 8 frases não voltam
const MEIO = ['ca', 'lj', 'lt', 'fa', 'po', 'tr', 'fm'];   // o que já se começou e o ofício vêm antes do resto
const PAUSA = { 4: 10 * 6e4, 3: 20 * 6e4, 2: 6 * 6e4, 1: 6 * 6e4 };
function escolhe(B) {
  const o = perfil(B), t = Date.now(), H = B.h ??= [], A = B.a ??= {}, D = B.de ??= {};
  const pode = q => { try { return X.ha(q[2]) && !!q[6](o) } catch (e) { console.error(e); return false } }, V = FR.filter(pode), nova = q => !H.slice(0, 8).includes(q[0]), calma = q => !(D[q[1]] > t) && !(t - A[q[1]] < PAUSA[q[3]]) && !S.ks.includes(q[1]);
  const um = L => { if (!L.length) return; const m = L.map(q => [q, (H.indexOf(q[0]) + 1 || 99) + Math.random() * 20 + (MEIO.includes(q[1]) ? 30 : 0) + (q[3] == 2 && o.gosta(q[2]) ? 25 - o.top.indexOf(q[2]) * 5 : 0)]); return m.sort((a, b) => b[1] - a[1])[0][0] };
  const L = V.filter(q => nova(q) && calma(q)), n = k => um(L.filter(q => q[3] == k)); B.n = (B.n | 0) + 1;
  // de quatro em quatro vezes, primeiro um gosto ou uma novidade: ninguém quer só recados
  const ordem = B.n % 4 == 0 ? [4, 2, 1, 3] : [4, 3, 2, 1]; let s; for (const k of ordem) if (s = n(k)) break;
  s ??= um(V.filter(q => nova(q) && !(D[q[1]] > t))) || um(V.filter(nova)) || [...V].sort((a, b) => H.indexOf(b[0]) - H.indexOf(a[0]))[0] || FR.find(q => q[0] == 'n8');
  A[s[1]] = t; B.h = [s[0], ...H.filter(z => z != s[0])].slice(0, 24); let l = ''; try { l = s[7]?.(o) || '' } catch { }
  return { id: s[0], as: s[1], k: X.ha(s[2]) ? s[2] : '', bt: s[4], x: s[5], l };
}
// fechou a caixa sem ligar à sugestão: conta. À terceira, o assunto descansa. As contas e afins voltam no dia seguinte
function ignora() { const s = S.s; S.s = null; if (!s || S.ok) return; const B = X.ler(), I = B.ig ??= {}; if ((I[s.as] = (I[s.as] | 0) + 1) >= 3) { I[s.as] = 0; (B.de ??= {})[s.as] = Date.now() + (FR.find(q => q[0] == s.id)?.[3] == 4 ? 1 : 3) * DIA } X.guarda(B) }
function foi(k) { const s = S.s; if (!s || s.k != k) return; S.ok = 1; const B = X.ler(); if (B.ig) delete B.ig[s.as]; if (B.de) delete B.de[s.as]; X.guarda(B) }

// ---------- a Kiesse no ecrã ----------
const S = { ks: [], t: [], s: null, ok: 0 }, img = c => h('img', { class: c, src: X.img, alt: '', draggable: 'false' }), svg = d => { const q = h('span', { 'aria-hidden': 'true' }); q.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z"/>' + d + '</svg>'; return q };
const px = h('p', { 'aria-live': 'polite' }), lx = h('small', {}), ir = h('button', { type: 'button', class: 'bnir' }), nao = h('button', { type: 'button', class: 'bnx', 'aria-label': 'Fechar esta sugestão', onclick: () => cala() }, '×');
const som = h('button', { type: 'button', class: 'bns', onclick: () => { const B = X.ler(); B.s = B.s ? 0 : 1; X.guarda(B); if (B.s) { X.para(); tudo() } somV(B) } });
const ba = h('div', { class: 'bnb', hidden: true, role: 'group', 'aria-label': 'Sugestão da Kiesse' }, h('b', {}, 'Kiesse'), px, lx, ir, som, nao), eu = h('button', { type: 'button', class: 'bne', 'aria-label': 'Kiesse, a sua assessora: pedir outra sugestão', onclick: () => { X.beep(); sugere() } }, h('span', { class: 'bnv' }, h('span', { class: 'bna' }, img('k1')), img('k2'))), cx = h('div', { id: 'bnk' }, eu, ba);
const poe = (e, k, v) => e.style.setProperty(k, v + 'px'), cala = () => { S.t.forEach(clearTimeout); S.t = []; X.para(); ba.hidden = true; cx.classList.remove('fala', 'voz') };
const somV = B => { som.replaceChildren(svg(B.s ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>')); som.setAttribute('aria-label', B.s ? 'Ligar a voz da Kiesse' : 'Calar a voz da Kiesse'); som.setAttribute('aria-pressed', !B.s) };
const tudo = () => { cx.classList.remove('voz'); for (const q of px.children) q.style.opacity = 1 };
// o tamanho: 126 px acima da caixa. Com menos espaço encolhe; sem espaço nenhum, não aparece
function mede() {
  const r = el('roda')?.getBoundingClientRect(); if (!r?.width || !cx.isConnected) return; const sala = r.top - 6; let m = sala >= 190 ? 'a' : sala >= 88 ? 'm' : sala >= 42 ? 'b' : 'z';
  const faz = () => {
    for (const c of 'amzbq') cx.classList.toggle(c, c == m); if (m == 'z') return 1; const V = m == 'a' ? 126 : m == 'm' ? Math.min(112, sala - 8) : sala - 4, H = V / (m == 'b' ? .74 : .83), L = H * 1.0934, x = r.right - L - 2;
    poe(eu, 'left', x); poe(eu, 'top', r.top - V); poe(eu, 'width', L); poe(eu, 'height', H); eu.style.clipPath = 'inset(-20px -12px ' + (H - V - 1) + 'px -12px)';
    const d = x + L * .18 - 11, lg = m == 'b' ? Math.min(480, d - r.left - 4) : Math.min(m == 'a' ? 206 : 236, d - 8); poe(ba, 'width', lg); poe(ba, 'left', d - lg);
    cx.classList.toggle('q', m == 'm' && ba.offsetHeight > sala - 8); const al = ba.offsetHeight; poe(ba, 'top', r.top - (m == 'a' ? V * .4 : m == 'b' ? Math.max(5, (sala - al) / 2) : 6) - al); return ba.hidden || ba.getBoundingClientRect().top >= 3
  };
  if (!faz() && m == 'a') { m = 'm'; faz() } }
function diz(s, B) {
  S.t.forEach(clearTimeout); S.t = []; X.para(); cx.classList.remove('voz');
  const w = s.x.split(' '); px.replaceChildren(...w.flatMap((q, i) => [i ? ' ' : '', h('span', {}, q)])); lx.textContent = s.l || ''; lx.hidden = !s.l; ir.hidden = !s.k; ir.textContent = s.bt || ''; ir.onclick = () => { foi(s.k); X.vai(s.k) }; somV(B); som.hidden = !X.temVoz(s.x);   // sem gravação não há botão de voz
  ba.hidden = false; cx.classList.add('fala'); mede(); ba.style.animation = 'none'; void ba.offsetWidth; ba.style.animation = ''; X.som();
  // a frase nasce ao ritmo da voz. Sem gravação, ou com a voz calada, aparece inteira
  const q = [...px.children], esc = o => q.forEach(e => { e.style.opacity = o }); if (!B.s && X.fala(s.x, d => {
    if (ba.hidden) return; if (!d) return tudo(); cx.classList.add('voz'); const n = s.x.length; let c = 0;
    w.forEach((z, i) => { S.t.push(setTimeout(() => { q[i].style.opacity = 1 }, 120 + d * 930 * c / n)); c += z.length + 1 }); S.t.push(setTimeout(() => { tudo(); s.fim?.() }, d * 1e3 + 200))
  })) { if (!X.calmo) esc(0); S.t.push(setTimeout(() => { if (!cx.classList.contains('voz')) tudo() }, 2500)); return } if (s.fim) S.t.push(setTimeout(s.fim, 3200)) }
function sugere() { const B = X.ler(); S.ok = 0; let s; if (!B.ap) { B.ap = 1; X.guarda(B); return diz({ x: OLA, k: '', fim: () => el('roda')?.hidden || ba.hidden || sugere() }, B) } s = escolhe(B); S.ks = [...S.ks, s.as].slice(-5); S.s = s; X.guarda(B); diz(s, B) }
new MutationObserver(() => { if (el('roda').hidden) { cala(); ignora(); S.ks = [] } }).observe(el('roda'), { attributes: true, attributeFilter: ['hidden'] });
function abre() {
  S.t.forEach(clearTimeout); S.t = []; S.ks = []; S.s = null; const r = el('roda'); if (!r || r.hidden) return; if (cx.nextSibling != r) r.before(cx); cala(); mede(); eu.classList.remove('sobe'); void eu.offsetWidth; eu.classList.add('sobe');
  if (!X.calado() && !cx.classList.contains('z')) S.t = [setTimeout(() => { if (!r.hidden) sugere() }, X.calmo ? 50 : 420)];
}
addEventListener('resize', () => setTimeout(() => el('roda')?.hidden || mede(), 120));

document.head.append(h('style', {}, `#bnk{display:none;position:absolute;inset:0;z-index:40;pointer-events:none;font-family:Rubik,sans-serif}#hud:has(#roda:not([hidden])) #bnk:not(.z){display:block}
#hud #bnk .bne{position:absolute;padding:0;margin:0;border:0;min-height:0;background:none;box-shadow:none;-webkit-tap-highlight-color:transparent;pointer-events:auto}#bnk .bnv{position:absolute;inset:0;transform-origin:50% 100%}
#bnk .bna{position:absolute;left:18%;top:0;width:64%;height:100%;overflow:hidden;border-radius:50% 50% 0 0/38% 38% 0 0;background:linear-gradient(#e8f3ff,#a9cdf5);box-shadow:0 0 0 2.5px #fff,0 5px 16px #0b2b5759;transition:box-shadow .35s}
#bnk .bne img{position:absolute;pointer-events:none;-webkit-user-select:none;user-select:none;max-width:none}#bnk .k1{left:-28.125%;top:0;width:156.25%;height:100%}#bnk .k2{inset:0;width:100%;height:100%;clip-path:inset(64% 0 0 0)}
#bnk.voz .bna{box-shadow:0 0 0 2.5px #fff,0 0 0 6px #8fc2ff99,0 5px 18px #1259c066}#bnk .bne:focus-visible{outline:none}#bnk .bne:focus-visible .bna{box-shadow:0 0 0 2.5px #fff,0 0 0 6px #1259c0}
#hud #bnk .bnb{position:absolute;box-sizing:border-box;padding:8px 11px 10px;border-radius:16px;background:linear-gradient(#f4f9ff,#e1eefd);color:#10243d;box-shadow:0 8px 22px #0b2b5740,inset 0 0 0 1px #ffffffb3;pointer-events:auto;transform-origin:100% 85%;text-align:left}#hud #bnk .bnb[hidden]{display:none}#bnk .bnb:after{content:'';position:absolute;right:-7px;bottom:18px;border:6px solid transparent;border-left:8px solid #e4f0fd;border-right:0}
#bnk .bnb b{display:block;font:600 11px/14px Rubik,sans-serif;color:#1259c0;margin-bottom:2px}#bnk .bnb p{margin:0;font:500 13px/1.32 Rubik,sans-serif;color:#10243d;text-wrap:pretty;overflow-wrap:break-word}#bnk .bnb p span{transition:opacity .16s}#bnk .bnb small{display:block;margin-top:3px;font:500 11px/1.3 Rubik,sans-serif;color:#45597a}#bnk .bnb small[hidden]{display:none}
#hud #bnk .bnir{position:relative;display:block;min-height:32px;margin-top:7px;padding:0 13px;border:0;border-radius:11px;background:#1259c0;color:#fff;font:600 12.5px Rubik,sans-serif;white-space:nowrap;box-shadow:none}#bnk .bnir:after{content:'';position:absolute;inset:-5px}#hud #bnk .bnir[hidden]{display:none}#hud #bnk .bnir:active{background:#0e4797}
#hud #bnk :is(.bnx,.bns){position:absolute;top:0;width:28px;height:28px;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;color:#45597a;display:grid;place-items:center}#hud #bnk .bnx{right:2px;font:500 18px/1 Rubik,sans-serif}#hud #bnk .bns{right:32px;color:#2f6fc4}#bnk .bns span{display:flex}#hud #bnk .bns[hidden]{display:none}#bnk :is(.bnx,.bns):after{content:'';position:absolute;inset:-7px -1px -3px}
#bnk.m .bnb p{font-size:12.5px;line-height:1.25}#hud #bnk.q .bnb{padding:5px 9px 7px}#bnk.q .bnb p{font-size:12px;line-height:1.2}#hud #bnk.q .bnir{min-height:27px;margin-top:5px;font-size:12px}#hud #bnk.q .bnb small{display:none}
#hud #bnk.b .bnb{display:flex;align-items:center;gap:9px;padding:4px 64px 4px 12px;min-height:38px;border-radius:13px}#hud #bnk.b .bnb[hidden]{display:none}#bnk.b .bnb b{margin:0}#bnk.b .bnb p{flex:1;font-size:12px;line-height:1.2}#bnk.b .bnb small{display:none}#hud #bnk.b .bnir{margin:0;min-height:30px;padding:0 11px}#hud #bnk.b :is(.bnx,.bns){height:100%}#bnk.b .bnb:after{bottom:calc(50% - 6px)}
@media(prefers-reduced-motion:no-preference){#bnk .bnv{animation:bnvive 5.6s ease-in-out infinite}#bnk .sobe .bnv{animation:bnsobe .5s cubic-bezier(.2,.8,.3,1),bnvive 5.6s ease-in-out .5s infinite}#bnk .bnb{animation:bnfala .2s ease-out}}@media(prefers-reduced-motion:reduce){#bnk *{animation:none!important;transition:none!important}}
@keyframes bnsobe{from{transform:translateY(60%);opacity:0}}@keyframes bnvive{0%,to{transform:none}50%{transform:scale(1,1.007)}}@keyframes bnfala{from{transform:translateX(8px) scale(.96);opacity:0}}`));
return { abre, mede, foi, _: { perfil, escolhe, sugere, S, FR, OLA } };
};
