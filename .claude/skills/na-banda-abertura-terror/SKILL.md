---
name: na-banda-abertura-terror
description: Faz uma abertura cinematográfica de terror ou suspense ao alto (50 s) a partir de UMA imagem de referência, como a da rua d'O Silêncio, com a imagem viva em camadas, fumo, lâmpada, ratos, folhas e título. Usar quando se peça uma abertura, cena de terror, mistério ou "a mesma qualidade da rua do Silêncio" para o Na Banda.
---

# Abertura de terror do Na Banda

O dono viu `exemplos/folha.webp` e gostou: é a medida. Ver primeiro essa folha.
Estrutura, perguntas e lista final: skill `na-banda-trailer`. Cor, grão e regras de imagem: skill `na-banda-cinema`. Onde chocarem, mandam o guia e a imagem do dono.

## Medidas
50,0 s · 25 imagens/s · 1080×1920 · H.264 (`-crf 18`) · um só plano, câmara sempre a avançar devagar. O jogo só reproduz o vídeo.

| Tempo | Acontece |
|---|---|
| 0,0 | rua vazia, já com imagem; candeeiro aceso, folhas a arrastar |
| 4,0–6,2 | rato da esquerda para a direita |
| 6,5–11 | a lâmpada falha, devagar: nunca mais de 2 mudanças por segundo |
| 10–22 | a câmara avança; o fumo engrossa |
| 13,0 | a portada da direita bate |
| 14–20 | a silhueta nasce do fumo |
| 16,5–18,5 | segundo rato, ao contrário |
| 23,5–26,3 | lâmpada apagada, só a lua |
| 26,3 | acende: figura mais perto (cerca de 28% maior) |
| 28,5 | respiração funda |
| 31–34 | a imagem escurece |
| 34,3–38,6 | primeira frase: fumo quase invisível e, ao de leve, o contorno da figura |
| 38,6–39,8 | silêncio: a figura já lá não está |
| 39,8–45,2 | segunda frase, só fumo |
| 45,3–50 | título, com 12% livres de cada lado; corte de 49,3 a 50 |

O som usa os MESMOS tempos: a curva `LK` de `filme.py` é a do zumbido da lâmpada.

## Passos
Precisa de python com numpy, opencv-python-headless e pillow, e de ffmpeg. Copiar `scripts/` para uma pasta de trabalho e correr tudo lá dentro (as camadas pesam 160 MB: nunca no repositório). Letras em `scripts/fontes`, licença OFL.
1. `python prep.py imagem.png` (941×1672): lê a imagem e grava `camadas.npz` e `rato.npz`. Separa céu, casas e chão, poste, figura e lua; apaga figura, ratos e folhas; separa a luz quente da fria, para a lâmpada mandar também nas paredes, no fumo e na estrada. **Imagem nova: mudar os contornos à mão (`fp`, `pp`, `h1`, `hr`), as listas `fly` e `gr`.** Ver `p.png`.
2. `LW=540 python filme.py f pasta/ 2,5,8,15,21,25,29,41`: folha de prova. Olhar com exigência.
3. `PY=python bash corre.sh 100 200 prova.mp4` (fotogramas): 4 s de prova; depois `0 1250` para tudo. 4 núcleos: 10 a 15 minutos.
4. `python saltos.py filme.mp4`: compara fotogramas seguidos e aponta os que saltam. Mudanças de luz e folhas perto da câmara também aparecem: ver o fotograma.
5. `bash entrega.sh original.mp4 som.wav som-suave.wav final/`: capa e três tamanhos para o jogo.

## Como está feito (`filme.py`)
- **Câmara:** ponto de fuga (500, 925) e paredes como planos; cada camada anda conforme a distância.
- **Fumo:** simulado, transportado por vento em remoinho. Não repete.
- **Ratos:** corpo da imagem; patas com dois ossos e pé assente, cauda em onda, reflexo no chão.
- **Folhas:** em três dimensões, assentam quando o vento pára.

## Erros já vividos
- Riscos tipo impressão digital no fumo: limitar o valor aos vizinhos e difundir 9% por passo.
- Figura cinzenta: tirar o fumo da frente e o brilho de cima do corpo; fica quase preta e com contorno de luz.
- Bainha cortada a direito: desvanecer com potência 2,3, não em linha.
- Folha "dentro" da figura: as que voam passam por trás dela.
- Rato como mancha: mais perto, maior, com um fio de contraluz no dorso.
- Pontinhos em grelha na estrada: ruído demasiado fino para a grelha.

- Figura aos farrapos quando a lâmpada volta (26,3 s): a figura tem de entrar por igual, com a luz; o recorte pelo fumo serve só para a primeira aparição. O `filme.py` daqui já tem isto; o filme publicado foi feito antes e mostra-o durante uns 4 fotogramas.
- **O servidor do jogo não entrega vídeo aos bocados** e o iPhone pede-os: o leitor tem de descarregar o ficheiro leve (`rua-lv.mp4`) inteiro e só depois tocar. Por isso tem de ser pequeno (até 2,5 MB).

## Regras
Nada de clarões rápidos nem gore; a cara nunca se vê. Nada de fora sem licença livre. Não publicar sem o "sim" do dono.
