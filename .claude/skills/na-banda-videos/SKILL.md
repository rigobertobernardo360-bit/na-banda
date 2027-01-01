---
name: na-banda-videos
description: Cria vídeos verticais do jogo Na Banda prontos a publicar (TikTok, Reels, Shorts, Facebook), com cenas reais do jogo, narração com emoção, legendas, sons e fecho com jogonabanda.com. Usar SEMPRE que se peça um vídeo, trailer, anúncio, reel, clip ou publicação com vídeo do Na Banda, mesmo que só digam "faz um vídeo do jogo" ou "quero publicar".
---

# Vídeos do Na Banda

Um guião curto em JSON dá o vídeo completo. As imagens são as do próprio jogo, filmadas quadro a quadro; não há geradores pagos nem imagens de terceiros.

```
S=.claude/skills/na-banda-videos
node $S/scripts/video.js $S/roteiros/ratos-1.json --prova   # folha com uma imagem por plano, 15 s. Ver SEMPRE primeiro
node $S/scripts/video.js $S/roteiros/ratos-1.json --sai x.mp4   # completo, em segundo plano: ~8 min por 40 s de vídeo
# --som: refaz só o som e a montagem com as imagens já filmadas (~40 s)
```
Saída: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS. `--vozes pasta` usa as gravações de outra cópia do jogo (por exemplo um ramo ainda não publicado).

## Escrever o guião
Ver `roteiros/ratos-1.json`.
- `teste`: cena do modo de teste (`sk0`…`sk4` são os cinco assassinos; lista em `CENT` no `index.html`). `lista`: a função que devolve os planos, por exemplo `ratE(1)` (noites 1 a 6 dos Ratos), `mareE(1)`, `olhosE(1)`. Cada plano pode ter a sua `lista`.
- `planos[].usa`: começo da frase do plano no jogo. Se não existir, o erro mostra as que há.
- `planos[].voz`: frase com gravação em `sons/x/mapa.json`. Sem gravação, gravar antes com a skill de voz. As legendas acertam-se sozinhas pelos silêncios.
- `sons`: `batida`, `impacto`, `agudo`, `subida`, `coracao`, `passo` (feitos aqui) ou o nome de um ficheiro de `sons/`, com `t` (segundo) e `v` (volume).
- `fecho`: último plano, com título, frase e endereço.

## O que faz um bom vídeo
Os primeiros 2 segundos são um susto ou uma pergunta, nunca o logótipo. Uma só história. 25 a 45 segundos. Calma, estranheza, susto, pergunta sem resposta, fecho. Texto longe dos 10% de cima e dos 20% de baixo. Nada de prémios, números ou promessas que o jogo não dá.

## Antes de entregar
Ver a prova e 6 a 8 imagens do vídeo final, conferir duração, som e legendas. Enviar ao dono com legendas propostas para cada rede.

## Publicar
**Só com o "sim" do dono a este vídeo, a este texto e a esta rede.** Regras e limites em `short-video-distribution`. Ligada hoje: a página de Facebook "Na Banda" (conector Windsor.ai). Para as outras redes, entregar o ficheiro e o texto para ele publicar.
