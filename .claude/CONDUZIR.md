# Conduzir leve: guia das quatro partes

Objectivo: o telefone aquecer menos a conduzir. **O aspecto não pode mudar**: nem cores, nem luz, nem nitidez, nem o que se vê ao longe.

## O que pesa (telefone simulado, rua, 12h, atrás do carro; desenho por software)
| Sítio | quadro | com sombras refeitas | sem pontos (só triângulos e chamadas) | metade da resolução | sem malhas soltas | sem peças repetidas | sem céu | chamadas | triângulos | triângulos a fazer sombra |
|---|---|---|---|---|---|---|---|---|---|---|
| bairro | 364 ms | 374 | 29 | 130 | 191 | 221 | 336 | 197 | 190 mil | 74 mil |
| marginal | 332 | 369 | 26 | 123 | 215 | 196 | 327 | 139 | 164 mil | 113 mil |
| prédios | 332 | 368 | 32 | 126 | 192 | 206 | 322 | 132 | 253 mil | 57 mil |
| largo | 276 | 289 | 22 | 100 | 103 | 220 | 258 | 130 | 120 mil | 37 mil |
| cruzamento | 262 | 286 | 26 | 130 | 130 | 191 | 246 | 119 | 133 mil | 103 mil |

A andar no bairro: cerca de 340 a 370 ms por quadro, sombras refeitas 6 vezes em 24 quadros.
**Cerca de 90% é preço por ponto pintado**: pintar a mesma zona várias vezes, e materiais e sombras caros em cada ponto. Refazer as sombras custa 10 a 40 ms. Chamadas quase não contam aqui, mas contam num telefone verdadeiro (processador), e os triângulos também. Por isso conta tudo: pontos primeiro, depois sombra, chamadas e triângulos.

## A cidade em várias zonas: compensa?
Contas feitas com tudo o que está fixo ou repetido, em grelhas de 1 a 64 zonas (o que fica à vista atrás do carro, 12h):
| Sítio | 1 zona | 9 zonas | 16 zonas | 64 zonas |
|---|---|---|---|---|
| bairro | 221 chamadas, 238 mil triângulos | 342, 160 mil | 393, 178 mil | 638, 106 mil |
| largo | 215, 186 mil | 237, 91 mil | 331, 90 mil | 528, 75 mil |
| marginal | 238, 323 mil | 122, 217 mil | 177, 183 mil | 301, 175 mil |
| prédios | 225, 255 mil | 209, 200 mil | 180, 170 mil | 255, 159 mil |

- **9 zonas (3 por 3, ver abaixo as linhas de corte escolhidas)** é o melhor ponto: 20 a 50% menos triângulos, chamadas entre metade e mais 55%. Acima de 16, as chamadas sobem mais do que se poupa.
- O ganho é limitado: o que está atrás de nós já não pinta pontos, e triângulos e chamadas juntos são só cerca de 8% do quadro no telefone simulado.
- Adormecer também o que está longe e à vista daria mais (até cerca de um quarto do quadro), mas muda o que se vê. Fica de fora.
- As peças repetidas já se escolhem uma a uma em `corta`, mais fino do que por zona. Zonas servem para as malhas grandes que cobrem a cidade toda.
- Trânsito, polícia, missões e jogadores não pertencem a zonas: as zonas só decidem o que se desenha do que está fixo.

### Entre 5 e 9 zonas (pedido do dono)
Média de 5 sítios, a olhar para as 4 direcções (`mede-zonas.js`); cidade inteira: 236 chamadas, 263 mil triângulos.
| Divisão | chamadas | mil triângulos |
|---|---|---|
| 5 faixas | 267 | 220 |
| 5 (2+1+2) | 257 | 212 |
| 6 (2x3 / 3x2) | 254 / 256 | 203 / 204 |
| 7 (2+3+2) | 246 | 185 |
| 8 (4x2 / 2x4 / 3+2+3) | 273 / 284 / 256 | 197 / 201 / 196 |
| 9 (3x3 igual) | 248 | 178 |
| **9 (cortada pelas ruas)** | **247** | **176** |

Escolha: **9 zonas cortadas pelo meio das avenidas**: x = 1240 e 2280, z = 1300 e 2340 (`XS[2]`, `XS[4]`, `YS[2]`, `YS[4]`). 7 zonas ficam quase iguais.

