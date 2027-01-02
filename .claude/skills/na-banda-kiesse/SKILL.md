---
name: na-banda-kiesse
description: Receita da Kiesse, a assessora que espreita por trás da caixa "Ir" com um balão de sugestão, aprovada pelo dono do Na Banda ("UAU amei"). Tem medidas, cores, preparação da imagem, escrita das frases e escolha pelo perfil. Usar SEMPRE que se queira uma pessoa a guiar, sugerir, dar conselhos ou boas-vindas num ecrã ou menu do jogo, pôr a Kiesse noutro sítio, criar outra assessora ou assessor, ou mudar as frases, o balão, a imagem ou o comportamento dela. Para o aspecto do resto do ecrã, na-banda-estilo; para gravar a voz, na-banda-intelligent-voice-director.
---

# A Kiesse: uma pessoa que guia o jogador

O dono viu e disse **"UAU amei"**. Ver `exemplo.webp` antes de começar: o resultado novo tem de parecer da mesma família.
Código: `nova/kiesse.js` (tudo dela) e `bnVe()` no `index.html` (carrega-a e dá-lhe os dados). Se o código mudar, vale o código.

## Porque resultou
1. **Pessoa bonita e realista**, sorriso aberto, roupa de trabalho, olhar para o jogador. Não é boneco nem ícone.
2. **Sai do cartão:** cabeça dentro de um arco azul claro com aro branco; os ombros passam para fora do arco e pousam na borda da caixa. Parece estar mesmo atrás dela.
3. **Balão pequeno azul claro** ao lado, com o bico virado para ela. Não tapa a cara nem a caixa.
4. **Uma frase curta e um só botão**, que leva logo ao sítio. O × é discreto.
5. **A caixa "Ir" fica intacta:** nenhum botão mudou de lugar. Ela só ocupa o espaço vazio por cima.
6. **Conhece a pessoa:** fala do que o jogador tem, faz ou gosta, e não de coisas ao calhas.

## Medidas e cores (do código)
| Peça | Valor |
|---|---|
| Altura à vista | 126px acima da caixa; a figura inteira tem 126 ÷ 0,83 = 152px e o resto fica escondido atrás |
| Largura e lugar | altura x 1,0934 (proporção da imagem) = 166px; encostada à direita da caixa, 2px para dentro |
| Arco | 64% da largura, a 18% da esquerda, `border-radius:50% 50% 0 0/38% 38% 0 0` |
| Fundo e aro do arco | `linear-gradient(#e8f3ff,#a9cdf5)`; `0 0 0 2.5px #fff,0 5px 16px #0b2b5759` |
| A falar com voz | halo `0 0 0 6px #8fc2ff99` e sombra `0 5px 18px #1259c066` |
| Balão | até 206px, raio 16px, margem interior 8px 11px 10px, `linear-gradient(#f4f9ff,#e1eefd)`, sombra `0 8px 22px #0b2b5740,inset 0 0 0 1px #ffffffb3` |
| Lugar do balão | à esquerda do arco, com 11px de intervalo; fundo a 40% da altura dela; bico de 8px `#e4f0fd` a 18px do fundo |
| Nome | Rubik 600 11px `#1259c0` |
| Frase | 500 13px/1.32 `#10243d` |
| Linha pequena | 500 11px `#45597a` |
| Botão | altura 32px, raio 11px, `#1259c0` com letra branca 600 12.5px; tocado `#0e4797`; zona de toque +5px |
| × e som | 28x28px no canto, sem fundo; × `#45597a`, som `#2f6fc4`; zona de toque alargada com `::after` |
| Movimento | sobe em .5s (de 60% abaixo); respira 5.6s (altura +0,7%); balão entra em .2s, 420ms depois de a caixa abrir |

**O truque dos ombros:** a mesma imagem duas vezes, exactamente sobreposta. A 1.ª dentro do arco, que a corta (`left:-28.125%;width:156.25%`, isto é, 18/64 e 100/64). A 2.ª por cima, só com os ombros (`clip-path:inset(64% 0 0 0)`). Um `clip-path` no botão corta o que passaria para a frente da caixa. Com outra imagem, acertar os 64% para logo abaixo do queixo.

## Preparar a imagem
- **Só pessoa gerada.** Nunca a cara de alguém real, nem alterar ou "melhorar" uma cara real. Mostrar 2 a 4 opções: personagem nova precisa do "sim" do dono.
- Pedir: busto de frente, ombros inteiros, sorriso, luz suave, fundo liso e claro, nada cortado no alto da cabeça.
- Recortar o fundo com transparência suave. O difícil é o **cabelo**: os caracóis soltos ficam, a auréola clara do fundo sai. Ampliar 4 vezes e ver por cima de azul escuro e de azul claro.
- Aparar rente: cabelo a tocar no topo, ombros a tocar nos lados e no fundo. Cabeça no meio do arco.
- Guardar em webp com transparência, cerca de 574x525, **até 40 KB** (a Kiesse: 29 KB), em `cidade/`. Outra proporção obriga a mudar o 1.0934.
- Ao trocar a imagem, subir o número no fim do endereço (`kiesse.webp?1`), senão o telefone mostra a antiga.

## Escrever as frases
Cada frase em `FR`: `[id, assunto, sítio, nível, botão, frase, quando é verdade, linha pequena]`.

