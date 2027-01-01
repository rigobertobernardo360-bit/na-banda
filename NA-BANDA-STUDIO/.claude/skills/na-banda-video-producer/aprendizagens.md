# Aprendizagens

## 001 · A Chamada
- Relógio virtual: o jogo avança 1/30 s por fotograma, por isso nunca engasga, mesmo num computador lento.
- O jogo baixa a resolução sozinho quando está lento: fixar `GQ=2`, `ULTR=1` e `setPixelRatio` antes de gravar.
- Carregar os modelos dos carros antes do primeiro plano, senão aparece a versão provisória.
- Alargar o alcance da câmara (`far=9000`), senão o céu aparece cortado na mansão.
- A data muda o jogo: em dias de festa há palco e toda a gente dança. `__hora(h)` dá um dia normal; `__agora()` usa a data real.
- Não gerar voz, filmar o jogo e renderizar 3D ao mesmo tempo num computador de 4 núcleos.

## Técnicas vistas nas referências do dono
- Documentário 3D de assalto: começa a meio da acção, corte a cada ~3,7 s, uma surpresa por frase, hora e data no topo, objectos sobre chão escuro brilhante com anel de luz, pergunta no fim. Som a −14 LUFS, voz ~124 Hz.
- Reels sobre vídeo com IA: barra de progresso em segmentos no topo, nome do capítulo com ponto, legendas a entrar desfocadas palavra a palavra, palavra-chave em serifa itálica colorida, luz de recorte.

## 001 A Chamada: o que a revisao final ensinou
- Contadores e cartoes nunca em cima da cara: em planos de frente, y=1330 (abaixo das legendas).
- Ver a folha segundo a segundo ANTES de entregar; os testes automaticos nao apanham caras tapadas.
- Etiqueta "Imagens reais do jogo / Imagem cinematografica" no topo (y=266), longe dos botoes do telefone.
- Texto sobre o logotipo comeca abaixo de y=1180. Corte 4:5 a partir de y=180.
- Para corrigir um plano nao e preciso refazer tudo: render com --frames e colar com ffmpeg (menos de 1 minuto).
- Exportar tambem uma versao leve (cerca de 27 MB) para ver e partilhar.