### Cores diferentes pesam mais?
- Peças repetidas (casas, prédios e árvores simples): não. Já têm cor por peça, com 102 a 129 cores num só desenho por forma. Com tudo da mesma cor: mesmas chamadas, e tempos dentro do barulho (353 e 350, 281 e 280, 268 e 269, 361 e 360, 376 e 355 ms).
- Malhas soltas à vista: aí a cor separa materiais. Se a cor passasse para cada ponto, os materiais à vista desciam de 99 para 55 no bairro, 53 para 36 no largo, 51 para 43 na Marginal. É um limite teórico: inclui carros e coisas que mexem, que não se podem juntar.

## Ferramenta
`node .claude/ferramentas/mede-conduzir.js --parte=ruas --sitios=bairro,marginal --horas=12,20 --modos=tras,dentro,pe --fotos=PASTA --anda=24`
Congela o jogo e alterna ligado/desligado no mesmo instante. Com as duas versões iguais, a diferença de imagem é exactamente 0. Os ms têm barulho (até 30%) quando há dois navegadores: confiar em chamadas, triângulos e `sem_pontos`, e repetir com `--n=5`. Fila própria de 2 navegadores: não abrir outros por fora dela (usar `fila()`). Um sítio demora cerca de 25 s: dividir em comandos pequenos. Sítio `nova` = Cidade Nova.

## Regras iguais para todos
1. Cada parte vive em `nova/leve-<parte>.js`: `quadro(sc,cm,dt,nova)` corre antes de cada desenho (`nova`=true na Cidade Nova, que é outra cena); `desfaz()` repõe tudo. Barato: nada de percorrer a cena inteira em cada quadro; cada parte tem o seu ritmo.
2. Interruptor `X.on()` (`window.nbLig={parte:0}`), lido em cada quadro: desligado tem de ficar **exactamente** como dantes (diferença 0), e poder voltar a ligar.
3. Só se mexe no `index.html` nas linhas da sua parte (abaixo), com trocas pequenas feitas por script; nunca reformatar linhas. Precisa de uma variável de dentro do 3D? Acrescentar ao objecto `lv:{...}` e dizer no relatório.
4. Imagens: diferença 0 é o alvo. Acima de 0,3% dos pontos, abrir o par e olhar; se se nota a olho, rejeitar. Nada de baixar resolução, mudar cores, luz, nevoeiro ou distância a que se vê.
5. Cada truque só fica se a medida o provar. O que não ajuda sai.
6. Nada de `VERS`, `versao.txt`, `nova/rua-filme.js`, `nova/sombra-*.js`, `anuncios/`, nem funções `sb*`/`sl*` d'O Silêncio (excepto `sbN`, `sbX`, `sbZ`, sombras da cidade). `nova/lugares.js` já adormece a cidade tapada e larga a memória gráfica: não o repetir, e aguentar que a memória seja largada.

## Fronteiras
| Parte | Dono de | Linhas do `index.html` |
|---|---|---|
| **ruas** | chão, ruas, passeios, marcos (`marcosF`, `MKC`), céu (`cupula`), carros e o seu LOD, `renderOrder` de tudo o que não é peça repetida | 2398 a 2500, carros `vt*` (cerca de 2240 a 2300); em `cidade-nova.js`: chão e malhas soltas |
| **sombras** | `sun.shadow`, `re.shadowMap`, `castShadow` de todos, `receiveShadow` e o preço de receber sombra por ponto | 2608 a 2611, 2815 (só `sbN`), 2823 (só o bloco `sun.castShadow`); em `cidade-nova.js`: `sombra()` |
| **predios** | peças repetidas `S,Cy,Sp,Co,Pr,Vd,Lz,Pt,Pf,Cp,Fl,Gr,Cn`, `corta`, `plPerto`, imbondeiros, fachadas (`FHM`), `renderOrder` e ordem dentro destas | 1987 a 2022, 2612 a 2616; em `cidade-nova.js`: prédios e árvores repetidos |
| **letreiros** | painéis (`ap*`, `APS`), FLAY (`fy*`), palco (`qz*`), `ledTic`, ecrãs do carro (`pintaE`, `pintaD`, 3317 e 3318), imagens reenviadas (`needsUpdate`) e vídeos | 3317, 3318, 10540 a 10590 e 11040 a 11110 |

| **volante** | interior do carro (`DENTRO`, cabine), espelho retrovisor (`espelhoT`), e não pintar a cidade por trás do tablier. Ao volante, por quadro: cidade 224 a 333 ms, cabine 190 ms (189 chamadas, 123 mil triângulos), retrovisor 26 a 36 ms | 2832, 2833, 3210 a 3340 e a chamada a `DENTRO.quadro` em 3197 |

`castShadow` é só da parte sombras; `visible` de um grupo é só do dono do grupo. Quem encontrar poupança fora da sua parte escreve-a no relatório, não mexe.
