# Como dirigir

## As dez perguntas (por cena, depois por frase)
1. O que quer dizer literalmente? 2. O que está por baixo? 3. A quem se fala e a que distância? 4. O que quer quem fala: assustar, seduzir, esconder, pedir? 5. O que sente e o que tenta não mostrar? 6. Quanto sabe o público (suspense)? 7. Que palavra muda tudo (ênfase)? 8. Onde é que a frase vira (corte em partes)? 9. Quanto silêncio antes da viragem? 10. Em que é que esta frase difere da anterior?

## Curva
A emoção move-se. Modelo para mistério: calma → estranheza → medo → **silêncio** → revelação quase sussurrada. A revelação raramente é a frase mais alta: é a mais próxima. Se três frases seguidas têm a mesma interpretação, não há direcção (o `validar.py` avisa).

## Pausas (ms)
| Uso | Duração |
|---|---|
| vírgula dramática | 300–500 |
| mudança de ideia | 500–750 |
| antes de uma viragem | 800–1000 |
| antes da revelação | 1000–1200 |
Acima de 1300 parece avaria. Não cortar em partes de uma só palavra, salvo quando a queda é essa palavra ("Era.").

## Vocabulário de interpretação (inglês, 3 a 7 palavras; o motor obedece melhor)
- calma: `calm, quiet, unhurried` · mistério: `hushed, mysterious, hint of something below`
- medo: `breathless, frightened whisper` · pânico mudo: `holding breath, horrified whisper`
- ameaça: `calm deadly whisper`, `cold quiet order` · ironia: `dry irony, quiet amusement`
- luto: `mourning, slow, voice breaking` · culpa: `deep shame, hollow`
- segredo: `conspiratorial, lowering his voice` · coragem: `rousing, proud, growing energy`
Descrever a **acção** e o corpo ("through clenched teeth", "listening closely"), não só o rótulo ("sad").
Não repetir idade, timbre ou sotaque: isso já vem da voz de referência.

## Ritmo e volume
`x0.93` a `x1.05`. Primeiro pedir o ritmo na interpretação; o número só afina. Volume entre −2 e +1,5 dB; um sussurro deve ficar mais baixo do que uma ordem.

## Erros conhecidos
- Pôr a mesma voz de trovão em todos os vilões. Cada medo é diferente: Cifrão = posse; Amélia = ternura; Rato = tristeza; Sombra = tamanho.
- Siglas e números: escrever como se dizem e usar `=` para a chave.
- Frases com quantias variáveis não podem dizer o número: dizer o sentido ("E tu sabes quanto deves").

## Limites medidos do actor
- **Sussurro**: o narrador e o assassino sussurram mesmo (0 % de voz com `cfg` 2.0; com 3.0 volta a voz, por isso não subir). O Cifrão **não** sussurra: quatro indicações diferentes, todas com mais de 80 % de voz. A Amélia também quase não. Nestes dois, dirigir pela lentidão, pelo volume baixo e pelas pausas, sem contar com ar na voz.
- **Partes de uma ou duas palavras** ("Fala.", "Minha jovem...") saem muitas vezes trocadas. Juntá-las à frase seguinte sempre que a pausa o permita.
