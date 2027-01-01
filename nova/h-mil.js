// OS 850 MILHOES. Primeira temporada, primeira historia. Tudo inventado.
// A verdade e sorteada quando a historia comeca (q = quem, f = falsa pista, m = o que move o Kalunga) e nunca muda a meio.
// q/f: L advogado  O filha  V o proprio Valdemar  P inspectora     m: c culpa  l lucro  i isco
(window.nbHist??={}).mil=String.raw`
# mil|Os 850 milhões|Temporada 1 · O Homem que Sabia Demais
$ ondina=m3:Ondina Kissanga:filha de Valdemar
$ lemba=h5:Dr. Faustino Lemba:advogado da família
$ valdemar=h4:Valdemar Kissanga:empresário desaparecido
$ laura=m6:Inspetora Laura Kamuanga:polícia
$ enf=m2:Enfermeira Celina:turno da noite
$ pesc=h8:Mestre Horácio:pescador
$ paulo=h6:Paulo Ngunza:capataz dos trabalhadores
$ jojo=jojo:Kota Jojó:taxista
$ h1=h1:Um homem:desconhecido
$ h2=h3:Outro homem:desconhecido
~ q L O V P
~ f L O V P !q
~ m c l i

= 1|A conta de um morto
: a tel t2
k{hushed, testing him}: Antes de continuar o que está a fazer, responda-me a uma coisa. | Se encontrasse dinheiro de um homem morto, devolvia?
? Devolvia. -> a2 ; f:honesto conf+1
? Depende do morto. -> a2 ; f:frio conf+1
? Que morto, Kota? -> a2 ; f:curioso int+1
: a2 tel t3
[honesto] k{amused, tender}: Devolvia. | Há vinte anos eu também respondia assim, sem pensar.
[frio] k{dry chuckle}: Depende do morto. | Gosto. Já não preciso de lhe explicar metade.
[curioso] k{approving, sly}: Muito bem. | Quem pergunta antes de responder vive mais tempo.
k{low, leaning closer}: Chamava-se Valdemar Kissanga. Desapareceu há três anos, | e oitocentos e cinquenta milhões desapareceram com ele.
k{confidential, almost a whisper}: Ontem de manhã, alguém levantou quarenta. | Com a assinatura dele.
? "O que quer que eu faça?" -> a3 ; conf+1
? "E o que ganha o Kalunga com isto?" -> a3 ; f:desc neg+1
? "Não quero saber disso." -> nao
: a3 tel t2
[desc] k{caught, smiling}: Essa pergunta vale mais do que a resposta. | Guarde-a. Vai precisar dela no fim.
k{instructing, calm}: A filha chama-se Ondina. Está à porta do banco. | Ouça o que ela diz, e repare no que não diz.
-> b
: nao tel t1
k{patient, amused}: Está bem. | Quem não quer saber também escolheu. Mas a história não fica à espera de ninguém.
-> adia

: b rua banco ondina|Fale com Ondina Kissanga à porta do Banco
: c cena banco tar t2
n: Veste preto há três anos. Os sapatos são novos.
ondina: O meu pai saiu para comprar pão. Enterrei um caixão vazio, com o fato dele lá dentro. Pesava tão pouco.
ondina: E ontem o banco telefona-me. "O seu pai esteve cá, menina." Às sete e doze da manhã. O banco abre às oito.
+N1 Sete e doze :: O dinheiro foi levantado às 07h12. O banco só abre às oito.
? "Posso ver a assinatura?" -> d ; f:viuass obs+1
? "Quem é que fica com o dinheiro?" -> d ; f:viudin neg+1
? Oferecer-lhe um lenço e esperar -> d ; f:lenco int+1 am.ondina+2
: d cena banco tar t3
[viuass q=L] n: A assinatura é perfeita. Demasiado. Nenhuma linha treme, nenhuma acelera. Parece desenhada por cima de outra.
[viuass q=O] n: A assinatura treme. Não é pressa nem medo: é a mão de alguém doente, apoiada numa cama.
[viuass q=V] n: A assinatura é rápida e tem um risco por baixo, com força. Quem assinou estava bem-disposto.
[viuass q=P] n: A assinatura está certa, mas a data não: "01 JAN 27", com três letras. Os bancos não escrevem assim. As esquadras escrevem.
[viuass q=L] +L1 Assinatura desenhada :: A assinatura foi copiada por cima de outra. Só quem tem um original pode fazer isso.
[viuass q=O] +O1 Assinatura que treme :: Quem assinou está doente ou muito fraco. Mas a letra é mesmo de Valdemar.
[viuass q=V] +V1 Assinatura alegre :: Valdemar assinou ele próprio, à pressa e bem-disposto.
[viuass q=P] +P1 Data de polícia :: A data do levantamento está escrita como nos relatórios da Esquadra.
[viudin] ondina: Ninguém. Enquanto não houver corpo, o Dr. Lemba guarda tudo. Se o pai for dado como morto, sou eu. Se estiver vivo, é dele.
[viudin] +N2 Ninguém pode tocar :: Enquanto houver dúvida, o Dr. Lemba guarda os 850 milhões.
[lenco] n: Ela aceita o lenço e não o usa. Dobra-o muito bem dobrado. "É a primeira pessoa que não me pergunta pelo dinheiro."
[lenco] ondina: Então eu digo-lhe uma coisa que não disse à polícia. Na véspera, o pai abraçou-me duas vezes. Ele nunca abraçava duas vezes.
[lenco] +N3 Dois abraços :: Na véspera de desaparecer, Valdemar despediu-se da filha sem lho dizer.
ondina: Não confie em ninguém que lhe diga que tem a certeza. Nem em mim.
-> p1
: p1 par mans noi t4
n: Nesse momento, do outro lado da cidade.
h1: Ele já sabe?
n: O outro não responde. Roda o anel no dedo. Uma volta. Duas.
h2: Ainda não. Mas o Kalunga voltou a falar.
h1: Então alguém vai ter de se calar outra vez.
-> dir1
: dir1 dir
-> hub

= 2|Três versões
: hub livre 3|Há cinco portas e só tem tempo para três. Escolha bem
> imob lemba|O escritório do Dr. Lemba|lem
> hosp enf|A enfermeira que assinou um papel|hos
> pol laura|A inspetora que fechou o caso|pol
> porto pesc|O pescador que viu um barco|por
> obra paulo|Os quatrocentos sem salário|obr
-> dir2

: lem cena gab t2
lemba: Sente-se. Perdi um amigo há três anos e um cliente há um dia. Já viu alguém perder a mesma pessoa duas vezes?
lemba: Tenho de atender uma chamada. Dois minutos. Não mexa em nada.
-> lemb
: lemb busca gab 2 t4|Ele volta já. Só tem tempo para ver duas coisas
@ quadro -96 84 -286|O quadro torto
[q=L] n: Atrás do quadro há um cofre aberto. Lá dentro, um contrato antigo de Valdemar e uma folha de papel vegetal, toda riscada por cima da assinatura.
[q=L] +L2 Papel vegetal :: No cofre do Dr. Lemba há papel vegetal com a assinatura de Valdemar copiada muitas vezes.
[!q=L] n: Atrás do quadro há um testamento. O Dr. Lemba não recebe um cêntimo, aconteça o que acontecer. Nem ele parece saber disso.
[!q=L] +N4 O testamento :: O Dr. Lemba não está no testamento. Se Valdemar for dado como morto, perde o cargo.
@ agenda 34 30 -144|A agenda em cima da mesa
[q=L] n: Terça-feira: "07h00, Banco, entrar pela garagem." A letra é pequena e certinha.
[q=L] +L3 Entrar pela garagem :: Na agenda do Dr. Lemba: terça, sete da manhã, entrar no Banco pela garagem.
[q=O] n: Na semana passada: "Ondina pediu outra vez para NÃO procurar. Porquê?" O "não" está sublinhado três vezes.
[q=O] +O2 "Não procurar" :: Ondina pediu ao advogado, várias vezes, para não procurar o pai.
[q=V] n: Sexta-feira: só duas letras, "V. K.", e uma hora. As letras foram riscadas com tanta força que furaram o papel.
[q=V] +V2 Sexta-feira, V. K. :: O advogado tem um encontro marcado com alguém de iniciais V. K.
[q=P] n: No dia um de cada mês, há três anos: "Insp. L., envelope." Não diz o que vai lá dentro. Não precisa.
[q=P] +P2 O envelope do dia um :: Há três anos que o advogado entrega um envelope por mês à inspetora.
@ chavena -48 30 -138|A chávena de café
n: Ainda está quente. Mas quando entrou, não havia café nenhum. Alguém entrou e saiu, e nem você nem o advogado deram por isso.
+N5 O café :: Alguém serviu um café no escritório do Dr. Lemba sem ninguém o ver.
@ cesto 92 10 -150|O cesto dos papéis
[f=O] n: Uma fatura de sapatos de mulher, paga em dinheiro. Trezentos mil kwanzas. Uma filha de luto, a comprar sapatos.
[f=O] +O9 Sapatos novos :: Ondina gastou trezentos mil em sapatos na semana do levantamento.
[f=V] n: Um folheto de uma ilha, com uma casa marcada a caneta. "Ele ia gostar", escreveu alguém.
[f=V] +V9 A casa na ilha :: Alguém escolheu uma casa numa ilha "para ele".
[f=P] n: Um cartão da inspetora, rasgado ao meio. Nas costas, um número de conta.
[f=P] +P9 Cartão rasgado :: O advogado tinha um número de conta escrito num cartão da inspetora.
[f=L] n: Dezenas de folhas com o mesmo nome escrito: "Lemba, Lemba, Lemba." Um homem a treinar a própria assinatura?
[f=L] +L9 A treinar letras :: O Dr. Lemba passa o tempo a treinar assinaturas.
-> lemc
: lemc cena gab t2
lemba: Encontrou o que procurava? Não se ofenda. Eu também mexia.
[c:L2 ou c:L3 ou c:P2] lemba: Vou ser direto. Vinte milhões, e esta conversa não aconteceu.
[!c:L2 !c:L3 !c:P2] lemba: Se encontrar o Valdemar, diga-lhe que ainda tenho o guarda-chuva dele. É só isto que eu queria dizer a alguém.
-> hubv

: hos cena hosp noi t3
enf: Sei porque veio. Há três anos perguntaram-me o mesmo, e no dia seguinte mudaram-me para o turno da noite.
[q=O] enf: No quarto doze há um senhor sem nome. Não se lembra de quem é. Todas as terças vem uma mulher de preto dar-lhe sopa.
[q=O] +O3 O senhor do quarto doze :: Há um doente sem nome no Hospital. Uma mulher de preto visita-o às terças.
[q=L] enf: O papel do óbito chegou-me já assinado. Quem o trouxe foi um senhor de pasta, muito educado. Disse que era só carimbar.
[q=L] +L4 O papel já assinado :: O papel da morte de Valdemar foi trazido pelo advogado, já assinado.
[q=V] enf: O médico que assinou o óbito emigrou nessa semana. Comprou uma casa com piscina. Mandou-nos um postal. Tão feliz, o doutor.
[q=V] +V3 O médico do postal :: O médico que declarou a morte ficou rico nessa semana.
[q=P] enf: Entrou aqui um corpo, sim. Sem nome, afogado, com um relógio bom. Na manhã seguinte veio a polícia buscá-lo. E o livro também.
[q=P] +P3 O livro levado :: A polícia levou do Hospital um corpo sem nome e a página que falava dele.
? "Porque é que me conta isto a mim?" -> hos2 ; int+1 am.enf+2
? "Posso ver o arquivo?" -> hosb
: hos2 cena hosp noi t2
enf: Porque o meu turno acaba às seis, e eu gostava, uma vez, de sair daqui leve.
-> hubv
: hosb busca arq 2 t3|O arquivo está às escuras. Dá para abrir duas gavetas
@ livro -40 32 -140|O livro de visitas
[q=O] n: "O. K.", todas as terças, às dezanove. Na coluna do parentesco, a caneta hesitou e depois escreveu: "ninguém".
[q=O] +O4 "Ninguém" :: O. K. visita um doente todas as terças e escreve que não lhe é nada.
[!q=O] n: Páginas e páginas de nomes. Numa delas, alguém arrancou um canto com muito cuidado.
@ gaveta 60 44 -230|A gaveta fechada à chave
[f=P] n: Um relatório com o carimbo da inspetora: "Não incomodar mais a família." Pode ser respeito. Pode ser outra coisa.
[f=P] +P8 "Não incomodar" :: A inspetora mandou o Hospital não falar mais com a família.
[f=L] n: Um recibo passado pelo Dr. Lemba: duas camas pagas, um ano inteiro. Não diz para quem.
[f=L] +L8 Duas camas :: O advogado pagou duas camas do Hospital durante um ano.
[f=O] n: Um frasco de calmantes em nome de Ondina. Doses fortes. Há três anos.
[f=O] +O8 Calmantes :: Ondina levantou calmantes fortes na semana em que o pai desapareceu.
[f=V] n: Um exame de Valdemar, feito em segredo. Coração perfeito. "Vou viver até aos cem", escreveu ele à margem.
[f=V] +V8 Até aos cem :: Valdemar fez um exame secreto antes de desaparecer. Estava ótimo.
@ rato 96 8 -130|Um barulho no canto
n: É o gato da enfermaria. Fica a olhar para trás de si. Quando se vira, a porta está a fechar-se devagar.
! f:seguido
-> hubv

: pol cena esq t2
laura: Caso fechado. Homem rico, dívidas escondidas, mar. Eu não faço as histórias, só as arquivo.
[q=P] laura: E quem é que vai ao banco às sete e doze da manhã? Só um morto com pressa.
[q=P] +P4 Ela sabia a hora :: A inspetora falou das 07h12. Ninguém lhe tinha dito a hora.
[!q=P] laura: Mas já que veio: dizem que a conta mexeu. A que horas foi?
[q=L] laura: Quem me pediu para fechar isto em dois dias foi o advogado. Em dois dias eu nem encontro as chaves de casa.
[q=L] +L5 Dois dias :: Foi o Dr. Lemba que pediu para fechar o caso em dois dias.
[q=O] laura: Quem retirou o pedido de busca foi a filha. Pensei que era dor. As pessoas têm muitas maneiras de desistir.
[q=O] +O5 Busca cancelada :: Ondina mandou parar as buscas do próprio pai.
[q=V] laura: Há uma imagem do Aeroporto, dois dias depois. Um homem de chapéu, a comer um gelado. Não provei que era ele. Mas comia o gelado como quem ganhou.
[q=V] +V4 O homem do gelado :: Dois dias depois de "morrer", alguém igual a Valdemar foi filmado no Aeroporto, a comer um gelado.
? "A senhora dorme bem, inspetora?" -> pol2 ; cor+1 f:provoc
? "Empresta-me a pasta do processo?" -> pol2 ; neg+1 f:pasta
: pol2 cena esq t3
[provoc q=P] n: Ela sorri só com metade da boca. Depois fecha a gaveta com o joelho, devagar, como quem fecha a porta a um cão.
[provoc !q=P] laura: Não. E foi por causa deste. Assinei um papel porque o chefe tinha pressa. É assim que se começa.
[pasta f=O] n: Na pasta há uma fotografia de Ondina no dia do funeral. Está a olhar para o relógio.
[pasta f=O] +O7 A olhar para o relógio :: No funeral do pai, Ondina estava a olhar para as horas.
[pasta f=L] n: Na pasta há três versões do depoimento do advogado. Mudou a hora em todas.
[pasta f=L] +L7 Três depoimentos :: O Dr. Lemba mudou a hora três vezes quando falou com a polícia.
[pasta f=V] n: Na pasta, um seguro de vida feito um mês antes. Muito dinheiro. Muito cedo.
[pasta f=V] +V7 O seguro de vida :: Valdemar fez um seguro de vida um mês antes.
[pasta f=P] n: Na pasta faltam seis páginas. "As traças", diz ela. As traças têm tesoura.
[pasta f=P] +P7 Seis páginas :: Faltam seis páginas no processo da inspetora.
-> hubv

: por cena porto noi chu t3
pesc: O mar devolve tudo, {meu filho/minha filha}. Menos o que não quer que se saiba.
[q=L] pesc: Há um homem que dorme no barco azul. Não fala com ninguém. Quando troveja, diz sempre a mesma coisa: "O Lemba não, o Lemba não."
[q=L] +L6 O homem do barco azul :: Um homem escondido no porto tem medo do Dr. Lemba.
[q=O] pesc: Uma menina de preto compra-me medicamentos que vêm de fora. Paga bem. Chora no regresso, nunca na ida.
[q=O] +O6 Remédios pelo mar :: Uma mulher de preto compra medicamentos em segredo no porto.
[q=V] pesc: Está ali um barco rápido, pago até sexta. Quem pagou deixou-me uma gorjeta e um conselho: "Nunca morra pobre, mestre."
[q=V] +V5 O barco de sexta :: Alguém pagou um barco rápido para sexta-feira e riu-se da morte.
[q=P] pesc: Há três anos achei um relógio na areia, com um nome gravado. Entreguei-o à inspetora, na mão. Nunca ninguém mo agradeceu.
[q=P] +P5 O relógio entregue :: O pescador entregou o relógio de Valdemar à inspetora. Não está em nenhum relatório.
n: Ao longe, uns faróis acendem-se. Apagam-se. Não há estrada daquele lado.
! f:seguido
-> hubv

: obr cena armaz tar t2
paulo: Éramos quatrocentos. Três meses sem salário. O meu mais novo fez anos sem bolo. Não me venha falar de milhões.
[q=L] paulo: O patrão mostrou-me os papéis: ele pagou. O dinheiro saiu da conta dele e foi para o advogado. E do advogado não saiu.
[q=L] +L4b Os salários :: Valdemar pagou os salários ao Dr. Lemba. Os trabalhadores nunca os viram.
[q=O] paulo: Mas olhe: há dois anos que aparece um envelope debaixo da minha porta, todos os meses. Cheira a hospital.
[q=O] +O5b Envelope com cheiro a hospital :: Alguém paga em segredo aos trabalhadores. Os envelopes cheiram a hospital.
[q=V] paulo: Uma semana antes, o patrão vendeu as máquinas todas. Despediu-se de mim com um relógio. Eu achei que era amizade.
[q=V] +V6 Vendeu tudo antes :: Uma semana antes de desaparecer, Valdemar vendeu as máquinas às escondidas.
[q=P] paulo: Fomos à polícia. Vinte homens. Saímos de lá com a boca fechada e um polícia à porta de casa durante um mês.
[q=P] +P6 Um mês à porta :: A polícia assustou os trabalhadores para eles não perguntarem por Valdemar.
? Deixar-lhe dinheiro para o bolo -> obr2 ; kz-50000 f:bolo am.paulo+4 int+1
? "Se eu encontrar o dinheiro, é vosso." -> obr2 ; f:promessa am.paulo+2
? "Lamento. Tenho de ir." -> hubv ; f:seco
: obr2 cena armaz tar t1
[bolo] paulo: Não aceito esmolas. Aceito um convite: domingo, na minha casa. Venha comer do bolo.
[promessa] paulo: Já ouvi essa. Mas disse-a a olhar para mim. Vou guardá-la.
-> hubv
: hubv volta hub

: dir2 dir
-> n1

= 3|A chamada que não devia
: n1 sms t4
d: Número desconhecido
m: Três portas, três perguntas. Está a ir bem.
m: Já pensou porque é que o Kalunga escolheu logo a si?
m: Pergunte-lhe onde estava ele na noite em que o Valdemar desapareceu.
? Ligar já ao Kalunga e perguntar -> n2a ; cor+1 f:perg
? Não dizer nada ao Kalunga e ficar atento -> n2b ; obs+1 f:calei
: n2a tel t4
k{long silence, then flat}: Quem lhe disse isso? | Não. Não me diga. Ainda estou ao telefone.
k{guarded, truth half hidden}: Nessa noite eu estava com ele. | Fui a última pessoa a vê-lo.
+K1 A última pessoa :: Kalunga foi a última pessoa a ver Valdemar.
[m=i] k{hurried, protective}: Oiça. Faça barulho. Fale alto do caso em todo o lado. | É mais seguro para si do que o silêncio.
[m=l] k{too smooth, selling}: E já agora: se encontrar um número de conta, | diga-me a mim primeiro. Só a mim.
[m=c] k{ashamed, hoarse}: Um dia conto-lhe. | Hoje ainda não consigo dizer aquilo em voz alta.
-> x1
: n2b cena sala noi t4
n: Em casa. Não acendeu a luz. Ainda bem.
n: Em cima da mesa está uma fotografia que não é sua: Valdemar e Kalunga, abraçados, numa festa. Nas costas, a data do desaparecimento.
+K1 A última pessoa :: Kalunga estava com Valdemar na noite em que ele desapareceu.
[m=i] n: E por baixo, com a letra do Kalunga: "Se alguma coisa correr mal, a culpa é minha."
[m=l] n: E por baixo, com a letra do Kalunga: "Metade para cada um."
[m=c] n: E por baixo, com a letra do Kalunga: "Perdoa-me."
n: Alguém entrou em sua casa para a deixar ali.
-> x1

: x1 cruza
div -> xd
pres -> xp
det -> xt
emp -> xe
par -> xa
tudo -> xn
: xd cena rest noi t3
n: O Kota Cifrão está sentado na sua mesa. Não na mesa ao lado. Na sua.
h2: Não venho pela dívida. Hoje não. Venho porque mexeste numa coisa que me pertence.
h2: Uma parte do dinheiro que emprestei à cidade saiu daqueles oitocentos e cinquenta. A tua dívida, por exemplo.
+N6 O dinheiro que lhe emprestaram :: O dinheiro que deve ao Kota Cifrão veio da fortuna de Valdemar.
? "Então não lhe devo a si. Devo a um morto." -> x2 ; cor+1 f:cifriu
? "Quem lhe deu esse dinheiro?" -> xd2 ; neg+1
: xd2 cena rest noi t3
[q=L] h2: Um homem de pasta, muito educado. Pagava sempre adiantado.
[q=O] h2: Ninguém mo deu. Foi a filha que mo pediu de volta. Estranho, não? Como é que ela sabia?
[q=V] h2: O próprio. A rir. Três dias antes de morrer.
[q=P] h2: Alguém com farda. E quando me fazem essa pergunta, eu esqueço-me sempre do resto.
[q=L] +LX Um homem de pasta :: Cifrão recebeu dinheiro de Valdemar das mãos de um homem de pasta.
[q=O] +OX A filha sabia :: Ondina sabia que Cifrão tinha dinheiro do pai.
[q=V] +VX A rir :: Valdemar entregou dinheiro a Cifrão, a rir, três dias antes de desaparecer.
[q=P] +PX Alguém com farda :: Cifrão recebeu dinheiro de Valdemar de alguém com farda.
-> x2
: xp cena gab noi t3
n: No seu gabinete, uma pasta que não pediu. Dentro, um contrato do Estado com a empresa de Valdemar. Assinado três meses depois de ele morrer.
[q=L] n: O advogado da empresa: Faustino Lemba.
[q=O] n: O pagamento foi devolvido por uma mulher. Assinou só "a filha".
[q=V] n: O contacto de urgência é um número no estrangeiro. Atende uma gravação: "Estou na praia."
[q=P] n: A segurança do contrato foi aprovada por uma inspetora que nunca trabalhou em contratos.
[q=L] +LX O contrato do morto :: O Dr. Lemba assinou contratos com o Estado em nome de um morto.
[q=O] +OX Dinheiro devolvido :: Ondina devolveu dinheiro ao Estado, em segredo.
[q=V] +VX "Estou na praia" :: O contacto da empresa do morto é um número no estrangeiro.
[q=P] +PX Aprovado pela inspetora :: A inspetora Laura aprovou um contrato da empresa do morto.
? Mandar abrir um inquérito -> x2 ; lid+1 rep+2 f:inquer
? Guardar a pasta na sua gaveta -> x2 ; obs+1 f:gaveta
: xt cena arq noi t3
n: Como detetive, reconhece logo: esta fotografia do processo foi tirada com a luz da manhã. O relatório diz que foi de noite.
[q=L] n: No vidro do carro, refletido, está um homem com uma pasta debaixo do braço.
[q=O] n: No banco de trás há uma manta de hospital.
[q=V] n: No chão, ao lado do carro, não há uma única pegada de luta. Só as de um homem a andar com calma.
[q=P] n: Quem segura a fita da polícia já lá estava antes de a fita ser posta.
[q=L] +LX O reflexo :: Na foto do processo vê-se o reflexo de um homem com uma pasta.
[q=O] +OX A manta :: No carro de Valdemar havia uma manta de hospital.
[q=V] +VX Passos calmos :: Valdemar saiu do carro a andar com calma.
[q=P] +PX Antes da fita :: A polícia chegou ao local antes de ser chamada.
-> x2
: xe cena gab tar t3
n: Chega uma fatura à sua empresa. Quarenta milhões. De uma firma que fechou há três anos: a de Valdemar.
[q=L] n: O número para pagar é de um escritório de advogados.
[q=O] n: A morada é a de uma farmácia ao lado do Hospital.
[q=V] n: No fundo, uma linha: "Com os cumprimentos do fundador." Um morto com sentido de humor.
[q=P] n: O papel é oficial, com a margem azul da polícia cortada à tesoura.
[q=L] +LX A conta do escritório :: Cobram em nome de Valdemar para a conta de um escritório de advogados.
[q=O] +OX A farmácia :: Cobram em nome de Valdemar para pagar uma farmácia.
[q=V] +VX O fundador :: Alguém assina faturas como "o fundador". É o humor de Valdemar.
[q=P] +PX A margem azul :: A fatura falsa foi feita em papel da polícia.
? Pagar um milhão e seguir o rasto do dinheiro -> x2 ; kz-1000000 f:rasto obs+1
? Rasgar a fatura -> x2 ; cor+1
: xa cena sala noi t2
n: {par} está à sua espera, com a comida a arrefecer. "Há três dias que só falas nesse homem."
n: "Hoje ligaram para cá. Uma voz simpática. Sabia o meu nome."
[q=L] n: "Disse que era advogado. Que tu estavas em perigo, e que eu te devia fazer parar."
[q=O] n: "Era uma mulher. Chorava. Disse: diga-lhe que às vezes não encontrar é um favor."
[q=V] n: "Um homem, bem-disposto. Perguntou se éramos felizes. Disse que ele já tinha sido."
[q=P] n: "Disse a nossa morada completa. Como quem a lê num papel."
[q=L] +LX O advogado ligou para casa :: O Dr. Lemba ligou para sua casa para o fazer parar.
[q=O] +OX Uma mulher a chorar :: Uma mulher ligou para sua casa: "Às vezes não encontrar é um favor."
[q=V] +VX Uma voz bem-disposta :: Um homem bem-disposto ligou para sua casa a falar de felicidade.
[q=P] +PX A morada completa :: Quem ligou para sua casa tinha a sua ficha à frente.
? Prometer que acaba hoje -> x2 ; f:promcasa int+1
? Contar tudo, desde o princípio -> x2 ; f:contou am.casa+3 int+1
: xn cena rua noi t3
jojo: Chefe, entre. Não é para ir a lado nenhum. É para falar com os vidros fechados.
jojo: Eu levei o Valdemar nessa noite. Ele ia com o Kalunga. Iam a discutir. Nunca contei a ninguém.
[q=L] jojo: O Valdemar dizia: "Foi o meu próprio advogado, Kalunga. O meu próprio advogado."
[q=O] jojo: O Valdemar mal falava. Esquecia-se das palavras. Chamou-me pelo nome do irmão. Ele não estava bem, chefe.
[q=V] jojo: O Valdemar deu-me uma gorjeta de um milhão. Disse: "Amanhã vais ouvir que morri. Não chores muito."
[q=P] jojo: Atrás de nós vinha um carro da polícia. De luzes apagadas. Até ao mar.
[q=L] +LX "O meu próprio advogado" :: Jojó ouviu Valdemar acusar o próprio advogado.
[q=O] +OX Ele não estava bem :: Jojó viu Valdemar confuso e doente na última noite.
[q=V] +VX "Não chores muito" :: Valdemar avisou Jojó de que ia ouvir dizer que morrera.
[q=P] +PX O carro atrás :: Um carro da polícia seguiu Valdemar até ao mar, de luzes apagadas.
-> x2
: x2 par arq noi t4
n: A essa hora, numa sala sem janelas.
h1: São treze lugares. Porque é que essa cadeira está sempre vazia?
n: O outro arruma uma chávena no pires. Não faz barulho nenhum.
h2: Não está vazia. Vocês é que nunca olham para quem serve o café.
+N7 A cadeira que não está vazia :: Alguém importante passa despercebido nas reuniões.
-> fg
: fg foge t5|Há dois carros atrás de si. Não pare!
bom: Conseguiu. Perdeu-os no beco do mercado. Ficou só com o barulho do seu coração.
mau: Batem-lhe no carro e vão-se embora. Não o queriam apanhar. Queriam que soubesse que podiam.
-> jg

: jg jog perito|Peça ajuda a outro jogador: ele vê um papel que só ele pode ver
q: Uma autópsia, uma carta e um recibo. Dois dos três são falsos. Em qual dos papéis confia?
o: Na autópsia: está mal escrita, e ninguém falsifica com erros
o: Na carta: fala de um abraço, e isso não se inventa
o: No recibo: tem uma nódoa de café
? Seguir sem ajuda de ninguém -> esp1 ; obs+1
-> esp1
: esp1 esp 3
-> r1

= 4|Quatro cadeiras e um telefone
: r1 tel t3
[j0 ou j1 ou j2] k{curious, pleased}: Então pediu ajuda. | Faz bem. Eu levei vinte anos a aprender isso.
k{resolved, quiet}: Marquei uma mesa para hoje. Convidei-os a todos. | Nenhum sabe dos outros.
k{instructing, intense}: Cada um vai mentir uma vez. | Não discuta. Ponha a prova em cima da mesa e cale-se.
-> r2
: r2 rua rest lemba|Entre no Restaurante da Tia. Estão todos à sua espera
: r3 cena mesa noi t4
n: Quatro cadeiras. O advogado, a filha, a inspetora. E um telefone no meio da mesa, ligado, com a respiração do Kalunga.
lemba: Uma filha, um advogado e uma polícia. Parece o princípio de uma anedota.
ondina: O meu pai ria-se das suas anedotas, doutor. Foi o pior defeito dele.
-> pv1
: pv1 prova t4|Alguém nesta mesa acabou de mentir. Que prova mostra?
[q=L] lemba: Não vejo uma assinatura do Valdemar há três anos. Juro-lhe.
[q=O] ondina: Procurei o meu pai todos os dias. Todos.
[q=V] lemba: O Valdemar morreu. Chorei-o como a um irmão. Quem diz o contrário quer dinheiro.
[q=P] laura: Nunca apareceu nada do homem. Nem um botão. Está no relatório.
certo -> pv1s
errado -> pv1n
: pv1s cena mesa noi t5
n: A prova fica em cima da mesa. Durante cinco segundos, ninguém toca nos copos.
[q=L] lemba: Isso... isso é trabalho. Os advogados copiam coisas.
[q=O] ondina: Por favor. Aqui não. À frente dela não.
[q=V] lemba: Ele disse que ninguém ia perceber. Ele disse-me que...
[q=P] laura: Cuidado com o próximo papel que tirar do bolso. É um conselho de amiga.
! f:pv1 conf+1 obs+1
-> acusa
: pv1n cena mesa noi t4
n: Olham para a prova, e depois uns para os outros. Alguém respira de alívio. Não conseguiu ver quem.
[f=L mostrouf] lemba: Lá porque uma coisa parece minha, não quer dizer que eu seja culpado.
[f=O mostrouf] ondina: Comprei, sim. Os velhos tinham buracos, e eu tinha vergonha de chorar com os pés molhados.
[f=V mostrouf] ondina: O meu pai gostava de sonhar com coisas. Sonhar não é fugir.
[f=P mostrouf] laura: As pessoas desconfiam sempre da farda. Às vezes têm razão. Hoje não sei se têm.
[!mostrouf] n: Não provava nada. E agora todos à mesa sabem o que você sabe.
-> acusa
: acusa cena mesa noi t5
n: Pelo telefone, o Kalunga não diz nada. É a sua vez.
? Foi o Dr. Lemba -> ver ; f:aL
? Foi Ondina, a filha -> ver ; f:aO
? Foi a inspetora Laura -> ver ; f:aP
? Foi o próprio Valdemar. Está vivo e ri-se de nós -> ver ; f:aV
: ver cena mesa noi t5
[q=L aL] n: O Dr. Lemba pousa o guardanapo. Pela primeira vez, as mãos dele não sabem para onde ir.
[q=L aL] lemba: Eu só queria ser sócio uma vez. Trinta anos a assinar por baixo. Trinta anos.
[q=O aO] ondina: Ele não se lembra de mim. Acorda e pergunta quem é a senhora de preto. Se soubessem que está vivo, tiravam-lhe tudo. E eu perdia-o outra vez.
[q=V aV] n: O telefone do Dr. Lemba toca em cima da mesa. No ecrã: "V. K." Ninguém respira. Atende você.
[q=V aV] valdemar: Então? Já me choraram que chegue?
[q=P aP] laura: O mar já o tinha matado quando eu o encontrei. Eu só guardei o relógio. E a assinatura. E os outros três anos.
[q=L aV] n: Ninguém responde. Como se acusa uma cadeira vazia? Lemba serve-se de vinho. "Deixe os mortos em paz", diz ele. E sorri para dentro do copo.
[q=L !aL !aV] n: A pessoa que acusou levanta-se e sai sem dizer nada. Lemba serve-se de vinho. "Coitada", diz Lemba. E sorri para dentro do copo.
[q=O !aO] n: Ondina fecha os olhos, aliviada, e odeia-se por isso. Quando os abre, está a olhar para si. E você percebe. Tarde.
[q=V !aV] n: No meio da confusão, o telefone do advogado toca. "V. K.", lê você. Ele apaga o ecrã. Já viu.
[q=P !aP] n: A inspetora põe as algemas na mesa, a brincar com elas. "Muito bem", diz. "Eu trato da papelada." Foi aí que percebeu quem tinha tratado da outra.
[q=L aL ou q=O aO ou q=V aV ou q=P aP] ! f:acertou rep+3 obs+1 conf+2
[q=L !aL ou q=O !aO ou q=V !aV ou q=P !aP] ! f:errou rep-2 mem+1
-> p3
: p3 par gab noi t3
n: Nesse momento, alguém faz uma chamada curta.
h1: Abriram o caso.
h2: E o Kalunga?
h1: Estava a ouvir. Pelo telefone. Chorava, acho eu.
n: O outro desliga sem se despedir. Depois, sozinho, tira o chapéu.
-> dir3
: dir3 dir
-> f0

= 5|O preço
: f0 tel t4
[errou] k{urgent, not blaming}: Enganou-se. Não há tempo para vergonha. | Ainda dá, se correr.
[acertou] k{fierce pride, urgent}: Acertou. | Agora vem a parte que custa.
[q=L] k{urgent, breathless}: O Valdemar está vivo. Dorme num barco azul, no porto. | E o Lemba já vai a caminho.
[q=O] k{soft, pained}: O Valdemar está no Hospital. Quarto doze. | Não bata à porta com força.
[q=V] k{bitter laugh}: O Valdemar está no Aeroporto. Com um gelado na mão. | Apanhe-me esse palhaço.
[q=P] k{broken, slow}: O Valdemar está debaixo do cimento do estaleiro. | Há três anos que eu lhe ligava para um número que já não existia.
[q=L] -> gL
[q=O] -> gO
[q=V] -> gV
[q=P] -> gP

: gL rua porto|Chegue ao barco azul, no Porto, antes do Dr. Lemba
: hL cena porto noi chu t5
[errou] n: O advogado chegou primeiro. Está de joelhos no cais, a falar com um barco. Não grita. Pede.
[acertou] n: O barco azul balança. Lá dentro, um homem magro segura um remo como se fosse uma espada.
valdemar: O dinheiro não é meu. É dos quatrocentos. Assinei papéis que não li, porque quem mos dava era meu amigo.
valdemar: Se eu voltar, sento-me ao lado dele no tribunal. Se eu for, a minha filha continua a pôr flores num caixão vazio.
? Convencê-lo a voltar e contar tudo -> zL1 ; cor+1 rep+4
? Deixá-lo partir e dizer a verdade só a Ondina -> zL2 ; int+1
? Aceitar o dinheiro do Dr. Lemba e não ter visto nada -> zL3 ; kz+25000000 rep-6 conf-3 am.ondina-4
: zL1 cena trib t3
ondina: Três anos, pai. Três anos.
n: Ele não pede desculpa. Abraça-a. E depois abraça-a outra vez.
n: O Dr. Lemba é levado pela porta do lado. Quatrocentos homens recebem. Valdemar também vai responder, mas vai de mão dada.
! nt:volta f:fim1
-> k0
: zL2 cena porto noi t2
n: O barco apaga as luzes. Ondina chega tarde de mais, ou mesmo a tempo: lá longe, ele acende a lanterna uma vez. Depois outra.
ondina: Dois. Como os abraços.
! f:fim2
-> k0
: zL3 cena gab noi t4
n: O Dr. Lemba brinda consigo. "Somos parecidos", diz. É isso que custa a engolir.
n: Na manhã seguinte, Ondina passa por si na rua. Não pergunta nada. Já sabe.
! f:fim3
-> k0

: gO rua hosp enf|Vá ao quarto doze, no Hospital
: hO cena hosp noi t3
n: Ondina já lá está. Dá sopa ao pai, colher a colher. Ele sorri-lhe como se sorri a uma desconhecida simpática.
valdemar: A senhora é muito boa para mim. Tem filhos? Eu gostava de ter tido uma filha.
ondina: Está a ver? Não sou uma ladra. Levantei quarenta milhões para o tratamento, e pus-lhe a caneta na mão. Ele assinou a rir.
ondina: Se o Lemba souber que ele está vivo e assim, fica com tudo, legalmente. Diga-me o que faria. Diga-me a sério.
? Ajudá-la a esconder o pai, para sempre -> zO1 ; int+1 rep-1 am.ondina+4
? Levar o caso a um juiz e lutar às claras -> zO2 ; cor+1 rep+3
? Contar ao Dr. Lemba, por um bom preço -> zO3 ; kz+25000000 rep-6 conf-3 am.ondina-5
: zO1 cena hosp noi t2
n: O quarto doze fica vazio nessa noite. Num sítio que não vou escrever, um homem aprende o nome da filha todas as manhãs. E todas as manhãs gosta dele.
! f:fim1
-> k0
: zO2 cena trib t3
n: O juiz pergunta a Valdemar quem é aquela mulher. Ele demora. Olha para os sapatos novos.
valdemar: Não sei. Mas se ela se for embora, eu vou com ela.
n: O juiz tira os óculos. Não foi preciso mais nada.
! nt:juiz f:fim2
-> k0
: zO3 cena hosp noi t5
n: Vieram dois homens educados buscar o senhor do quarto doze. Ele disse-lhes adeus com a mão. Pensou que iam passear.
n: Na cadeira ficou um lenço, muito bem dobrado.
! f:fim3
-> k0

: gV rua aero|Apanhe Valdemar no Aeroporto
: hV cena aero tar t4
valdemar: Ah, apanhou-me! Sente-se. Quer um gelado? Passei três anos numa ilha a pensar: quem será que me descobre? Não estava à espera de uma pessoa tão séria.
valdemar: Não roubei ninguém. Fugi. De ser eu. Sabe o que é toda a gente gostar da sua carteira?
ondina: Pai?
n: O gelado cai. Ela seguiu-o até aqui. Ninguém no aeroporto inteiro faz barulho.
? Obrigá-lo a pagar aos quatrocentos e a pedir desculpa à filha -> zV1 ; cor+1 rep+4 am.ondina+3
? Deixar a decisão a Ondina -> zV2 ; int+2 am.ondina+2
? Apanhar o avião com ele. Há lugar para dois -> zV3 ; kz+25000000 rep-6 conf-2 am.ondina-3
: zV1 cena trib t3
n: Ele paga. Até ao último kwanza, em mão, um por um. São quatrocentas mãos. À número trezentos, já não está a sorrir. À número quatrocentos, chora.
paulo: Patrão. Domingo há bolo.
! nt:volta f:fim1
-> k0
: zV2 cena aero tar t4
ondina: Enterrei o seu fato. Escolhi a gravata. Falei com ela.
n: Dá-lhe uma bofetada. E depois um abraço. E depois vai-se embora, e é ele quem fica a olhar para o sítio onde ela estava.
! f:fim2
-> k0
: zV3 cena mans tar t2
n: Uma ilha, um mar parado, duas espreguiçadeiras. Ao terceiro dia, Valdemar deixa de contar anedotas. Ao quinto, percebe porque é que ele quis que o encontrassem.
n: Volta sozinho.
! f:fim3
-> k0

: gP rua obra paulo|Vá ao Estaleiro da Cidade Nova
: hP cena armaz noi chu t5
[errou] laura: Chega atrasado. Mas chega. Isso já é mais do que os outros.
[acertou] laura: Sabia que vinha. Não trago a arma. Estou cansada.
laura: Encontrei-o na praia. Já não respirava. Tinha o relógio, os documentos e uma carta para a filha. E eu tinha um filho doente e um salário de rir.
laura: Nunca entreguei a carta. Dos milhões, não me arrependo todos os dias. Da carta, sim.
? Prendê-la e entregar a carta a Ondina -> zP1 ; cor+1 rep+4 am.ondina+4
? Dar-lhe uma noite para se entregar sozinha -> zP2 ; int+2
? Dividir o dinheiro e queimar a carta -> zP3 ; kz+25000000 rep-7 conf-4 am.ondina-5
: zP1 cena banco tar t3
ondina: "Minha filha: se leres isto, é porque o mar estava pior do que eu pensava. Fui esconder o dinheiro dos trabalhadores. O pão fica para amanhã."
n: Ela lê outra vez a última linha. Depois ri-se, pela primeira vez em três anos, com a cara toda molhada.
! nt:carta f:fim1
-> k0
: zP2 cena esq tar t3
n: Às seis da manhã, a porta da Esquadra abre-se. Ela vem fardada, com o filho pela mão. Pousa em cima do balcão o distintivo, um relógio e uma carta.
n: O agente novo não sabe o que fazer. Então faz continência.
! nt:carta f:fim2
-> k0
: zP3 cena porto noi chu t5
n: A carta arde depressa. Só se conseguiu ler uma palavra, antes de o papel se enrolar: "pão".
! f:fim3
-> k0

: k0 dir
-> kf
: kf tel t4
k{tired, wanting to confess}: Há uma pergunta que ainda não fez. | Onde estava eu nessa noite?
[m=c] k{confession, breaking}: Ele pediu-me para o levar ao mar. Chovia. Eu disse que não, que tinha medo, e deixei-o ir sozinho. | Passei três anos a contar essa história com outro fim.
[m=l] k{naked honesty, self disgust}: Fui lá pedir-lhe metade. | Foi por isso que lhe pedi a si. Se fosse eu a encontrar o dinheiro, não o devolvia.
[m=i] k{remorseful, direct}: Fiz de si um isco. Há gente que me procura desde essa noite. Enquanto olhavam para si, | não olhavam para mim.
[desc] k{wry, humbled}: Perguntou-me no primeiro dia o que é que eu ganhava. | Era isto. Ganhava dizê-lo a alguém.
? "Obrigado por me dizer." -> kg ; f:perdoa conf+2 int+1
? "Devia ter-me dito no princípio." -> kg ; f:zanga mem+1
? "Não volte a ligar-me." -> kg ; f:corta conf-3
: kg tel t2
[perdoa] k{moved, barely audible}: Não sei o que se responde a isso. | Nunca mo tinham dito.
[zanga] k{accepting}: Devia. | Da próxima vez, digo. E se eu não disser, pergunte.
[corta] k{quiet dignity}: Está no seu direito. | Eu fico com o seu número. Não para ligar. Para saber que existe.
[fim3 !japago] k{icy calm}: Quanto aos vinte e cinco milhões: | gaste-os devagar. É a única coisa que eles lhe vão dar.
[!fim3 !japago] k{warm, offering}: Mandei-lhe uma coisa. Não é pagamento. | Os amigos não se pagam. Dividem-se as despesas.
[!fim3] ! kz+12000000
[promessa !fim3 !q=O ou promessa fim2 q=O] n: No estaleiro, quatrocentos homens recebem o que lhes deviam. Paulo Ngunza conta as notas, e depois conta-as outra vez, só pelo gosto.
-> esp2
: esp2 esp 20
-> ep

= 6|O que ficou
: ep cena rua tar t2
[bolo] n: É domingo. À porta de uma casa pequena há uma mesa comprida e um bolo torto. "Guardámos-lhe a fatia do meio", diz Paulo.
[bolo] paulo: O meu mais novo quer saber se é uma pessoa rica. Eu disse-lhe que não sei. Que é boa pessoa.
[!bolo fim1] ondina: Andei à sua procura. Não é por nada. Queria que alguém me visse com sapatos de outra cor.
[!bolo fim2] n: Chega um envelope sem remetente. Dentro, só um lenço muito bem dobrado. Por abrir, ainda quente do ferro.
[!bolo fim3] n: Na rua, uma mulher de preto para do outro lado da estrada. Olha para si. Tem os sapatos velhos outra vez.
[seco] n: Do estaleiro, ninguém lhe acena.
-> ep2
: ep2 par rest noi t4
n: No restaurante, já fechado, um homem limpa a última mesa. Encontra um nome riscado na madeira: o seu.
h1: Quer que tratemos disso, senhor?
n: Ele sacode o pano, dobra-o, e pousa uma chávena limpa no lugar onde você se sentou.
h2: Não. Gosto {dele/dela}. Repara nas coisas. Um dia vai reparar em mim.
-> fim
: fim fim Os 850 milhões
`;
// Pecas que o Director encaixa quando acha preciso: descanso, ternura, suspeita, adrenalina. t = tensao; se = condicoes
nbHist.soltas=String.raw`
: s1 cena rua tar t0 se=!visto
jojo: Chefe, conhece aquela do passageiro que entrou e disse "siga aquele carro"? Segui. Era o meu. Tinham-mo roubado.
n: Ri-se mais do que a anedota merecia. Há quanto tempo não se ria?
: s2 cena rua tar t1 se=am.ondina>0
ondina: Posso perguntar-lhe uma coisa sem importância? Qual é a sua comida preferida? Há três anos que só me fazem perguntas importantes.
? "Muamba de galinha, sem dúvida." -> ! ; am.ondina+1
? "A que estiver na mesa com companhia." -> ! ; am.ondina+2 int+1
: s3 sms t1 se=conf>1
d: Kota Kalunga
m: Já comeu?
m: Não é código. É só para saber.
: s4 par mans noi t4 se=seguido
n: Numa rua escura, um carro parado. O rádio dá o relato de um jogo antigo.
h1: Para onde é que {ele/ela} foi depois?
h2: Comprou pão. Cumprimentou a vizinha.
h1: Escreve isso. As pessoas que cumprimentam a vizinha são as mais difíceis.
: s5 sms t3 se=!seguido
d: Número desconhecido
m: Gostei da sua camisa.
m: A de ontem.
: s6 par porto noi t3
n: No mar, de noite, alguém deixa cair uma caixa pela borda do barco. Não afunda. O homem suspira e empurra-a com o remo.
h1: O mar não a quer.
h2: Então vai ter de ser alguém em terra a guardá-la.
: s7 cena esq t2 se=desc
laura: Um conselho, e não o escreva. Quando o Kalunga se cala, não é porque não sabe. É porque está a decidir quanto é que você aguenta.
: s8 cena rua noi t1 se=mem>0
n: Passa pela porta do Banco. Está fechado. No degrau, alguém deixou uma flor e um pão.
`;
// Como o Kalunga abre uma chamada, conforme onde o jogador esta e o que ja viveram. Cada linha tem a sua gravacao.
nbHist.aberturas=String.raw`
[casa] k{soft, intimate, almost fond}: Está em casa. | Aproveite este minuto, que depois de me ouvir a sala já não é a mesma.
[dir] k{amused, commanding}: Vai a conduzir. Encoste. | O que lhe vou dizer não se ouve a mudar de mudança.
[festa] k{smiling over the music}: Ouço música. Afaste-se das colunas | e não olhe para trás, que as pessoas reparam.
[fora] k{impressed, distant}: Longe de Luanda, hã? | Há conversas que até se dizem melhor com um mar no meio.
[pres] k{low, respectful irony}: Presidente. Mande sair quem está na sala. | Incluindo os de confiança. Sobretudo esses.
[det] k{colleague to colleague}: Detetive. | Hoje não trago uma resposta. Trago uma pergunta que ninguém quis fazer.
[div] k{sympathetic, sly}: Sei quanto deve ao Cifrão. Toda a gente sabe. | O que ninguém sabe é de onde veio o dinheiro dele.
[emp] k{businesslike, teasing}: Como vai a empresa? Não responda. | Quem responde depressa a essa pergunta está a mentir.
[rico] k{dry, warning}: Já não precisa de dinheiro. | É por isso que lhe ligo. Os que precisam não me ouvem até ao fim.
[noite] k{late-night hush}: Também não dorme. | Ainda bem. As verdades só têm coragem a esta hora.
[pobre] k{gentle, direct}: Ouvi dizer que o mês está comprido. | Não lhe ofereço trabalho. Ofereço-lhe uma história, e às vezes vale mais.
[] k{mysterious, unhurried}: Não diga o meu nome alto. | Só quero saber uma coisa: tem tempo para ouvir a verdade?
`;
nbHist.regressos=String.raw`
[recusou] k{knowing, patient}: Da outra vez disse que não queria saber. | E no entanto atendeu.
[perdido] k{concerned, trying not to show it}: Deixou uma cadeira vazia na história. | Não a arrumei. Achei que voltava.
[zangado] k{careful, honest}: Ainda tem raiva de mim? | Faz bem. Mostra que estava a ouvir.
[] k{picking up the thread}: Onde é que nós íamos? | Ah. Na parte em que deixava de dormir.
`;
