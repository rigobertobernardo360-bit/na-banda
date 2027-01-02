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

## Crime e chegada
**O dono disse "Gostei bué" da versão de 2 de Janeiro: `anuncios/c11-1.mp4` (33,4 s) é a medida.** Sem chuva; um grito de criança ao longe no princípio, a diminuir aos poucos; aos 12 s o vidro racha em estrela, como batido por martelo, depois de a vítima se virar; entram com ele uns 10 ratos, uns de olhos brancos e outros azuis; ele entra curvado, endireita-se e enche a porta; contornos de luz finos, nunca um recorte liso; no fim um plano só dele, quase invisível no fumo, a dizer a frase com as letras a aparecer, e o capuz a saltar para a câmara antes do negro.
Receita da noite 1 d'O Silêncio, para as outras noites e assassinos. Dois filmes mudos, 1080×1920, 25 imagens/s: `crime.mp4` (planos 1–7 e fim escuro, 33,4 s) e `chegada.mp4` (planos 8–10, 12 s). Os sons seguem `tempos.json` (passos, relâmpagos, gritos, ratos, gato, porta).

| Plano | O que se vê | O que mexe |
|---|---|---|
| 1 rua (5 s) | ele vem do nevoeiro; gato no telhado, rato | passos pesados, capa, vira a cabeça no relâmpago |
| 2 sala (4 s) | vítima junto ao rádio | respira, pisca, dedos a bater; a sombra dele passa na janela |
| 3 janela (4 s) | ele atrás do vidro e já não está | a vítima vira-se; o vidro racha sozinho, duas pancadas; cai um caco |
| 4 rádio (3 s) | a mão vai ao botão | a luz morre antes de lhe tocar |
| 5 porta (4 s) | abre aos solavancos, ele entra | baixa a cabeça, endireita-se e pára; uns 10 ratos entram com ele, dois vêm a nós |
| 6 olhos (3 s) | a sombra sobe pela cara | olhar que procura, pisca, recua |
| 7 parede (4 s) | só sombras | avança passo a passo, ergue os braços; negro |
| fim (6,5 s) | negro com fumo, ele quase invisível; as letras são do jogo | aos 32,4 s um só relâmpago de lado, capuz a encher o ecrã; 0,5 s depois negro seco |
| 8–10 (12 s) | carro, detective, lanterna no cadeirão vazio | trava e balança; chapéu; empurra a porta |

**Como se faz**
1. Cada cenário é filmado uma só vez no Blender, uma imagem por grupo de luz (lua, lâmpada, relâmpago), com a distância de cada ponto. Assim a luz muda sem filmar outra vez.
2. As pessoas filmam-se à parte, a 12,5 imagens/s, com a mesma câmara e luz e fundo transparente; as imagens do meio calculam-se pelo movimento.
3. Junta-se tudo com fumo, pó, ratos, reflexo no chão e a mesma cor, directo para o vídeo.
4. Antes de cada plano: 5 imagens de prova. Depois: uma tira com uma imagem em cada cinco.

**Regras:** o dono pediu movimento e vida: nenhum plano pode parecer uma fotografia com a câmara a andar. Relâmpago sobe depressa e morre em 0,4 a 0,8 s, com segundo pico mais fraco; nunca mais de 2 mudanças de luz por segundo nem ecrã todo branco. A criança só se ouve. O crime nunca se vê: só a sombra.

**Erros já vividos**
- Pele de plástico ou couro: baixar o relevo da pele e suavizar os poros, menos nos olhos e na boca.
- Pés que flutuam: capa até ao fumo e fumo à frente dos pés; quem anda na rua leva reflexo.
- Pó parado agarrado ao cenário: filmar o cenário sem pó e pô-lo a mexer na junção.
- Sombra na parede: filmar a pessoa do lugar da luz e projectá-la; braços com manga larga e mão aberta.
- Homem com riscos brancos à volta das dobras (parece desenho): luz larga e suave só nos ombros e no alto do capuz, a morrer para baixo; interior do capuz negro, sem segundo contorno.
- Rua lavada, quase branca: claridade só atrás dele, céu e cantos escuros como na abertura.
- Falta de tempo: filmar a pessoa a 5–6 imagens/s e mais juntas só nos gestos rápidos (susto, piscar).
- Objecto com luz própria (rádio): apagar também o mostrador, não só a luz.

**Noutra noite muda:** rua, sala, objecto que ouve a vítima, silhueta do assassino, animal que avisa. Ficam os tempos e a ordem.
