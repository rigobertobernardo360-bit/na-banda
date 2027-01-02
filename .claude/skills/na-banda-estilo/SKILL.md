---
name: na-banda-estilo
description: Estilo visual aprovado pelo dono do Na Banda, com medidas, cores e receitas prontas a copiar. Usar SEMPRE que se crie ou mude qualquer ecrã, janela, folha, menu, botão, painel, lista, cartão, chamada, aviso ou pergunta do jogo, mesmo que o pedido só diga "melhora isto", "está grande", "não gosto" ou acrescente um botão. Não usar para o mundo 3D, o mapa, filmes ou vídeos.
---

# Estilo do Na Banda

## O gosto do dono, nas palavras dele
- "n gosto coisas bem grandes nao" · "Reduz os tamanhos, encolhe mais"
- "Reduza, estão ocupando muito espaço" · "retângulo ou quadrados perfeitos"
- "fundo azul claro" · "melhore a estética, organize melhor"
- Sobre o perfil e a faixa de anexos: **"Ficou muito bonito é assim que eu gosto"**

Numa frase: **pequeno, azul claro, arredondado, alinhado, com a rua à vista.**

| Aprovou (ver `exemplos/`) | Rejeitou |
|---|---|
| `perfil.webp`: blocos pequenos em grelha | folha bege com botões enormes |
| `anexos.webp`: faixa baixa de ícones | bolas grandes de cores fortes |
| `caixa-ir.webp`: 5 quadradinhos por linha | barras largas empilhadas, "Voltar" e "Fechar" em barra |
| chamadas em vidro azul-marinho (pedido dele) | painel que tapa ou escurece a rua sem precisar |
| suspense, surpresa, uma coisa de cada vez | ecrã de história que "parece que é uma prova escrita" |

## Medidas e cores (tiradas do código aprovado)
Origem: `nova/perfil.js` (`#pfp`), `.zax` e `#roda` no `index.html`. Se o código mudar, vale o código.

| Peça | Valor |
|---|---|
| Letra | Rubik. Título da folha 700 17px · secção 700 13px · dado 600 13px · legenda 11px a 12.5px · botão com ícone 10.8px a 11.5px |
| Texto | principal `#10243d` · secundário `#45597a` · verde "online" `#0b7a3c` · perigo `#b3261e` |
| Azul | botão principal `#1259c0` com letra branca · ícone forte `#14407c` · ícone suave `#2f6fc4` |
| Fundo da folha | `linear-gradient(#e3f0ff,#eef6ff 130px)` |
| Bloco dentro da folha | `#ffffffc9`, raio 13px, intervalo 6px, sem contorno |
| Quadradinho | anexos `#d9e9fc`, 42x42, raio 13px · caixa "Ir" `#eaf1f8`, raio 11px, intervalo 4px |
| Folha | largura `calc(100% - 16px)`, máx. 420px, altura máx. `min(88%,640px)`, raio 22px |
| Caixa "Ir" | máx. 348px, raio 18px, 5 por linha, desenho de 34px, letra 700 11px |
| Sombra | folha `0 14px 40px #10243d40` · menu `0 10px 30px #10243d40` · faixa `0 2px 8px #0b2b571f` |
| Atrás da folha | `#10243d70`; na caixa "Ir" `#10243d80` com `blur(6px)` |
| Ícones | svg de traço, todos da mesma família, 16px a 22px. Nunca emoji num botão |
| Fotografia | redonda, 62px, aro branco de 2.5px |
| Movimento | entrar .18s a .22s, sair .15s; só `transform` e `opacity` |

Toque: 40px ou mais em pelo menos uma direcção, e 6px entre botões perigosos e os outros. Os × aprovados têm 32px a 36px: nos novos, alargar a zona de toque com `::after{content:'';position:absolute;inset:-6px}`.

## Cores das caixas de escolha (jgCaixa e folha da rua `#cena`)

O dono viu o antes e o depois e juntou os dois: "No lado esquerdo eu gosto mesmo e do lado direito também, vamos juntar. No segundo é só copiar do primeiro: cor de fundo da caixa, fundo e cor da letra." Ou seja: **disposição nova** (quadradinhos, ícones, × no canto, caixa baixa) com as **cores dos botões antigos**. Isto vale só para as caixas de escolha; perfil, anexos, caixa "Ir", avisos e chamadas ficam com as cores deles.

