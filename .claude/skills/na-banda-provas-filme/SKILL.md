---
name: na-banda-provas-filme
description: Faz a recolha de provas em filme, como a da noite 1 d'O Silêncio, que o dono aprovou ("Gostei da maneira que ele pega as provas... eu clico e ele vai até lá"). Sala viva ao alto, pontos a brilhar, toca-se e vê-se o detetive a caminhar até ao sítio, com a ficha da prova por baixo. Tem medidas, sons, ligação ao jogo, método rápido de filmagem e erros a evitar. Usar SEMPRE que se faça ou mude uma recolha de provas, cena do crime, busca, ou qualquer sala onde se toca num ponto e uma personagem vai até lá.
---

# Recolha de provas em filme

O dono disse: **"Gostei da maneira que ele pega as provas, e um video, eu clico e ele vai até lá, clico vai até lá"**. A medida é `exemplo.webp`: quatro caminhadas e, à direita, a chegada com a ficha. Ver primeiro essa imagem.

Leitor: `nova/prova-filme.js`. Ligação: funções `pvOk`, `pvI`, `pvA`, `pvV`, `pvX` no `index.html`. Filmes em `anuncios/`, sons em `sons/provas/`.
Imagem, cor e grão: skill `na-banda-cinema`; terror: `na-banda-abertura-terror`; ficha e botões: `na-banda-estilo`.

**Segredo.** O repositório é público. Nunca pôr aqui, nos nomes dos ficheiros ou nos comentários: soluções, culpados, suspeitos ou guiões. Os programas de filmagem também ficam fora. O filme mostra o sítio; o pormenor que muda de jogador para jogador só aparece no texto do jogo.

## O que o jogador vive
1. Entra na **sala**: filme em volta sem fim, sem ninguém, a mesma câmara do princípio ao fim. Um ponto de luz em cada sítio com prova.
2. Toca num ponto. O ponto pulsa mais depressa enquanto o filme chega; depois os pontos e botões saem.
3. Vê o **detetive a caminhar** até lá, baixar-se ou inclinar-se e pousar a lanterna no sítio (3,5 s). Em baixo: "Toque para saltar". Um toque salta, mas só passados 0,3 s.
4. O filme **pára no último instante**, com a luz no sítio, e sobe a **ficha**: nome, texto, "No caderno: ..." e o botão azul "Voltar à sala". Se houver imagem de perto, entra por trás da ficha, em volta.
5. "Voltar à sala" (ou tocar fora da ficha, passados 0,45 s, ou Escape): a sala continua, o ponto já visto fica azul com um visto e pode rever-se. Ao rever, não caminha outra vez: vai direito à ficha.
6. Em baixo: "Caderno · 2 de 4" e as pessoas com quem falar (pinta amarela se ainda não se falou). Com tudo visto, o caderno passa a azul: "Guardar as provas". Em cima à esquerda: "Menu".

A prova conta logo que a ficha abre, mesmo que se salte o filme.

## Filmes
Todos ao alto, 25 imagens por segundo, **mudos**, H.264. Mestre 1080×1920; para o jogo:

| Ficheiro | Tamanho | Aperto (H.264) | Tecto |
|---|---|---|---|
| `X.mp4` | 720×1280 | crf 24, preset fast | 1500k (reserva 3000k) |
| `X-lv.mp4`, rede ou telefone fraco | 480×854 | crf 27, preset fast | 600k (reserva 1200k) |
| `X.webp`, primeira imagem | 720 de largura | qualidade 70 | |

Em ambos os vídeos: uma imagem inteira a cada 25 (`-g 25`), `yuv420p`, `+faststart`, sem som (`-an`).

| Filme | Duração | Peso normal | Peso leve |
|---|---|---|---|
| sala | 6,0 s, volta perfeita (150 imagens) | 702 KB | 217 KB |
| caminhada, uma por sítio | 3,5 s (88 imagens) | 467–512 KB | 145–180 KB |
| prova de perto, uma por tipo | 3,0 s, volta perfeita | 405 KB (só a primeira medida) | 138 KB |

As `.webp` pesam 15–18 KB. Nomes de hoje: `p11-sala`, `p11-<sitio>`, `p11-o-<prova>`.

**Vai a leve** quando o telefone é fraco (sem qualidade gráfica alta ou até 2 GB de memória), há poupança de dados, a rede é 2G/3G ou anda abaixo de 1,6 Mb/s. Se uma versão falha, o leitor tenta a outra.
**Descarrega-se inteiro** antes de tocar (o iPhone não toca aos bocados com este servidor). Em memória só ficam a sala, o filme de agora e o seguinte; nunca mais de dois vídeos ligados.

## Quando falta alguma coisa
Nada pode prender o jogador nem perder uma prova.

| Falta | O que acontece |
|---|---|
| a sala (ou o nome dela não está na lista `TEM`) | `falha()`: o jogo usa a investigação de sempre |
| a caminhada | espera até 9 s (traço de espera aos 0,7 s), depois mostra a ficha por cima da sala |
| a prova de perto | fica o último instante da caminhada, com a ficha: é assim a versão que o dono aprovou |
| o som | silêncio; o filme corre na mesma |
| filme encravado 3 s | passa para a ficha |
| ficheiro falhou duas vezes | não se pede mais |

