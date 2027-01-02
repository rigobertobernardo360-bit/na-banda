# Na Banda: regras para todas as sessões

Jogo de vida passado em Luanda. O dono escreve em português; responder sempre em português simples, sem termos técnicos. O jogo fala com o jogador por "você"/"Joga" conforme o ecrã: manter o que lá está.

## Antes de mexer
1. `git fetch origin main` e partir do `main` mais recente. **Há várias sessões a trabalhar ao mesmo tempo.**
2. Ver `git log -15 origin/main` e `git branch -r`: se outra sessão já fez ou está a fazer o mesmo, não repetir. Dizer ao dono.
3. Trabalhar num ramo `claude/<assunto>`. Alterações pequenas e juntas por assunto.

## Publicar
- **O que entra no `main` vai para o jogo ao vivo** (jogonabanda.com, workers.dev e GitHub Pages).
- Só se publica o que o dono pediu para publicar. Tarefas automáticas **nunca** fazem push para o `main`: deixam o trabalho num ramo e perguntam.
- Sempre que o jogo muda, `VERS` no `index.html` e `versao.txt` levam o mesmo código novo (12 caracteres hexadecimais): é assim que os telemóveis sabem que há versão nova.
- Antes: `node .claude/ferramentas/verifica.js` (1 minuto) e olhar para as imagens. Depois: confirmar `https://jogonabanda.com/versao.txt`.

## Precisa sempre do "sim" do dono
Publicar no jogo ou nas redes sociais · mudar vozes, personagens ou história · apagar dados, perfis ou ficheiros dele · tudo o que custe dinheiro ou crie contas.

## Como o dono quer que se trabalhe
- **Dividir sempre.** Um pedido que leve mais de 20 segundos reparte-se logo por vários agentes ao mesmo tempo (os que forem precisos, mesmo muitos); a sessão principal reparte, revê, junta e publica. Cada tarefa vai até ao fim: nunca se mata.
- Antes de repartir, escrever um guia curto com o modelo, para todos fazerem igual, e dar a cada um uma parte que não choque com as outras (ficheiros, blocos ou ecrãs separados; um worktree por agente). Peças partilhadas: um só agente. Navegador, imagens e vozes passam por uma fila, para a máquina não ficar sem memória.
- **Ser proactivo.** Não esperar que ele peça: dividir, adiantar a tarefa seguinte enquanto outra corre, corrigir defeitos encontrados pelo caminho e avisar. Abrir conversas novas (cada uma tem a sua máquina; até 10) para trabalhos separados e sem segredos. Só parar para perguntar no que está em "Precisa sempre do sim".
- **Gostou, vira skill.** Quando ele disser que amou ou gostou muito de algo, criar ou actualizar logo a skill disso, com as medidas exactas e uma imagem de exemplo.
- **Cenas com imagem de trailer, sempre.** Crimes, chegadas, aberturas e qualquer cena que conte a história fazem-se como filme, com as skills `na-banda-trailer` e `na-banda-cinema` (terror: também `na-banda-abertura-terror`), nunca desenhadas pelo próprio jogo. Medida: o trailer do Cem Kwanzas e a abertura d'O Silêncio. O dono já teve de o dizer três vezes: não o fazer repetir.
- **A skill vai escrita em cada pedido a um agente**, com o caminho, como primeiro passo; quem reparte confirma que foi aberta antes de o agente avançar. Primeiro uma folha de imagens para o dono aprovar, só depois o filme.
- **Procurar a skill primeiro.** Em cada pedido, ver se já há uma skill que o resolva e usá-la sem ele ter de dizer; passar o nome dela aos agentes.
- Respostas curtas e em português simples; mostrar imagens do antes e do depois.

## Onde está cada coisa
- `index.html`: o jogo inteiro (linhas muito compridas: procurar com `grep -o`, não ler o ficheiro todo). `nuvem/servidor.mjs`: servidor na Cloudflare. `netlify/`: servidor antigo.
- `sons/x/mapa.json`: liga cada frase à sua gravação. Mudar uma frase falada obriga a regravá-la. A tabela `VOZ` no `index.html` faz o mesmo para as vozes antigas.
- **Vozes e narração:** skill `na-banda-intelligent-voice-director`. **Vídeos para publicar:** skill `na-banda-videos`. **Novelas e filmes com imagem de cinema:** skill `na-banda-cinema`. **Trailers:** skill `na-banda-trailer`. **ECC:** `.claude/ECC.md`.
- **Aspecto de qualquer ecrã, janela, menu ou botão:** skill `na-banda-estilo` (o gosto aprovado pelo dono); para desenhar ou rever, agente `na-banda-designer`.
- **Pessoa a guiar ou sugerir num ecrã (a Kiesse, a assessora da caixa "Ir"):** skill `na-banda-kiesse`; código em `nova/kiesse.js`.
- **Recolha de provas, cena do crime ou sala onde se toca e a personagem vai até lá em filme:** skill `na-banda-provas-filme`; código em `nova/prova-filme.js`.
- Testar sem internet: `.claude/ferramentas/jogo.js` abre uma cópia local e corta o acesso ao servidor. Nunca testar com jogadores falsos no jogo verdadeiro.

## Vozes: estado
Ao vivo há gravações do Cifrão, do Kalunga e dos assassinos (versão A). O ramo `claude/director-de-voz` tem 268 falas novas (versão B) e a narração das quatro investigações, **à espera da escolha do dono**. Não gravar outra vez nem misturar as duas vozes na mesma personagem. Actualizar este parágrafo quando ele escolher.

## Ao acabar
Rever com o agente `code-reviewer` o que mexeu no código do jogo (e com o `security-reviewer` o que mexeu no servidor). Dizer o que foi testado e o que não foi. Este repositório pode ser lido por outras pessoas: nada de chaves, emails nem dados de jogadores.

## A seguir, pedido pelo dono (2 de Janeiro), depois de publicar o crime d'O Silêncio
**Cada coisa no seu lugar, para os telefones não aquecerem.** Quem está no cinema só tem o cinema ligado; nas mensagens ou no menu, só o menu; num caso, só a investigação; a conduzir, só a cidade e a condução. O resto pára e sai da memória, e volta onde estava. Medir antes e depois num telefone fraco, um lugar de cada vez.

## Não esperar que o dono fale (2 de Janeiro)
O dono disse: "Estás sempre a esperar eu falar". Quando o passo seguinte já se adivinha pelo que ele pediu, arrancar logo com um agente e só depois contar. Perguntar apenas o que custa dinheiro, apaga dados ou publica fora do jogo. Ao acabar uma parte, a seguinte já tem de estar a andar. Investigação dos assassinos: o jogador toca na prova e vê o detetive a caminhar até lá, com imagem de trailer.