| Nível | Serve para | Exemplo |
|---|---|---|
| 4 urgente | prazo, conta, mensagem, acontece agora | "Tem contas por pagar. Se tratar disso agora, fica com o dia livre." |
| 3 próximo passo | o passo certo para este perfil | "A sua turma está à espera. Uma boa aula muda o dia de alguém." |
| 2 gosto ou hora | o que mais faz; almoço, noite | "Gosta de praia, já reparei. O Resort está mesmo a pedir visita." |
| 1 novidade | algo que ainda não experimentou | "Ainda não viajou. Que tal conhecer outro país?" |

- Até **cerca de 70 letras**, uma ou duas frases: o que se passa + convite. Botão de 1 a 3 palavras com a acção ("Ver negócios").
- **Sem nomes nem valores na frase:** ela é gravada uma vez e serve para todos. Números e nomes vão na **linha pequena**, que não se fala ("2 contas · 15 000 Kz"). Só dados verdadeiros do jogo; sem dado, não há linha.
- Trata por "você" e serve para **homem e mulher**: nunca "cansado", "bem-vindo", "obrigada". Tom de amiga que sabe, sem ralhar nem meter medo.
- **Nunca apostas** (`ha('bet')` devolve sempre falso), nem compras com dinheiro verdadeiro, nem promessas de ganho.
- A condição tem de ser mesmo verdade e o botão tem de abrir mesmo esse sítio. Dia, hora e preço: confirmar no jogo.
- Duas formas ou mais de dizer os assuntos frequentes. Mudar uma frase obriga a regravá-la.

## Escolher sem repetir nem chatear
- Ordem 4, 3, 2, 1; de quatro em quatro vezes é 4, 2, 1, 3, para não dar só recados.
- As últimas 8 frases não voltam. O mesmo assunto descansa 20 min (nível 3), 10 (nível 4) ou 6 (níveis 2 e 1).
- Três vezes ignorado: o assunto descansa 3 dias (1 dia se for urgente). Tocar no botão limpa essa conta.
- Gosto = idas a cada sítio, a perder metade do peso em 5 dias; conta a partir de 2,5. O que ficou a meio e a profissão passam à frente.
- Tocar nela pede outra sugestão. × fecha só esta: **ela volta na próxima abertura da caixa**. Há sempre uma frase de reserva que é verdade para todos (`n8`, missões).
- **Tudo fica no telefone do jogador** (`bandaBn`). Nada do que ela aprende é enviado para fora: nem servidor, nem estatísticas.

## Legenda e voz
- **Legenda sempre**, com ou sem voz. Com voz, as palavras aparecem ao ritmo; se o som não arrancar em 2,5s, aparece tudo.
- **Voz só gravada**, nunca a do telefone. Não fala por cima de chamadas, PodCast, Kota Jojó ou outra fala.
- **Botão de som só quando a frase tem gravação.** Atenção: quando esta skill foi escrita não havia gravações e o código mostrava o botão sempre (`som`, em `diz`). Ao copiar ou mexer, esconder se não houver voz.
- Gravar com a skill de voz: direcções `60-kiesse` e `61-kiesse-resto`. Outra pessoa precisa de voz própria no elenco e do "sim" do dono.

## Ecrãs pequenos (função `mede`; conta o espaço livre por cima da caixa)
| Espaço livre | Como fica |
|---|---|
| 190px ou mais | normal, 126px |
| 88px a 189px | ela até 112px, balão ao lado, letra 12.5px; se não couber, letra 12px, botão 27px e sem linha pequena |
| 42px a 87px (deitado) | balão numa faixa só: nome, frase, botão, som, × |
| menos de 42px | não aparece. Nunca empurrar nem encolher a caixa |

Medir outra vez ao rodar o telefone. Com movimento reduzido, tudo parado.

## Noutro sítio do jogo
1. Trocar a âncora `#roda` pelo cartão do novo ecrã: é ela que dá a borda, a largura e o momento de abrir e fechar.
2. Procurar espaço vazio por cima. Não há? Não pôr a pessoa: fica só um aviso pequeno (skill `na-banda-estilo`).
3. Prefixo novo para ids, classes e animações; frases só do assunto desse ecrã; memória própria no telefone.
4. Uma só pessoa a falar de cada vez. A Kiesse é a mesma em todo o lado: mesma cara, voz e modo de falar.
5. Carregar só quando o ecrã abre. Se a rede falhar, o ecrã funciona igual sem ela.

## Erros já cometidos
- **Calada para sempre:** `P.tour=1` quer dizer passeio de abertura **feito**, mas foi lido como "a decorrer". Hoje só se cala com `G.auto.tour>=0` ou nos primeiros 3 dias com o Kota Jojó. Testar com jogador novo **e** antigo.
- Um pedido antigo do Kota Jojó por acabar também a calava; e o × calava-a o dia todo.
- Um dado em falta não pode calar tudo: cada leitura do perfil tem a sua protecção (`v()`).

## Antes de entregar
- [ ] Fotografias a 360x740, 320x568 e 740x360, vistas com os olhos e comparadas com `exemplo.webp`.
- [ ] Cabelo sem auréola; ombros alinhados com a figura de dentro; nada por cima da caixa nem da cara.
- [ ] Jogador novo, pobre, rico, com contas e sem emprego: fala sempre, e o que diz é verdade.
- [ ] Abrir 10 vezes seguidas: sem repetições. Cada botão abre o sítio certo. × fecha; na abertura seguinte ela volta.
- [ ] Sem rede, com som desligado e com movimento reduzido: continua tudo a funcionar.
- [ ] Frases sem nomes, valores, apostas nem masculino/feminino; som só com gravação.
- [ ] `node .claude/ferramentas/verifica.js`, e dizer ao dono o que não foi testado.
