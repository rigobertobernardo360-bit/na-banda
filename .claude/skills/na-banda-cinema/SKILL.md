---
name: na-banda-cinema
description: Referência de qualidade cinematográfica do Na Banda. Transforma as cenas de uma novela ou filme do jogo (Na Banda Originals, Cine Banda) em planos de cinema, leves para o telefone, e faz trailers com a mesma imagem. Usar SEMPRE que se peça uma novela, filme, episódio, trailer, cartaz animado ou "a mesma qualidade do trailer do Cem Kwanzas". Para anúncios curtos com imagens do próprio jogo, usar na-banda-videos.
---

# Cinema do Na Banda

O dono aprovou a imagem do trailer de "Cem Kwanzas" e pediu que seja a medida de todas as novelas.

## A ideia
O telefone não consegue calcular luz de cinema em tempo real. Por isso cada plano é calculado **uma vez, aqui**, e o jogo recebe só uma fotografia (cerca de 40 KB) e um mapa de distâncias (cerca de 5 KB). Com os dois, o jogo move a câmara dentro da fotografia: aproxima, desliza, separa o fundo da pessoa, acrescenta pó e grão. Um filme inteiro pesa menos do que um vídeo de 30 segundos e gasta menos do que a cena em 3D.

Se a fotografia não chegar a tempo, o filme mostra a cena em 3D de sempre. Nunca fica ecrã preto.

## Ordem do trabalho
1. **Guião primeiro.** História, falas e planos em `nova/o-<nome>.js`. Pesa mais do que a imagem.
2. `scripts/preparar.sh` monta a bancada em `/tmp/blen`.
3. `dfilme.mjs` tira do jogo, para cada plano, as personagens com a pose certa, a câmara e os objectos (`n/<cena>-<plano>.json`). Assim a cara e a roupa são as mesmas.
4. `filme.py` tem os cenários (`s_cantina`, `s_esquadra`, `s_beco`…), `planos.py` a câmara e as luzes de cada plano. Filme novo: acrescentar cenários, e planos só onde o automático não chega.
5. **Prova barata**: `PC=34 SAM=8` (cerca de 10 s por plano). Folha com `folha.py`. Corrigir tudo aqui.
6. **Final**: `LEVE=1 PC=80 SAM=24 v/bin/python filme.py a1-0,a1-1,…` (30 a 60 s por plano). Salta os que já existem; `REF=1` refaz.
7. `revela.py filme/<nome>` dá a cor de cinema, grava em webp e escreve `u.json` (onde está a personagem, para o telefone ao alto cortar bem).
8. Em `nova/o-<nome>.js` pôr `fo:{v:1,u:{…}}`. Mudar imagens obriga a subir `v`.
9. Ver no jogo com `pel.mjs`: deitado, ao alto, na sala do Cine Banda e sem imagens.

## Regras de imagem
- Uma luz principal quente de lado, um contorno frio atrás, fundo mais escuro do que a cara. Caras escuras precisam de contorno, não de mais luz de frente.
- Cara em foco, fundo desfocado. Grande plano 50 a 100 mm, conversa 40 a 50, lugar 24 a 30.
- Primeiro mostrar o lugar, depois as pessoas, depois o objecto que conta a história.
- Objectos importantes (nota, mapa, relógio) feitos à mão, legíveis ao tamanho do telefone, **de frente para a câmara**.
- Paredes lisas com manchas suaves. Nada de padrões fortes atrás de caras.
- Mão em frente da cara estraga o plano: usar a pose de outro plano (`EMP`).
- As horas dos relógios, o texto das notas e as roupas têm de bater com a história.

## Trailer
`trailer/`: planos em movimento (`s1`…`s8`), cartaz animado (`k7`, `k8`), música e efeitos feitos aqui (`som.py`), mistura, letras e montagem (`final.sh`), versão ao alto (`vertical.py`). Abrir com uma pergunta, nunca com o logótipo. Acabar com título, data e jogonabanda.com.

## Limites
- **Honestidade:** estas imagens são do filme. Nunca as mostrar como se fossem os gráficos da rua do jogo.
- Tudo feito aqui ou com licença livre. Nada copiado de vídeos de outros. Nenhum pagamento sem autorização.
- Publicar nas redes só com o "sim" do dono.

## Avisos da máquina
- As vozes gastam 12 GB de memória. Com elas a gravar, só **um** Blender e com `LEVE=1`; dois fazem cair tudo.
- `d2-0` é feito primeiro: serve de paisagem na janela do carro.
