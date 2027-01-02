---
name: na-banda-trailer
description: Faz o trailer de qualquer novela ou filme do Na Banda com a qualidade do trailer de "Cem Kwanzas", que o dono disse ter ficado "uma maravilha". Estrutura segundo a segundo, receita, comandos, modelo de dados e lista de verificação. Usar SEMPRE que se peça um trailer, teaser, apresentação de estreia, "um trailer como o do Cem" ou a versão ao alto de um trailer. Para fazer o filme em si, usar na-banda-cinema; para anúncios com imagens do próprio jogo, usar na-banda-videos.
---

# Trailer do Na Banda

Medida de qualidade: `videos/cem-trailer.mp4`. Ver primeiro `exemplos/cem-folha.webp` (os 8 planos, com os tempos).

## 1. Porque funcionou o do Cem (tempos medidos no vídeo)
29,2 s · 8 planos · só 6 falas, todas do narrador · volume geral -14,7 LUFS.

| Tempo | Plano | O que se ouve | O que faz a quem vê |
|---|---|---|---|
| 0,0–4,2 | Homem de chapéu, de costas, num beco com luz ao fundo. "NA BANDA ORIGINALS apresenta" pequeno, 0,6 a 4,2 | 0,9: "Diga-me uma coisa: quanto vale, para si, uma nota de cem kwanzas?" | **Pergunta**, feita a quem vê |
| 4,2–7,4 | A nota na mesa, a câmara chega-se | A voz acaba aos 6,3; **1 s quase calado** (-28 dB) | **O objecto** da história |
| 7,4–10,6 | O chapéu sobe e aparece a cara | 7,9: "Ele rouba sempre a mesma coisa." | **Regra estranha** + **rosto** |
| 10,6–13,2 | Ela ao balcão, imóvel | 11,1: "Ela deixa." e 0,9 s de pausa | Duas palavras que **complicam tudo** |
| 13,2–16,6 | Dois vultos diante de faróis, azul frio | 13,4: "E hoje, pela primeira vez, alguém com muito dinheiro quer que ele pare." | **Ameaça**. A música começa a pulsar |
| 16,6–20,6 | Parede cheia de papéis, alguém de costas | 18,2: "E ninguém faz a pergunta certa." | **Reviravolta prometida**, não contada |
| 20,6–24,0 | O narrador olha para nós | 20,4: "Não lhe digo mais nada. Veja com os seus olhos." Som sobe e **cai nos últimos 0,25 s** | **Convite** |
| 24,0–29,2 | Título em ouro, com um clarão a passar | A maior pancada (-11 dB, contra -17 do resto), acorde, 1,6 s a apagar | **Título** |

**Não revela:** porque rouba, porque ela deixa, quem paga, o que dizem os papéis, qual é a pergunta certa. Cada resposta negada é uma razão para entrar.
**O segredo está aqui:** cada frase cria uma pergunta nova; a imagem mostra o que a voz não explica; há sempre um bocado de silêncio depois da frase forte; planos compridos (2,6 a 4,2 s), sem correria.
**O que corrigir nos próximos:** o 1.º fotograma é preto (abre em 0,67 s); o cartaz não diz jogonabanda.com; a cara do narrador está parada enquanto ele fala (a regra do dono veio depois).

## 2. Receita
1. **A pergunta.** Uma frase, a quem vê, com "você/si", que se responde em casa sem conhecer a história. Nunca abrir com o nome do filme nem com logótipo sozinho.
2. **As 8 batidas** (28 a 35 s ao todo):

| # | Batida | Dura | Plano |
|---|---|---|---|
| 1 | Pergunta | 4 s | lugar, pessoa de costas ou rosto a ouvir |
| 2 | Objecto | 3 a 4 s | objecto de muito perto, a câmara chega-se |
| 3 | Regra estranha + rosto | 3 s | grande plano; algo destapa a cara |
| 4 | O que complica | 2,5 a 3,5 s | outra pessoa, 2 a 8 palavras |
| 5 | Ameaça | 3,5 s | plano aberto, vultos, contraluz |
| 6 | Silêncio | 1 a 1,5 s | só imagem (no Cem está metido no fim das batidas 2 e 4) |
| 7 | Reviravolta prometida | 4 s | o lugar do segredo, sem o segredo |
| 8 | Última frase + título | 2 a 3 s + 5,2 s | convite ou ordem curta, queda do som, pancada |