As cores vivem num só sítio do `index.html` (`:root`, no bloco "BLOCOS"). Usar as variáveis, nunca repetir o valor:

| Variável | Valor | Para quê |
|---|---|---|
| `--bxf` | `#fff` | fundo da caixa, sem gradiente |
| `--bxq` / `--bxl` | `#E8F2FF` / `#0560D9` | quadradinho / letra a negrito e ícone (contraste 5,05) |
| `--bxs` | `#4a5b73` | legenda pequena |
| `--bxv` | `#0560D9` com branco | acção principal: a primeira com `'v'`, uma só por caixa |
| `--bxn` / `--bxt` | `#F4F6F9` / `#10243D` | opção neutra (`'b'`) e fichas só de ler / título e texto |
| `--bxo` | `#DAE9FE` com risco azul | opção escolhida |

Não desenhar botões à mão: `jgCaixa`, `cena` e `blqBt` já escolhem a forma e o ícone. Palavra nova sem ícone certo: juntar uma linha à tabela `BLQT`.

## Amor: rosa e vermelho

O dono viu estes ecrãs em azul e disse: "Nos namorar, encontros, etc mantém cores rosas e vermelhas, corações, n precisa seguir." A **disposição é a mesma** das outras caixas; só mudam as cores e os corações.

- **Onde:** Namorar, contacto com quem se namora, pedidos (namoro, casamento, viver juntos, beijo, passear), encontros, visita a dois, conversa e avisos dessa pessoa. Amigos, família e listas de contactos ficam azuis.
- **Como:** `amCx(jgCaixa(...))`, ou `amQ(id,jgCaixa(...))` se só for rosa quando há namoro; depois de `cena(...)`, `amCe(condição)`; aviso com `am:1`. A classe `.amor` vai na própria caixa, nunca no `body` nem em `:root`, para a caixa seguinte voltar a ser azul.
- **Sério** (terminar, divórcio, sair a meio): segundo valor `1`, que junta `.ams`. Mesma cor, sem corações, e "Terminar" em vermelho sobre fundo claro, nunca cheio.

| Peça | Valor |
|---|---|
| Fundo da caixa / opção / escolhida / neutra | `#fff8fa` / `#fde6ee` / `#f9cddc` / `#fbf1f4` |
| Letra da opção e ícone (6,2) / título e texto / legenda | `#a8124e` / `#3d1226` / `#6b4555` |
| Acção principal, letra branca (5,9) | `#c2185b`, uma só por caixa |
| Corações do canto | 3, traço fino, 32px de largura ao todo, à direita do título; não há se o × da folha da rua lá estiver |
| Coração que bate | 13px antes do nome (10px no canto do quadradinho), só na acção principal, 2,2s; parado com movimento reduzido |
| Aviso em vidro | `rgba(82,12,42,.66)` |

Nada de corações grandes, chuva de corações nem rosa-choque. Testar sempre uma caixa normal a seguir: tem de sair azul.

## Lugares com alma própria guardam as suas cores
O dono viu as discotecas em caixas brancas e pediu: "Nas discotecas, mais cor amarela como aquela, azul escuro, etc". Regra geral: a **disposição** é sempre a mesma (quadradinhos, tamanhos, × no canto), mas um lugar com ambiente forte muda as **cores**, e só enquanto se está lá. Uma classe na caixa troca as variáveis `--bx*`; a caixa seguinte, na rua, nasce branca e azul. Nunca mexer em `:root` nem no texto.

**Noite** (`.noite`: Kuia Clube, Império da Noite, casas noturnas; `.vdq` do porto e da obra usa as mesmas variáveis)

| Variável | Valor | Para quê |
|---|---|---|
| `--bxf` / `--bxt` | `#12203a` / `#f3f7ff` | caixa azul escura / texto |
| `--bxq` / `--bxl` | `#2a4166` / `#fff` | quadradinho / letra |
| `--bxs` / `--bxn` | `#c9d8ee` / `#1c2e4e` | legenda / neutro |
| `--bxv` / `--bxw` | `#f0ad1c` / `#17120a` | acção principal amarela / letra por cima |
| ícone · preço · perigo | `#ffc94d` · `#ffd166` · `#ffaba3` | pequenos pormenores |