Só se usa o que estiver na lista `TEM`, no topo do leitor: pôr lá o nome **depois** de os três ficheiros existirem. Assim pode publicar-se sítio a sítio. Ordem: sala, sítios que calham a todos, os outros, e só no fim as provas de perto.

## Ecrã
- Filme enche o ecrã ao alto (cortado dos lados se preciso); deitado, a partir de 3:4, vê-se inteiro com negro à volta.
- Ponto: área de toque 48×48 px, brilho creme (`#fff6dc` ao centro, `#ffe7ab`) com 30 px, a respirar em 2,6 s (0,7 s enquanto carrega). Nunca a menos de 28 px dos lados, 70 px do topo e 84 px do fundo.
- Visto: bola de 18 px `#0c1f3fb3` com visto branco.
- Troca de filme: 0,35 s, e o antigo só sai quando o novo já anda.
- Botões de baixo: 34 px de altura, letra 12 px, `#0c1f3fbf`, afastados 6 px. Menu: 32 px.
- Ficha: 10 px dos lados, 12 px do fundo, largura máxima 420 px, altura máxima 44% do ecrã, cantos 22 px, `#0c1f3fd9`, sobe em 0,22 s. Título 16 px, texto 13,5 px, nota 12 px `#ffd98a`, botão 42 px `#1259c0`.
- **Ao filmar:** o que interessa fica fora dos 12% de cima e dos 40% de baixo, onde está a ficha.

## Ligar provas a sítios
- Os **sítios são fixos**, uns 5 por sala; as provas é que mudam de jogador para jogador. Filma-se por sítio, não por prova: 5 caminhadas servem todos.
- `SIT`: cada sítio é `[x, y, raio]` em fracções do filme ao alto (0 a 1). Hoje: `cadeirao [.441,.576,.161]`, `janela [.369,.352,.146]`, `radio [.718,.518,.106]`, `porta [.853,.457,.122]`, `chao [.737,.692,.147]`. Calcular com a mesma câmara da filmagem, não à vista.
- `TIPO`: cada tipo de prova diz em que sítios pode cair (por ordem de preferência), que filme de perto usa e se escurece. `arruma()` distribui: **nunca duas no mesmo sítio**. Se duas usam a mesma imagem de perto, a segunda vai ao espelho.
- Antes de filmar, fazer a lista dos tipos com a percentagem de jogadores que apanha cada um, e confirmar que há sempre sítios que cheguem.
- O leitor não sabe nada do caso. Recebe de `pvX()`: `provas()` (`n` nome, `t` texto, `o` nota, `v` vista), `gente()`, `ve(q)` que marca e **guarda já**, `caderno()`, `menu()`, `volta()`, `falha()`, `vivo()`, `desenho()` e `som`. As provas, notas e forma de guardar são as do jogo: o filme só muda a imagem.
- O texto da abertura tem de bater certo com a sala que se vê (`pvI` troca essa frase só quando há filme).

**Para o próximo caso:** hoje estão escritos dentro do leitor o prefixo `p11-`, `SIT`, `TIPO`, a distribuição de reserva e a frase lida aos cegos; e `pvOk` só deixa a noite 1 do caso 11. Passar isso a dados recebidos em `X`, com um só leitor para todos os casos. Não copiar o ficheiro. Confirmar que a noite 1 continua igual. Ver também onde se carrega: `sbLe` só o traz na primeira noite.

## Som
À parte do vídeo, em `sons/provas/X.mp3`, pelo motor de som do jogo: assim obedece ao mudo e ao volume do suspense.
- **Sala:** 6,6 s (6 s de volta mais 0,3 s repetidos em cada ponta; o leitor dá a volta entre 0,2 e 6,2 s), 64 kb/s, 53 KB. Toca sempre; desce para 0,38 enquanto se anda ou se lê.
- **Caminhada:** 3,5 s, 48 kb/s, 22 KB. Passos no instante exacto em que cada pé pousa, pano, joelho, clique da lanterna e um som do sítio; vêm do lado do ecrã de onde ele vem.
- **Prova de perto:** 3 s, 19 KB, um toque aos 0,45 s, uma vez só.
- Alvo −18 LUFS, pico até −3 dB. Cala com o ecrã apagado, telefonema, conversa ou menu. Se chegar atrasado, entra no ponto onde a imagem vai.
- Os tempos dos passos saem dos números da filmagem, para um ficheiro que o som lê. Nunca sincronizar de ouvido. Só gravações de licença livre, com o crédito guardado.

## Imagem suave
Mesmos filmes, com um véu negro a 30% por cima e os sons `X-suave.mp3` (pico 5 dB mais baixo; passos −4 dB, clique −6 dB). Não desligar o filme nem pôr um botão próprio: segue a escolha "imagem suave" do jogo. Quem pede menos movimento no telefone tem os pontos e a ficha sem animação.

