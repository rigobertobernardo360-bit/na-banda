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

## Onde está cada coisa
- `index.html`: o jogo inteiro (linhas muito compridas: procurar com `grep -o`, não ler o ficheiro todo). `nuvem/servidor.mjs`: servidor na Cloudflare. `netlify/`: servidor antigo.
- `sons/x/mapa.json`: liga cada frase à sua gravação. Mudar uma frase falada obriga a regravá-la. A tabela `VOZ` no `index.html` faz o mesmo para as vozes antigas.
- **Vozes e narração:** skill `na-banda-intelligent-voice-director`. **Vídeos para publicar:** skill `na-banda-videos`. **Novelas e filmes com imagem de cinema:** skill `na-banda-cinema`. **Trailers:** skill `na-banda-trailer`. **ECC:** `.claude/ECC.md`.
- **Aspecto de qualquer ecrã, janela, menu ou botão:** skill `na-banda-estilo` (o gosto aprovado pelo dono); para desenhar ou rever, agente `na-banda-designer`.
- **Pessoa a guiar ou sugerir num ecrã (a Kiesse, a assessora da caixa "Ir"):** skill `na-banda-kiesse`; código em `nova/kiesse.js`.
- Testar sem internet: `.claude/ferramentas/jogo.js` abre uma cópia local e corta o acesso ao servidor. Nunca testar com jogadores falsos no jogo verdadeiro.

## Vozes: estado
Ao vivo há gravações do Cifrão, do Kalunga e dos assassinos (versão A). O ramo `claude/director-de-voz` tem 268 falas novas (versão B) e a narração das quatro investigações, **à espera da escolha do dono**. Não gravar outra vez nem misturar as duas vozes na mesma personagem. Actualizar este parágrafo quando ele escolher.

## Ao acabar
Rever com o agente `code-reviewer` o que mexeu no código do jogo (e com o `security-reviewer` o que mexeu no servidor). Dizer o que foi testado e o que não foi. Este repositório pode ser lido por outras pessoas: nada de chaves, emails nem dados de jogadores.
