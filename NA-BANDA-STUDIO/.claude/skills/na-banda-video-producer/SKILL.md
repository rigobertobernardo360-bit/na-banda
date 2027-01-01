---
name: na-banda-video-producer
description: Produz, do guião ao MP4 final, vídeos publicitários verticais do jogo Na Banda (Reels, Stories, TikTok, Shorts, anúncios). Usar sempre que se peça um vídeo, anúncio, trailer, reel, narração, legendas ou nova versão de um vídeo do Na Banda.
---

# Na Banda Video Producer

Estúdio: pasta `NA-BANDA-STUDIO/` do repositório do jogo. Nada aqui altera o jogo e a pasta não é publicada com ele (`.assetsignore`).

## Regras que não se quebram
1. Filmar **só o jogo actual** (`index.html` deste repositório, igual a jogonabanda.com). Não usar vídeos antigos de `videos/` nem `anuncios/`.
2. Cena que não é do jogo leva a etiqueta "Imagem cinematográfica"; cena do jogo leva "Imagens reais do jogo". Nunca fazer passar uma pela outra.
3. Nada pago sem autorização. Não clonar a voz de pessoas reais. Não copiar vídeos de terceiros: aprender a técnica.
4. Não escrever "grátis", prémios ou números reais sem confirmar no jogo.
5. Não publicar nas redes sem confirmação expressa do dono.
6. Gravar sem contactar o servidor dos jogadores (`tools/jogo.mjs` já bloqueia a rede).

**Antes de começar, ler `references/instrucoes/INSTRUCOES.md`** (técnicas pedidas pelo dono). Referência nova: guardar em `references/instrucoes/`, correr `tools/estuda.py` e acrescentar lá o que se aprendeu.

## Fórmula da história (15–60 s)
- **0–3 s:** começar a meio do problema, com movimento e uma hora ou número grande. Nunca começar com o logótipo.
- Uma personagem com nome (Beto), um desejo, um erro, um preço, uma segunda oportunidade.
- Frases de 3 a 9 palavras. Uma reviravolta por bloco. Humor seco.
- Repetir um plano com outra luz para mostrar o que mudou (camiões às 6h; a mesma rua).
- Fechar com uma **pergunta** ao espectador e só depois o cartão final.
- Português de Angola, com orgulho e sem caricatura.

## Fluxo
| Passo | Ferramenta | Saída |
|---|---|---|
| 1. Guião | `projects/NNN-nome/guiao.json` (fala, emoção, pausa `antes`, `vel`, `tomada`) | texto oficial das legendas |
| 2. Voz | `tools/narrar.py` (VoxCPM2, 3 tomadas por fala) | `production/narration/NNN/tomadas` |
| 3. Escolha e masterização | `tools/montar_voz.py` | `public/voz.wav`, `src/tempo.json` |
| 4. Montagem | `montagem.json` + `tools/linha.py` (cortes presos às palavras) | `src/cenas.json` |
| 5. Jogo | `planos.js` + `tools/filma.mjs` (`--prova` antes da gravação final) | `clips/*.mp4` |
| 6. 3D | `tools/blender_objectos.py telefone\|contrato\|logo` | `clips/*.mp4` |
| 7. Som | `tools/musica.py`, `tools/mistura.py` | `public/mistura.wav` a −14 LUFS |
| 8. Composição | Remotion (`src/Anuncio.tsx`; skill `remotion-best-practices`) | vídeo |
| 9. Controlo | `tools/controlo.py` e leitura das folhas de fotogramas | aprovado ou refazer |
| 10. Entrega | `tools/exporta.sh` | `exports/` |

Instalação numa máquina nova: `tools/instala.sh`.

## Voz
- Narrador: `references/voices/n_b1.wav` (voz sintética desenhada de raiz, ~100 Hz). Kota Cifrão: `references/voices/c_b2.wav` (~83 Hz).
- A direcção de emoção vai em inglês, entre parênteses, antes do texto; o texto em português com reticências nas pausas.
- Verificar: Whisper tem de perceber a frase; fonética com ʃ final (sotaque de cá), sem tʃ/dʒ; tom perto da referência.
- Falas ambíguas: reescrever. "Levaram" soava a "levarão" → "Foram-se os carros."; "O Beto" soava a "Alberto" → "E o Beto".

## Imagem
- Planos de 1 a 4 s, sempre com a câmara a mexer. Objectiva longa (fov 26–40) em pessoas; baixa e larga em carros.
- Luzes do jogo: `cre` madrugada, `sol` tarde quente, `tar` pôr do sol, `noi` noite, vazio = dia azul.
- O melhor do jogo: Beto em grande plano, camiões ao lado da mansão, candongueiro azul e branco, vista aérea do Largo, palco do festival, avenida ao fim da tarde.
- Evitar: cartazes com telefone, marcas reais de carros de frente, postes entre a câmara e o Beto, pessoas a atravessar.
- Um tratamento de cor por ambiente (`GRAU`), grão leve, vinheta, tremor de mão.

## Texto no ecrã
- Zona segura 1080×1920: nada importante acima de y=160 nem abaixo de y=1320; 65 px de margem lateral.
- Legendas palavra a palavra, Rubik 800; palavra-chave em serifa itálica com cor. No máximo duas linhas.
- Cores: laranja `#FF9A2E`, amarelo `#FFD23F` (dinheiro), turquesa `#35E0CF` (vida), vermelho `#FF4B3E` (perda).

## Som
- A voz fica pelo menos 6 dB acima do fundo. Um impacto por corte importante e silêncio antes da reviravolta.
- Música própria: kissange e percussão no começo, kuduro 136 na riqueza, pulsação grave na queda.

## Controlo antes de entregar
1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 15–60 s, −14 ±1 LUFS, pico ≤ −1 dB, sem fotogramas pretos ou parados, legendas = guião, ortografia lida em voz alta, texto na zona segura, etiquetas certas, logótipo correcto. Ver uma folha com um fotograma por segundo **e** o primeiro e o último fotograma de cada plano. Se algo falhar, corrigir e renderizar outra vez.

## Aprendizagens (acrescentar no fim de cada vídeo)
Ver `aprendizagens.md` nesta pasta.
