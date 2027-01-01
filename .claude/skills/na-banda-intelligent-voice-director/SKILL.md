---
name: na-banda-intelligent-voice-director
description: Na Banda — Intelligent Voice Director. Director de actores para todas as vozes e narrações do jogo Na Banda. Lê a cena, decide sozinho a intenção, a emoção, o suspense, as ênfases, as pausas, os sussurros e o ritmo de cada frase, grava com vozes próprias em português angolano-europeu, ouve o resultado e integra-o no jogo. Usar SEMPRE que se escreva, mude, grave ou peça narração, falas, vozes, dobragem, voz-off ou áudio falado para o Na Banda (Kota Cifrão, Kota Kalunga, Dona Amélia, investigações, assassinos, suspense, missões, vídeos), mesmo que o pedido só diga "mete voz", "narra isto" ou acrescente texto falado ao jogo. Não usar para música nem efeitos sonoros.
---

# Na Banda — Intelligent Voice Director

Não se lê texto: interpreta-se. O dono **nunca** tem de indicar emoções. Quem analisa a história é o Claude (o director); quem dá a voz é o VoxCPM2 (o actor); quem confere é o Whisper (o ouvido).

```
texto no jogo → DIRECÇÃO (Claude) → validar → gravar → avaliar → repetir as más → montar → sons/x + mapa.json
```

## 1. Compreender antes de dirigir
Ler no `index.html` a cena inteira, não só a frase: o que aconteceu antes, a imagem, o som e o que vem a seguir. Responder por escrito, em `contexto` e `arco`: quem sabe o quê? Qual é a revelação? Onde está o silêncio?
Ler `elenco.json` (personalidade e proibições de cada voz) e `referencias/direcao.md` (método, vocabulário de interpretação e erros a evitar).

## 2. Escrever a direcção
Criar ou editar um `direcoes/NN-nome.pauta` e correr `python3 scripts/compor.py direcoes/NN-nome.pauta`. Exemplo:

```
cena: A sala
contexto: O detetive volta a casa; o jogador ainda não sabe que há alguém lá dentro.
arco: calma > estranheza > medo > pausa > revelação
sal01|narrador|falsa paz|8|3|estragar o sossego|demais
> Em casa, tudo calmo. {relaxed exhale; 1000}
> Calmo demais. {suspicion, darkening, slower}
```
Campos: `id|quem|emoção|suspense 0-10|intensidade 0-10|intenção|ênfases`. Cada `>` é uma parte: `{interpretação em inglês; pausa em ms; x0.95 ritmo; vol1 dB}`. `= texto` quando o que se diz difere do que se lê (números, siglas, nome do jogador).
O texto tem de ser **igual ao do jogo**: é a chave que liga a gravação à frase. `{j}`/`{J}` (meu/minha jovem) abre duas gravações; quantias escrevem-se `#`.

## 3. Gravar, ouvir, montar
Primeira vez numa máquina: `bash scripts/preparar.sh` (cerca de 11 GB em `/tmp/voz`, sem contas nem pagamentos).
```
P=/tmp/voz/v1/bin/python; S=.claude/skills/na-banda-intelligent-voice-director/scripts
python3 $S/validar.py NN-        # 0 erros antes de gravar
$P $S/gravar.py NN-              # em segundo plano; ver nota de tempo
$P $S/avaliar.py NN-             # marca REPETIR
$P $S/gravar.py NN-              # só regrava as marcadas, com outra semente
$P $S/montar.py NN-              # escreve sons/x/*.mp3, mapa.json e a tabela VOZ
```
Tempo sem GPU (4 núcleos): cerca de 4 a 5 s de cálculo por cada segundo de áudio. Nunca correr dois motores ao mesmo tempo: a memória não chega.
Falas que falham três vezes ficam **de fora** e o jogo usa a gravação anterior ou o texto. Nesse caso mudar a interpretação ou juntar partes curtas; não baixar o critério.

## 4. Confirmar no jogo e mostrar
Abrir o jogo num navegador, confirmar que `vxTem('texto')` encontra a fala e que não há erros. Enviar ao dono 1 a 3 amostras montadas: o Claude mede, mas não ouve; a aprovação artística é dele.

## Regras fixas
- **Sotaque:** o dono ouviu vozes a soar a espanhol. Português de Angola ou do Brasil serve; espanhol nunca. `scripts/sotaque.py` escreve os sons e dá uma nota (abaixo de 0.5 volta a gravar-se); `avaliar.py` já o aplica. A voz de referência manda mais do que o pedido: uma referência com nota baixa estraga todas as falas dela.
- **Emoção:** cada parte da frase leva a sua (`k{emoção ;; emoção}: parte | parte`), nunca uma só para a fala inteira.
- **Filmes:** `scripts/filme.py` tira as falas de `nova/o-*.js`.
- **Direitos:** só motores com licença comercial livre. Ver `referencias/motores-licencas.md`. Não pagar nem criar contas sem autorização.
- **Vozes:** todas inventadas por descrição. Nunca clonar uma pessoa real sem autorização escrita dela.
- **Identidade:** a voz de cada personagem vem sempre do mesmo ficheiro em `vozes/`. Personagem nova: gerar 4 a 8 audições, medir, escolher, guardar e acrescentar ao `elenco.json`.
- **Sotaque:** tratamento angolano no texto; s chiado e vogais fechadas na voz. Recusar tomas abrasileiradas.