Amarelo cheio só numa acção por caixa. No cimo, um risco de 1,5px e um brilho leve (84px), parado com movimento reduzido. Na folha da rua a classe entra e sai sozinha (`onde=='disco'`); nas casas noturnas usar `nnCx(...)` em vez de `jgCaixa(...)`.

## Grelha ou linhas?
- **Grelha com ícone:** escolher um sítio ou uma acção, nome de uma ou duas palavras, 3 ou mais opções. 5 por linha se os nomes forem curtos, 3 ou 4 se não.
- **Blocos de 2 colunas:** dado com título e legenda, ou opção com preço. Números curtos: 3 colunas.
- **Linhas de 38px a 46px:** frases, respostas, diálogos, escolhas de história e menus "Mais".
- **Dois botões lado a lado:** sim ou não. Nunca em grelha.
- Sem ícone certo, só texto. Nunca um ícone errado. Bloco sem dados não aparece.

## Receitas
Trocar `xx` por um prefixo novo e único (ver Armadilhas). `h()` é a função do jogo que cria elementos.

**Folha com ×**
```css
#xxf{position:fixed;inset:0;z-index:79;background:#10243d70;display:flex;align-items:flex-end;justify-content:center;font-family:Rubik,sans-serif;animation:xxa .18s ease-out}
@keyframes xxa{from{opacity:0}}@keyframes xxs{from{transform:translateY(40px)}}
#xxf button{font-family:inherit;border:0;box-shadow:none;min-height:0;margin:0;color:inherit}
#xxf .xxc{position:relative;width:calc(100% - 16px);max-width:420px;max-height:min(88%,640px);margin:0 8px max(10px,env(safe-area-inset-bottom));box-sizing:border-box;display:flex;flex-direction:column;background:linear-gradient(#e3f0ff,#eef6ff 130px);color:#10243d;border-radius:22px;box-shadow:0 14px 40px #10243d40;overflow:hidden;animation:xxs .22s cubic-bezier(.2,.8,.3,1)}
#xxf .xxx{position:absolute;top:10px;right:10px;width:32px;height:32px;padding:0;border-radius:50%;background:#ffffffb8;font-size:20px;line-height:32px;color:#14407c;z-index:2}
#xxf .xxr{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 14px 14px;scrollbar-width:none}
#xxf h3{margin:9px 2px 5px;font:700 13px/1.2 Rubik,sans-serif}
```
Fecha no ×, ao tocar fora e com Esc. Só a parte do meio desliza.

**Linha de acções** (até 6; uma só principal, em azul)
```css
#xxf .xxl{flex:none;display:flex;gap:6px;padding:0 14px 12px}
#xxf .xxl button{flex:1 1 0;min-width:0;height:50px;padding:6px 0 0;border-radius:13px;background:#ffffffc9;color:#14407c;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.8px;font-weight:500;line-height:1.2;white-space:nowrap}
#xxf .xxl button.p{background:#1259c0;color:#fff;flex-grow:1.35}
```

**Blocos de dados** (2 colunas: ícone, dado, legenda)
```css
#xxf .xxb{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#xxf .xxb>*{display:grid;grid-template-columns:auto 1fr;column-gap:9px;align-items:center;align-content:center;min-width:0;background:#ffffffc9;border-radius:13px;padding:6px 10px;text-align:left}
#xxf .xxb svg{width:20px;height:20px;color:#2f6fc4;grid-row:1/3}
#xxf .xxb b{font-size:13px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}
#xxf .xxb small{font-size:11px;line-height:1.25;color:#45597a}
```
Mais de 6 blocos numa secção: mostrar 6 e um "+N" pequeno ao lado do título.

**Faixa de quadradinhos** (baixa, cerca de 74px)
```css
.xxz{display:flex;justify-content:center;padding:8px 5px 7px;background:#f3f9ffeb;border-radius:18px;box-shadow:0 2px 8px #0b2b571f}
.xxz>*{flex:1 1 0;min-width:0;max-width:72px;display:flex;flex-direction:column;align-items:center;gap:4px;font:500 11.5px/1.2 Rubik,sans-serif;color:#10243d;background:none;border:0;padding:0;min-height:0;white-space:nowrap}
.xxz i{width:42px;height:42px;border-radius:13px;background:#d9e9fc;color:#14407c;display:grid;place-items:center;transition:transform .1s}
.xxz svg{width:22px;height:22px}.xxz>*:active i{transform:scale(.93)}
```

