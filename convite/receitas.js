/* ============================================================
   NOVAS FONTES DE RECEITA (prévia, tudo simulado)
   - Ao vivo pay-per-view por artista (gravação de DVD, estreias)
   - Loja de playbacks, partituras, kits por voz e multitracks
   - Cursos de canto, operação de som e sonoplastia (NT Escola)
   - Membros do artista (estilo "membros" do YouTube)
   - Plano Pro para compositores e criadores
   - Concurso NT Studios (cantores, grupos e compositores)
   - Edições limitadas e merch de artistas
   - NT Ambiente: licenciamento do catálogo para empresas (B2B)
   - Anunciantes parceiros com mensalidade (painel da gravadora)
   - Acesso antecipado a lançamentos nos planos pagos
   - Relatórios de receita e audiência para a gravadora
   Preços, datas, números e professores são exemplos.
   ============================================================ */
(function(){
const brl = n => 'R$ ' + Number(n).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
const RS = {
  owned: store.get('rv.owned', []), cart: store.get('rv.cart', []), member: store.get('rv.member', []),
  pro: store.get('rv.pro', ''), votes: store.get('rv.votes', []), ins: store.get('rv.ins', false),
  pbf: 'Todos', tom: {}, pay: 'pix', curf: 'Todos'
};
const save = () => { store.set('rv.owned', RS.owned); store.set('rv.cart', RS.cart); store.set('rv.member', RS.member); store.set('rv.pro', RS.pro); store.set('rv.votes', RS.votes); store.set('rv.ins', RS.ins); };
const owns = id => RS.owned.includes(id);
const isPaid = () => S.plan !== 'gratuito';
const hd = (eyebrow, title) => `<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">${esc(eyebrow)}<b>${esc(title)}</b></div><button class="ib" data-act="share" aria-label="Compartilhar">${ic('share')}</button></div>`;
const exemplo = t => `<div class="note">${t || 'Preços, datas e números de exemplo. Pagamento simulado: nada é cobrado nesta prévia.'}</div>`;

/* ---------------- dados ---------------- */
const LIVES = [
  {id:'lv-jeferson', a:'jeferson', t:'Luau acústico · ao vivo agora', tipo:'Show acústico', data:'2026-12-10', hora:'agora', preco:12.9, v:'KLje0uumkTs', live:true, vendidos:3120,
   desc:'Voz e violão, pedidos do chat e duas músicas inéditas. Quem compra assiste ao vivo e tem o replay por 7 dias.'},
  {id:'lv-arautos-dvd', a:'arautos', t:'Gravação do DVD "Este é o Tempo"', tipo:'Gravação de DVD', data:'2026-12-19', hora:'20h', preco:29.9, v:'vhBsO9RXcdw', vendidos:8450,
   desc:'O auditório tem 800 lugares. Aqui você assiste à gravação inteira, ao vivo e em alta qualidade, com câmeras dos bastidores e o replay por 7 dias.'},
  {id:'lv-novotom', a:'novotom', t:'Estreia do novo single · audição ao vivo', tipo:'Estreia de música', data:'2026-12-18', hora:'19h', preco:9.9, v:'pXNobFLZYkY', vendidos:2210,
   desc:'O grupo apresenta a música nova pela primeira vez, conta a história da composição e responde ao chat.'},
  {id:'lv-laura', a:'laura', t:'Especial de Natal ao vivo', tipo:'Show', data:'2026-12-23', hora:'20h30', preco:14.9, v:'02u26QU3vVQ', vendidos:4630,
   desc:'Repertório de Natal com banda completa e convidados. Replay até o Ano-Novo.'},
  {id:'lv-adoradores6', a:'adoradores', t:'Adoradores 6 · noite de lançamento', tipo:'Lançamento de álbum', data:'2027-01-14', hora:'20h', preco:19.9, v:'qjLe3v3_VXk', vendidos:5980,
   desc:'O álbum completo cantado ao vivo na véspera do lançamento, com os arranjadores comentando cada faixa.'},
  {id:'lv-final-studios', a:'adoradores', t:'Final do Concurso NT Studios', tipo:'Final ao vivo', data:'2027-04-10', hora:'20h', preco:9.9, v:'fcOxkFoRCto', vendidos:640, nome:'NT Studios',
   desc:'Os finalistas cantam ao vivo para o júri da gravadora. O voto popular do app vale na decisão.'}
];
const PBSONGS = ['digno','intensamente','graca','santoespirito','esoar','usame','prateulouvor','esteeotempo','tenhopaz','meulugar','fiel','sondame','ese','maranata','clareou','aelegloria'];
const FMT = [
  ['pb','Playback','MP3 · com e sem vocal de apoio', 9.9, 'mic'],
  ['part','Partitura','PDF · coral SATB e piano', 12.9, 'file'],
  ['cifra','Cifra e letra','PDF para banda', 4.9, 'list'],
  ['kit','Kit de ensaio por voz','Soprano, contralto, tenor e baixo', 24.9, 'users'],
  ['multi','Multitrack','Stems em WAV para o som da igreja', 49.9, 'settings']
];
const PBF = [['Todos',''],['Playbacks','pb'],['Partituras','part'],['Kits por voz','kit'],['Multitracks','multi'],['Cifras','cifra']];
const PACKS = [
  {id:'pk-ad5', t:'Adoradores 5 completo', sub:'10 músicas · playback, partitura, kit por voz e multitrack', preco:149.9, de:399, v:'qjLe3v3_VXk'},
  {id:'pk-natal', t:'Kit Cantata de Natal', sub:'8 músicas · partituras SATB e kits de ensaio', preco:59.9, de:129, v:'02u26QU3vVQ'},
  {id:'pk-quarteto', t:'Repertório para quarteto', sub:'12 arranjos a 4 vozes · Arautos do Rei', preco:79.9, de:189, v:'lXuRpOU97Ng'}
];
const CURSOS = [
  {id:'cu-canto1', t:'Canto para iniciantes', area:'Canto', prof:'laura', aulas:24, horas:'6h', nivel:'Iniciante', preco:97, alunos:2840, cor:['#7a1f3d','#1d0a12'],
   mods:['Respiração e apoio','Afinação e percepção','Projeção sem forçar a voz','Cantando no culto: microfone e palco']},
  {id:'cu-tecnica', t:'Técnica vocal e saúde da voz', area:'Canto', prof:'daniel', aulas:30, horas:'8h', nivel:'Intermediário', preco:147, alunos:1610, cor:['#0b3b78','#050d1c'],
   mods:['Aquecimento e desaquecimento','Registros e passagem','Resistência para cultos longos','Cuidados com a voz no dia a dia']},
  {id:'cu-quarteto', t:'Canto em grupo e harmonia vocal', area:'Canto', prof:'arautos', aulas:20, horas:'5h', nivel:'Intermediário', preco:127, alunos:980, cor:['#8a5a07','#1a1203'],
   mods:['Como se divide um arranjo a 4 vozes','Ensaio por naipe com o kit por voz','Blend: soar como um grupo','Repertório e apresentação']},
  {id:'cu-som', t:'Operação de som na igreja', area:'Som', prof:'', instrutor:'Equipe técnica Novo Tempo', aulas:28, horas:'7h', nivel:'Iniciante', preco:127, alunos:3920, cor:['#0e4a6e','#061524'],
   mods:['Mesa de som do zero','Microfones: qual usar e onde','Retorno, microfonia e equalização','Checklist do sábado: passagem de som']},
  {id:'cu-sonoplastia', t:'Sonoplastia e mixagem ao vivo', area:'Som', prof:'', instrutor:'Estúdio Novo Tempo', aulas:32, horas:'9h', nivel:'Avançado', preco:197, alunos:1270, cor:['#1d2b45','#0A111F'],
   mods:['Mixando coral, banda e playback','Efeitos, compressão e dinâmica','Multitrack ao vivo','Gravação e transmissão do culto']},
  {id:'cu-home', t:'Produção musical em home studio', area:'Produção', prof:'', instrutor:'Estúdio Novo Tempo', aulas:26, horas:'8h', nivel:'Intermediário', preco:177, alunos:1490, cor:['#1A73E8','#0a1f45'],
   mods:['Montando um estúdio simples','Gravando voz em casa','Arranjo e edição','Preparando a demo para enviar à gravadora']}
];
const MERCH = [
  {id:'mc-vinil-ad5', a:'adoradores', t:'Vinil Adoradores 5', sub:'Edição numerada · 180 g', preco:189.9, tot:300, resta:87, v:'qjLe3v3_VXk'},
  {id:'mc-box-arautos', a:'arautos', t:'Box Arautos do Rei 60 anos', sub:'Autografado · 4 CDs, DVD e livreto', preco:349.9, tot:150, resta:23, v:'lXuRpOU97Ng'},
  {id:'mc-poster-laura', a:'laura', t:'Pôster "Deserto" assinado', sub:'Impressão em papel de arte · 50x70', preco:79.9, tot:100, resta:40, v:'TCmz9wcL20Y'},
  {id:'mc-cd-jeferson', a:'jeferson', t:'CD autografado', sub:'Com dedicatória ao seu nome', preco:59.9, tot:200, resta:64, v:'GD9BeVw_1WA'},
  {id:'mc-moletom-novotom', a:'novotom', t:'Moletom Novo Tom', sub:'Edição de inverno', preco:159.9, tot:250, resta:120, v:'pXNobFLZYkY'},
  {id:'mc-cam-tempo', a:'arautos', t:'Camiseta "Este é o Tempo"', sub:'Algodão · P ao GG', preco:69.9, tot:0, resta:0, v:'vhBsO9RXcdw'}
];
const MEMBRO = { preco:7.9, beneficios:['Selo de membro no seu perfil e nos comentários','Bastidores, ensaios e vídeos só para membros','Uma live por mês só para membros','Pré-venda de ingressos e edições limitadas','10% de desconto na loja do artista'] };
const EXCL = ['Bastidores da gravação','Ensaio aberto com as vozes separadas','Live mensal dos membros','Perguntas e respostas com o artista'];
const PRO = [
  {id:'compositor', t:'Pro Compositor', preco:19.9, ic:'pen', b:['Envie composições para a equipe de A&R da gravadora ouvir','Resposta da curadoria em até 30 dias','Página de compositor com selo Pro','Estatísticas das suas demos','Prioridade no Concurso NT Studios']},
  {id:'criador', t:'Pro Criador', preco:24.9, ic:'film', b:['Publique vídeos, clipes e podcasts com selo Pro','Estatísticas completas de audiência','Destaque no Explorar e nos Shorts','Ative o clube de membros para os seus fãs','Distribuição no catálogo oficial após aprovação']}
];
const CANDS = [
  {id:'cd1', n:'Ana Beatriz (exemplo)', c:'Cantora · Curitiba, PR', v:'TCmz9wcL20Y', votos:1840},
  {id:'cd2', n:'Quarteto Eleição (exemplo)', c:'Grupo vocal · Recife, PE', v:'KEfmfe9b6UY', votos:2215},
  {id:'cd3', n:'Mateus Oliveira (exemplo)', c:'Compositor · Manaus, AM', v:'PlYFAHmchmE', votos:1392},
  {id:'cd4', n:'Coral Jovem Vale (exemplo)', c:'Coral · Taubaté, SP', v:'SBh3vZ4Qitk', votos:1977}
];
const AMB = [
  {id:'radio', t:'Rádios e TVs', sub:'Catálogo para a programação, vinhetas e trilhas', preco:'Sob proposta', ic:'radio'},
  {id:'escola', t:'Escolas e colégios', sub:'Por unidade · recreio, capela e eventos', preco:'R$ 89/mês', ic:'book'},
  {id:'hospital', t:'Hospitais e clínicas', sub:'Por unidade · recepção e quartos', preco:'R$ 119/mês', ic:'heart'},
  {id:'loja', t:'Lojas, restaurantes e hotéis', sub:'Por ponto · ambiente leve, sem anúncios', preco:'R$ 69/mês', ic:'bag'}
];
const CANAIS = [
  {t:'Calma', sub:'Hospitais e clínicas', f:['bondade','sabadochegou','esperaemdeus','lugardepaz'], cor:['#0e5a5a','#071c22']},
  {t:'Recreio', sub:'Escolas', f:['celebrai','mudatudo','talentos','leidosenhor'], cor:['#0e6b4e','#04190f']},
  {t:'Loja leve', sub:'Comércio', f:['fiel','janelas','preciosa','mefaz'], cor:['#8a5a07','#1a1203']},
  {t:'Manhã', sub:'Rádio e TV', f:['esteeotempo','meulugar','socomeco','clareou'], cor:['#00529B','#061a33']}
];
/* anunciantes parceiros pagam mensalidade; projetos da igreja entram sem custo */
const MENSAL = {'ad-calebe':0,'ad-impacto':0,'ad-adra':0,'ad-superbom':3900,'ad-cpb':4900,'ad-edu':2900};
if (!K.parceiros.some(a => a.id === 'ad-edu')) K.parceiros.push({id:'ad-edu',t:'Educação Adventista · matrículas 2027',sub:'Colégios e faculdades adventistas perto de você.',tag:'Parceiro anunciante · Educação',alcance:'Nacional',cta:'Ver colégios',cor:['#3b2a7a','#0e0a24'],imp:88700});
K.parceiros.forEach(a => { if (MENSAL[a.id] > 0 && !/anunciante/i.test(a.tag)) a.tag = a.tag.replace('Parceiro institucional', 'Parceiro anunciante'); });
/* acesso antecipado: planos pagos ouvem antes da data oficial */
K.presaves.forEach(p => { p.antes = p.tipo === 'Álbum' ? 3 : 2; });

/* catálogo de itens compráveis (para carrinho e checkout) */
const ITEMS = {};
LIVES.forEach(l => ITEMS[l.id] = {t:l.t, sub:(l.nome || A(l.a).nome) + ' · ' + (l.live ? 'ao vivo agora' : dmy(l.data) + ' às ' + l.hora), preco:l.preco, tipo:'live', seed:l.id, v:l.v});
PBSONGS.forEach(sid => { const f = F(sid); if (!f) return; FMT.forEach(([k,n,s,p]) => ITEMS['pb:'+sid+':'+k] = {t:`${n} · ${f.t}`, sub:s, preco:p, tipo:'pb', seed:sid, v:f.v, song:sid, fmt:k}); });
PACKS.forEach(p => ITEMS[p.id] = {t:p.t, sub:p.sub, preco:p.preco, tipo:'pb', seed:p.id, v:p.v});
CURSOS.forEach(c => ITEMS[c.id] = {t:'Curso: ' + c.t, sub:`${c.aulas} aulas · certificado`, preco:c.preco, tipo:'curso', seed:c.id});
MERCH.forEach(m => ITEMS[m.id] = {t:m.t, sub:A(m.a).nome + ' · ' + m.sub, preco:m.preco, tipo:'merch', seed:m.id, v:m.v});
C.artistas.forEach(a => ITEMS['mb:'+a.id] = {t:'Membro de ' + a.nome, sub:'Assinatura mensal · cancele quando quiser', preco:MEMBRO.preco, tipo:'membro', mes:1, seed:a.id});
PRO.forEach(p => ITEMS['pro:'+p.id] = {t:p.t, sub:'Plano para quem cria · mensal', preco:p.preco, tipo:'pro', mes:1, seed:p.id});
ITEMS['cs:inscricao'] = {t:'Inscrição no Concurso NT Studios', sub:'Taxa única · uma categoria', preco:30, tipo:'concurso', seed:'cs'};

/* ---------------- componentes ---------------- */
const liveCard = l => { const on = owns(l.id); return `<button class="card wide" data-rv="live" data-id="${l.id}">${cover(l.id,{v:l.v,q:'mqdefault',title:PHOTOS?'':l.t,kick:PHOTOS?'':l.tipo,fs:15,extra:`<span class="badge b-tl ${l.live?'b-live':'b-dur'}">${l.live?'AO VIVO':esc(dmy(l.data)+' · '+l.hora)}</span><span class="badge b-tr ${on?'b-kids':'b-dur'}">${on?'Ingresso garantido':brl(l.preco)}</span>`})}<div class="ttl">${esc(l.t)}</div><div class="sub">${esc(l.nome || A(l.a).nome)} · pay-per-view</div></button>`; };
const prodCard = (id, kick) => { const it = ITEMS[id]; return `<button class="prod" data-rv="${it.tipo==='merch'?'merch':'pack'}" data-id="${id}">${cover(id,{v:it.v,title:it.t,kick:kick||'',fs:16,mk:1})}<div class="pp">${esc(it.t)}</div><div class="pc">${owns(id)?'Comprado':brl(it.preco)}</div></button>`; };
const cursoCard = c => `<button class="card" data-rv="curso" data-id="${c.id}">${cover(c.id,{cor:c.cor,deco:1,title:c.t,kick:c.area+' · '+c.nivel,fs:15,mk:1,extra:owns(c.id)?'<span class="badge b-tl b-kids">Matriculado</span>':''})}<div class="sub">${esc(c.prof?A(c.prof).nome:c.instrutor)} · ${owns(c.id)?'continuar':brl(c.preco)}</div></button>`;
const merchCard = m => `<button class="prod" data-rv="merch" data-id="${m.id}">${cover(m.id,{v:m.v,title:m.t,kick:m.tot?`Restam ${m.resta} de ${m.tot}`:'Loja oficial',fs:16,mk:1})}<div class="pp">${esc(m.t)}</div><div class="pc">${owns(m.id)?'Pedido feito':brl(m.preco)}</div></button>`;
const cartTotal = () => RS.cart.reduce((s,id) => s + (ITEMS[id] ? ITEMS[id].preco : 0), 0);
const cartBar = () => RS.cart.length ? `<button class="rvcart" data-rv="cart">${ic('bag','width:18px;height:18px')}<span>${RS.cart.length} ${RS.cart.length>1?'itens':'item'} no carrinho</span><b>${brl(cartTotal())}</b></button>` : '';
const banner = (cls, eyebrow, title, sub, btn, attrs) => `<button class="rvban ${cls}" ${attrs}><span class="eyebrow">${eyebrow}</span><b>${title}</b><span class="rs">${sub}</span>${btn?`<span class="btn sm" style="margin-top:12px;align-self:flex-start">${btn}</span>`:''}</button>`;

/* ---------------- Explorar: novas abas ---------------- */
function exAoVivo(){
  const now = LIVES.filter(l => l.live), next = LIVES.filter(l => !l.live);
  return `<p class="lead">Shows, gravações de DVD e estreias de músicas, transmitidos ao vivo. Você paga só o evento que quiser assistir, de cada artista.</p>
  ${now.map(l => `<div style="padding:4px 20px 0">${banner('live', '● AO VIVO AGORA · '+esc(A(l.a).nome), esc(l.t), `${kfmt(l.vendidos)} pessoas assistindo · ${owns(l.id)?'você já tem o ingresso':brl(l.preco)}`, owns(l.id)?'Assistir agora':'Comprar e assistir', `data-rv="live" data-id="${l.id}"`)}</div>`).join('')}
  ${sec('Próximas transmissões', next.length)}<div class="list">${next.map(l => `<button class="tr" data-rv="live" data-id="${l.id}">${cover(l.id,{v:l.v,zoom:1})}<div class="tx"><div class="t1">${esc(l.t)}</div><div class="t2">${esc(l.nome||A(l.a).nome)} · ${dmy(l.data)} às ${l.hora}</div></div><span class="pill ${owns(l.id)?'ok':'gold'}">${owns(l.id)?'Garantido':brl(l.preco)}</span></button>`).join('')}</div>
  ${exemplo('Como funciona: o artista define o preço do evento e a gravadora fica com uma parte de cada ingresso digital. Replay por 7 dias. Preços e datas de exemplo.')}`;
}
function exPartituras(){
  const k = (PBF.find(x => x[0] === RS.pbf) || PBF[0])[1];
  const songs = PBSONGS.map(F).filter(Boolean);
  return `${cartBar()}<div style="padding:8px 20px 0">${banner('gold', 'LOJA DA GRAVADORA', 'Playbacks e partituras oficiais', 'Compre o arquivo uma vez e use para sempre: playback, partitura, cifra, kit de ensaio por voz e multitrack.', '', 'data-rv="nop"')}</div>
  ${sec('Pacotes com desconto')}<div class="row">${PACKS.map(p => `<button class="prod" data-rv="pack" data-id="${p.id}">${cover(p.id,{v:p.v,title:p.t,kick:'Pacote',fs:16,mk:1,extra:`<span class="badge b-tl b-live" style="background:#F5A623;color:#1b1100">-${Math.round((1-p.preco/p.de)*100)}%</span>`})}<div class="pp">${esc(p.t)}</div><div class="pc">${owns(p.id)?'Comprado':`<s style="color:var(--mut)">${brl(p.de)}</s> ${brl(p.preco)}`}</div></button>`).join('')}</div>
  <div class="chips" style="margin-top:18px">${PBF.map(([n]) => `<button class="chip ${RS.pbf===n?'on':''}" data-rv="pbf" data-id="${n}">${n}</button>`).join('')}</div>
  <div class="list">${songs.map(f => { const fm = k ? FMT.filter(x => x[0] === k) : FMT; const min = Math.min(...fm.map(x => x[3])); const comprado = FMT.filter(x => owns('pb:'+f.id+':'+x[0])).length;
    return `<button class="tr" data-rv="song" data-id="${f.id}">${cover(f.id,{v:f.v,zoom:1})}<div class="tx"><div class="t1">${esc(f.t)}</div><div class="t2">${esc(A(f.a).nome)} · ${k ? esc(fm[0][1]) : FMT.length + ' formatos'}${comprado?` · <span style="color:var(--ok)">${comprado} comprado${comprado>1?'s':''}</span>`:''}</div></div><span class="pill gold">${k?'':'a partir de '}${brl(min)}</span></button>`; }).join('')}</div>
  <div class="note">Quem tem a Licença Igreja já usa todos os playbacks no Modo Igreja enquanto a licença estiver ativa. Aqui a pessoa compra o arquivo para baixar e guardar. Preços de exemplo.</div>`;
}
function exCursos(){
  const areas = ['Todos','Canto','Som','Produção'], cs = CURSOS.filter(c => RS.curf === 'Todos' || c.area === RS.curf), meus = CURSOS.filter(c => owns(c.id));
  return `<div style="padding:8px 20px 0">${banner('blue', 'NT ESCOLA DE MÚSICA', 'Aprenda com quem grava na Novo Tempo', 'Cursos de canto, operação de som e sonoplastia, com certificado. Primeira aula grátis.', '', 'data-rv="nop"')}</div>
  ${meus.length ? sec('Continuar estudando') + `<div class="list">${meus.map(c => `<button class="tr" data-rv="curso" data-id="${c.id}">${cover(c.id,{cor:c.cor,deco:1})}<div class="tx"><div class="t1">${esc(c.t)}</div><div class="t2">Aula 3 de ${c.aulas}</div><div class="rvprog"><i style="width:${Math.round(300/c.aulas)}%"></i></div></div>${ic('play','width:18px;height:18px')}</button>`).join('')}</div>` : ''}
  <div class="chips" style="margin-top:18px">${areas.map(a => `<button class="chip ${RS.curf===a?'on':''}" data-rv="curf" data-id="${a}">${a}</button>`).join('')}</div>
  <div class="rvgrid">${cs.map(cursoCard).join('')}</div>
  ${exemplo('Cursos e professores de exemplo. O artista que dá o curso recebe uma parte de cada matrícula.')}`;
}
function exStudios(){
  return `<div style="padding:8px 20px 0">${banner('gold', 'NT STUDIOS', 'Para quem canta, compõe e cria', 'Plano Pro, concurso da gravadora e cursos. Um espaço separado para quem quer ir além de ouvir.', '', 'data-rv="nop"')}</div>
  <div class="prof" style="padding:16px 20px 0">
  <button data-rv="pro">${ic('pen')}<span class="sp"><b>Plano Pro</b><br><small style="color:var(--mut)">${RS.pro?'Você é '+esc(PRO.find(p=>p.id===RS.pro).t):'Envie composições para a gravadora ouvir'}</small></span>${RS.pro?'<span class="pill ok">Ativo</span>':`<span class="pill gold">${brl(19.9)}/mês</span>`}</button>
  <button data-rv="concurso">${ic('trophy')}<span class="sp"><b>Concurso NT Studios 2027</b><br><small style="color:var(--mut)">Inscrições abertas até 31/01</small></span>${RS.ins?'<span class="pill ok">Inscrito</span>':'<span class="pill gold">R$ 30</span>'}</button>
  <button data-rv="excursos">${ic('mic')}<span class="sp"><b>Cursos de canto e som</b><br><small style="color:var(--mut)">${CURSOS.length} cursos com certificado</small></span>${ic('arrowR','width:16px;height:16px')}</button>
  <button data-rv="membros">${ic('star')}<span class="sp"><b>Membros dos artistas</b><br><small style="color:var(--mut)">Apoie quem você ouve</small></span>${ic('arrowR','width:16px;height:16px')}</button>
  </div>
  ${sec('Finalistas da última edição','vote no app')}<div class="list">${CANDS.map(candRow).join('')}</div>
  ${exemplo('Candidatos, preços e datas de exemplo.')}`;
}
function exMerch(){
  const lim = MERCH.filter(m => m.tot), out = MERCH.filter(m => !m.tot);
  return `<div style="padding:8px 20px 0">${banner('dark', 'EDIÇÕES LIMITADAS', 'Para quem gosta de ter o disco na mão', 'Vinil numerado, box autografado e produtos oficiais dos artistas. Membros compram antes, na pré-venda.', '', 'data-rv="nop"')}</div>
  ${sec('Tiragem limitada')}<div class="rvgrid prods">${lim.map(m => `<button class="rvmc" data-rv="merch" data-id="${m.id}">${cover(m.id,{v:m.v,title:m.t,kick:A(m.a).nome,fs:15,mk:1})}<div class="pp">${esc(m.t)}</div><div class="rvstock"><i style="width:${Math.round(m.resta/m.tot*100)}%"></i></div><div class="pm">Restam ${m.resta} de ${m.tot}</div><div class="pc">${owns(m.id)?'Pedido feito':brl(m.preco)}</div></button>`).join('')}</div>
  ${sec('Produtos oficiais')}<div class="row">${out.map(merchCard).join('')}</div>${exemplo()}`;
}
function exEmpresas(){
  return `<div style="padding:8px 20px 0">${banner('blue', 'NT AMBIENTE · PARA EMPRESAS', 'O catálogo da Novo Tempo no seu espaço', 'Licença de uso para rádios, TVs, escolas, hospitais e lojas, com playlists ambiente e documentação para direitos autorais.', 'Pedir proposta', 'data-rv="b2bform"')}</div>
  ${sec('Para quem é')}<div class="list">${AMB.map(s => `<button class="tr" data-rv="b2bform" data-id="${s.id}"><div class="num">${ic(s.ic,'width:20px;height:20px')}</div><div class="tx"><div class="t1">${esc(s.t)}</div><div class="t2">${esc(s.sub)}</div></div><span class="pill gold">${esc(s.preco)}</span></button>`).join('')}</div>
  ${sec('Canais ambiente','toque para ouvir')}<div class="mgrid">${CANAIS.map(c => `<button class="mood" data-play="${c.f[0]}" data-list="${c.f.join(',')}" style="background:linear-gradient(140deg,${c.cor[0]},${c.cor[1]})">${ic('radio','width:24px;height:24px')}<b>${esc(c.t)}</b><span>${esc(c.sub)}</span></button>`).join('')}</div>
  ${sec('O que vem na licença')}<ul class="rvul">${['Tocador próprio para o estabelecimento, sem anúncios','Horários programados (manhã calma, tarde animada)','Relatório de execução para direitos autorais','Vinhetas e trilhas para rádio e TV (sob proposta)','Nota fiscal e contrato com a gravadora'].map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  ${exemplo('Valores de exemplo. A licença de execução pública e o contrato final dependem da área jurídica da gravadora.')}`;
}
const candRow = c => { const v = RS.votes.includes(c.id); return `<div class="trw"><div class="tr">${cover(c.id,{v:c.v,zoom:1})}<div class="tx"><div class="t1">${esc(c.n)}</div><div class="t2">${esc(c.c)} · ${(c.votos + (v?1:0)).toLocaleString('pt-BR')} votos</div></div></div><button class="btn sm ${v?'ghost on':''}" data-rv="vote" data-id="${c.id}">${v?'Votou':'Votar'}</button></div>`; };

/* ---------------- telas (sheets) ---------------- */
function sLive(id){
  const l = LIVES.find(x => x.id === id), on = owns(id), d = daysTo(l.data), nome = l.nome || A(l.a).nome;
  openSheet(`${hd('PAY-PER-VIEW', nome)}<div class="bd">
  <div style="padding:6px 20px 0"><div class="vprev">${cover(l.id+'big',{v:l.v,q:'maxresdefault',title:PHOTOS?'':l.t,kick:PHOTOS?'':l.tipo,fs:20,extra:`<span class="badge b-tl ${l.live?'b-live':'b-dur'}">${l.live?'● AO VIVO':esc(dmy(l.data)+' · '+l.hora)}</span>`})}${on?`<button class="pb" data-rv="watch" data-id="${id}" aria-label="Assistir"><span>${ic('play','fill:#0A111F;stroke:none')}</span></button>`:''}</div></div>
  <div style="padding:14px 20px 0"><div class="eyebrow">${esc(l.tipo)}</div><h3 style="margin:4px 0 6px;font-size:21px">${esc(l.t)}</h3><div style="color:var(--mut);font-size:13.5px">${l.live?`${kfmt(l.vendidos)} pessoas assistindo agora`:`${dmy(l.data)} às ${l.hora} · faltam ${d} dias · ${kfmt(l.vendidos)} ingressos vendidos`}</div>
  <p style="color:#cbd5e1;font-size:14px">${esc(l.desc)}</p></div>
  ${!l.live?`<div class="cd" style="margin:4px 20px 14px">${[[d,'dias'],[(23 - new Date().getHours() + 24) % 24,'horas'],[59 - new Date().getMinutes(),'min']].map(([n,lb]) => `<div><b>${n}</b><span>${lb}</span></div>`).join('')}</div>`:''}
  <div style="padding:0 20px">${on ? `<button class="btn block" data-rv="watch" data-id="${id}">${ic('play','fill:#1b1100;stroke:none;width:16px')} ${l.live?'Assistir agora':'Ingresso garantido · ver detalhes'}</button>` : `<button class="btn block" data-rv="buy" data-id="${id}">Comprar ingresso digital · ${brl(l.preco)}</button>`}
  <button class="btn block ghost" style="margin-top:8px" data-rv="gift" data-id="${id}">${ic('gift','width:16px;height:16px')} Dar de presente</button></div>
  ${sec('O que está incluído')}<ul class="rvul">${['Transmissão ao vivo em alta qualidade','Chat com outros fãs durante o evento','Replay liberado por 7 dias','Membros do artista: 10% de desconto'].map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  ${l.a && !l.nome ? `<div class="prof" style="padding:14px 20px 0"><button data-artist="${l.a}">${ic('user')}<span class="sp">Ver ${esc(nome)}</span>${ic('arrowR','width:16px;height:16px')}</button></div>` : ''}
  ${exemplo()}</div>`);
}
function sSong(sid){
  const f = F(sid), a = A(f.a), tom = RS.tom[sid] || 'Original';
  openSheet(`${hd('PLAYBACKS E PARTITURAS', f.t)}<div class="bd">
  <div class="cphead">${cover(sid,{v:f.v,zoom:1,style:'width:92px;height:92px;border-radius:14px;flex:none'})}<div><div style="font:800 20px var(--hd)">${esc(f.t)}</div><div style="color:var(--mut);font-size:13px">${esc(a.nome)} · ${esc(f.album)}</div><button class="btn sm ghost" style="margin-top:8px" data-play="${sid}" data-list="${sid}">${ic('play','width:15px;height:15px')} Ouvir prévia</button></div></div>
  <div style="padding:0 20px"><div class="eyebrow" style="margin-bottom:8px">Tonalidade do playback</div><div class="chips" style="padding:0;margin:0">${['Original','-2','-1','+1','+2'].map(t => `<button class="chip ${tom===t?'on':''}" data-rv="tom" data-id="${sid}:${t}">${t==='Original'?'Tom original':t+' semitom'}</button>`).join('')}</div></div>
  ${sec('Escolha o formato')}<div class="list">${FMT.map(([k,n,s,p,i]) => { const id = 'pb:'+sid+':'+k, o = owns(id), inC = RS.cart.includes(id);
    return `<div class="trw"><div class="tr"><div class="num">${ic(i,'width:20px;height:20px')}</div><div class="tx"><div class="t1">${n}</div><div class="t2">${s}</div></div></div>${o?`<button class="btn sm ghost on" data-rv="dl" data-id="${id}">${ic('dl','width:15px;height:15px')} Baixar</button>`:`<button class="btn sm ${inC?'ghost on':''}" data-rv="cartadd" data-id="${id}">${inC?'No carrinho':brl(p)}</button>`}</div>`; }).join('')}</div>
  ${sec('Kit de ensaio por voz','ouça cada naipe')}<div class="rvvoz">${['Soprano','Contralto','Tenor','Baixo'].map(v => `<button class="chip" data-rv="voz" data-id="${v}">${ic('play','width:13px;height:13px')} ${v}</button>`).join('')}</div>
  <div style="padding:16px 20px 0;display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-rv="partprev" data-id="${sid}">${ic('file','width:16px;height:16px')} Ver amostra da partitura</button></div>
  ${cartBar() ? `<div style="padding:16px 20px 0">${cartBar()}</div>` : ''}
  ${exemplo('Arquivos de exemplo. No app final, cada compra gera um recibo e uma licença de uso em culto e ensaio.')}</div>`);
}
function sPack(id){
  const it = ITEMS[id], p = PACKS.find(x => x.id === id), on = owns(id);
  openSheet(`${hd('PACOTE', it.t)}<div class="bd"><div style="padding:6px 20px 0"><div class="vprev">${cover(id+'big',{v:it.v,q:'maxresdefault',title:it.t,kick:'Pacote',fs:22,mk:1})}</div>
  <h3 style="margin:14px 0 4px;font-size:21px">${esc(it.t)}</h3><div style="color:var(--mut);font-size:13.5px">${esc(it.sub)}</div>
  <div style="margin:12px 0;font:800 26px var(--hd);color:var(--gold)">${brl(it.preco)} ${p?`<s style="font:500 14px Inter;color:var(--mut)">${brl(p.de)}</s>`:''}</div>
  ${on?`<button class="btn block ghost on" data-rv="dl" data-id="${id}">${ic('dl','width:16px;height:16px')} Baixar tudo</button>`:`<button class="btn block" data-rv="buy" data-id="${id}">Comprar pacote</button><button class="btn block ghost" style="margin-top:8px" data-rv="cartadd" data-id="${id}">${RS.cart.includes(id)?'Já está no carrinho':'Adicionar ao carrinho'}</button>`}</div>
  ${exemplo()}</div>`);
}
function sCurso(id){
  const c = CURSOS.find(x => x.id === id), on = owns(id), prof = c.prof ? A(c.prof).nome : c.instrutor;
  openSheet(`${hd('NT ESCOLA DE MÚSICA', c.t)}<div class="bd"><div style="padding:6px 20px 0"><div class="vprev">${cover(id+'big',{cor:c.cor,deco:1,title:c.t,kick:c.area+' · '+c.nivel,fs:22,mk:1})}<button class="pb" data-rv="aula" data-id="${id}" aria-label="Assistir aula"><span>${ic('play','fill:#0A111F;stroke:none')}</span></button></div>
  <h3 style="margin:14px 0 4px;font-size:21px">${esc(c.t)}</h3><div style="color:var(--mut);font-size:13.5px">com ${esc(prof)} · ${c.aulas} aulas · ${c.horas} · ${kfmt(c.alunos)} alunos</div>
  ${on?`<div class="rvprog big"><i style="width:${Math.round(300/c.aulas)}%"></i></div><div style="font-size:12.5px;color:var(--mut)">3 de ${c.aulas} aulas concluídas</div><button class="btn block" style="margin-top:12px" data-rv="aula" data-id="${id}">${ic('play','fill:#1b1100;stroke:none;width:16px')} Continuar: aula 4</button>`
       :`<div style="margin:12px 0;font:800 26px var(--hd);color:var(--gold)">${brl(c.preco)} <small style="font:500 13px Inter;color:var(--mut)">ou 6x de ${brl(c.preco/6)}</small></div><button class="btn block" data-rv="buy" data-id="${id}">Matricular-se</button><button class="btn block ghost" style="margin-top:8px" data-rv="aula" data-id="${id}">Assistir a primeira aula grátis</button>`}</div>
  ${sec('Módulos')}<div class="list">${c.mods.map((m,i) => `<button class="tr" data-rv="aula" data-id="${id}"><div class="num">${i+1}</div><div class="tx"><div class="t1">${esc(m)}</div><div class="t2">${Math.round(c.aulas/c.mods.length)} aulas</div></div>${on||i===0?ic('play','width:18px;height:18px'):ic('lock','width:18px;height:18px;color:var(--mut)')}</button>`).join('')}</div>
  ${sec('Você recebe')}<ul class="rvul">${['Certificado da NT Escola de Música','Material em PDF e áudios de exercício','Acesso por 12 meses','Desconto no Plano Pro e no Concurso NT Studios'].map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  ${c.prof?`<div class="prof" style="padding:14px 20px 0"><button data-artist="${c.prof}">${ic('user')}<span class="sp">Ver ${esc(prof)}</span>${ic('arrowR','width:16px;height:16px')}</button></div>`:''}
  ${exemplo('Curso e professor de exemplo.')}</div>`);
}
function sMerch(id){
  const m = MERCH.find(x => x.id === id), on = owns(id), mb = RS.member.includes(m.a);
  openSheet(`${hd('LOJA DO ARTISTA', A(m.a).nome)}<div class="bd"><div style="padding:6px 20px 0"><div class="vprev" style="aspect-ratio:1">${cover(id+'big',{v:m.v,q:'maxresdefault',title:m.t,kick:A(m.a).nome,fs:24,mk:1})}</div>
  <h3 style="margin:14px 0 4px;font-size:21px">${esc(m.t)}</h3><div style="color:var(--mut);font-size:13.5px">${esc(m.sub)}</div>
  ${m.tot?`<div class="rvstock big"><i style="width:${Math.round(m.resta/m.tot*100)}%"></i></div><div style="font-size:12.5px;color:var(--gold)">Restam ${m.resta} de ${m.tot} unidades numeradas</div>`:''}
  <div style="margin:12px 0;font:800 26px var(--hd);color:var(--gold)">${brl(m.preco)}${mb?` <small style="font:500 13px Inter;color:var(--ok)">membro: ${brl(m.preco*.9)}</small>`:''}</div>
  ${on?`<button class="btn block ghost on" data-rv="track" data-id="${id}">${ic('car','width:16px;height:16px')} Pedido feito · acompanhar entrega</button>`:`<button class="btn block" data-rv="buy" data-id="${id}">Comprar</button>`}
  ${!mb?`<button class="btn block ghost" style="margin-top:8px" data-rv="member" data-id="${m.a}">${ic('star','width:16px;height:16px')} Membros compram antes e com 10% off</button>`:''}</div>
  ${exemplo('Produto de exemplo. Envio pelos Correios para todo o Brasil.')}</div>`);
}
function sPro(){
  if (RS.pro){
    const p = PRO.find(x => x.id === RS.pro);
    const obras = [['Luz no Caminho','Ouvida pela gravadora','ok'],['Cântico da Manhã','Em análise','gold'],['Até o Fim','Enviada hoje','mut']];
    openSheet(`${hd('NT STUDIOS · PRO', p.t)}<div class="bd"><div class="cphead">${avatarOf({nome:'Gabriel',cor:'linear-gradient(135deg,#F5A623,#8a5a07)'},64)}<div><div style="font:800 20px var(--hd)">Gabriel</div><span class="pill gold">${esc(p.t)}</span></div></div>
    <div class="kpis">${[['1.284','ouvintes das demos'],['96','seguidores novos'],['3','composições enviadas'],['15/01','próxima audição da gravadora']].map(([b,s]) => `<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <div style="padding:16px 20px 0"><button class="btn block" data-rv="sendsong">${ic('upload','width:16px;height:16px')} Enviar nova composição</button></div>
    ${sec('Minhas composições')}<div class="list">${obras.map(([t,s,c]) => `<div class="trw"><div class="tr"><div class="num">${ic('music','width:20px;height:20px')}</div><div class="tx"><div class="t1">${t}</div><div class="t2">Letra, demo e cifra</div></div></div><span class="pill ${c}">${s}</span></div>`).join('')}</div>
    <div class="prof" style="padding:16px 20px 0"><button data-rv="concurso">${ic('trophy')}<span class="sp">Concurso NT Studios · prioridade Pro</span>${ic('arrowR','width:16px;height:16px')}</button><button data-rv="cancelpro">${ic('x')}<span class="sp">Cancelar o Plano Pro</span></button></div>
    ${exemplo('Painel de exemplo.')}</div>`);
    return;
  }
  openSheet(`${hd('NT STUDIOS', 'Plano Pro')}<div class="bd"><div style="padding:6px 20px 0">${banner('gold','PLANO PRO','Para quem compõe e cria','Nem todo mundo precisa. É para quem quer mostrar o próprio trabalho à gravadora e acompanhar os números.','','data-rv="nop"')}</div>
  <div class="plans" style="margin-top:16px">${PRO.map(p => `<div class="plan hl"><div class="pt"><span class="pn">${ic(p.ic,'width:18px;height:18px;vertical-align:-3px')} ${p.t}</span><span class="pr">${brl(p.preco)}/mês</span></div><ul>${p.b.map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul><button class="btn sm block" style="margin-top:12px" data-rv="buy" data-id="pro:${p.id}">Assinar ${p.t}</button></div>`).join('')}</div>
  <div class="note">O Plano Pro é separado dos planos de ouvinte: dá para ter o Individual ou a Família e somar o Pro. Valores de exemplo.</div></div>`);
}
function sConcurso(){
  const fases = [['Inscrições','até 31/01/2027','done'],['Seleção do júri da gravadora','fevereiro','nx'],['Votação popular no app','março','nx'],['Final ao vivo (pay-per-view)','10/04/2027','nx']];
  openSheet(`${hd('NT STUDIOS', 'Concurso 2027')}<div class="bd"><div style="padding:6px 20px 0"><div class="vprev">${cover('concursobig',{v:'fcOxkFoRCto',q:'maxresdefault',title:'Concurso NT Studios 2027',kick:'Novas vozes e novas canções',fs:22,mk:1})}</div>
  <h3 style="margin:14px 0 4px;font-size:21px">Concurso NT Studios 2027</h3><div style="color:#cbd5e1;font-size:14px">Para cantores, grupos vocais e compositores. Quem vencer grava um single e um clipe com a Gravadora Novo Tempo.</div>
  <div style="margin:14px 0 0">${RS.ins?`<button class="btn block ghost on" data-rv="nop">${ic('check','width:16px;height:16px')} Inscrição confirmada · categoria Cantores</button>`:`<button class="btn block" data-rv="inscrever">Inscrever-me · ${brl(30)}</button>`}</div></div>
  ${sec('Categorias')}<div class="list">${[['mic','Cantores','Solo, com vídeo de até 3 minutos'],['users','Grupos vocais','Duplas, trios, quartetos e corais'],['pen','Compositores','Canção inédita com letra e demo']].map(([i,t,s]) => `<div class="tr"><div class="num">${ic(i,'width:20px;height:20px')}</div><div class="tx"><div class="t1">${t}</div><div class="t2">${s}</div></div></div>`).join('')}</div>
  ${sec('Etapas')}<div class="rvtl">${fases.map(([t,d,s]) => `<div class="${s}"><i></i><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  <div style="padding:14px 20px 0"><button class="btn block ghost" data-rv="live" data-id="lv-final-studios">${ic('video','width:16px;height:16px')} Ingresso para a final ao vivo · ${brl(9.9)}</button></div>
  ${sec('Votação popular','edição de exemplo')}<div class="list">${CANDS.map(candRow).join('')}</div>
  ${exemplo('Regulamento, datas, prêmio e candidatos de exemplo.')}</div>`);
}

/* ---------------- modais ---------------- */
function mCheckout(ids, opt={}){
  ids = ids.filter(id => ITEMS[id]); if (!ids.length) return;
  const its = ids.map(id => ITEMS[id]), tot = its.reduce((s,i) => s + i.preco, 0), mes = its.some(i => i.mes), frete = its.some(i => i.tipo === 'merch');
  modal(`<h3>${opt.gift?'Dar de presente':'Finalizar compra'}</h3><div class="list" style="padding:0">${its.map((i,k) => `<div class="tr"><div class="tx"><div class="t1">${esc(i.t)}</div><div class="t2">${esc(i.sub)}</div></div><b style="white-space:nowrap">${brl(i.preco)}${i.mes?'<small>/mês</small>':''}</b></div>`).join('')}</div>
  ${frete?`<label style="display:block;margin-top:12px;font-size:13px;color:var(--mut)">CEP para entrega<input id="rvcep" placeholder="00000-000" inputmode="numeric" style="margin-top:6px"></label>`:''}
  ${opt.gift?`<label style="display:block;margin-top:12px;font-size:13px;color:var(--mut)">Para quem? (e-mail ou @ no app)<input placeholder="@amigo" style="margin-top:6px"></label>`:''}
  <div class="eyebrow" style="margin:16px 0 8px">Forma de pagamento</div><div class="seg2 three" style="margin:0">${[['pix','Pix'],['cartao','Cartão'],['gpay','Google Pay']].map(([k,n]) => `<button class="${RS.pay===k?'on':''}" data-rv="pay" data-id="${k}">${n}</button>`).join('')}</div>
  <div style="display:flex;justify-content:space-between;margin:16px 0 12px;font:700 17px var(--hd)"><span>Total${frete?' + frete grátis':''}</span><span style="color:var(--gold)">${brl(tot)}${mes?'<small style="font-size:12px">/mês</small>':''}</span></div>
  <button class="btn block" id="rvpay" data-rv="pagar" data-id="${ids.join(',')}" data-gift="${opt.gift?1:''}">${mes?'Assinar':'Pagar'} ${brl(tot)}</button>
  <div style="font-size:11.5px;color:var(--mut);text-align:center;margin-top:8px">Pagamento simulado. Nada é cobrado nesta prévia.${mes?' Cancele quando quiser.':''}</div>${closeBtn('Cancelar')}`);
}
function mCart(){
  if (!RS.cart.length){ modal(`<h3>Carrinho vazio</h3><p style="color:var(--mut)">Escolha playbacks, partituras ou pacotes na loja.</p>${closeBtn()}`); return; }
  modal(`<h3>Carrinho</h3><div class="list" style="padding:0">${RS.cart.map(id => { const i = ITEMS[id]; return `<div class="trw"><div class="tr"><div class="tx"><div class="t1">${esc(i.t)}</div><div class="t2">${esc(i.sub)}</div></div><b style="white-space:nowrap">${brl(i.preco)}</b></div><button class="ib" data-rv="cartrm" data-id="${id}" aria-label="Remover">${ic('trash','width:18px;height:18px')}</button></div>`; }).join('')}</div>
  <div style="display:flex;justify-content:space-between;margin:14px 0;font:700 17px var(--hd)"><span>Total</span><span style="color:var(--gold)">${brl(cartTotal())}</span></div>
  <button class="btn block" data-rv="checkoutcart">Finalizar compra</button>${closeBtn('Continuar comprando')}`);
}
function mWatch(id){
  const l = LIVES.find(x => x.id === id);
  if (!l.live){ modal(`<h3>Ingresso garantido</h3><p style="color:var(--mut);font-size:13.5px;margin-top:0">${esc(l.t)} começa em ${dmy(l.data)} às ${l.hora}. Você recebe um aviso no sininho 30 minutos antes, e o replay fica liberado por 7 dias.</p><div class="cd">${[[daysTo(l.data),'dias'],[(23 - new Date().getHours() + 24) % 24,'horas'],[59 - new Date().getMinutes(),'min']].map(([n,lb]) => `<div><b>${n}</b><span>${lb}</span></div>`).join('')}</div><button class="btn block ghost" data-act="share">Convidar amigos</button>${closeBtn()}`); return; }
  const chat = [['Ana','Que voz! 🙌'],['Pedro','Toca Saudade por favor'],['Lúcia','Assistindo de Manaus'],['Rafael','Essa inédita é linda demais'],['Membro · Carla','Obrigada pelo luau!']];
  modal(`<div class="vprev">${cover(l.id+'live',{v:l.v,q:'maxresdefault',extra:`<span class="badge b-tl b-live">● AO VIVO</span><span class="badge b-br b-dur">${ic('users','width:12px;height:12px;vertical-align:-2px')} ${kfmt(l.vendidos)}</span>`})}</div>
  <h3 style="margin-top:12px">${esc(l.t)}</h3><div class="rvchat">${chat.map(([n,m]) => `<div><b>${esc(n)}</b> ${esc(m)}</div>`).join('')}</div>
  <div style="display:flex;gap:8px;margin-top:10px"><input id="rvchi" placeholder="Escreva no chat"><button class="btn" data-rv="chat">Enviar</button></div>
  <div style="font-size:11.5px;color:var(--mut);margin-top:8px">Na prévia o vídeo não toca. No app final, a transmissão ao vivo entra aqui.</div>${closeBtn()}`);
}
function mMember(aid){
  const a = A(aid), on = RS.member.includes(aid);
  modal(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">${cover(aid+'m',{v:a.capa,zoom:1,style:'width:56px;height:56px;border-radius:50%;flex:none'})}<div><div class="eyebrow">Membros</div><div style="font:800 18px var(--hd)">${esc(a.nome)}</div></div></div>
  <p style="color:#cbd5e1;font-size:13.5px;margin-top:0">Apoie o ministério de ${esc(a.nome)} todo mês e receba conteúdo que só os membros veem. A maior parte do valor vai para o artista.</p>
  <ul class="rvul" style="padding:0">${MEMBRO.beneficios.map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  ${on?`<button class="btn block ghost on" data-rv="unmember" data-id="${aid}">Você é membro · cancelar</button>`:`<button class="btn block" style="margin-top:12px" data-rv="buy" data-id="mb:${aid}">Ser membro · ${brl(MEMBRO.preco)}/mês</button>`}${closeBtn('Agora não')}`);
}
function mStaff(sid){
  const f = F(sid);
  const notes = Array.from({length:14}, (_,i) => { const y = 20 + ((hash(sid+i) % 9) * 4), x = 46 + i * 19; return `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.6" transform="rotate(-20 ${x} ${y})" fill="#0A111F"/><line x1="${x+4.6}" y1="${y}" x2="${x+4.6}" y2="${y-22}" stroke="#0A111F" stroke-width="1.2"/>`; }).join('');
  const staff = y0 => [0,1,2,3,4].map(i => `<line x1="8" x2="312" y1="${y0+i*8}" y2="${y0+i*8}" stroke="#0A111F" stroke-width=".8"/>`).join('');
  modal(`<h3>Amostra · ${esc(f.t)}</h3><div class="rvsheet"><div style="font:700 15px Georgia,serif;text-align:center;color:#0A111F">${esc(f.t)}</div><div style="font:12px Georgia,serif;text-align:right;color:#333">${esc(A(f.a).nome)} · arr. SATB</div>
  ${[0,1].map(r => `<svg viewBox="0 0 320 70" style="width:100%;display:block;margin-top:8px">${staff(14)}<text x="10" y="42" font-size="34" fill="#0A111F" font-family="serif">𝄞</text>${notes}</svg>`).join('')}<div class="rvwm">AMOSTRA</div></div>
  <button class="btn block" style="margin-top:12px" data-rv="cartadd" data-id="pb:${sid}:part">Comprar partitura · ${brl(12.9)}</button>${closeBtn()}`);
}
function mForm2(title, fields, btn, okMsg, after){
  modal(`<h3>${title}</h3><form class="form" style="padding:0" id="rvform">${fields.map(([l,ph,tp]) => tp==='file' ? `<button type="button" class="fz" data-act="fz">${ic('upload','width:18px;height:18px')}${l}</button>` : tp==='area' ? `<label>${l}<textarea rows="4" placeholder="${esc(ph)}"></textarea></label>` : Array.isArray(tp) ? `<label>${l}<select>${tp.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>` : `<label>${l}<input placeholder="${esc(ph)}"></label>`).join('')}<button class="btn block">${btn}</button></form>${closeBtn('Cancelar')}`);
  $('#rvform').onsubmit = e => { e.preventDefault(); closeModal(); if (okMsg) toast(okMsg); if (after) after(); };
}
function mCompras(){
  const its = RS.owned.filter(id => ITEMS[id]);
  modal(`<h3>Minhas compras e ingressos</h3>${its.length?`<div class="list" style="padding:0">${its.map(id => { const i = ITEMS[id]; const act = i.tipo==='live'?'live':i.tipo==='curso'?'curso':i.tipo==='merch'?'merch':i.tipo==='membro'?'member':i.tipo==='pro'?'pro':i.tipo==='concurso'?'concurso':i.song?'song':'pack';
    const did = i.tipo==='membro'?i.seed:i.song||id; return `<button class="tr" data-rv="${act}" data-id="${did}"><div class="tx"><div class="t1">${esc(i.t)}</div><div class="t2">${esc(i.sub)}</div></div>${ic('arrowR','width:16px;height:16px')}</button>`; }).join('')}</div>`:'<p style="color:var(--mut)">Nada ainda. Ingressos, playbacks, cursos e pedidos aparecem aqui.</p>'}${closeBtn()}`);
}

/* ---------------- pagamento simulado ---------------- */
function concluir(ids, gift){
  const its = ids.map(id => ITEMS[id]);
  if (!gift) ids.forEach(id => {
    if (!RS.owned.includes(id)) RS.owned.push(id);
    const it = ITEMS[id];
    if (it.tipo === 'membro' && !RS.member.includes(it.seed)) RS.member.push(it.seed);
    if (it.tipo === 'pro') RS.pro = it.seed;
    if (it.tipo === 'concurso') RS.ins = true;
  });
  RS.cart = RS.cart.filter(id => !ids.includes(id)); save();
  const first = its[0];
  const next = gift ? ['Presente enviado','Quem recebe ganha o acesso na hora.'] :
    first.tipo === 'live' ? ['Ingresso garantido','Você recebe um aviso no sininho antes de começar.'] :
    first.tipo === 'pb' ? ['Compra concluída','Os arquivos já estão em Minhas compras para baixar.'] :
    first.tipo === 'curso' ? ['Matrícula feita','A primeira aula já está liberada.'] :
    first.tipo === 'merch' ? ['Pedido feito','Você acompanha a entrega em Minhas compras.'] :
    first.tipo === 'membro' ? ['Agora você é membro','O conteúdo exclusivo já está liberado no perfil do artista.'] :
    first.tipo === 'pro' ? ['Plano Pro ativo','Já dá para enviar composições para a gravadora.'] :
    ['Inscrição confirmada','Envie seu vídeo até 31/01. A gravadora responde pelo sininho.'];
  modal(`<div style="text-align:center;padding:10px 0 4px"><div class="rvok">${ic('check','width:34px;height:34px')}</div><h3 style="margin-top:12px">${next[0]}</h3><p style="color:var(--mut);margin-top:0;font-size:13.5px">${next[1]}</p></div><button class="btn block" data-act="closemodal">Pronto</button>`);
  refreshAll();
}

/* ---------------- ganchos nas telas existentes ---------------- */
window.RVX = { aovivo:exAoVivo, partituras:exPartituras, cursos:exCursos, studios:exStudios, merch:exMerch, empresas:exEmpresas };
const novas = [['aovivo','Ao vivo'],['partituras','Playbacks e partituras'],['cursos','Cursos'],['studios','NT Studios'],['merch','Edições limitadas']];
EXT.splice(1, 0, ...novas);
EXT.splice(EXT.findIndex(e => e[0] === 'loja'), 0, ['empresas','Para empresas']);

window.rvHomeTop = () => { const l = LIVES.find(x => x.live), up = LIVES.filter(x => !x.live && x.id !== 'lv-final-studios');
  return `<div style="padding:14px 20px 0">${banner('live', '● AO VIVO AGORA · PAY-PER-VIEW', esc(l.t) + ' · ' + esc(A(l.a).nome), `${kfmt(l.vendidos)} assistindo · ${owns(l.id)?'você tem o ingresso':'ingresso '+brl(l.preco)}`, owns(l.id)?'Assistir':'Assistir agora', `data-rv="live" data-id="${l.id}"`)}</div>
  ${sec('Ao vivo e estreias','pague só o evento', 'data-explore="aovivo"')}<div class="row">${up.map(liveCard).join('')}</div>
  ${sec('Playbacks e partituras','loja oficial', 'data-explore="partituras"')}<div class="row">${PACKS.map(p => prodCard(p.id,'Pacote')).join('')}${['digno','esteeotempo','sondame','fiel'].map(s => `<button class="prod" data-rv="song" data-id="${s}">${cover('pbh'+s,{v:F(s).v,title:F(s).t,kick:'Playback · partitura · kit',fs:16,mk:1})}<div class="pp">${esc(F(s).t)}</div><div class="pc">a partir de ${brl(4.9)}</div></button>`).join('')}</div>`; };
window.rvHomeMid = () => `${sec('NT Studios','para quem canta e compõe', 'data-explore="studios"')}<div class="rvtiles"><button data-rv="excursos" style="background:linear-gradient(140deg,#7a1f3d,#1d0a12)">${ic('mic','width:24px;height:24px')}<b>Cursos</b><span>Canto, som e sonoplastia</span></button><button data-rv="pro" style="background:linear-gradient(140deg,#8a5a07,#1a1203)">${ic('pen','width:24px;height:24px')}<b>Plano Pro</b><span>Envie suas composições</span></button><button data-rv="concurso" style="background:linear-gradient(140deg,#0b3b78,#050d1c)">${ic('trophy','width:24px;height:24px')}<b>Concurso</b><span>Inscrições abertas</span></button></div>
  ${sec('Edições limitadas','vinil, box e autografados', 'data-explore="merch"')}<div class="row">${MERCH.filter(m => m.tot).map(merchCard).join('')}</div>`;
window.rvArtistTop = id => { const a = A(id), on = RS.member.includes(id), lv = LIVES.filter(l => l.a === id && !l.nome);
  return `<div style="padding:14px 20px 0"><button class="rvmember ${on?'on':''}" data-rv="member" data-id="${id}">${ic('star','width:22px;height:22px')}<span class="sp"><b>${on?'Você é membro':'Seja membro de '+esc(a.nome)}</b><br><small>${on?'Conteúdo exclusivo liberado abaixo':'Bastidores, lives exclusivas e pré-venda · '+brl(MEMBRO.preco)+'/mês'}</small></span>${ic('arrowR','width:16px;height:16px')}</button></div>
  ${lv.length?sec('Ao vivo','pay-per-view')+`<div class="row">${lv.map(liveCard).join('')}</div>`:''}`; };
window.rvArtistBottom = id => { const on = RS.member.includes(id), ms = MERCH.filter(m => m.a === id), cs = CURSOS.filter(c => c.prof === id);
  return `${sec('Só para membros', on?'liberado':'')}<div class="list">${EXCL.map((t,i) => `<button class="tr" data-rv="${on?'excl':'member'}" data-id="${id}"><div class="num">${ic(on?'play':'lock','width:18px;height:18px')}</div><div class="tx"><div class="t1">${t}</div><div class="t2">${on?'Novo para membros':'Disponível para membros'}</div></div></button>`).join('')}</div>
  ${cs.length?sec('Cursos com '+esc(A(id).nome))+`<div class="row">${cs.map(cursoCard).join('')}</div>`:''}
  ${sec('Loja oficial','edições limitadas')}<div class="row">${ms.map(merchCard).join('')}<button class="prod" data-rv="song" data-id="${(C.faixas.find(f => f.a === id && PBSONGS.includes(f.id)) || F('digno')).id}">${cover(id+'s2',{title:'Playbacks e partituras',kick:'Loja oficial',fs:17,mk:1})}<div class="pp">Playbacks e partituras</div><div class="pc">a partir de ${brl(4.9)}</div></button></div>`; };
window.rvEarly = p => { const d = new Date(p.data+'T00:00:00'); d.setDate(d.getDate() - p.antes); const lib = d.toISOString().slice(0,10);
  return isPaid() ? `<div class="rvearly">${ic('spark','width:13px;height:13px')} Você ouve ${p.antes} dias antes, em ${dmy(lib)}</div>` : `<div class="rvearly lock">${ic('lock','width:13px;height:13px')} Assinantes ouvem ${p.antes} dias antes</div>`; };
window.rvEarlyModal = p => { const d = new Date(p.data+'T00:00:00'); d.setDate(d.getDate() - p.antes); const lib = d.toISOString().slice(0,10);
  return isPaid() ? `<div class="rvearlybox">${ic('spark','width:20px;height:20px')}<span><b>Acesso antecipado no seu plano</b><br>Você ouve em ${dmy(lib)}, ${p.antes} dias antes do lançamento oficial.</span></div>`
    : `<button class="rvearlybox lock" data-plan="individual">${ic('lock','width:20px;height:20px')}<span><b>Ouça ${p.antes} dias antes</b><br>Os planos Individual, Família e Igreja liberam o lançamento antes da data oficial. Toque para ver como assinante.</span></button>`; };
window.rvAdmin = () => {
  const fontes = [['Assinaturas (ouvintes e igrejas)',412000],['Anunciantes parceiros',11700],['Loja de playbacks e partituras',58400],['Ao vivo pay-per-view',96300],['Cursos NT Escola',41200],['Membros dos artistas',22800],['Plano Pro',9800],['Edições limitadas',18900],['Concurso NT Studios',6300],['NT Ambiente (empresas)',27500]];
  const mx = Math.max(...fontes.map(f => f[1])), tot = fontes.reduce((s,f) => s + f[1], 0);
  const aud = [['Adoradores Novo Tempo','612 mil','1.940','R$ 21,4 mil'],['Arautos do Rei','488 mil','3.210','R$ 34,8 mil'],['Jeferson Pillar','455 mil','2.760','R$ 16,1 mil'],['Laura Morena','301 mil','1.180','R$ 9,7 mil'],['Novo Tom','276 mil','990','R$ 6,2 mil']];
  return `${sec('Receita do mês por fonte', brl(tot).replace(',00',''))}<div class="bars rvbars">${fontes.map(([n,v]) => `<div class="r"><span>${n}</span><span class="b"><i style="width:${Math.max(2,v/mx*100)}%"></i></span><span class="v">${(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})} mil</span></div>`).join('')}</div>
  ${sec('Audiência por artista','mês')}<div class="tbl"><table><thead><tr><th>Artista</th><th class="n">Ouvintes</th><th class="n">Membros</th><th class="n">Ao vivo e loja</th></tr></thead><tbody>${aud.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</tbody></table></div>
  <div style="padding:10px 20px 0;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" data-rv="report">${ic('dl','width:15px;height:15px')} Exportar relatório (PDF)</button><button class="btn sm ghost" data-rv="report2">${ic('chart','width:15px;height:15px')} Relatório por associação</button></div>
  ${sec('NT Ambiente · contratos','empresas')}<div class="tbl"><table><thead><tr><th>Cliente (exemplo)</th><th>Tipo</th><th class="n">R$/mês</th></tr></thead><tbody>${[['Rádio parceira FM','Rádio','6.500'],['Rede de colégios (42 unid.)','Escola','3.738'],['Hospital Adventista (exemplo)','Hospital','2.380'],['Rede de lojas naturais','Loja','1.104']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="n">${r[2]}</td></tr>`).join('')}</tbody></table></div>`;
};
window.rvAdsTable = () => `${sec('Anunciantes parceiros','poucos anúncios, mensalidade fixa')}<div class="tbl"><table><thead><tr><th>Campanha</th><th class="n">R$/mês</th><th class="n">Exibições</th><th class="n">Ativo</th></tr></thead><tbody>${K.parceiros.map(a => `<tr><td>${esc(a.t)}<br><small style="color:var(--mut)">${MENSAL[a.id]>0?'Parceiro anunciante':'Projeto da igreja · sem custo'}</small></td><td class="n">${MENSAL[a.id]>0?MENSAL[a.id].toLocaleString('pt-BR'):'—'}</td><td class="n">${a.imp.toLocaleString('pt-BR')}</td><td class="n"><button class="sw ${S.ads[a.id]!==false?'on':''}" data-adtog="${a.id}" aria-label="Ativar ou pausar"><i></i></button></td></tr>`).join('')}</tbody></table></div>
  <div class="note" style="margin-top:10px">Regra de frequência: no máximo 2 banners no Início e 1 destaque na loja. Os parceiros (CPB, Superbom, Educação Adventista) pagam uma mensalidade fixa. Nenhum plano paga para tirar anúncio, e os anúncios são só de parceiros aprovados pela gravadora.</div>
  <div style="padding:0 20px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" data-rv="newadv">${ic('plus','width:15px;height:15px')} Novo anunciante parceiro</button><button class="btn sm ghost" data-act="newad">${ic('plus','width:15px;height:15px')} Projeto da igreja</button></div>`;
window.rvProfile = () => `<button data-rv="compras">${ic('bag')}<span class="sp">Minhas compras e ingressos</span>${RS.owned.length?`<span class="pill gold">${RS.owned.length}</span>`:ic('arrowR','width:16px;height:16px')}</button>
  <button data-rv="pro">${ic('pen')}<span class="sp">NT Studios · Plano Pro</span>${RS.pro?'<span class="pill ok">Ativo</span>':ic('arrowR','width:16px;height:16px')}</button>
  <button data-explore="empresas">${ic('radio')}<span class="sp">NT Ambiente para empresas</span>${ic('arrowR','width:16px;height:16px')}</button>`;
window.rvLojaExtra = () => `${sec('Mais formas de apoiar e aprender')}<div class="prof" style="padding:0 20px"><button data-explore="partituras">${ic('file')}<span class="sp">Playbacks e partituras</span>${ic('arrowR','width:16px;height:16px')}</button><button data-explore="aovivo">${ic('video')}<span class="sp">Ao vivo pay-per-view</span>${ic('arrowR','width:16px;height:16px')}</button><button data-explore="cursos">${ic('mic')}<span class="sp">Cursos NT Escola</span>${ic('arrowR','width:16px;height:16px')}</button><button data-rv="pro">${ic('pen')}<span class="sp">Plano Pro para compositores e criadores</span><span class="pill gold">${brl(19.9)}/mês</span></button><button data-explore="empresas">${ic('radio')}<span class="sp">Licença para empresas (NT Ambiente)</span>${ic('arrowR','width:16px;height:16px')}</button></div>`;

/* ---------------- cliques ---------------- */
const openRv = fn => { closePlayer(); closeModal(); openS(fn); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rv]'); if (!b) return;
  const id = b.dataset.id, act = b.dataset.rv;
  switch (act){
    case 'nop': break;
    case 'live': openRv(() => sLive(id)); break;
    case 'watch': mWatch(id); break;
    case 'gift': mCheckout([id], {gift:true}); break;
    case 'buy': mCheckout([id]); break;
    case 'pay': RS.pay = id; document.querySelectorAll('[data-rv="pay"]').forEach(x => x.classList.toggle('on', x === b)); break;
    case 'pagar': { b.disabled = true; b.textContent = RS.pay === 'pix' ? 'Gerando Pix e confirmando…' : 'Processando…'; setTimeout(() => concluir(id.split(','), !!b.dataset.gift), 900); break; }
    case 'song': openRv(() => sSong(id)); break;
    case 'pack': openRv(() => sPack(id)); break;
    case 'pbf': RS.pbf = id; render(); break;
    case 'curf': RS.curf = id; render(); break;
    case 'tom': { const [s,tn] = id.split(':'); RS.tom[s] = tn; refreshSheet(); toast(tn === 'Original' ? 'Tom original' : `Playback em ${tn} semitom (o app transpõe o arquivo)`); break; }
    case 'cartadd': if (!RS.cart.includes(id) && !owns(id)){ RS.cart.push(id); save(); toast(`${ITEMS[id].t} no carrinho`); } else toast('Já está no carrinho'); closeModal(); refreshAll(); break;
    case 'cartrm': RS.cart = RS.cart.filter(x => x !== id); save(); mCart(); refreshAll(); break;
    case 'cart': mCart(); break;
    case 'checkoutcart': mCheckout(RS.cart.slice()); break;
    case 'dl': toast('Download iniciado (demonstração)'); break;
    case 'voz': toast(`Kit de ensaio: voz de ${id} em destaque (amostra)`); break;
    case 'partprev': mStaff(id); break;
    case 'curso': openRv(() => sCurso(id)); break;
    case 'excursos': S.tab = 'explore'; S.ex = 'cursos'; S.q = ''; closeSheet(); closeModal(); render(); $('#main').scrollTop = 0; break;
    case 'membros': S.tab = 'explore'; S.ex = 'tudo'; closeSheet(); render(); openS(() => sArtist('arautos')); toast('Abra o perfil de um artista e toque em "Seja membro"'); break;
    case 'aula': toast(owns(id) ? 'Aula 4 · na prévia o vídeo da aula não toca' : 'Primeira aula grátis · na prévia o vídeo não toca'); break;
    case 'merch': openRv(() => sMerch(id)); break;
    case 'track': toast('Pedido em separação · previsão de entrega em 7 dias úteis'); break;
    case 'member': mMember(id); break;
    case 'unmember': RS.member = RS.member.filter(x => x !== id); RS.owned = RS.owned.filter(x => x !== 'mb:'+id); save(); closeModal(); toast('Assinatura de membro cancelada'); refreshAll(); break;
    case 'excl': toast('Conteúdo exclusivo para membros (demonstração)'); break;
    case 'pro': openRv(sPro); break;
    case 'cancelpro': RS.owned = RS.owned.filter(x => !x.startsWith('pro:')); RS.pro = ''; save(); toast('Plano Pro cancelado'); refreshAll(); break;
    case 'sendsong': mForm2('Enviar composição à gravadora', [['Título da canção','Ex.: Luz no Caminho'],['Letra completa','','area'],['Demo (MP3, até 3 min)','','file'],['Partitura ou cifra (opcional)','','file']], 'Enviar para o A&R', 'Composição enviada. A gravadora responde em até 30 dias'); break;
    case 'concurso': openRv(sConcurso); break;
    case 'inscrever': mForm2('Inscrição · Concurso NT Studios', [['Nome artístico','Seu nome ou do grupo'],['Categoria','',['Cantores','Grupos vocais','Compositores']],['Cidade e igreja','Ex.: Curitiba · IASD Central'],['Vídeo de até 3 minutos','','file']], 'Continuar para o pagamento', '', () => mCheckout(['cs:inscricao'])); break;
    case 'vote': { const i = RS.votes.indexOf(id); if (i < 0){ RS.votes = [id]; toast('Voto registrado. Um voto por pessoa'); } else { RS.votes = []; toast('Voto retirado'); } save(); refreshAll(); break; }
    case 'chat': { const v = $('#rvchi').value.trim(); if (!v) break; const box = document.querySelector('.rvchat'); box.insertAdjacentHTML('beforeend', `<div><b>Você</b> ${esc(v)}</div>`); box.scrollTop = box.scrollHeight; $('#rvchi').value = ''; break; }
    case 'compras': mCompras(); break;
    case 'b2bform': mForm2('Pedir proposta · NT Ambiente', [['Empresa ou instituição','Ex.: Colégio Adventista de ...'],['Tipo','',AMB.map(a => a.t)],['Quantas unidades ou pontos','Ex.: 3'],['E-mail para contato','nome@empresa.com.br']], 'Pedir proposta', 'Pedido enviado. A equipe comercial responde em até 2 dias úteis'); break;
    case 'newadv': mForm2('Novo anunciante parceiro', [['Parceiro','Ex.: CPB, Superbom, Educação Adventista'],['Pacote','',['Banner no Início · R$ 2.900/mês','Banner + destaque na loja · R$ 3.900/mês','Banner, loja e spot de áudio · R$ 4.900/mês']],['Período','Ex.: jan a jun/2027'],['Arte do banner','','file']], 'Enviar para aprovação', 'Anunciante enviado para aprovação da gravadora'); break;
    case 'report': toast('Relatório do mês exportado em PDF (demonstração)'); break;
    case 'report2': toast('Relatório por associação e região (demonstração)'); break;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'rvchi'){ const b = document.querySelector('[data-rv="chat"]'); if (b) b.click(); } });

render();
})();