3. **Cortes:** a voz manda. Cortar 0,3 a 0,8 s antes da frase seguinte, nunca a meio de uma palavra forte. Alternar perto/longe e quente/frio.
4. **Luz e cor:** lado quente (laranja) e contorno frio (azul) na cara; fundo mais escuro; a ameaça é o único plano todo azul; pó no ar, cantos escuros, grão leve. A câmara mexe-se sempre, devagar.
5. **Letras:** título Cinzel 900 dourado `#e8c478`; resto Rubik 600. Legenda de 27 px em 1280×536, branco-creme com contorno preto, ao centro em baixo, até 2 linhas, entra 0,05 s antes da voz e sai 0,2 s depois. Título no ecrã 4 s no mínimo.
6. **Voz:** 6 a 9 falas, 1 a 14 palavras; pelo menos um terço do tempo sem voz (no Cem, 11 dos 29 s). Narrador baixo e cúmplice ("film trailer, deep, suspenseful"). Pausa de 0,5 a 1 s depois da frase que interessa.
7. **Som:** tudo composto em `na-banda-cinema/trailer/som.py`: fundo grave, tiquetaque até ao penúltimo corte, oito notas que não resolvem, pulsar a partir da ameaça, subida de 2,4 s, queda de 0,25 s, pancada do título. Uma pancada por corte importante. A música baixa 62% quando há voz. Alvo: -14 a -16 LUFS, pico abaixo de -0,5 dB, silêncios a -24 dB ou menos.
8. **Cartaz final:** título, "NOVELA INTERACTIVA", **jogonabanda.com** e "Imagens de cinema. Os gráficos do jogo são diferentes."
9. **Ficheiros:**

| Ficheiro | Medida | Peso |
|---|---|---|
| `<f>-trailer.mp4` (jogo, sem legendas: o jogo escreve-as) | 1280×536, 24 imagens/s | 3 a 5,5 MB |
| `<f>-trailer-leg.mp4` (para enviar) | igual, com legendas | 18 a 24 MB |
| `<f>-trailer-p.mp4` (ecrã da fachada, mudo) | 640×312 | 0,3 a 0,7 MB |
| `<f>-trailer.webp` (capa) | 1280×536 | 15 a 25 KB |
| `<f>-ao-alto.mp4` (legendas em baixo) | 1080×1920 | 9 a 12 MB |

"16:9" aqui é o deitado de cinema, 1280×536. Se pedirem 16:9 exacto: `-vf "pad=1280:720:0:92"`.

## 3. Passo a passo
Precisa de: filme já feito (skill `na-banda-cinema`: `filme/<f>/*.webp` e `.mp4`), falas já gravadas (`/tmp/voz/obra`) e letras em `/tmp/blen/f`. `/tmp` apaga-se: se faltar, refazer com o `preparar.sh` de cada skill. **Atenção:** `trailer.py` lê sempre de `/home/user/jogo`, seja qual for a pasta onde se trabalha; a direcção de voz e as imagens têm de estar lá, e esta skill também.
```
C=/home/user/jogo/.claude/skills; T=$C/na-banda-trailer; PY=/tmp/tr-py/bin/python
# uma vez por máquina
python3 -m venv /tmp/tr-py && /tmp/tr-py/bin/pip -q install numpy soundfile opencv-python-headless pillow
mkdir -p /tmp/lab/tr
# 1. falas novas: juntá-las a direcoes/NN-<f>.json, depois (skill das vozes; sozinho na máquina)
P=/tmp/voz/v1/bin/python; S=$C/na-banda-intelligent-voice-director/scripts
python3 $S/validar.py NN- ; $P $S/gravar.py NN- ; $P $S/avaliar.py NN-
# 2. dados: copiar e trocar tudo (os campos com _ explicam cada um)
cp $T/modelo.json /tmp/lab/tr-<f>.json
# 3. montar: sai em /tmp/lab/tr/ o trailer, -leg, -p, a capa .webp e <f>-vd.json (cortes e legendas)
$PY $C/na-banda-cinema/falas/trailer.py <f>
# 4. medir e OLHAR para a folha
$PY $T/medir.py /tmp/lab/tr/<f>-trailer-leg.mp4 /tmp/lab/tr/<f>-folha.webp
# 5. ao alto
$PY $T/ao-alto.py <f> "O TÍTULO" "ESTREIA SÁBADO · 21H"
```
6. **No jogo** (só com o "sim" do dono): copiar `.mp4`, `-p.mp4` e `.webp` para `videos/`, e o conteúdo de `<f>-vd.json` para `vd:{…}` em `nova/o-<f>.js`. Trocar o vídeo depois obriga a subir `v` no `vd`.

**Tempos medidos:** montar 34 s de trailer, 5 minutos com a máquina ocupada; ao alto, 2 minutos. Vozes: 4 a 5 s de cálculo por segundo de áudio e uns 12 GB. **Vozes e filmagem nunca ao mesmo tempo**; antes de filmar, `free -m` e `pgrep -af motor.py`.

