# guia.py: poe as falas de quem explica (perguntas e pontos da situacao) no guiao de um filme e escreve a direccao para gravar
import re,sys,json,hashlib
J='/home/user/jogo/'
C='warm, clear, patient storyteller, speaking simply to a friend ;; curious, asking a real question, leaving a silence after it'
E='warm, clear, slow, explaining simply so that nobody gets lost ;; calm certainty, each word placed'
G={
'cem':[
('a1','Como em cada um dos últimos','a1-10',C,'Se calhar está a perguntar o mesmo que eu perguntei. | Porque é que ela não tranca a porta? E porque é que ele só leva cem kwanzas?',None),
('b2','[p papel ou p queixa] +C1','b2-1',C,'Vamos ao ponto da situação. Ele rouba cem kwanzas por dia. A polícia escreve um papel. E ele só quer saber se a rua está bem escrita. | Porque é que a rua é mais importante do que o dinheiro?','O que já sabemos|Abílio rouba 100 Kz por dia, às 7h10|A polícia escreve sempre uma queixa|Ele só se importa com a morada. Porquê?'),
('c2','Porque é que um homem daqueles','c2-0',E,'Este homem chama-se Doutor Norberto, e quer comprar a rua inteira. | E quer que amanhã ninguém faça queixa. Então aquele papel da polícia vale alguma coisa. Vale o quê?',None),
('e1','A outra dizia: Abílio','e1-4',E,'Vamos devagar. No mapa do Estado, aquela rua não existe. | E numa rua que não existe, não mora ninguém. O doutor pode deitar tudo abaixo, sem pagar a ninguém.','O que diz o mapa|O Beco da Mulemba não existe|Logo, não mora lá ninguém|O Dr. Norberto pode deitar tudo abaixo'),
('f1','Amanhã às sete e dez. É o último','f1-0',C,'O último de quê? Faça a conta comigo. Já houve trezentos e sessenta e quatro roubos. Amanhã são trezentos e sessenta e cinco. | Um ano inteiro. O que é que acontece ao fim de um ano?',None),
('f2','Às oito já não há casa','f2-0',E,'Ponto da situação. O doutor mandou levar o Abílio, para amanhã não haver roubo. | Sem roubo não há queixa. Sem queixa, a rua vai abaixo. E só faltava um dia.','O que está em jogo|O Dr. Norberto levou o Abílio|Sem roubo, não há queixa|Falta 1 dia para fazer um ano'),
('g1','E cada polícia escrevia que esta rua existe','g1-5',E,'Percebeu? Eu digo de outra maneira. Se a polícia vai a uma rua todos os dias, durante um ano, o Estado já não pode dizer que essa rua não existe. | Ele não andava a roubar. Andava a juntar provas.','Para que serviam os roubos|Cada roubo traz a polícia|Cada queixa prova que a rua existe|365 provas seguidas salvam a rua'),
('h1','Vinte milhões, Dona Teresa','h1-2',C,'Se ela disser que foi um presente, não houve roubo. E sem este roubo, falta um dia, e a rua perde-se. | Vinte milhões, para dizer uma mentira pequena. O que é que você fazia?',None),
('h2','E vinte e três moradas','h2-6',E,'O doutor disse que o roubo era combinado. Então a rua inteira veio dizer que também roubou. Um roubo ainda se apaga. Vinte e três, já não. | Está feita a conta: trezentos e sessenta e cinco dias seguidos. Pela lei, aquela rua existe.',None),
('j2','era a minha','j2-2',E,'Agora já sabe tudo. Eu e o Abílio assinámos o papel que apagou a rua. | Ele passou um ano a roubar para a trazer de volta. Eu passei esse ano sentado, a beber café e a ficar calado.','Agora já sabe tudo|Kalunga e Abílio apagaram a rua do mapa|Abílio roubou um ano inteiro para a salvar|Kalunga deu-lhe a ideia, e calou-se'),
],
'mil':[
('a1','O dono dela é que estava morto','a1-4',C,'Como é que um morto levanta dinheiro? | Ou não está morto. Ou alguém sabe fazer a letra dele. Vamos descobrir qual das duas.',None),
('b2','Só quem copia','a1-2',E,'Ponto da situação. O Valdemar desapareceu há três anos, e enterraram um caixão vazio. Ontem, alguém assinou por ele e levou quarenta milhões. | Quem é que ganha, se ele continuar morto?','O que já sabemos|Valdemar desapareceu há 3 anos|O caixão estava vazio|Ontem levaram 40 milhões em nome dele'),
('c2','Mas naquela sala só tinham estado dois','c2-2',E,'Então a assinatura é falsa. Foi treinada aqui, no escritório do advogado, o Doutor Lemba. | Sobra a pergunta grande: o Valdemar morreu, ou está escondido?',None),
('d2','É assim que se começa','d1-3',C,'Siga o dinheiro comigo. O Valdemar deu os salários ao advogado. O advogado ficou com eles. E depois pediu à polícia para não procurar mais. | De que é que ele tem medo?','Siga o dinheiro|Valdemar pagou os salários ao advogado|Os trabalhadores nunca os receberam|O Dr. Lemba pediu para fechar o caso'),
('e2','Ele está vivo','e2-4',C,'Agora já sabemos porque é que o caixão ia vazio. O Valdemar está vivo, escondido num barco. | Mas porque é que um pai deixa a filha chorar por ele durante três anos?',None),
('f1','E a filha. Pela primeira vez','f1-0',E,'Este jantar é uma armadilha. Quem levou os quarenta milhões está sentado àquela mesa. | Repare em quem fica sem fome.',None),
('f2','também queria sentar-me','f2-0',E,'Apanhado. Foi o Doutor Lemba que copiou a assinatura e levou os quarenta milhões. Agora quer encontrar o Valdemar antes de nós. | Porque o resto do dinheiro, só o Valdemar sabe onde está.','O que já sabemos|O Dr. Lemba copiou a assinatura|Foi ele que levou os 40 milhões|Só Valdemar sabe onde está o resto'),
('h1','e depois já não soube voltar','h1-2',E,'Ora aí está. O Valdemar não roubou ninguém. Viu que o advogado ficava com os salários, e escondeu o resto do dinheiro, para um dia pagar a quatrocentas pessoas. | Só que esconder custou-lhe a filha.',None),
('k1','Nós não tínhamos pedido nada','k1-6',C,'A história do Valdemar acaba aqui. Mas lembra-se do homem que servia o café? | Estava no banco. Estava no escritório. Estava no jantar. Alguém lhe perguntou o nome?',None),
],
}
F=sys.argv[1];p=J+f'nova/o-{F}.js' if F!='duas' else '/tmp/lab/o-duas.js';s=open(p).read();L=[]
for sc,anc,ft,como,tx,car in G[F]:
    i=s.index(f'\n= {sc} ');j=s.find('\n= ',i+2);j=len(s) if j<0 else j;k=s.find(anc,i,j);assert k>0,(F,sc,anc);e=s.index('\n',k)
    # a pista que vem logo a seguir fica antes
    while s[e+1:].split('\n')[0].lstrip().startswith(('[p]+','[p]+','+')): e=s.index('\n',e+1)
    tx=re.sub(r'\s+',' ',tx);v=(f'\n# {car}' if car else '')+f'\n> foto {ft}\nk{{{como}}}: {tx}'
    if tx in s: pass
    else: s=s[:e]+v+s[e:]
    P=[q.strip() for q in tx.split('|')];t=' '.join(P);c=[q.strip() for q in como.split(';;')]
    L.append(dict(id='kag'+hashlib.md5(t.encode()).hexdigest()[:7],quem='kalungaA',texto=t,intencao=como,emocao=como,suspense=4,intensidade=4,enfase=[],partes=[dict(t=q,como=c[min(n,len(c)-1)]+', native Brazilian Portuguese pronunciation, never Spanish',pausa=560) for n,q in enumerate(P)]))
if '// "#" e um cartao' not in s: s=s.replace("(window.nbOrig??={})",'// "#" e um cartao com o ponto da situacao; "> foto x" diz que a fala seguinte usa a imagem do plano x e nao conta como plano novo.\n(window.nbOrig??={})',1)
open(p,'w').write(s);n={'cem':'22-cem-guia','mil':'32-mil-guia','duas':'52-duas-guia'}[F];json.dump(dict(cena=n,contexto='Kalunga explica ao publico',arco=[],falas=L),open(J+f'.claude/skills/na-banda-intelligent-voice-director/direcoes/{n}.json','w'),ensure_ascii=False,indent=1);print(F,len(L))