**Menu "Mais"** (perigosas no fim, a vermelho)
```css
#xxf .xxm{position:absolute;right:14px;z-index:3;width:216px;box-sizing:border-box;background:#fff;border-radius:16px;padding:5px;box-shadow:0 10px 30px #10243d40}
#xxf .xxm button{display:flex;align-items:center;gap:10px;width:100%;height:38px;padding:0 10px;border-radius:11px;background:none;font-size:13.5px;font-weight:500;text-align:left}
#xxf .xxm button:active{background:#e8f2ff}#xxf .xxm .vm{color:#b3261e}
```

**Sim ou Não** (pergunta curta que diz a consequência e o preço)
```css
.xxn{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.xxn button{height:42px;border:0;border-radius:13px;background:#d9e9fc;color:#14407c;font:600 13.5px Rubik,sans-serif}
.xxn .sim{background:#1259c0;color:#fff}.xxn .sim.vm{background:#b3261e}
```
Os botões dizem a acção ("Apagar", "Ficar com ela"). Dinheiro: nunca sai sem este passo.

**Vidro das chamadas** (azul-marinho, 40% a 50% de transparência, pedido do dono)
```css
.xxg{background:rgba(12,31,63,.58);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.18);border-radius:22px;box-shadow:0 10px 30px #06122a59,inset 0 1px 0 rgba(255,255,255,.16);color:#fff;text-shadow:0 1px 2px #06122a99}
.xxg.leve{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(12,31,63,.78)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.xxg{background:rgba(12,31,63,.78)}}
```
Só para chamadas e avisos por cima do 3D. Usar `leve` em telefones fracos ou quando os quadros caem. Se no jogo já houver uma classe de vidro partilhada para as chamadas, usar essa e não esta.

## Ecrãs difíceis
- **320px:** menos 4px nos lados e nos intervalos, letra dos botões 10.5px; partir em duas filas antes de cortar palavras.
- **Deitado (altura até 480px):** duas colunas, com identidade e acções à esquerda e conteúdo à direita, máx. 680px.
- **Contraste:** 4,5 ou mais. No vidro, medir por cima do céu claro e do asfalto.
- **Movimento reduzido:** `@media(prefers-reduced-motion:reduce){...animation:none!important}`.
- Texto comprido: testar um nome de 16 letras e um preço de milhões.

## Armadilhas já vividas
1. **Nome de classe repetido.** Uma classe nova `.son` esmagou a antiga e estragou três ecrãs ao vivo. Antes de criar: `grep -noE "[.#'\" ]NOME[^a-zA-Z0-9]" index.html nova/*.js`. Tem de vir vazio. Prender as regras a um `#id` próprio.
2. **Peças partilhadas.** `.jgb` (caixas) e `.op` (folha `#cena`) servem centenas de ecrãs: mudar aí é mudar tudo. Ver os vizinhos.
3. O guia do Kota Jojó e os testes procuram botões por texto, classe e ordem. Mudar o aspecto, não isso.
4. Não mexer nas cores do mundo nem do mapa sem o dono pedir.
5. Não inventar dados para encher blocos. Nunca mostrar saldo, telefone, email ou localização de ninguém.
6. Sem rede a letra de teste é outra: confirmar no código antes de acusar o tipo de letra.

## Antes de entregar
- [ ] Fotografias antes e depois a 360x740, 320x568 e deitado, **vistas com os olhos**.
- [ ] Ecrãs vizinhos que usam as mesmas classes, também fotografados.
- [ ] Ao lado de `exemplos/`: parece da mesma família? É pequeno, leve e arrumado?
- [ ] Todos os botões de antes continuam lá e fazem o mesmo.
- [ ] Nada cortado, sobreposto nem fora do ecrã; fecha no × e ao tocar fora.
- [ ] No máximo um botão azul forte por grupo.
- [ ] `node .claude/ferramentas/verifica.js`, e dizer ao dono o que não foi testado.