### Nível máximo: planos filmados só para o trailer (como no Cem)
O `trailer.py` move a câmara em imagens do filme. No Cem, `s1`…`s6` foram filmados de raiz. Vale a pena para 1 a 3 planos (pergunta, objecto, ameaça):
```
mkdir -p /tmp/blen/m; cd /tmp/blen                                       # bancada de na-banda-cinema/scripts/preparar.sh
PC=34 SAM=8 v/bin/python s1.py 0,.5,1              # prova: 3 imagens, o/s1/p*.jpg
LEVE=1 SAM=18 PC=65 TH=2 v/bin/python s1.py        # final: 10 imagens por segundo, 30 a 50 s cada
ffmpeg -framerate 10 -i o/s1/%04d.jpg -vf "tpad=stop_mode=clone:stop_duration=1,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1280:536:flags=lanczos,unsharp=5:5:.55:5:5:0,trim=0:4.2" -qp 12 -pix_fmt yuv420p m/s1.mp4
```
Para plano novo, copiar o `s*.py` mais parecido: `s1` lugar e costas, `s2` objecto, `s3` rosto, `s4` balcão, `s5` vultos e faróis, `s6` parede. Não gravar por cima dos do Cem. Para o `trailer.py` o usar: pôr o `.mp4` em `/tmp/lab/c/<f>/x1.mp4` e `"p":"x1"` nos dados. Com voz por cima usar `"i":[0]`: com outra parte, o vídeo começa adiantado (está feito para acertar a boca).
`k7.py` (aproximação a uma capa) e `k8.py` (título de ouro com clarão) fazem-se de `/tmp/blen/poster.png`; os números do recorte são da capa do Cem: mudar para a nova, e `mkdir -p k7 k8`. Para pôr o título de ouro no fim (TI = último tempo de `p` no `vd.json`; D = duração):
```
ffmpeg -i <f>-trailer.mp4 -framerate 24 -i /tmp/blen/k8/%04d.jpg -filter_complex "[1]tpad=stop_mode=clone:stop_duration=1,setpts=PTS+TI/TB[t];[0][t]overlay=eof_action=pass,drawtext=fontfile=/tmp/blen/f/rubik600.ttf:text='jogonabanda.com':fontsize=30:fontcolor=white:x=(w-tw)/2:y=14:enable='gte(t,TI+1)',fade=out:st=D-1:d=1,format=yuv420p[v]" -map "[v]" -map 0:a -c:v libx264 -crf 23 -maxrate 2200k -bufsize 4400k -c:a copy -movflags +faststart novo.mp4
```
(escrever os números no lugar de TI, TI+1 e D-1; a frase das imagens de cinema tem de continuar no ecrã ou no texto da publicação). `final.sh`, `leg.py` e `mistura.py` são a montagem original, presa ao Cem: servem para estudar, não para repetir.

## 4. Regras do dono
- **"Ou o narrador apenas conta ou se as personagens falarem tem que gesticular, ter emoção abrir a boca."** Fala de personagem só em plano com `.mp4` de boca (lista `mv` em `nova/o-<f>.js`). Narrador por cima de objecto, lugar, costas ou alguém calado a ouvir; nunca sobre a cara parada dele próprio.
- Imagem de cinema nunca se apresenta como gráficos do jogo.
- Nada copiado de vídeos de outros. Nenhuma música de terceiros.
- Nada de revelar o fim. Falas de preferência da primeira metade; do resto, lugares e vultos.
- Filme por estrear: não pôr texto, dados nem imagens no repositório antes do dia (qualquer pessoa o lê).
- Não publicar no jogo nem nas redes sem o dono autorizar. Enviar-lhe o vídeo e esperar.

## 5. Erros já vividos
- **Frase do JSON diferente da direcção:** pára com erro. `f` é o texto inteiro, igual; `i` escolhe as partes. Parar com o texto da fala escrito quer dizer que falta a gravação.
- **Legenda de 3 linhas ao alto** tapa a linha da estreia: `ao-alto.py` recusa; partir a legenda em duas no `vd.json`.
- **Plano ao alto sem a pessoa:** o `x` é que corta. No Cem foram 50, 55, 69, 44, 50, 70, 62. O valor `u` de cada plano em `nova/o-<f>.js`, vezes 100, é um bom começo.
- **Voz colada à música ou "de estúdio":** já se dá um pouco de sala à voz e a música desce; não pôr a voz mais alta à mão.
- **Vozes sobrepostas:** acabar uma antes de começar outra (`trailer.py` já o garante).
- **Cartaz só com letras em fundo preto** (o dos 850 Milhões) é correcto mas mais pobre do que o do Cem: havendo capa, usar `k8`.
- **Muitos planos de meio segundo** contam pouco: o dos 850 Milhões tem 16 planos e 43 s; o que o dono elogiou tem 8 e 29 s.
- **Relógios, papéis e nomes** legíveis têm de bater com a história. Mão ou objecto à frente da cara estraga o plano.
- **Dois programas pesados juntos** fazem cair tudo.

## 6. Antes de mostrar ao dono
- [ ] Folha de contacto vista plano a plano: caras claras, nada cortado, a pessoa no sítio, também ao alto.
- [ ] Quem fala mexe a boca; quem não mexe, não fala.
- [ ] Som medido com `medir.py`: volume geral, pelo menos um silêncio, pancada do título mais forte do que tudo.
- [ ] Legendas iguais ao que se ouve, com acentos, uma de cada vez.
- [ ] Primeiro fotograma forte: o vídeo abre de preto, por isso a capa (`capa`) tem de ser um rosto ou objecto; para redes, cortar o preto com `-ss 0.6`, a recodificar.
- [ ] Sem som percebe-se a pergunta, o perigo e o nome do filme.
- [ ] Não se adivinha o fim. Cartaz com título e jogonabanda.com, 4 s ou mais.
- [ ] Dizer ao dono: o Claude mede o som, mas não o ouve. A última palavra é dele.