## A caminhada
Detetive de chapéu e gabardina, de costas ou em contraluz, **sem cara nem sexo**: cada jogador tem o seu.

| Tempo | Acontece |
|---|---|
| 0 | já vem a andar, a entrar pela borda do ecrã |
| 0–2,2 s | 4 passos, um a cada 0,54–0,61 s; a luz balança no chão à frente dele |
| 2,15–2,45 s | chega; a luz procura e pára no alvo |
| até 2,9–3,2 s | baixa-se (chão, cadeirão) ou só se inclina (janela, rádio) |
| até 3,5 s | quase parado, luz no sítio: é esta a imagem que fica atrás da ficha |

- Pé que pousa não escorrega. O corpo desce um pouco a cada passo; a gabardina chega atrasada. A mão livre pousa no joelho quando se baixa.
- A luz acende mesmo a sala, com sombras, e vê-se no pó.
- Na caminhada a câmara avança e descai devagar para o sítio; arranca do enquadramento da sala, para a troca não saltar.
- Ele não tapa o alvo no último instante.

## Método rápido de filmagem
1. **Sala uma só vez**, sem ninguém: uma imagem por grupo de luz e a posição de cada ponto. Fumo, cortina, pó, vidro e lanterna juntam-se depois, sem filmar outra vez.
2. **Detetive à parte**, mesma câmara, fundo transparente, 720×1280, só a zona onde ele está. Os móveis ficam invisíveis mas tapam-no.
3. **17 posições-chave por filme**, não 88: uma a cada 0,2 s de 0 a 2,8 s, mais 3,05 e 3,5 s. **Com menos de cinco por segundo o passo parte-se.** No fim podem ser mais espaçadas, porque ele quase não mexe.
4. As outras imagens **calculam-se pelo movimento** entre duas posições, nos dois sentidos, misturadas. Os tempos guardam-se com as imagens: o espaço não é igual.
5. Lanterna, sombra dos pés e fumo calculam-se a 25 por segundo, sobre o corpo já calculado: é isso que tira o ar de colagem.
6. Junta-se em 2 partes ao mesmo tempo e colam-se sem voltar a apertar.
7. Exportar nos três ficheiros da tabela, pôr o nome em `TEM`, mudar a versão do jogo.

As duas primeiras caminhadas foram a 12,5 por segundo (45 imagens, 15 a 26 s cada); as três seguintes com 17, a 8–12 s cada: **de 11–19 minutos para 2,5–3,5 por filme**, só a filmar.

Antes de filmar tudo: 3 imagens de prova (0,5, 1,5 e 3,3 s). Depois: tira com uma imagem em cada cinco, e medir saltos entre imagens vizinhas.

## Erros a evitar
- **Desenho do jogo por cima da janela.** Sem a prova de perto do desenho na parede, o leitor ainda o põe no sítio `janela`, e o vulto cai sobre o vidro e o detetive. O sítio onde se toca não serve para isto: dar um ponto próprio na parede livre, ou não o mostrar sem a imagem de perto. Ao passar para outro caso, não levar este defeito.
- **Avisos por cima da sala.** Enquanto a sala está aberta, os avisos do jogo escondem-se (`body:has(#pvf) #aviso`) e `prMostra` espera por `provaFilme.estado`. Mudando o nome da janela, mudar os dois.
- **Chegar ao caso com o 3D desligado.** Com imagem suave, o 3D só se liga quando faz falta. Abrir o caso passa sempre por `sb3D(...)`, que o liga, mostra "A preparar..." e continua (desiste aos 30 s, com aviso). Nunca responder só "precisa de 3D". Testar a entrada pelo menu, com imagem suave, logo depois de abrir o jogo.
- **Filmar mais do que a máquina aguenta.** Uma filmagem de cada vez, em fila, só com pelo menos 2,5 GB de memória livres. Não pôr em fila provas de perto antes de os sítios estarem no jogo.
- **Filme com som dentro:** o iPhone pára-o e o mudo do jogo não manda nele.
- **Volta da sala com salto:** fumo, pó e câmara têm de acabar onde começam.
- **Fotografia com a câmara a andar:** o dono recusa. Há sempre pó, cortina, fumo ou luz a mexer.
- **Ficha a tapar a prova:** ver a 320 e a 360 px de largura.

## Lista final
- [ ] Sala, caminhadas, leves e `.webp` existem; nomes em `TEM`; pesos perto da tabela.
- [ ] Pontos em cima dos sítios a 320, 360 e deitado.
- [ ] Tocar, ver, ficha, voltar, rever, saltar; todas as provas, caderno e guardar.
- [ ] Sair a meio e voltar: as provas vistas continuam vistas.
- [ ] Sem sala, sem caminhada, sem prova de perto, sem som, rede lenta: ninguém fica preso.
- [ ] Imagem suave: entra, véu e sons suaves.
- [ ] Ecrã apagado, telefonema, conversa e menu: cala e volta.
- [ ] Nada do segredo do caso em nomes, imagens ou textos novos.
- [ ] Folha de imagens vista pelo dono antes de publicar.
