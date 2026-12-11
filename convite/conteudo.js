/* Conteúdo novo da versão 2 do protótipo NT Music Play.
   Tudo aqui é EXEMPLO para a apresentação: podcasts, episódios, compositores, usuários,
   números de ouvintes e campanhas de parceiros são fictícios ou ilustrativos.
   Os ids de faixa (ex.: 'digno') apontam para window.CATALOGO.faixas. */
window.CONTEUDO = {

/* ---------- Momentos e gêneros (playlists temáticas) ---------- */
momentos: [
 {id:'m-dormir',t:'Dormir',sub:'Instrumental e suave para a noite',ic:'moon',cor:['#27306b','#0b0f24'],faixas:['bondade','sabadochegou','sondame','esperaemdeus','lugardepaz']},
 {id:'m-relaxar',t:'Relaxar',sub:'Calma para o fim do dia',ic:'leaf',cor:['#0e5a5a','#071c22'],faixas:['lugardepaz','falarcomdeus','fiel','sabadochegou','preciosa','janelas']},
 {id:'m-sentimentais',t:'Sentimentais',sub:'Canções que tocam o coração',ic:'heart',cor:['#7a1f3d','#1d0a12'],faixas:['ese','saudade','pedacos','paginavirada','cartadeamor','ovelha']},
 {id:'m-animadas',t:'Animadas',sub:'Para levantar o astral',ic:'spark',cor:['#b4560b','#2a1203'],faixas:['clareou','maranata','socomeco','deusexiste','meulugar','mudatudo']},
 {id:'m-treinar',t:'Treinar',sub:'Ritmo para caminhada e academia',ic:'run',cor:['#9c1c1c','#220707'],faixas:['maranata','sejaforte','clareou','socomeco','meulugar','somosaigreja']},
 {id:'m-aniversario',t:'Aniversário',sub:'Gratidão e celebração',ic:'gift',cor:['#8a5a07','#1a1203'],faixas:['celebrai','aleluia','graca','mefaz','tudonovo']},
 {id:'m-casamento',t:'Casamento',sub:'Entrada, cerimônia e recepção',ic:'rings',cor:['#6b5a86','#15101f'],faixas:['cartadeamor','lugardepaz','bondade','preciosa','fiel']},
 {id:'m-pordosol',t:'Pôr do Sol',sub:'Para receber o sábado',ic:'sun',cor:['#a8461b','#1c0b05'],faixas:['sabadochegou','bondade','sondame','esperaemdeus','lugardepaz','falarcomdeus']},
 {id:'m-oracao',t:'Oração',sub:'Fundo para o momento com Deus',ic:'hands',cor:['#1d4a8a','#08152b'],faixas:['oracao','falarcomdeus','sondame','tuapresenca','habitarei']},
 {id:'m-estudo',t:'Estudo',sub:'Concentração sem distração',ic:'book',cor:['#2a4f3a','#08140e'],faixas:['sabadochegou','bondade','sondame','fiel']},
 {id:'m-viagem',t:'Viagem',sub:'Na estrada com a família',ic:'car',cor:['#0b5d86','#04182a'],faixas:['meulugar','ese','euverei','atela','quemimaginou','naoharazao']},
 {id:'m-luto',t:'Consolo',sub:'Esperança para dias difíceis',ic:'dove',cor:['#3d4b63','#0c1119'],faixas:['euverei','atela','esperaemdeus','entrega','tenhopaz']}
],
generos: [
 {id:'g-quartetos',t:'Quartetos',sub:'Arautos, Vox, Communion',faixas:['tenhopaz','tudonovo','aleluia','clareou','naosounada','medley3']},
 {id:'g-congregacional',t:'Congregacional',sub:'Para cantar com a igreja',faixas:['digno','santoespirito','intensamente','graca','esoar','aelegloria']},
 {id:'g-vocal',t:'Grupos vocais',sub:'Novo Tom, Vocal Livre, Órion',faixas:['falarcomdeus','meulugar','socomeco','deusexiste','oracao','acancao']},
 {id:'g-instrumental',t:'Instrumental',sub:'Piano e cordas',faixas:['sabadochegou','bondade']},
 {id:'g-acustico',t:'Acústico',sub:'Voz e violão',faixas:['tuapresenca','naohaoutro','ovelha','janelas']},
 {id:'g-pop',t:'Pop cristão',sub:'Cantores da gravadora',faixas:['ese','pedacos','noteualtar','euverei','mefaz','quemimaginou']},
 {id:'g-temas',t:'Temas JA',sub:'Ministério Jovem',faixas:['meulugar','maranata','somosaigreja']},
 {id:'g-infantil',t:'Infantil',sub:'Seguro para os pequenos',faixas:['celebrai','leidosenhor','mudatudo','talentos']},
 {id:'g-salmos',t:'Salmos',sub:'Canções do livro dos Salmos',faixas:['sondame','esperaemdeus','entrega','celebrai']},
 {id:'g-espanhol',t:'En español',sub:'Nuevo Tiempo',faixas:['cartadeamor','usame']}
],

/* ---------- Podcasts e audiobooks (episódios tocam no mesmo player) ---------- */
podcasts: [
 {id:'pc-bastidores',t:'Bastidores da Gravadora',autor:'estudiont',sub:'Como nascem as canções',v:'-O8YNHW2hVA',eps:[
   {id:'ep-b1',t:'Ep. 12 · A história de "Digno"',dur:'28:14',data:'09/12'},
   {id:'ep-b2',t:'Ep. 11 · 60 anos de Arautos do Rei',dur:'41:02',data:'02/12'},
   {id:'ep-b3',t:'Ep. 10 · Como se grava um playback',dur:'33:47',data:'25/11'}]},
 {id:'pc-louvor',t:'Louvor em Pauta',autor:'caixa',sub:'Conversas sobre música na igreja',v:'6EKo3YZmJKw',eps:[
   {id:'ep-l1',t:'Ep. 8 · Escolhendo músicas para o culto',dur:'36:20',data:'07/12'},
   {id:'ep-l2',t:'Ep. 7 · Equipe de som: dicas práticas',dur:'29:55',data:'30/11'}]},
 {id:'pc-jovem',t:'Papo Jovem',autor:'ntplay',sub:'Fé, escolhas e futuro',v:'KLje0uumkTs',eps:[
   {id:'ep-j1',t:'Ep. 21 · Ansiedade e esperança',dur:'31:10',data:'08/12'},
   {id:'ep-j2',t:'Ep. 20 · Missão Calebe na prática',dur:'27:44',data:'01/12'}]},
 {id:'pc-familia',t:'Família em Foco',autor:'u-ana',sub:'Lar, casamento e filhos',eps:[
   {id:'ep-f1',t:'Ep. 5 · Culto familiar em 10 minutos',dur:'18:30',data:'06/12'},
   {id:'ep-f2',t:'Ep. 4 · Música e infância',dur:'22:05',data:'29/11'}]}
],
audiobooks: [
 {id:'ab-caminho',t:'Caminho a Cristo',autor:'Ellen G. White',narr:'Narração de exemplo',sub:'13 capítulos',eps:[
   {id:'ab-c1',t:'Cap. 1 · O Amor de Deus Para com o Homem',dur:'14:20'},{id:'ab-c2',t:'Cap. 2 · A Necessidade do Pecador',dur:'12:48'},
   {id:'ab-c3',t:'Cap. 3 · Arrependimento',dur:'21:06'},{id:'ab-c4',t:'Cap. 4 · Confissão',dur:'9:52'},{id:'ab-c5',t:'Cap. 5 · Consagração',dur:'11:40'}]},
 {id:'ab-desejado',t:'O Desejado de Todas as Nações',autor:'Ellen G. White',narr:'Narração de exemplo',sub:'87 capítulos',eps:[
   {id:'ab-d1',t:'Cap. 1 · Deus Conosco',dur:'19:33'},{id:'ab-d2',t:'Cap. 2 · O Povo Escolhido',dur:'13:12'},{id:'ab-d3',t:'Cap. 3 · A Plenitude do Tempo',dur:'17:45'}]},
 {id:'ab-conflito',t:'O Grande Conflito',autor:'Ellen G. White',narr:'Narração de exemplo',sub:'42 capítulos',eps:[
   {id:'ab-g1',t:'Cap. 1 · A Destruição de Jerusalém',dur:'38:02'},{id:'ab-g2',t:'Cap. 2 · Perseguição nos Primeiros Séculos',dur:'24:40'}]},
 {id:'ab-herois',t:'Heróis da Bíblia para Crianças',autor:'Histórias narradas',narr:'Narração de exemplo',sub:'Infantil',kids:true,eps:[
   {id:'ab-h1',t:'Davi e o gigante',dur:'8:10'},{id:'ab-h2',t:'Daniel na cova dos leões',dur:'9:24'},{id:'ab-h3',t:'Ester, a rainha corajosa',dur:'8:52'}]}
],

/* ---------- Programas temáticos em séries ---------- */
series: [
 {id:'s-bibliafacil',t:'Bíblia Fácil',sub:'Estudos bíblicos passo a passo',cor:['#00529B','#071a36'],temp:'Temporada 3',eps:[
   {id:'sb1',t:'1 · Como entender a Bíblia',dur:'24:10'},{id:'sb2',t:'2 · Quem é Deus',dur:'25:32'},{id:'sb3',t:'3 · O plano da salvação',dur:'26:05'},{id:'sb4',t:'4 · A oração',dur:'23:48'},{id:'sb5',t:'5 · O sábado',dur:'27:20'}]},
 {id:'s-daniel',t:'Daniel',sub:'Profecias que atravessam a história',cor:['#7a4b0c','#1a1003'],temp:'12 episódios',eps:[
   {id:'sd1',t:'1 · Fiéis na Babilônia',dur:'28:00'},{id:'sd2',t:'2 · A estátua do sonho',dur:'31:15'},{id:'sd3',t:'3 · A fornalha ardente',dur:'26:40'},{id:'sd4',t:'4 · Os quatro animais',dur:'33:02'}]},
 {id:'s-apocalipse',t:'Apocalipse',sub:'A revelação de Jesus Cristo',cor:['#5a1a6b','#150619'],temp:'22 episódios',eps:[
   {id:'sa1',t:'1 · A revelação de Jesus',dur:'29:44'},{id:'sa2',t:'2 · As sete igrejas',dur:'34:10'},{id:'sa3',t:'3 · O trono e o Cordeiro',dur:'30:21'},{id:'sa4',t:'4 · As três mensagens angélicas',dur:'35:05'}]},
 {id:'s-herois',t:'Heróis da Fé',sub:'Histórias para a família',cor:['#0e6b4e','#04190f'],temp:'Infantil',kids:true,eps:[
   {id:'sh1',t:'1 · Noé e a arca',dur:'12:00'},{id:'sh2',t:'2 · José do Egito',dur:'13:30'}]},
 {id:'s-salmos',t:'Salmos Cantados',sub:'Por trás das canções de Daniel Lüdtke',cor:['#1A73E8','#0a1f45'],temp:'6 episódios',eps:[
   {id:'ss1',t:'1 · Salmo 139: Sonda-me',dur:'15:12'},{id:'ss2',t:'2 · Salmo 42: Espera em Deus',dur:'14:40'}]}
],

/* ---------- Perfis de criadores de conteúdo ---------- */
criadores: [
 {id:'estudiont',nome:'EstúdioNT',tipo:'Vídeos',tags:['Vídeos','Podcasts'],capa:'-O8YNHW2hVA',seg:184300,ver:true,bio:'Canal da Gravadora NT com processos criativos, sessões acústicas e bastidores.'},
 {id:'caixa',nome:'Caixa de Música',tipo:'Programa de TV',tags:['Vídeos','Podcasts'],capa:'6EKo3YZmJKw',seg:96200,ver:true,bio:'Programa musical da TV Novo Tempo.'},
 {id:'ntplay',nome:'NT Play',tipo:'Live sessions',tags:['Vídeos','Clipes','Podcasts'],capa:'u5ouZzF0g_4',seg:221500,ver:true,bio:'Live sessions, luaus e especiais.'},
 {id:'cr-ceceu',nome:'Versinhos do Céu',tipo:'Infantil',tags:['Clipes','Infantil'],capa:'GI-cL_KBldA',seg:58400,ver:true,bio:'Versículos cantados para crianças com a Tia Cecéu.'},
 {id:'cr-estudos',nome:'Estudo Bíblico em Casa',tipo:'Estudos',tags:['Vídeos','Estudos'],seg:12800,ver:false,bio:'Perfil de exemplo: estudos curtos com quadro branco.'},
 {id:'cr-coral',nome:'Coral Jovem (exemplo)',tipo:'Clipes',tags:['Clipes'],seg:7400,ver:false,bio:'Perfil de exemplo de um coral de igreja local, aprovado pela curadoria.'},
 {id:'u-ana',nome:'Ana Ribeiro (exemplo)',tipo:'Podcaster',tags:['Podcasts'],seg:3150,ver:false,bio:'Apresenta o podcast Família em Foco.'}
],

/* ---------- Compositores profissionais e amadores ---------- */
compositores: [
 {id:'cp-1',nome:'Compositor A (exemplo)',nivel:'profissional',cidade:'Engenheiro Coelho, SP',obras:['digno','graca','usame'],seg:8420,bio:'Autor de canções gravadas pela série Adoradores. Perfil de exemplo.',status:'Contrato com a editora'},
 {id:'cp-2',nome:'Compositora B (exemplo)',nivel:'profissional',cidade:'Curitiba, PR',obras:['fiel','somosaigreja'],seg:5130,bio:'Compositora e arranjadora. Perfil de exemplo.',status:'Aberta a parcerias'},
 {id:'cp-3',nome:'Compositor C (exemplo)',nivel:'profissional',cidade:'Belém, PA',obras:['meulugar','maranata'],seg:4410,bio:'Autor de temas jovens. Perfil de exemplo.',status:'Contrato com a editora'},
 {id:'cp-4',nome:'Lucas Prado (exemplo)',nivel:'amador',cidade:'Manaus, AM',demos:['Luz no Caminho','Esperança Viva'],seg:312,bio:'Toca violão na igreja local e compõe desde os 15 anos.',status:'Busca intérprete'},
 {id:'cp-5',nome:'Débora Lins (exemplo)',nivel:'amador',cidade:'Recife, PE',demos:['Teu Amor Me Alcançou'],seg:198,bio:'Ministra de louvor e professora de música.',status:'Busca arranjador'},
 {id:'cp-6',nome:'Grupo Semente (exemplo)',nivel:'amador',cidade:'Goiânia, GO',demos:['Canção do Sábado','Vem, Senhor'],seg:745,bio:'Trio de jovens que escreve para o culto JA.',status:'Busca intérprete'}
],

/* ---------- Comunidade: usuários e playlists criadas por eles ---------- */
usuarios: [
 {id:'u-mari',nome:'Mariana S.',cor:'#C2185B',seg:1204,bio:'Ministério de louvor em Campinas'},
 {id:'u-joao',nome:'João Pedro',cor:'#1A73E8',seg:860,bio:'Sonoplasta da IASD Central'},
 {id:'u-ana',nome:'Ana Ribeiro',cor:'#10B981',seg:3150,bio:'Podcast Família em Foco'},
 {id:'u-rafa',nome:'Rafa Lima',cor:'#F5A623',seg:432,bio:'Desbravador e baterista'},
 {id:'u-clara',nome:'Clara M.',cor:'#7c4dff',seg:2210,bio:'Professora da Escola Sabatina infantil'}
],
comunidade: [
 {id:'cp-ensaio',t:'Ensaio de sábado',dono:'u-joao',plays:{semana:4820,mes:18300,sempre:96400},likes:812,faixas:['digno','santoespirito','graca','usame','nossamissao']},
 {id:'cp-manha',t:'Manhã com Deus',dono:'u-mari',plays:{semana:6210,mes:22950,sempre:120800},likes:1940,faixas:['sondame','falarcomdeus','fiel','lugardepaz','tuapresenca']},
 {id:'cp-desbrava',t:'Desbravadores na estrada',dono:'u-rafa',plays:{semana:3105,mes:12020,sempre:40300},likes:523,faixas:['maranata','meulugar','sejaforte','clareou','socomeco']},
 {id:'cp-kids',t:'Cantinho da criança',dono:'u-clara',plays:{semana:5430,mes:19800,sempre:77100},likes:1308,faixas:['celebrai','leidosenhor','mudatudo','talentos']},
 {id:'cp-casal',t:'Nosso casamento',dono:'u-ana',plays:{semana:1890,mes:9750,sempre:51200},likes:688,faixas:['cartadeamor','lugardepaz','preciosa','bondade']},
 {id:'cp-quarteto',t:'Só quartetos',dono:'u-joao',plays:{semana:2720,mes:10400,sempre:63900},likes:540,faixas:['tenhopaz','aleluia','clareou','naosounada','medley3']},
 {id:'cp-noite',t:'Para dormir em paz',dono:'u-mari',plays:{semana:3960,mes:15100,sempre:58800},likes:1012,faixas:['bondade','sabadochegou','esperaemdeus','sondame']}
],

/* ---------- Lançamentos futuros (pré-save) ---------- */
presaves: [
 {id:'ps-novotom',t:'Novo single (título a anunciar)',a:'novotom',data:'2026-12-18',tipo:'Single',v:'pXNobFLZYkY'},
 {id:'ps-ad6',t:'Adoradores 6',a:'adoradores',data:'2027-01-15',tipo:'Álbum',v:'qjLe3v3_VXk'},
 {id:'ps-natal',t:'Especial de Natal ao vivo',a:'laura',data:'2026-12-23',tipo:'Ao vivo',v:'02u26QU3vVQ'},
 {id:'ps-arautos',t:'Este é o Tempo · Deluxe',a:'arautos',data:'2027-02-05',tipo:'Álbum',v:'vhBsO9RXcdw'}
],

/* ---------- Espaço de parceiros e projetos da igreja (sem anúncios de terceiros) ---------- */
parceiros: [
 {id:'ad-calebe',t:'Missão Calebe 2027',sub:'Inscreva-se nas férias de julho e sirva sua cidade.',tag:'Projeto da igreja · Sul-Americano',alcance:'Regional',cta:'Quero participar',cor:['#E65100','#3a1400'],imp:182400},
 {id:'ad-impacto',t:'Impacto Esperança',sub:'Distribuição do livro missionário do ano na sua igreja.',tag:'Projeto da igreja · Mundial',alcance:'Mundial',cta:'Saiba como ajudar',cor:['#00529B','#061a33'],imp:240900},
 {id:'ad-adra',t:'ADRA · Campanha de Natal',sub:'Cestas básicas para famílias em situação de vulnerabilidade.',tag:'Parceiro institucional',alcance:'Mundial',cta:'Doar agora',cor:['#0e7c66','#03201a'],imp:97300},
 {id:'ad-superbom',t:'Superbom no Natal',sub:'15% para assinantes com o cupom NTPLAY15.',tag:'Parceiro institucional',alcance:'Nacional',cta:'Ver ofertas',cor:['#1f7a2c','#062010'],imp:121800},
 {id:'ad-cpb',t:'Lição da Escola Sabatina 2027',sub:'Garanta o primeiro trimestre na loja CPB.',tag:'Parceiro institucional · CPB',alcance:'Nacional',cta:'Comprar na CPB',cor:['#8a1c1c','#240606'],imp:143600}
],

/* ---------- Shorts: trailers, spoilers e bastidores ---------- */
shorts: [
 {id:'sh-1',tipo:'Spoiler',t:'Digno · refrão em 30s',a:'adoradores',faixa:'digno',v:'qjLe3v3_VXk',likes:12400,com:342},
 {id:'sh-2',tipo:'Trailer',t:'Adoradores 6 · em breve',a:'adoradores',presave:'ps-ad6',v:'1Zye5mNQ3kM',likes:9820,com:611},
 {id:'sh-3',tipo:'Bastidores',t:'Arautos do Rei no estúdio',a:'arautos',faixa:'esteeotempo',v:'AU1_cn1AAZc',likes:7310,com:198},
 {id:'sh-4',tipo:'Spoiler',t:'Meu Lugar no Mundo · Tema JA',a:'novotom',faixa:'meulugar',v:'d9qDZ7AFYDI',likes:15200,com:520},
 {id:'sh-5',tipo:'Trailer',t:'Especial de Natal ao vivo',a:'laura',presave:'ps-natal',v:'02u26QU3vVQ',likes:5100,com:88},
 {id:'sh-6',tipo:'Spoiler',t:'Sonda-me · Salmo 139',a:'daniel',faixa:'sondame',v:'PlYFAHmchmE',likes:6640,com:141},
 {id:'sh-7',tipo:'Infantil',t:'Celebrai · Versinhos do Céu',a:'ceceu',faixa:'celebrai',v:'GI-cL_KBldA',likes:4320,com:57}
],

/* ---------- Modo Igreja: modelos de culto (editáveis pela igreja) ---------- */
/* tipos: abertura, doxologia, hino(ref=nº), musica(ref=faixa), fundo(ref=faixa), infantil(ref=faixa),
   biblia(ref=passagem), egw(ref=livro), oracao, avisos, sermao, ofertorio, cronometro(ref=minutos), sorteio */
modelos: [
 {id:'md-divino',nome:'Culto Divino',sub:'Sábado de manhã',blocos:[
   {h:'10:45',tipo:'fundo',titulo:'Fundo musical de entrada',ref:'sabadochegou'},
   {h:'10:55',tipo:'cronometro',titulo:'Contagem para o início',ref:'5'},
   {h:'11:00',tipo:'abertura',titulo:'Abertura e boas-vindas'},
   {h:'11:03',tipo:'doxologia',titulo:'Doxologia'},
   {h:'11:05',tipo:'hino',titulo:'Hino inicial',ref:'403'},
   {h:'11:10',tipo:'oracao',titulo:'Oração intercessora'},
   {h:'11:14',tipo:'infantil',titulo:'Adoração infantil',ref:'celebrai'},
   {h:'11:22',tipo:'ofertorio',titulo:'Momento de ofertas'},
   {h:'11:26',tipo:'musica',titulo:'Música especial',ref:'digno'},
   {h:'11:32',tipo:'biblia',titulo:'Leitura bíblica',ref:'Salmo 100:1-2'},
   {h:'11:34',tipo:'sermao',titulo:'Sermão'},
   {h:'12:10',tipo:'hino',titulo:'Hino final',ref:'561'},
   {h:'12:14',tipo:'oracao',titulo:'Bênção final'}]},
 {id:'md-es',nome:'Escola Sabatina',sub:'Sábado, 9h',blocos:[
   {h:'09:00',tipo:'abertura',titulo:'Abertura'},
   {h:'09:03',tipo:'hino',titulo:'Hino',ref:'35'},
   {h:'09:08',tipo:'avisos',titulo:'Informativo missionário'},
   {h:'09:15',tipo:'cronometro',titulo:'Estudo da lição em classes',ref:'45'},
   {h:'10:00',tipo:'sorteio',titulo:'Sorteio da classe que fará a revisão'},
   {h:'10:05',tipo:'egw',titulo:'Leitura do Espírito de Profecia',ref:'Caminho a Cristo'}]},
 {id:'md-ja',nome:'Culto Jovem (JA)',sub:'Sábado à tarde',blocos:[
   {h:'17:00',tipo:'abertura',titulo:'Abertura'},
   {h:'17:02',tipo:'musica',titulo:'Louvor',ref:'meulugar'},
   {h:'17:07',tipo:'musica',titulo:'Louvor',ref:'maranata'},
   {h:'17:12',tipo:'sorteio',titulo:'Sorteio de brindes'},
   {h:'17:15',tipo:'biblia',titulo:'Verso para memorizar',ref:'Isaías 40:31'},
   {h:'17:18',tipo:'sermao',titulo:'Mensagem'},
   {h:'17:45',tipo:'oracao',titulo:'Oração final'}]},
 {id:'md-pordosol',nome:'Pôr do Sol',sub:'Sexta à noite',blocos:[
   {h:'18:30',tipo:'fundo',titulo:'Fundo musical',ref:'bondade'},
   {h:'18:35',tipo:'hino',titulo:'Hino',ref:'418'},
   {h:'18:40',tipo:'biblia',titulo:'Leitura',ref:'Mateus 11:28'},
   {h:'18:43',tipo:'egw',titulo:'Meditação',ref:'O Desejado de Todas as Nações'},
   {h:'18:55',tipo:'oracao',titulo:'Oração de recepção do sábado'}]},
 {id:'md-casamento',nome:'Cerimônia de casamento',sub:'Modelo para a igreja',blocos:[
   {h:'19:00',tipo:'fundo',titulo:'Entrada dos padrinhos',ref:'lugardepaz'},
   {h:'19:08',tipo:'fundo',titulo:'Entrada da noiva',ref:'cartadeamor'},
   {h:'19:12',tipo:'abertura',titulo:'Palavras de boas-vindas'},
   {h:'19:15',tipo:'biblia',titulo:'Leitura bíblica',ref:'João 3:16'},
   {h:'19:20',tipo:'sermao',titulo:'Mensagem aos noivos'},
   {h:'19:40',tipo:'oracao',titulo:'Oração e bênção'}]},
 {id:'md-infantil',nome:'Culto Infantil',sub:'Adoração com as crianças',blocos:[
   {h:'09:00',tipo:'infantil',titulo:'Cântico de abertura',ref:'mudatudo'},
   {h:'09:05',tipo:'biblia',titulo:'Verso do dia',ref:'Salmo 23:1'},
   {h:'09:08',tipo:'infantil',titulo:'Cântico',ref:'celebrai'},
   {h:'09:12',tipo:'cronometro',titulo:'História bíblica',ref:'10'},
   {h:'09:25',tipo:'sorteio',titulo:'Quem ajuda na oração'}]}
],

/* Bíblia: trechos curtos em Almeida (domínio público) como exemplo.
   As demais traduções entram com licença das editoras. */
biblia: {
 traducoes:[['ARC','Almeida Revista e Corrigida'],['ARA','Almeida Revista e Atualizada'],['NAA','Nova Almeida Atualizada'],['NVI','Nova Versão Internacional'],['NTLH','Nova Tradução na Linguagem de Hoje'],['RVR','Reina-Valera (español)']],
 passagens:[
  {ref:'João 3:16',txt:'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.'},
  {ref:'Salmo 23:1',txt:'O Senhor é o meu pastor; nada me faltará.'},
  {ref:'Salmo 100:1-2',txt:'Celebrai com júbilo ao Senhor, todos os moradores da terra. Servi ao Senhor com alegria; e entrai diante dele com canto.'},
  {ref:'Mateus 11:28',txt:'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.'},
  {ref:'Isaías 40:31',txt:'Mas os que esperam no Senhor renovarão as suas forças; subirão com asas como águias; correrão e não se cansarão; caminharão e não se fatigarão.'}
 ]
},
/* Livros de Ellen G. White (o texto completo entra pelo acervo licenciado) */
egw: [
 {t:'Caminho a Cristo',caps:['O Amor de Deus Para com o Homem','A Necessidade do Pecador','Arrependimento','Confissão','Consagração','Fé e Aceitação','A Prova do Discipulado','Crescendo em Cristo','A Obra e a Vida','O Conhecimento de Deus','O Privilégio da Oração','Que Fazer Com a Dúvida','Regozijando-se no Senhor']},
 {t:'O Desejado de Todas as Nações',caps:['Deus Conosco','O Povo Escolhido','A Plenitude do Tempo']},
 {t:'O Grande Conflito',caps:['A Destruição de Jerusalém','Perseguição nos Primeiros Séculos']},
 {t:'Patriarcas e Profetas',caps:['Por Que Se Permitiu o Pecado?','A Criação']},
 {t:'Parábolas de Jesus',caps:['Ensino por Parábolas','O Semeador Saiu a Semear']},
 {t:'Mensagens aos Jovens',caps:['Os Jovens e a Obra de Deus']}
]
};
