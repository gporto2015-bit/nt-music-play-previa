/* (sem bloco externo: receitas.js usa as funções deste arquivo) */
/* NT Music Play · protótipo navegável v2
   Dados: catalogo.js (músicas, hinos, vídeos), conteudo.js (podcasts, séries, comunidade, culto),
   midia.js (vagas para os trechos de 30s e clipes reais). */
const C = window.CATALOGO, K = window.CONTEUDO, M = window.MIDIA || {musicas:[],clipes:[]};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const secs = d => { const p = String(d||'0:00').split(':').map(Number); return p.reduce((a,b) => a*60+b, 0); };
const kfmt = n => n >= 1e6 ? (n/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi' : n >= 1e3 ? (n/1e3).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil' : String(n);
const store = { get(k,d){ try{ const v = localStorage.getItem('ntmp2.'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem('ntmp2.'+k, JSON.stringify(v)); }catch(e){} } };
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- índice de tudo que toca no player ---------- */
const IDX = {};
C.faixas.forEach(f => IDX[f.id] = f);
K.podcasts.forEach(p => p.eps.forEach(e => IDX[e.id] = {id:e.id,t:e.t,a:p.autor,album:p.t,dur:e.dur,v:p.v,kind:'pod',parent:p.id}));
K.audiobooks.forEach(b => b.eps.forEach(e => IDX[e.id] = {id:e.id,t:e.t,a:b.autor,album:b.t,dur:e.dur,kind:'book',parent:b.id,kids:b.kids}));
K.series.forEach(s => s.eps.forEach(e => IDX[e.id] = {id:e.id,t:e.t,a:'TV Novo Tempo',album:s.t,dur:e.dur,kind:'serie',parent:s.id}));
K.compositores.forEach(c => (c.demos||[]).forEach((d,i) => IDX[c.id+'-d'+i] = {id:c.id+'-d'+i,t:d,a:c.id,album:'Demo enviada',dur:'0:30',kind:'demo'}));
/* trechos reais de 30s (midia.js) */
const MS = {};
M.musicas.forEach(m => { if (!m.arquivo) return; let id = m.faixa; if (!IDX[id]){ id = 'vaga'+m.vaga; IDX[id] = {id,t:m.titulo||('Música '+m.vaga),a:m.artista||'Gravadora Novo Tempo',album:m.album||'Trechos oficiais',dur:'0:30'}; } MS[id] = m; });
const CLIPS = M.clipes.filter(c => c.arquivo);
const F = id => IDX[id];
const H = n => C.hinos.find(h => h.n === +n);
const A = id => C.artistas.find(a => a.id === id) || K.criadores.find(c => c.id === id) || K.usuarios.find(u => u.id === id) || K.compositores.find(c => c.id === id) || {id:null, nome:String(id||'')};
const profAttr = id => C.artistas.some(a => a.id === id) ? `data-artist="${id}"` : K.criadores.some(c => c.id === id) ? `data-creator="${id}"` : K.usuarios.some(u => u.id === id) ? `data-user="${id}"` : K.compositores.some(c => c.id === id) ? `data-comp="${id}"` : 'data-act="nolink"';

/* ---------- ícones (linha fina, estilo Lucide) ---------- */
const IC = {
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 church:'<path d="M12 2v4M10 4h4"/><path d="M5 21V11l7-5 7 5v10"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
 video:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9.5 4.5 2.5-4.5 2.5z"/>',
 shorts:'<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
 lib:'<path d="M4 4v16M9 4v16"/><path d="m14 4.5 5 15"/>',
 bag:'<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
 play:'<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>',
 pause:'<rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/>',
 next:'<path d="M5 5v14l10-7z"/><path d="M19 5v14"/>', prev:'<path d="M19 5v14L9 12z"/><path d="M5 5v14"/>',
 down:'<path d="m6 9 6 6 6-6"/>', up:'<path d="m6 15 6-6 6 6"/>', back:'<path d="m15 18-6-6 6-6"/>', fwd:'<path d="m9 18 6-6-6-6"/>',
 heart:'<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.6z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', cast:'<path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a9 9 0 0 1 8 8M2 16a5 5 0 0 1 4 4"/><path d="M2 20h.01"/>',
 screen:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>', remote:'<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><path d="M12 14h.01M12 17.5h.01"/>',
 arrowR:'<path d="M5 12h14M13 6l6 6-6 6"/>', arrowL:'<path d="M19 12H5M11 6l-6 6 6 6"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', lock:'<rect x="4.5" y="11" width="15" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
 check:'<path d="M20 6 9 17l-5-5"/>', bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>', list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 radio:'<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
 upload:'<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>', file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>', mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
 gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
 leaf:'<path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-9 17z"/><path d="M4 20c3-5 7-8 11-10"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
 run:'<circle cx="14" cy="4.5" r="2"/><path d="m6 21 3-6 3 2 2 5M9 15l1.5-5L14 9l3 4h3M10.5 10 7 11l-1.5 3"/>',
 rings:'<circle cx="9" cy="14" r="6"/><circle cx="15" cy="14" r="6"/><path d="m10 4 2-2 2 2"/>',
 sun:'<circle cx="12" cy="14" r="4"/><path d="M2 20h20M12 4v3M4.9 8.9l2 2M19.1 8.9l-2 2"/>',
 hands:'<path d="M12 21V11l-3-6a1.5 1.5 0 0 0-2.7 1.3L8 11v4l-3 3"/><path d="M12 21V11l3-6a1.5 1.5 0 0 1 2.7 1.3L16 11v4l3 3"/>',
 book:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/>',
 car:'<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>',
 dove:'<path d="M3 13c4 0 7-2 9-6 1 3 4 5 9 5-2 5-6 8-11 8-3 0-5-2-7-7z"/><path d="M12 7c0-2 1-4 3-4"/>',
 share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
 more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
 timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>', shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
 pod:'<circle cx="12" cy="11" r="3"/><path d="M8 18a6.5 6.5 0 1 1 8 0"/><path d="M5.3 20.5a10 10 0 1 1 13.4 0"/><path d="M12 14v8"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/>',
 edit:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 mega:'<path d="M3 10v4h4l9 5V5L7 10z"/><path d="M19 9a4 4 0 0 1 0 6"/>', cal:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 comment:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z"/>', vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>', mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', pen:'<path d="M12 19l7-7 3 3-7 7z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18z"/><circle cx="11" cy="11" r="2"/>',
 film:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>', flame:'<path d="M12 22a7 7 0 0 0 7-7c0-5-5-7-4-13-4 2-8 6-8 11a3 3 0 0 0 3 3c-1-3 2-4 2-7 2 2 3 4 3 6"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V4a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.4 11h.6a2 2 0 0 1 0 4z"/>'
};
const ic = (n, st='') => `<svg class="i" viewBox="0 0 24 24" ${st?`style="${st}"`:''} aria-hidden="true">${IC[n]||''}</svg>`;
/* marca: símbolo oficial da Novo Tempo (img/logo-novotempo.png) + nome do app */
const LOGO = `<button class="brand" data-act="sobre" aria-label="Sobre o NT Music Play"><img class="ntlogo" src="img/logo-novotempo.png" alt="Novo Tempo"><div class="wm">NT <b>MUSIC</b> PLAY<small>Gravadora Novo Tempo</small></div></button>`;
const mark = (s=18) => `<img src="img/logo-novotempo.png" alt="" style="height:${s}px;width:auto;display:block">`;

/* ---------- capas ---------- */
const PAL = [['#00529B','#071a36','#1A73E8'],['#0b3b78','#050d1c','#F5A623'],['#1A73E8','#0a1f45','#9cc3ff'],['#8a5a07','#1a1203','#F5A623'],['#1d2b45','#0A111F','#F5A623'],['#0e4a6e','#061524','#5fd3c4']];
const hash = s => { let h = 7; for (const c of String(s)) h = (h*31 + c.charCodeAt(0)) >>> 0; return h; };
let PHOTOS = false;
function art(seed, kk, cor){
  const h = hash(seed), p = cor ? [cor[0],cor[1],'#ffffff'] : PAL[h % PAL.length], id = 'g' + h, k = kk ?? h % 3;
  let deco = '';
  if (k === 0) deco = [0,1,2,3,4].map(i => `<circle cx="82" cy="18" r="${14+i*12}" fill="none" stroke="${p[2]}" stroke-opacity="${.32-i*.05}" stroke-width=".6"/>`).join('');
  if (k === 1) deco = Array.from({length:22}, (_,i) => { const x = 6+i*4.2, hh = 6 + ((h >> (i%16)) & 15) * 1.6; return `<rect x="${x}" y="${58-hh/2}" width="1.4" height="${hh}" rx=".7" fill="${p[2]}" fill-opacity=".28"/>`; }).join('');
  if (k === 2) deco = [0,1,2,3,4,5].map(i => `<path d="M-5 ${30+i*7} Q 30 ${12+i*7} 55 ${30+i*7} T 110 ${28+i*7}" fill="none" stroke="${p[2]}" stroke-opacity="${.3-i*.04}" stroke-width=".6"/>`).join('');
  return `<div class="art"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient><radialGradient id="${id}r" cx=".8" cy=".15" r=".7"><stop offset="0" stop-color="${p[2]}" stop-opacity=".35"/><stop offset="1" stop-color="${p[2]}" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#${id})"/><rect width="100" height="100" fill="url(#${id}r)"/>${deco}</svg></div>`;
}
function cover(seed, o={}){
  const src = o.src || (PHOTOS && o.v ? `https://i.ytimg.com/vi/${o.v}/${o.q||'hqdefault'}.jpg` : '');
  const img = src ? `<img loading="lazy" alt="" src="${src}" style="${o.zoom?'transform:scale(1.35);':''}${o.pos?'object-position:'+o.pos:''}">` : '';
  const txt = o.title ? `<div class="ct" style="font-size:${o.fs||16}px">${o.kick?`<small>${esc(o.kick)}</small>`:''}${esc(o.title)}</div>` : '';
  return `<div class="cv ${o.title?'ph':''} ${o.cls||''}" ${o.style?`style="${o.style}"`:''}>${art(seed, o.deco, o.cor)}${img}${o.mk?`<div class="mk">${mark(16)}</div>`:''}${txt}${o.extra||''}</div>`;
}
const initials = n => String(n).replace(/\(.*?\)/g,'').replace(/[^A-Za-zÀ-ú ]/g,'').split(' ').filter(w => w.length > 2 || /^[A-Z]/.test(w)).slice(0,2).map(w => w[0]).join('').toUpperCase();
const verified = `<span class="ver">${ic('check')}</span>`;
const avatarOf = (p, s=44) => `<span class="uav" style="width:${s}px;height:${s}px;font-size:${s*.38}px;background:${p.cor||'linear-gradient(135deg,#1A73E8,#00529B)'}">${esc(initials(p.nome))}</span>`;
const capaF = f => { const m = MS[f.id]; return m && m.capa ? {src:m.capa} : {v:f.v}; };

/* ---------- estado ---------- */
const myFollowers = () => 128 + S.myPls.filter(p => p.pub).length * 3;
const ME = { id:'me', nome:'Gabriel', cor:'linear-gradient(135deg,#1A73E8,#00529B)' };
const S = { tab:'home', plan: store.get('plan','igreja'), lang: store.get('lang','pt'), q:'', ex:'tudo', vfilt:'Todos', crf:'Todos', comp:'profissional', rank:'semana', lib:'playlists', shf:'Para você', nf:'Tudo',
  queue:[], qi:0, cur:null, mode:'cantado', playing:false, t:0, src:'',
  liked: store.get('liked',[]), likedPl: store.get('likedPl',[]), follow: store.get('follow',['arautos','adoradores','u-joao']), presaved: store.get('presaved',[]),
  read: store.get('read',[]), myPls: store.get('myPls',null), plays: store.get('plays',{}), shLiked: store.get('shLiked',[]), paired:false, offline:false, tplay:false,
  nset: store.get('nset',{lanc:true,eps:true,presave:true,social:true,igreja:true}), ads: store.get('ads',{}) };
if (!S.myPls){ S.myPls = [{id:'my-fav',t:'Minhas favoritas',desc:'O que mais toca aqui em casa',faixas:['digno','tenhopaz','sondame','ese'],pub:true,cor:'#1A73E8'}]; }
const saveMy = () => store.set('myPls', S.myPls);
const T = {
  pt:{home:'Início',explore:'Explorar',church:'Modo Igreja',shorts:'Shorts',lib:'Biblioteca',hello:'Feliz sábado, Gabriel',sub:'O que você quer ouvir hoje?',search:'Músicas, podcasts, séries, pessoas'},
  es:{home:'Inicio',explore:'Explorar',church:'Modo Iglesia',shorts:'Shorts',lib:'Biblioteca',hello:'Feliz sábado, Gabriel',sub:'¿Qué quieres escuchar hoy?',search:'Canciones, podcasts, series, personas'}
};
const t = k => (T[S.lang]||T.pt)[k];
const PLANS = { gratuito:'Gratuito', individual:'Individual', familia:'Família', igreja:'Licença Igreja' };
function toast(m){ const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }
const isFollow = id => S.follow.includes(id);
const followBtn = (id, cls='btn sm ghost') => `<button class="${cls} ${isFollow(id)?'on':''}" data-follow="${id}">${isFollow(id)?'Seguindo':'Seguir'}</button>`;
const today = new Date(); today.setHours(0,0,0,0);
const daysTo = d => Math.max(0, Math.round((new Date(d+'T00:00:00') - today) / 864e5));
const dmy = d => d.split('-').reverse().slice(0,2).join('/');

/* ---------- playlists: curadas, momentos, gêneros, comunidade e minhas ---------- */
function PL(id){
  let p = C.playlists.find(x => x.id === id); if (p) return {...p, kind:'Playlist curada', dono:'NT Music Play', likes:2400+hash(id)%9000};
  p = K.momentos.find(x => x.id === id); if (p) return {...p, kind:'Momento', dono:'NT Music Play', likes:3100+hash(id)%9000};
  p = K.generos.find(x => x.id === id); if (p) return {...p, kind:'Gênero', dono:'NT Music Play', likes:1800+hash(id)%6000};
  p = K.comunidade.find(x => x.id === id); if (p) return {...p, kind:'Playlist da comunidade', sub:'por ' + A(p.dono).nome};
  p = S.myPls.find(x => x.id === id); if (p) return {...p, kind:'Sua playlist', sub:p.desc||'Criada por você', dono:'me', likes:3+(S.plays[id]||0), mine:true};
  return null;
}
const plLikes = p => p.likes + (S.likedPl.includes(p.id) ? 1 : 0);
const plCover = (p, o={}) => {
  const f = F(p.faixas[0]) || {};
  if (o.fs === 0){ const oo = {...o}; delete oo.fs; return p.ic ? `<div class="cv" style="${o.style||''}">${art(p.id,2,p.cor)}<span class="mic">${ic(p.ic,'width:20px;height:20px')}</span></div>` : p.mine ? cover(p.id,{cor:[p.cor||'#1A73E8','#0a1424'],deco:1,style:o.style}) : cover(p.id,{...capaF(f),zoom:1,style:o.style}); }
  if (p.ic) return cover(p.id,{cor:p.cor,deco:2,title:p.t,kick:o.kick||'Momento',fs:o.fs||17,extra:`<span class="mic">${ic(p.ic,'width:26px;height:26px')}</span>`,cls:o.cls,style:o.style});
  if (p.mine) return cover(p.id,{cor:[p.cor||'#1A73E8','#0a1424'],deco:1,title:p.t,kick:'Sua playlist',fs:o.fs||16,cls:o.cls,style:o.style});
  return cover(p.id,{...capaF(f),title:p.t,kick:o.kick||p.kind,mk:1,fs:o.fs||16,cls:o.cls,style:o.style});
};

/* ---------- player (toca o trecho real quando existir em midia.js) ---------- */
const AUD = new Audio(); AUD.preload = 'auto';
AUD.addEventListener('ended', () => nextTrack());
AUD.addEventListener('error', () => { if (S.src){ S.src = ''; toast('Arquivo de áudio não encontrado; tocando em modo simulado'); } });
const srcFor = (f, mode) => { const m = MS[f.id]; if (!m) return ''; return mode === 'playback' && m.playback ? m.playback : m.arquivo; };
function playList(ids, i=0, from){ S.queue = ids.filter(F); if (!S.queue.length) return; S.qi = Math.min(i, S.queue.length-1); if (from){ S.plays[from] = (S.plays[from]||0) + 1; store.set('plays', S.plays); } pauseShorts(); loadCur(); openPlayer(); }
function loadCur(){
  const f = F(S.queue[S.qi]); if (!f) return; S.cur = f; S.t = 0; S.playing = true;
  if (S.mode === 'playback' && !f.pb && !(MS[f.id]||{}).playback) S.mode = 'cantado';
  S.src = srcFor(f, S.mode);
  if (S.src){ AUD.src = S.src; AUD.currentTime = 0; AUD.play().catch(() => {}); } else AUD.pause();
  pushRecent(f.id); renderMini(); renderPlayer();
}
function setMode(m){
  const f = S.cur; if (!f) return;
  if (f.kind){ toast('Cantado e Playback valem para músicas'); return; }
  if (m === 'vocal'){ toast('Vocal de Apoio usa o arquivo multipista do acervo da gravadora'); return; }
  if (m === 'playback' && S.plan === 'gratuito'){ upsell('Playbacks oficiais fazem parte dos planos pagos.'); return; }
  const hasPb = f.pb || (MS[f.id]||{}).playback;
  if (m === 'playback' && !hasPb){ toast('O playback desta faixa entra com o acervo da gravadora'); return; }
  S.mode = m;
  const ns = srcFor(f, m);
  if (ns && ns !== S.src){ const tt = AUD.currentTime; S.src = ns; AUD.src = ns; AUD.currentTime = tt; if (S.playing) AUD.play().catch(() => {}); }
  renderPlayer(); renderMini(); toast(m === 'playback' ? 'Playback oficial, do mesmo ponto da música' : 'Versão cantada');
}
function togglePlay(){ if (!S.cur) return; S.playing = !S.playing; if (S.src){ S.playing ? AUD.play().catch(() => {}) : AUD.pause(); } renderMini(); syncPlay(); }
function nextTrack(){ if (S.qi < S.queue.length-1){ S.qi++; loadCur(); } else { S.playing = false; AUD.pause(); syncPlay(); renderMini(); } }
function prevTrack(){ if (S.t > 4){ S.t = 0; if (S.src) AUD.currentTime = 0; tick(true); return; } if (S.qi > 0){ S.qi--; loadCur(); } }
function pushRecent(id){ const r = store.get('recent', []).filter(x => x !== id); r.unshift(id); store.set('recent', r.slice(0,10)); }
const curDur = () => S.src ? (AUD.duration && isFinite(AUD.duration) ? AUD.duration : 30) : (secs(S.cur && S.cur.dur) || 240);
function tick(force){
  if (!S.cur) return;
  const d = curDur();
  if (S.src) S.t = AUD.currentTime;
  else if (S.playing && !force){ S.t += .5; if (S.plan === 'gratuito' && S.t >= 30 && !S.cur.kind){ S.playing = false; S.t = 0; upsell('No plano Gratuito você ouve prévias de 30 segundos.'); renderMini(); syncPlay(); } if (S.t >= d){ nextTrack(); return; } }
  const pct = Math.min(100, S.t / d * 100);
  const mb = $('#mini .bar i'); if (mb) mb.style.width = pct + '%';
  const tr = $('#ptrack'); if (tr){ tr.querySelector('i').style.width = pct + '%'; tr.querySelector('b').style.left = pct + '%'; $('#pt1').textContent = fmt(S.t); const t2 = $('#pt2'); if (t2) t2.textContent = fmt(d); }
  const lines = document.querySelectorAll('#lyr .ln'); if (lines.length){ const k = Math.floor(S.t / 4) % lines.length; lines.forEach((l,i) => l.classList.toggle('on', i === k)); }
}
setInterval(() => tick(false), 500);

/* ---------- componentes ---------- */
const tags = f => `${f.pb?'<span class="tag">PLAYBACK</span>':''}${MS[f.id]?'<span class="tag r">30s</span>':''}${f.kids?'<span class="tag k">KIDS</span>':''}`;
const trackRow = (f, list, from, extra='') => { const a = A(f.a); return `<div class="trw"><button class="tr" data-play="${f.id}" data-list="${esc(list||f.id)}" ${from?`data-from="${from}"`:''}>${cover(f.id,{...capaF(f),zoom:1})}<div class="tx"><div class="t1">${esc(f.t)}${tags(f)}</div><div class="t2">${esc(a.nome)} · ${esc(f.album)}</div></div><span class="du">${esc(MS[f.id]?'0:30':f.dur||'')}</span></button>${extra}<button class="ib more" data-more="${f.id}" aria-label="Mais opções">${ic('more')}</button></div>`; };
const epRow = (e, list) => `<div class="trw"><button class="tr" data-play="${e.id}" data-list="${esc(list)}"><div class="num" style="font-size:12px">${ic(e.kind==='book'?'book':e.kind==='serie'?'video':'pod','width:20px;height:20px')}</div><div class="tx"><div class="t1">${esc(e.t)}</div><div class="t2">${esc(e.album)}${e.data?' · '+esc(e.data):''}</div></div><span class="du">${esc(e.dur)}</span></button><button class="ib more" data-more="${e.id}" aria-label="Mais opções">${ic('more')}</button></div>`;
const artistCircle = a => `<button class="artc" data-artist="${a.id}">${cover(a.id,{v:a.capa,zoom:1,extra:PHOTOS?'':`<div class="ini">${esc(initials(a.nome))}</div>`})}<div class="nm">${esc(a.nome)}${verified}</div></button>`;
const playlistCard = (p, o={}) => `<button class="card" data-pl="${p.id}">${plCover(p,o)}<div class="sub">${esc(p.sub||'')}</div></button>`;
const moodTile = p => `<button class="mood" data-pl="${p.id}" style="background:linear-gradient(140deg,${p.cor[0]},${p.cor[1]})">${ic(p.ic,'width:24px;height:24px')}<b>${esc(p.t)}</b><span>${esc(p.sub)}</span></button>`;
const videoCard = v => `<button class="card wide" data-video="${v.id}">${cover(v.id,{v:v.v,q:'mqdefault',title:PHOTOS?'':v.canal,kick:PHOTOS?'':v.c,fs:15,extra:`${v.live?'<span class="badge b-tl b-live">AO VIVO</span>':''}${v.kids?'<span class="badge b-tl b-kids">KIDS</span>':''}${v.dur?`<span class="badge b-br b-dur">${esc(v.dur)}</span>`:''}`})}<div class="ttl">${esc(v.t)}</div><div class="sub">${esc(v.canal)}</div></button>`;
const trackCard = f => `<button class="card" data-play="${f.id}" data-list="${f.id}">${cover(f.id,{...capaF(f),title:f.t,kick:f.album,mk:1})}<div class="sub">${esc(A(f.a).nome)}</div></button>`;
const podCard = p => `<button class="card" data-pod="${p.id}">${cover(p.id,{v:p.v,title:p.t,kick:'Podcast',fs:15,extra:`<span class="badge b-tl b-dur">${ic('pod','width:12px;height:12px;vertical-align:-2px')} ${p.eps.length} ep.</span>`})}<div class="sub">${esc(A(p.autor).nome)}</div></button>`;
const bookCard = b => `<button class="card" data-book="${b.id}">${cover(b.id,{deco:2,cor:b.kids?['#0e6b4e','#04190f']:['#5b3a12','#140b03'],title:b.t,kick:'Audiobook',fs:15,extra:`<span class="badge b-tl b-dur">${ic('book','width:12px;height:12px;vertical-align:-2px')} ${esc(b.sub)}</span>`})}<div class="sub">${esc(b.autor)}</div></button>`;
const serieCard = s => `<button class="card wide" data-serie="${s.id}">${cover(s.id,{cor:s.cor,deco:0,title:s.t,kick:'Série · '+s.temp,fs:22,mk:1,extra:`<span class="badge b-br b-dur">${s.eps.length} episódios</span>`})}<div class="ttl">${esc(s.t)}</div><div class="sub">${esc(s.sub)}</div></button>`;
const presaveCard = p => { const on = S.presaved.includes(p.id), a = A(p.a); return `<div class="card ps">${`<button data-presaveinfo="${p.id}" style="display:block;width:100%">${cover(p.id,{v:p.v,title:p.t,kick:p.tipo+' · '+dmy(p.data),fs:15,mk:1,extra:`<span class="badge b-tl b-live" style="background:#F5A623;color:#1b1100">${daysTo(p.data)} dias</span>`})}</button>`}<div class="sub">${esc(a.nome)}</div>${window.rvEarly?window.rvEarly(p):''}<button class="btn sm ${on?'ghost':''} block" style="margin-top:8px" data-presave="${p.id}">${on?ic('check','width:15px;height:15px')+' Pré-salvo':ic('bell','width:15px;height:15px')+' Pré-salvar'}</button></div>`; };
const shortThumb = (s, i) => `<button class="sth" data-shortgo="${i}">${cover(s.id,{v:s.v,q:'hqdefault',pos:'center',extra:`<span class="badge b-tl b-dur">${esc(s.tipo)}</span><div class="ct" style="font-size:13px">${esc(s.t)}</div><span class="shp">${ic('play','fill:#fff;stroke:none;width:14px;height:14px')}</span>`})}</button>`;
const adBanner = i => { const ad = K.parceiros.filter(a => S.ads[a.id] !== false)[i % K.parceiros.length]; if (!ad) return ''; return `<button class="adb" data-ad="${ad.id}" style="background:linear-gradient(120deg,${ad.cor[0]},${ad.cor[1]})"><span class="adtag">${ic('mega','width:13px;height:13px')} ${esc(ad.tag)}</span><b>${esc(ad.t)}</b><span class="adsub">${esc(ad.sub)}</span><span class="btn sm" style="margin-top:10px;align-self:flex-start">${esc(ad.cta)}</span></button>`; };
const userRow = (p, extra='') => `<div class="trw"><button class="tr" ${profAttr(p.id)}>${avatarOf(p,46)}<div class="tx"><div class="t1">${esc(p.nome)}${p.ver?verified:''}</div><div class="t2">${esc(p.tipo||p.bio||'')}${p.seg?` · ${kfmt(p.seg + (isFollow(p.id)?1:0))} seguidores`:''}</div></div></button>${extra || followBtn(p.id)}</div>`;

function unread(){ return notifs().filter(n => !S.read.includes(n.id)).length; }
function header(){
  const n = unread();
  return `<div class="top">${LOGO}<div class="sp"></div><button class="ib bellb" data-act="notif" aria-label="Notificações">${ic('bell')}${n?`<span class="nb">${n}</span>`:''}</button><button data-act="profile" aria-label="Perfil"><div class="avatar">G</div></button></div>`;
}
const sec = (title, small, more) => `<h2><span>${title}${small?` <small>${small}</small>`:''}</span>${more?`<button class="more-l" ${more}>Ver tudo ${ic('fwd','width:14px;height:14px')}</button>`:''}</h2>`;

/* ---------- carrossel de destaques (arte sem nada por cima; texto abaixo da imagem) ---------- */
function heroSlides(){
  const ps = K.presaves[0], sb = K.series[0];
  return [
    {img:{v:'AU1_cn1AAZc',q:'maxresdefault'}, open:'data-video="esteeotempoconcerto"', eyebrow:'Lançamento em destaque', t:'Arautos do Rei · Este é o Tempo', p:'32ª formação · Gravadora Novo Tempo',
     acts:`<button class="btn sm" data-play="esteeotempo" data-list="esteeotempo,tenhopaz,tudonovo,aleluia,medley3">${ic('play','fill:#1b1100;stroke:none;width:15px')} Ouvir agora</button><button class="btn sm ghost" data-video="esteeotempoconcerto">Concerto completo</button>`},
    {img:{v:'1Zye5mNQ3kM',q:'maxresdefault'}, open:'data-pl="adoracao"', eyebrow:'Com playback oficial', t:'Adoradores 5', p:'Cante com a igreja, com letra sincronizada',
     acts:`<button class="btn sm" data-play="digno" data-list="${C.faixas.filter(f=>f.album==='Adoradores 5').map(f=>f.id).join(',')}">${ic('play','fill:#1b1100;stroke:none;width:15px')} Tocar álbum</button><button class="btn sm ghost" data-explore="playbacks">Ver playbacks</button>`},
    {img:{v:ps.v,q:'maxresdefault'}, open:`data-presaveinfo="${ps.id}"`, eyebrow:`Pré-save · chega em ${dmy(ps.data)}`, t:`${A(ps.a).nome} · ${ps.t}`, p:`Faltam ${daysTo(ps.data)} dias. Pré-salve e receba o aviso no sininho.`,
     acts:`<button class="btn sm" data-presave="${ps.id}">${ic('bell','width:15px;height:15px')} ${S.presaved.includes(ps.id)?'Pré-salvo':'Pré-salvar'}</button><button class="btn sm ghost" data-tab="shorts">Ver trailer</button>`},
    {img:null, art:{cor:sb.cor,title:'Bíblia Fácil',kick:'Nova temporada'}, open:`data-serie="${sb.id}"`, eyebrow:'Série temática', t:'Bíblia Fácil · Temporada 3', p:'Estudos bíblicos passo a passo, em vídeo e áudio',
     acts:`<button class="btn sm" data-play="${sb.eps[0].id}" data-list="${sb.eps.map(e=>e.id).join(',')}">${ic('play','fill:#1b1100;stroke:none;width:15px')} Assistir ep. 1</button><button class="btn sm ghost" data-serie="${sb.id}">Episódios</button>`}
  ];
}
function heroHTML(){
  const sl = heroSlides();
  return `<div class="car" id="car"><div class="trk" id="cartrk">${sl.map((s,i) => `<article class="slide" aria-roledescription="slide" aria-label="${i+1} de ${sl.length}">
    <button class="sart" ${s.open}>${s.img ? cover('hero'+i,{...s.img,cls:'heroimg',deco:0}) : cover('hero'+i,{cor:s.art.cor,deco:0,cls:'heroimg',title:s.art.title,kick:s.art.kick,fs:34,mk:1})}</button>
    <div class="sinfo"><div class="eyebrow">${esc(s.eyebrow)}</div><h3>${esc(s.t)}</h3><p>${esc(s.p)}</p><div class="acts">${s.acts}</div></div></article>`).join('')}</div>
    <button class="carnav l" data-car="-1" aria-label="Anterior">${ic('back')}</button><button class="carnav r" data-car="1" aria-label="Próximo">${ic('fwd')}</button></div>
    <div class="dots" role="tablist">${sl.map((_,i) => `<button class="${i===0?'on':''}" data-dot="${i}" aria-label="Ir para o destaque ${i+1}"></button>`).join('')}</div>`;
}
let carT = 0, carHold = 0;
function carGo(i){ const tr = $('#cartrk'); if (!tr) return; const n = tr.children.length; i = (i + n) % n; tr.scrollTo({left: i * tr.clientWidth, behavior:'smooth'}); }
const carIdx = () => { const tr = $('#cartrk'); return tr ? Math.round(tr.scrollLeft / tr.clientWidth) : 0; };
function carBind(){
  const tr = $('#cartrk'); if (!tr) return;
  tr.addEventListener('scroll', () => { const i = carIdx(); document.querySelectorAll('.dots [data-dot]').forEach((d,k) => d.classList.toggle('on', k === i)); }, {passive:true});
  ['pointerdown','touchstart','wheel'].forEach(ev => tr.addEventListener(ev, () => carHold = Date.now(), {passive:true}));
}
setInterval(() => { if (S.tab !== 'home' || Date.now() - carHold < 9000 || document.hidden) return; if ($('#sheet.on,#player.on,#modal.on')) return; carGo(carIdx() + 1); }, 6000);

/* arrastar com o mouse em listas horizontais (no celular já é swipe nativo) */
let dragMoved = false;
function enableDrag(el){
  if (el._drag) return; el._drag = 1;
  let x0 = 0, s0 = 0, down = false;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; dragMoved = false; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = 'none'; });
  window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) dragMoved = true; el.scrollLeft = s0 - dx; });
  window.addEventListener('pointerup', () => { if (!down) return; down = false; const snap = el.id === 'cartrk'; el.style.scrollSnapType = ''; if (snap){ const w = el.clientWidth, d = el.scrollLeft - s0; let i = Math.round(s0 / w); if (Math.abs(d) > w * .15) i += d > 0 ? 1 : -1; carHold = Date.now(); carGo(i); } setTimeout(() => dragMoved = false, 0); });
}
document.addEventListener('click', e => { if (dragMoved){ e.stopPropagation(); e.preventDefault(); dragMoved = false; } }, true);

/* ---------- telas ---------- */
function vHome(){
  const recent = store.get('recent', []).map(F).filter(Boolean);
  const ad5 = C.faixas.filter(f => f.album === 'Adoradores 5');
  const lanc = ['meulugar','somosaigreja','fiel','esteeotempo','maranata','lugardepaz'].map(F);
  const rk = ranking().slice(0,5);
  const trechos = M.musicas.map(m => MS[m.faixa] ? F(m.faixa) : MS['vaga'+m.vaga] ? F('vaga'+m.vaga) : null).filter(Boolean);
  return header() + `
  <div class="greet"><h1>${esc(t('hello'))}</h1><p>${esc(t('sub'))}</p></div>
  <button class="search" data-tab="explore">${ic('search')}<span>${esc(t('search'))}</span></button>
  ${heroHTML()}
  ${window.ytHome?window.ytHome():''}
  <div class="chips"><button class="chip" data-explore="playbacks">${ic('mic','width:15px;height:15px')} Playbacks</button><button class="chip" data-explore="hinos">${ic('music','width:15px;height:15px')} Novo Hinário</button><button class="chip" data-explore="podcasts">${ic('pod','width:15px;height:15px')} Podcasts</button><button class="chip" data-explore="audiobooks">${ic('book','width:15px;height:15px')} Audiobooks</button><button class="chip" data-explore="series">${ic('video','width:15px;height:15px')} Séries</button><button class="chip" data-tab="church">${ic('screen','width:15px;height:15px')} Modo Projeção</button></div>
  <button class="radio" data-act="radio"><div class="eq">${[.2,.5,.8,.35,.6].map(d => `<i style="animation-delay:-${d}s"></i>`).join('')}</div><div class="tx"><div class="t1">Rádio Novo Tempo</div><div class="t2">Ao vivo · grátis para todos</div></div><span class="pill gold"><span class="live-dot"></span>AO VIVO</span></button>
  ${window.rvHomeTop?window.rvHomeTop():''}
  ${sec('Para cada momento','', 'data-explore="momentos"')}<div class="row">${K.momentos.map(moodTile).join('')}</div>
  ${recent.length ? sec('Continuar ouvindo') + `<div class="row">${recent.slice(0,8).map(f => f.kind ? `<button class="card" data-play="${f.id}" data-list="${f.id}">${cover(f.id,{v:f.v,title:f.album,kick:f.t,fs:14})}<div class="sub">${esc(A(f.a).nome)}</div></button>` : trackCard(f)).join('')}</div>` : ''}
  ${trechos.length ? sec('Trechos oficiais','30 segundos') + `<div class="list">${trechos.map(f => trackRow(f, trechos.map(x=>x.id).join(','))).join('')}</div>` : ''}
  <div class="adwrap">${adBanner(0)}</div>
  ${sec('Em breve','pré-save', 'data-lib="presaves"')}<div class="row">${K.presaves.map(presaveCard).join('')}</div>
  ${sec('Shorts','trailers e spoilers', 'data-tab="shorts"')}<div class="row">${shortsList().slice(0,8).map(shortThumb).join('')}</div>
  ${sec('Séries temáticas','', 'data-explore="series"')}<div class="row">${K.series.map(serieCard).join('')}</div>
  ${sec('Ranking das playlists','mais ouvidas da semana', 'data-explore="ranking"')}<div class="list">${rk.map((p,i) => rankRow(p,i)).join('')}</div>
  ${sec('Podcasts','', 'data-explore="podcasts"')}<div class="row">${K.podcasts.map(podCard).join('')}</div>
  ${sec('Artistas da gravadora')}<div class="row">${C.artistas.filter(a=>!a.kids && a.id!=='cpb').map(artistCircle).join('')}</div>
  ${window.rvHomeMid?window.rvHomeMid():''}
  ${sec('Adoradores 5','com playback oficial')}<div class="list">${ad5.slice(0,5).map(f => trackRow(f, ad5.map(x=>x.id).join(','))).join('')}</div>
  ${sec('Audiobooks','', 'data-explore="audiobooks"')}<div class="row">${K.audiobooks.map(bookCard).join('')}</div>
  ${sec('Lançamentos')}<div class="row">${lanc.map(trackCard).join('')}</div>
  ${sec('Criadores de conteúdo','', 'data-explore="criadores"')}<div class="row">${K.criadores.map(c => `<button class="artc" data-creator="${c.id}">${c.capa?cover(c.id,{v:c.capa,zoom:1,extra:PHOTOS?'':`<div class="ini">${esc(initials(c.nome))}</div>`}):`<div class="cv">${art(c.id)}<div class="ini">${esc(initials(c.nome))}</div></div>`}<div class="nm">${esc(c.nome)}${c.ver?verified:''}</div></button>`).join('')}</div>
  <div class="adwrap">${adBanner(1)}</div>
  ${sec('Vídeos em destaque','', 'data-explore="videos"')}<div class="row">${['30anos','natal','historias','caixa1','luau'].map(id => videoCard(C.videos.find(v=>v.id===id))).join('')}</div>
  ${sec(S.lang==='es'?'Nuevo Tiempo en español':'Nuevo Tiempo','catálogo DSA')}<div class="row">${C.videos.filter(v=>v.es).map(videoCard).join('')}</div>
  <button class="note" data-act="sobre">Protótipo navegável. Podcasts, compositores, usuários, números e campanhas são exemplos. Toque para ver de onde vem a marca e como entram os trechos de 30s.</button>`;
}

/* --- Explorar com abas --- */
const EXT = [['tudo','Tudo'],['momentos','Momentos'],['generos','Gêneros'],['podcasts','Podcasts'],['audiobooks','Audiobooks'],['series','Séries'],['compositores','Compositores'],['criadores','Criadores'],['ranking','Ranking'],['videos','Vídeos'],['playbacks','Playbacks'],['hinos','Hinos'],['loja','Loja e planos']];
function vExplore(){
  const q = S.q.trim().toLowerCase();
  let body = '';
  if (q) body = searchAll(q);
  else body = ({tudo:exTudo,momentos:exMomentos,generos:exGeneros,podcasts:exPodcasts,audiobooks:exBooks,series:exSeries,compositores:exComp,criadores:exCriadores,ranking:exRanking,videos:exVideos,playbacks:exPlaybacks,hinos:exHinos,loja:exLoja,...(window.RVX||{})}[S.ex] || exTudo)();
  return header() + `<div class="search">${ic('search')}<input id="q" value="${esc(S.q)}" placeholder="${esc(t('search'))}" autocomplete="off" aria-label="Buscar">${S.q?`<button class="ib" data-act="clearq" aria-label="Limpar" style="width:32px;height:32px">${ic('x','width:16px;height:16px')}</button>`:''}</div>
  <div class="abas" id="abas">${EXT.map(([k,l]) => `<button class="${S.ex===k && !q?'on':''}" data-ex="${k}">${l}</button>`).join('')}</div>
  <div id="res">${body}</div>`;
}
function exTudo(){
  return `${sec('Momentos','', 'data-ex="momentos"')}<div class="mgrid">${K.momentos.slice(0,6).map(moodTile).join('')}</div>
  ${sec('Gêneros','', 'data-ex="generos"')}<div class="ggrid">${K.generos.slice(0,6).map(g => `<button data-pl="${g.id}">${cover('cat'+g.id,{title:g.t,fs:16,style:'height:86px;border-radius:14px'})}</button>`).join('')}</div>
  ${sec('Séries temáticas','', 'data-ex="series"')}<div class="row">${K.series.map(serieCard).join('')}</div>
  ${sec('Podcasts','', 'data-ex="podcasts"')}<div class="row">${K.podcasts.map(podCard).join('')}</div>
  ${sec('Compositores','', 'data-ex="compositores"')}<div class="list">${K.compositores.slice(0,3).map(compRow).join('')}</div>
  <div class="adwrap">${adBanner(2)}</div>`;
}
const exMomentos = () => `<p class="lead">Playlists para cada hora do dia. Toque e ouça.</p><div class="mgrid">${K.momentos.map(moodTile).join('')}</div>`;
const exGeneros = () => `<p class="lead">Estilos do acervo da gravadora.</p><div class="ggrid">${K.generos.map(g => `<button data-pl="${g.id}">${cover('cat'+g.id,{title:g.t,kick:g.sub,fs:16,style:'height:96px;border-radius:14px'})}</button>`).join('')}</div>`;
const exPodcasts = () => `${sec('Podcasts em destaque')}<div class="row">${K.podcasts.map(podCard).join('')}</div>${sec('Episódios recentes')}<div class="list">${K.podcasts.flatMap(p => p.eps.slice(0,1)).map(e => epRow(F(e.id), e.id)).join('')}</div><button class="cta" data-act="newpod">${ic('mic')}<span><b>Tem um podcast cristão?</b><br>Envie para a curadoria da gravadora.</span>${ic('fwd')}</button>`;
const exBooks = () => `${sec('Audiobooks')}<div class="row">${K.audiobooks.map(bookCard).join('')}</div>${sec('Comece por aqui')}<div class="list">${K.audiobooks[0].eps.map(e => epRow(F(e.id), K.audiobooks[0].eps.map(x=>x.id).join(','))).join('')}</div>`;
const exSeries = () => `<p class="lead">Programas temáticos em temporadas, para assistir ou ouvir.</p><div class="sgrid">${K.series.map(serieCard).join('')}</div>`;
const compRow = c => userRow({...c, tipo:`${c.nivel==='profissional'?'Profissional':'Amador'} · ${c.cidade}`, cor: c.nivel==='profissional'?'linear-gradient(135deg,#F5A623,#8a5a07)':'linear-gradient(135deg,#10B981,#0e4a3e)'});
function exComp(){
  const cs = K.compositores.filter(c => c.nivel === S.comp);
  return `<div class="seg2"><button class="${S.comp==='profissional'?'on':''}" data-compf="profissional">Profissionais</button><button class="${S.comp==='amador'?'on':''}" data-compf="amador">Amadores</button></div>
  <p class="lead">${S.comp==='profissional'?'Autores com obras gravadas pela gravadora e editoras parceiras.':'Novos compositores das igrejas. A curadoria ouve cada demo antes de publicar.'}</p>
  <div class="list">${cs.map(compRow).join('')}</div>
  <button class="cta" data-rv="pro">${ic('pen')}<span><b>Você compõe?</b><br>Com o Plano Pro, a equipe da gravadora ouve as suas composições.</span>${ic('fwd')}</button>`;
}
function exCriadores(){
  const fl = ['Todos','Vídeos','Clipes','Podcasts','Infantil','Estudos'];
  const cs = K.criadores.filter(c => S.crf === 'Todos' || c.tags.includes(S.crf));
  return `<div class="chips">${fl.map(f => `<button class="chip ${S.crf===f?'on':''}" data-crf="${f}">${f}</button>`).join('')}</div>
  <div class="list" style="margin-top:8px">${cs.map(c => userRow(c)).join('')}</div>
  <button class="cta" data-act="becreator">${ic('video')}<span><b>Quer publicar no NT Music Play?</b><br>Todo criador passa por aprovação da gravadora.</span>${ic('fwd')}</button>`;
}
function ranking(){
  const mine = S.myPls.filter(p => p.pub).map(p => ({id:p.id,t:p.t,dono:'me',faixas:p.faixas,plays:{semana:(S.plays[p.id]||0)*37+120,mes:(S.plays[p.id]||0)*140+480,sempre:(S.plays[p.id]||0)*400+900},likes:3,mine:true}));
  return [...K.comunidade, ...mine].sort((a,b) => b.plays[S.rank] - a.plays[S.rank]);
}
const rankRow = (p, i) => { const pl = PL(p.id), dono = p.dono === 'me' ? ME : A(p.dono), mv = [2,0,-1,1,0,3,-2][i % 7], liked = S.likedPl.includes(p.id);
  return `<div class="trw rk"><span class="pos ${i<3?'top':''}">${i+1}<em class="${mv>0?'upm':mv<0?'dnm':''}">${mv>0?'▲'+mv:mv<0?'▼'+(-mv):'–'}</em></span><button class="tr" data-pl="${p.id}">${plCover(pl,{style:'width:50px;height:50px;border-radius:10px;flex:none',fs:0})}<div class="tx"><div class="t1">${esc(p.t)}</div><div class="t2">${esc(dono.nome)} · ${kfmt(p.plays[S.rank])} plays</div></div></button><button class="ib" data-likepl="${p.id}" aria-label="Curtir playlist" style="color:${liked?'#F5A623':'var(--mut)'}">${ic('heart', liked?'fill:#F5A623':'')}</button></div>`; };
function exRanking(){
  return `<div class="seg2 three">${[['semana','Semana'],['mes','Mês'],['sempre','Sempre']].map(([k,l]) => `<button class="${S.rank===k?'on':''}" data-rank="${k}">${l}</button>`).join('')}</div>
  <p class="lead">Playlists criadas pela comunidade, ordenadas por plays. Torne a sua pública para entrar no ranking.</p>
  <div class="list">${ranking().map(rankRow).join('')}</div>
  <button class="cta" data-act="newpl">${ic('plus')}<span><b>Criar playlist</b><br>Monte a sua e compartilhe com a igreja.</span>${ic('fwd')}</button>`;
}
function exVideos(){
  const cats = ['Todos','Ao vivo','Programas','Especiais','Documentários','Infantil','Nuevo Tiempo'];
  const groups = S.vfilt==='Todos' ? cats.slice(1) : [S.vfilt];
  return `<div class="chips">${cats.map(c => `<button class="chip ${S.vfilt===c?'on':''}" data-vf="${c}">${c}</button>`).join('')}</div>
  ${groups.map(g => { const vs = C.videos.filter(v => v.c===g); return vs.length ? `${sec(g, g==='Infantil'?'curadoria para crianças':'')}<div class="row">${vs.map(videoCard).join('')}</div>` : ''; }).join('')}`;
}
const exPlaybacks = () => { const pb = C.faixas.filter(f => f.pb); return `${sec('Playbacks oficiais', pb.length)}<div class="list">${pb.map(f => trackRow(f, pb.map(x=>x.id).join(','))).join('')}</div>`; };
const hinoRow = h => `<button class="tr" data-hino="${h.n}" style="border-bottom:1px solid var(--ln)"><div class="num">${h.n}</div><div class="tx"><div class="t1">${esc(h.t)}</div><div class="t2">Cantado · Playback · Letra · Partitura</div></div><span class="du">${h.dur}</span></button>`;
const exHinos = () => `${sec('Novo Hinário Adventista', C.hinos.length + ' de 600')}<div class="list">${C.hinos.map(hinoRow).join('')}</div>`;
function searchAll(q){
  const has = s => String(s).toLowerCase().includes(q), parts = [];
  const fs = C.faixas.filter(f => has(f.t + ' ' + A(f.a).nome + ' ' + f.album));
  const ar = C.artistas.filter(a => has(a.nome)); if (ar.length) parts.push(sec('Artistas') + `<div class="row">${ar.map(artistCircle).join('')}</div>`);
  if (fs.length) parts.push(sec('Músicas', fs.length) + `<div class="list">${fs.slice(0,8).map(f => trackRow(f, fs.map(x=>x.id).join(','))).join('')}</div>`);
  const pls = [...K.momentos, ...K.generos, ...K.comunidade, ...S.myPls].filter(p => has(p.t)); if (pls.length) parts.push(sec('Playlists') + `<div class="row">${pls.map(p => playlistCard(PL(p.id))).join('')}</div>`);
  const pods = K.podcasts.filter(p => has(p.t + ' ' + p.sub)); if (pods.length) parts.push(sec('Podcasts') + `<div class="row">${pods.map(podCard).join('')}</div>`);
  const bks = K.audiobooks.filter(b => has(b.t + ' ' + b.autor)); if (bks.length) parts.push(sec('Audiobooks') + `<div class="row">${bks.map(bookCard).join('')}</div>`);
  const ss = K.series.filter(s => has(s.t + ' ' + s.sub)); if (ss.length) parts.push(sec('Séries') + `<div class="row">${ss.map(serieCard).join('')}</div>`);
  const ppl = [...K.criadores, ...K.usuarios.filter(u => !K.criadores.some(c => c.id === u.id)), ...K.compositores].filter(p => has(p.nome)); if (ppl.length) parts.push(sec('Pessoas e criadores') + `<div class="list">${ppl.map(p => userRow(p)).join('')}</div>`);
  const hs = C.hinos.filter(h => has(h.t + ' ' + h.n)); if (hs.length) parts.push(sec('Hinos') + `<div class="list">${hs.map(hinoRow).join('')}</div>`);
  const vs = C.videos.filter(v => has(v.t + ' ' + v.canal)); if (vs.length) parts.push(sec('Vídeos') + `<div class="row">${vs.map(videoCard).join('')}</div>`);
  return parts.join('') || `<div class="note">Nada encontrado. Tente "Daniel", "Digno", "dormir" ou "403".</div>`;
}
function exLoja(){
  const prods = [['cpb1','Lição da Escola Sabatina','Adultos · trimestre','Na loja CPB'],['cpb2','Novo Hinário Adventista','Edição com partitura','Na loja CPB'],['cpb3','Revista Adventista','Assinatura anual','Na loja CPB'],['ar1','Camiseta Este é o Tempo','Loja Arautos do Rei','R$ 69,90'],['ad1','Partituras Adoradores 5','PDF · 12 músicas','R$ 39,90'],['kit','Kit de ensaio por naipe','Soprano · contralto · tenor','R$ 29,90']];
  const plans = [['gratuito','Gratuito','R$ 0',['Rádio Novo Tempo ao vivo','Prévias de 30 segundos','Shorts e clipes abertos','Lançamentos na data oficial']],['individual','Individual','R$ 14,90/mês',['Música, vídeo, podcasts e audiobooks','Downloads offline','Playlists ilimitadas e letras','Lançamentos até 3 dias antes da data oficial']],['familia','Família','R$ 24,90/mês',['Até 6 perfis, incluindo Kids','Tudo do Individual, com lançamentos antecipados']],['igreja','Licença Igreja','R$ 49,90/mês',['Modo Igreja, telão e controle remoto','Modelos de culto, cronômetro, sorteio e Bíblia','Todos os playbacks e o Novo Hinário','Lançamentos antecipados']]];
  return `${sec('Vitrine CPB e lojas oficiais')}<div class="row">${prods.map(([id,n,s,p]) => `<button class="prod" data-buy="${esc(n)}">${cover(id,{title:n,kick:s,fs:17,mk:1})}<div class="pp">${esc(n)}</div><div class="pc">${esc(p)}</div></button>`).join('')}</div>
  ${sec('Clube de benefícios')}<button class="benefit" data-act="copy"><div class="lg">S</div><div style="flex:1;text-align:left"><div style="font-weight:600">Superbom · 15% de desconto</div><div style="font-size:12px;color:#a7f3d0">Exclusivo para assinantes ativos</div><div class="code">NTPLAY15</div></div><span class="btn sm">Copiar</span></button>
  <button class="ang" data-act="anjos"><div class="eyebrow">Anjos da Esperança</div><div style="font:700 17px var(--hd);margin:6px 0 4px">Já é doador da Rede Novo Tempo?</div><div style="font-size:13.5px;color:#c7d6ee">Vincule sua doação recorrente e libere o plano Individual sem custo extra.</div><span class="btn sm" style="margin-top:14px">Vincular cadastro</span></button>
  ${sec('Planos')}<div class="plans">${plans.map(([k,n,p,b]) => `<div class="plan ${S.plan===k?'hl':''}"><div class="pt"><span class="pn">${n}</span><span class="pr">${p}</span></div><ul>${b.map(x=>`<li>${ic('check')}${x}</li>`).join('')}</ul>${S.plan===k?'<div style="margin-top:12px" class="pill ok">Plano atual</div>':`<button class="btn sm ghost" style="margin-top:12px" data-plan="${k}">Ver como ${n}</button>`}</div>`).join('')}</div>
  ${window.rvLojaExtra?window.rvLojaExtra():''}`;
}

/* --- Shorts: trailers, spoilers, bastidores --- */
function shortsList(){
  const real = CLIPS.map(c => { const f = F(c.faixa) || {}; return {id:'clip'+c.vaga, tipo:c.tipo||'Clipe', t:c.titulo, a:f.a || 'adoradores', faixa:F(c.faixa)?c.faixa:null, src:c.arquivo, v:f.v, likes:1000+c.vaga*313, com:20+c.vaga*7}; });
  return [...real, ...K.shorts];
}
let shStart = 0;
function vShorts(){
  const fl = ['Para você','Clipes','Trailer','Spoiler','Bastidores'];
  const list = shortsList().filter(s => S.shf === 'Para você' || s.tipo === S.shf);
  return `<div class="shtop"><b>Shorts</b><div class="shf">${fl.map(f => `<button class="${S.shf===f?'on':''}" data-shf="${f}">${f==='Trailer'?'Trailers':f==='Spoiler'?'Spoilers':f}</button>`).join('')}</div></div>
  <div class="shorts" id="shorts">${list.length ? list.map((s,i) => { const a = A(s.a), lk = S.shLiked.includes(s.id);
    return `<section class="short" data-sid="${s.id}">
     <div class="sbg">${s.src ? `<video class="svid" src="${esc(s.src)}" playsinline loop muted preload="metadata"></video>` : cover(s.id+'sh',{v:s.v,q:'hqdefault',pos:'center'})}</div>
     <button class="stap" data-stap="${s.id}" aria-label="Tocar ou pausar"></button>
     <div class="sgrad"></div>
     <div class="sinf"><span class="pill gold">${esc(s.tipo)}</span><h3>${esc(s.t)}</h3><button class="sart2" ${profAttr(s.a)}>${esc(a.nome)}${a.id&&C.artistas.some(x=>x.id===a.id)?verified:''}</button>
      <div class="acts">${s.faixa ? `<button class="btn sm" data-play="${s.faixa}" data-list="${s.faixa}">${ic('play','fill:#1b1100;stroke:none;width:14px')} Ouvir completa</button>` : ''}${s.presave ? `<button class="btn sm" data-presave="${s.presave}">${ic('bell','width:14px;height:14px')} ${S.presaved.includes(s.presave)?'Pré-salvo':'Pré-salvar'}</button>` : ''}${followBtn(s.a)}</div></div>
     <div class="srail"><button data-slike="${s.id}" class="${lk?'on':''}">${ic('heart', lk?'fill:#F5A623;color:#F5A623':'')}<span>${kfmt(s.likes + (lk?1:0))}</span></button><button data-comments="${s.id}">${ic('comment')}<span>${s.com}</span></button><button data-act="share">${ic('share')}<span>Enviar</span></button>${s.faixa?`<button data-addpl="${s.faixa}">${ic('plus')}<span>Playlist</span></button>`:''}<button data-act="shsound">${ic(S.shSound?'vol':'mute')}<span>Som</span></button></div>
     <div class="sprog"><i></i></div>${s.src?'':'<span class="shnote">Prévia: o vídeo entra com os clipes de 30s</span>'}</section>`; }).join('') : '<div class="note" style="margin-top:120px">Nada nesta categoria ainda.</div>'}</div>`;
}
let shObs = null;
function shortsBind(){
  const root = $('#shorts'); if (!root) return;
  if (shObs) shObs.disconnect();
  shObs = new IntersectionObserver(es => es.forEach(en => { const s = en.target, v = s.querySelector('video'); s.classList.toggle('vis', en.isIntersecting); if (v){ if (en.isIntersecting){ v.muted = !S.shSound; v.play().catch(() => {}); } else v.pause(); } }), {root, threshold:.6});
  root.querySelectorAll('.short').forEach(s => shObs.observe(s));
  if (shStart){ const el = root.children[shStart]; if (el) root.scrollTop = el.offsetTop; shStart = 0; }
}
function pauseShorts(){ document.querySelectorAll('.svid').forEach(v => v.pause()); }

/* --- Biblioteca --- */
function vLib(){
  const tabs = [['playlists','Playlists'],['curtidas','Curtidas'],['seguindo','Seguindo'],['podcasts','Podcasts'],['presaves','Pré-saves'],['downloads','Downloads']];
  let body = '';
  if (S.lib === 'playlists'){
    const liked = S.likedPl.map(PL).filter(Boolean);
    body = `<button class="cta" data-act="newpl" style="margin-top:4px">${ic('plus')}<span><b>Criar playlist</b><br>Dê um nome, escolha as músicas e compartilhe.</span>${ic('fwd')}</button>
    ${sec('Suas playlists', S.myPls.length)}<div class="list">${S.myPls.map(p => { const pl = PL(p.id); return `<div class="trw"><button class="tr" data-pl="${p.id}">${plCover(pl,{style:'width:50px;height:50px;border-radius:10px;flex:none',fs:0})}<div class="tx"><div class="t1">${esc(p.t)}</div><div class="t2">${p.faixas.length} músicas · ${p.pub?'Pública':'Privada'}</div></div></button></div>`; }).join('')}</div>
    ${liked.length ? sec('Playlists que você curtiu') + `<div class="row">${liked.map(p => playlistCard(p)).join('')}</div>` : ''}`;
  }
  if (S.lib === 'curtidas'){ const fs = S.liked.map(F).filter(Boolean); body = fs.length ? `<div style="padding:4px 20px 8px"><button class="btn" data-play="${fs[0].id}" data-list="${fs.map(f=>f.id).join(',')}">${ic('play','fill:#1b1100;stroke:none;width:16px')} Tocar curtidas</button></div><div class="list">${fs.map(f => trackRow(f, fs.map(x=>x.id).join(','))).join('')}</div>` : `<button class="note" data-tab="home">Toque no coração no player para guardar músicas aqui.</button>`; }
  if (S.lib === 'seguindo'){ const ps = S.follow.map(id => C.artistas.find(a => a.id === id) ? {...A(id), cor:null, tipo:A(id).tipo} : A(id)).filter(p => p.id); body = ps.length ? `<div class="list">${ps.map(p => userRow(p)).join('')}</div>` : `<div class="note">Você ainda não segue ninguém.</div>`; body += `${sec('Sugestões para seguir')}<div class="list">${K.usuarios.filter(u => !isFollow(u.id)).map(u => userRow(u)).join('')}</div>`; }
  if (S.lib === 'podcasts') body = `${sec('Podcasts')}<div class="row">${K.podcasts.map(podCard).join('')}</div>${sec('Audiobooks')}<div class="row">${K.audiobooks.map(bookCard).join('')}</div>${sec('Séries')}<div class="row">${K.series.map(serieCard).join('')}</div>`;
  if (S.lib === 'presaves'){ const ps = K.presaves; body = `<p class="lead">No dia do lançamento a música entra na sua biblioteca e o sininho avisa.</p><div class="list">${ps.map(p => { const on = S.presaved.includes(p.id); return `<div class="trw"><button class="tr" data-presaveinfo="${p.id}">${cover(p.id,{v:p.v,zoom:1})}<div class="tx"><div class="t1">${esc(p.t)}</div><div class="t2">${esc(A(p.a).nome)} · ${dmy(p.data)} · faltam ${daysTo(p.data)} dias</div></div></button><button class="btn sm ${on?'ghost':''}" data-presave="${p.id}">${on?'Pré-salvo':'Pré-salvar'}</button></div>`; }).join('')}</div>`; }
  if (S.lib === 'downloads') body = `<p class="lead">Disponíveis sem internet.</p><div class="list">${['digno','santoespirito','tenhopaz'].map(id => trackRow(F(id))).join('')}</div>`;
  const followers = myFollowers();
  return header() + `<div class="me"><button class="meav" data-user="me"><div class="avatar" style="width:58px;height:58px;font-size:22px">G</div></button><div style="flex:1"><div style="font:800 20px var(--hd)">Gabriel</div><div class="mest"><button data-user="me"><b>${followers}</b> seguidores</button><button data-lib="seguindo"><b>${S.follow.length}</b> seguindo</button><button data-lib="playlists"><b>${S.myPls.length}</b> playlists</button></div></div></div>
  <div class="abas">${tabs.map(([k,l]) => `<button class="${S.lib===k?'on':''}" data-lib="${k}">${l}</button>`).join('')}</div>${body}`;
}

/* ---------- Modo Igreja ---------- */
const DEMO_LETRA = ['Ao raiar de um novo dia\nMinha voz vou levantar\nTeu amor é minha alegria\nEm Ti quero descansar', 'Quando a noite for escura\nE o caminho me cansar\nTua mão segura e pura\nVem de novo me guiar', 'Santo, santo é o Senhor\nDigno de todo louvor\nToda glória e todo amor\nPertencem a Ti, Senhor'];
const NOMES = ['Ana','Bruno','Carla','Daniel','Elisa','Felipe','Gabriela','Henrique','Isabela','Jonas'];
const CH = { nome:'IASD Central', culto:'Culto Divino · Sábado, 12 de dezembro',
  items: store.get('setlist', null) || [
    { k:'texto', titulo:'Boas-vindas', slides:['Bem-vindos à casa do Senhor\nFeliz sábado!', 'Silencie seu celular\nBom culto a todos'], h:'11:00' },
    { k:'hino', n:403, h:'11:05' },
    { k:'faixa', id:'digno', modo:'playback', h:'11:10' },
    { k:'letra', titulo:'Cântico congregacional', slides: DEMO_LETRA, h:'11:15' },
    { k:'biblia', ref:'Salmo 100:1-2', tr:'ARC', h:'11:20' },
    { k:'timer', min:5, titulo:'Momento de oração em grupos', h:'11:22' },
    { k:'faixa', id:'esteeotempo', modo:'cantado', h:'11:30' },
    { k:'hino', n:561, h:'12:10' }
  ], cur:0, slide:0, black:false, tab:'setlist' };
const saveSet = () => store.set('setlist', CH.items);
const TM = { total:300, left:300, run:false };
setInterval(() => { if (!TM.run) return; TM.left = Math.max(0, TM.left - 1); if (!TM.left){ TM.run = false; toast('Tempo esgotado'); } document.querySelectorAll('.tmv').forEach(el => el.textContent = fmt(TM.left)); document.querySelectorAll('.tmb').forEach(el => el.innerHTML = ic(TM.run?'pause':'play','width:16px;height:16px') + (TM.run?' Pausar':' Iniciar')); }, 1000);
const passagem = ref => K.biblia.passagens.find(p => p.ref === ref) || K.biblia.passagens[0];
const egwBook = t => K.egw.find(b => b.t === t) || K.egw[0];
function info(it){
  if (!it) return { t:'—', s:'' };
  if (it.k==='texto') return { t:it.titulo, s:`Slide de texto · ${it.slides.length} ${it.slides.length>1?'telas':'tela'}` };
  if (it.k==='letra') return { t:it.titulo, s:`Letra em slides · ${it.slides.length} estrofes` };
  if (it.k==='hino'){ const h = H(it.n) || {n:it.n,t:'Hino'}; return { t:`Hino ${h.n} · ${h.t}`, s:'Novo Hinário · letra oficial sincronizada', kick:`HINO ${h.n}`, big:h.t }; }
  if (it.k==='biblia') return { t:`${it.titulo?it.titulo+' · ':''}${it.ref}`, s:`Bíblia · ${it.tr||'ARC'}`, kick:`${it.ref} · ${it.tr||'ARC'}`, big:passagem(it.ref).txt };
  if (it.k==='egw'){ const b = egwBook(it.livro); return { t:`${it.titulo?it.titulo+' · ':''}${b.t}`, s:`Ellen G. White · Cap. ${(it.cap||0)+1}: ${b.caps[it.cap||0]}`, kick:`ELLEN G. WHITE · ${b.t.toUpperCase()}`, big:`Cap. ${(it.cap||0)+1} · ${b.caps[it.cap||0]}` }; }
  if (it.k==='timer') return { t:it.titulo || 'Cronômetro', s:`Cronômetro · ${it.min} min` };
  if (it.k==='sorteio') return { t:it.titulo || 'Sorteio', s:it.res ? `Sorteado: ${it.res}` : `Sorteio · ${(it.nomes||NOMES).length} nomes` };
  const f = F(it.id) || {t:'—',a:''}, pb = it.modo==='playback' && f.pb;
  return { t:f.t, s:`${A(f.a).nome} · ${pb?'Playback oficial':'Cantado'}`, kick: pb?'PLAYBACK OFICIAL':'VERSÃO CANTADA', big:f.t };
}
const slides = it => (it && (it.k==='texto' || it.k==='letra')) ? it.slides : null;
function slideHTML(it, small){
  if (!it) return '';
  const sl = slides(it), inf = info(it), cls = small ? 'txt' : 'ly', sub = (s) => `<span class="lysub" style="font-size:${small?'9.5px':'clamp(11px,1.2vw,19px)'}">${s}</span>`;
  if (sl) return `<div class="${cls}">${it.k==='letra'?`<small>${esc(it.titulo)}</small>`:''}${esc(sl[CH.slide]||'').replace(/\n/g,'<br>')}</div>`;
  if (it.k==='timer') return `<div class="${cls}"><small>${esc(it.titulo||'CRONÔMETRO')}</small><span class="tmv" style="font-size:${small?'34px':'clamp(60px,14vw,220px)'};letter-spacing:.04em;font-variant-numeric:tabular-nums">${fmt(TM.left)}</span></div>`;
  if (it.k==='sorteio') return `<div class="${cls}"><small>${esc(it.titulo||'SORTEIO')}</small>${it.res ? esc(it.res) : 'Sorteio'}${sub(it.res?'Parabéns!':'Toque em Sortear no celular')}</div>`;
  if (it.k==='biblia') return `<div class="${cls}" style="text-transform:none"><small>${esc(inf.kick)}</small>${esc(inf.big)}${(it.tr||'ARC')!=='ARC'?sub('Texto de exemplo em ARC; a tradução escolhida entra com a licença da editora'):''}</div>`;
  if (it.k==='egw') return `<div class="${cls}"><small>${esc(inf.kick)}</small>${esc(inf.big)}${sub('O texto do capítulo entra pelo acervo licenciado')}</div>`;
  return `<div class="${cls}"><small>${esc(inf.kick)}</small>${esc(inf.big)}${sub('A letra oficial do catálogo entra aqui, estrofe por estrofe')}</div>`;
}
function activate(){ const it = CH.items[CH.cur]; if (it && it.k === 'timer'){ TM.total = TM.left = (+it.min || 5) * 60; TM.run = false; } }
function go(dir){
  const it = CH.items[CH.cur], sl = slides(it);
  if (dir > 0){ if (sl && CH.slide < sl.length-1) CH.slide++; else if (CH.cur < CH.items.length-1){ CH.cur++; CH.slide = 0; activate(); } else { toast('Fim da ordem do culto'); return; } }
  else { if (sl && CH.slide > 0) CH.slide--; else if (CH.cur > 0){ CH.cur--; const s2 = slides(CH.items[CH.cur]); CH.slide = s2 ? s2.length-1 : 0; activate(); } }
  CH.black = false; render(); renderTel();
}
function insertNext(item, show){ CH.items.splice(CH.cur+1, 0, item); if (show){ CH.cur++; CH.slide = 0; activate(); } saveSet(); }
const TOOLS = [['timer','Cronômetro','timer'],['sorteio','Sorteio','shuffle'],['biblia','Bíblia','book'],['egw','Ellen G. White','file'],['fundo','Fundos musicais','music'],['infantil','Adoração infantil','star'],['doxologia','Doxologia','hands'],['aviso','Aviso ou texto','mega']];
function vChurch(){
  if (S.plan !== 'igreja') return header() + `<div class="chead" style="text-align:center;padding:30px 20px">${ic('lock','width:36px;height:36px;color:#F5A623')}<h3 style="font-size:22px;margin:12px 0 6px">Modo Igreja</h3><p style="color:#c7d6ee;margin:0 0 18px;font-size:14px">Telão, modelos de culto, playbacks oficiais, Novo Hinário completo, cronômetro, sorteio, Bíblia e controle remoto para a equipe de sonoplastia.</p><button class="btn block" data-plan="igreja">Ativar Licença Igreja</button></div>`;
  const it = CH.items[CH.cur], inf = info(it), sl = slides(it), nx = CH.items[CH.cur+1];
  const tabs = [['setlist','Ordem do culto'],['modelos','Modelos de culto'],['ferramentas','Ferramentas'],['hinario','Hinário'],['playbacks','Playbacks'],['colecoes','Coletâneas']];
  let lista = '';
  if (CH.tab==='setlist') lista = CH.items.map((x,i) => { const n = info(x), fx = x.k==='faixa' ? F(x.id) : null;
    const stt = i<CH.cur?'<span class="st done">Concluído</span>':i===CH.cur?'<span class="st cur">No telão</span>':i===CH.cur+1?'<span class="st nx">Próximo</span>':'';
    return `<div class="si ${i===CH.cur?'cur':''}"><span class="n">${x.h?`<em>${esc(x.h)}</em>`:i+1}</span><div class="tx"><button class="sgo" data-goto="${i}"><div class="t1">${esc(n.t)}</div><div class="t2">${esc(n.s)}</div></button>${fx?`<div class="msel"><button class="${x.modo!=='playback'?'on':''}" data-imode="${i}:cantado">Cantado</button>${fx.pb?`<button class="${x.modo==='playback'?'on':''}" data-imode="${i}:playback">Playback</button>`:''}</div>`:''}</div>${stt}<button class="ib" data-del="${i}" aria-label="Remover" style="width:32px;height:32px;color:var(--mut)">${ic('x','width:15px;height:15px')}</button></div>`; }).join('')
    + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn sm ghost" data-act="addtexto">${ic('plus','width:15px;height:15px')} Slide de texto ou aviso</button><button class="btn sm ghost" data-ctab="modelos">${ic('list','width:15px;height:15px')} Carregar modelo</button></div>`;
  if (CH.tab==='modelos') lista = `<p class="lead" style="padding:0 0 8px">Modelos prontos com horário, hinos, doxologia, fundos musicais, adoração infantil, cronômetro, sorteio, Bíblia e Ellen G. White. Toque para editar e usar no culto.</p>` + modelos().map(m => `<button class="si" data-modelo="${m.id}"><span class="n">${ic('list','width:17px;height:17px')}</span><span class="tx"><div class="t1">${esc(m.nome)}</div><div class="t2">${esc(m.sub)} · ${m.blocos.length} partes · ${m.blocos[0]?.h||''} às ${m.blocos[m.blocos.length-1]?.h||''}</div></span>${ic('edit','width:17px;height:17px;color:var(--mut)')}</button>`).join('') + `<button class="btn sm ghost" data-act="newmodelo" style="margin-top:4px">${ic('plus','width:15px;height:15px')} Novo modelo em branco</button>`;
  if (CH.tab==='ferramentas') lista = `<div class="tgrid">${TOOLS.map(([k,l,i]) => `<button data-tool="${k}">${ic(i,'width:22px;height:22px;color:#F5A623')}<span>${l}</span></button>`).join('')}</div>`;
  if (CH.tab==='hinario') lista = C.hinos.map(h => `<button class="si" data-addhino="${h.n}"><div class="num" style="width:40px;height:40px;font-size:13px">${h.n}</div><span class="tx"><div class="t1">${esc(h.t)}</div><div class="t2">Adicionar à ordem do culto</div></span>${ic('plus')}</button>`).join('') + `<div class="note" style="margin:10px 0">Amostra de 8 hinos. No app final, os 600 hinos com cantado, playback, letra e partitura.</div>`;
  if (CH.tab==='playbacks') lista = C.faixas.filter(f => f.pb).map(f => `<button class="si" data-addfaixa="${f.id}"><span class="tx"><div class="t1">${esc(f.t)}</div><div class="t2">${esc(A(f.a).nome)} · Playback oficial</div></span>${ic('plus')}</button>`).join('');
  if (CH.tab==='colecoes') lista = C.faixas.filter(f => !f.pb).slice(0, 22).map(f => `<button class="si" data-addfaixa="${f.id}"><span class="tx"><div class="t1">${esc(f.t)}</div><div class="t2">${esc(A(f.a).nome)} · ${esc(f.album)}</div></span>${ic('plus')}</button>`).join('');
  const bk = [[10,20,90],[70,60,120],[40,80,70]].map(([x,y,s]) => `<div class="bk" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px"></div>`).join('');
  const tctl = it && it.k==='timer' ? `<div class="tctl"><button class="btn sm tmb" data-act="tmrun">${ic(TM.run?'pause':'play','width:16px;height:16px')}${TM.run?' Pausar':' Iniciar'}</button><button class="btn sm ghost" data-act="tmreset">Zerar</button><button class="btn sm ghost" data-act="tmplus">+1 min</button></div>` : it && it.k==='sorteio' ? `<div class="tctl"><button class="btn sm" data-act="sortear">${ic('shuffle','width:16px;height:16px')} Sortear agora</button></div>` : '';
  return header() + `
  <div class="chead"><svg class="wave" width="150" height="90" viewBox="0 0 150 90" aria-hidden="true">${[0,1,2,3,4].map(i => `<circle cx="130" cy="10" r="${20+i*16}" fill="none" stroke="#fff" stroke-width="1"/>`).join('')}</svg>
   <div class="l1"><button class="nm" data-act="igrejainfo">${esc(CH.nome)}</button><span class="pill gold"><span class="live-dot"></span>MODO IGREJA · AO VIVO</span>${S.offline?'<span class="pill ok">Offline pronto</span>':''}</div>
   <button class="status" data-act="pair"><span class="dot ${S.paired?'on':''}"></span>${S.paired?'Telão conectado · Nave principal':'Telão aguardando conexão'}</button>
   <div class="cbtns"><button class="btn sm" data-act="tel">${ic('screen','width:17px;height:17px')} Ver telão</button><button class="btn sm ghost" data-act="pair">${ic('remote','width:17px;height:17px')} Parear celular</button></div></div>
  <div class="now"><div class="lab">${esc(CH.culto.toUpperCase())}</div><div class="ttl">${esc(inf.t)}</div><div class="meta">${it&&it.h?esc(it.h)+' · ':''}${esc(inf.s)}${sl?` · tela ${CH.slide+1} de ${sl.length}`:''}</div>
   <button class="screen ${CH.black?'blk':''}" data-act="tel" aria-label="Abrir telão">${CH.black?'<div class="txt" style="color:#555">TELA PRETA</div>':bk+slideHTML(it,true)}<span class="bdg">PRÉVIA DO TELÃO</span></button>
   ${tctl}
   <button class="next" data-go="1">${ic('list','width:15px;height:15px')}${nx ? 'Próximo: ' + esc(info(nx).t) : 'Último item do culto'}</button></div>
  <div class="bigbtns"><button class="bprev" data-go="-1">${ic('arrowL','width:24px;height:24px')}ANTERIOR</button><button class="bnext" data-go="1">${ic('arrowR','width:24px;height:24px')}PRÓXIMO</button></div>
  <div class="tools"><button data-act="tplay">${ic(S.tplay?'pause':'play','width:19px;height:19px')}${S.tplay?'Pausar':'Tocar'} áudio</button><button data-act="black" class="${CH.black?'act':''}">${ic('moon','width:19px;height:19px')}Tela preta</button><button data-act="dlculto" class="${S.offline?'act':''}">${ic('dl','width:19px;height:19px')}${S.offline?'Culto offline':'Baixar culto'}</button></div>
  <div class="chips">${tabs.map(([k,l]) => `<button class="chip ${CH.tab===k?'on':''}" data-ctab="${k}">${l}</button>`).join('')}</div>
  <div class="sl">${lista}</div>
  <div class="adwrap">${adBanner(3)}</div>`;
}
function renderTel(){
  const el = $('#tel'); if (!el.classList.contains('on')) return;
  const it = CH.items[CH.cur], tag = it && it.k==='hino' ? `NT MUSIC PLAY · HINO ${it.n}` : it && it.k==='letra' ? 'NT MUSIC PLAY · LETRA DE EXEMPLO' : 'NT MUSIC PLAY';
  const bk = Array.from({length:8}, (_,i) => `<div class="bk" style="left:${(i*37)%95}%;top:${(i*53)%90}%;width:${140+i*36}px;height:${140+i*36}px;animation-delay:-${i*2}s"></div>`).join('');
  el.innerHTML = bk + `<div class="tg">${mark(16)}${esc(tag)}</div>${slideHTML(it,false)}<div class="black" style="display:${CH.black?'block':'none'}"></div>
  <div class="ctl"><button class="btn ghost sm" data-tgo="-1">${ic('arrowL','width:16px;height:16px')} Anterior</button>${it&&it.k==='timer'?`<button class="btn ghost sm tmb" data-act="tmrun">${ic(TM.run?'pause':'play','width:16px;height:16px')}${TM.run?' Pausar':' Iniciar'}</button>`:''}${it&&it.k==='sorteio'?`<button class="btn ghost sm" data-act="sortear">${ic('shuffle','width:16px;height:16px')} Sortear</button>`:''}<button class="btn sm" data-tgo="1">Próximo ${ic('arrowR','width:16px;height:16px')}</button><button class="btn ghost sm" data-act="telclose">Sair</button></div>`;
}

/* --- modelos de culto editáveis --- */
const BT = {abertura:'Abertura',doxologia:'Doxologia',hino:'Hino',musica:'Música / louvor',fundo:'Fundo musical',infantil:'Adoração infantil',biblia:'Leitura bíblica',egw:'Ellen G. White',oracao:'Oração',avisos:'Avisos',ofertorio:'Ofertório',sermao:'Sermão',cronometro:'Cronômetro',sorteio:'Sorteio'};
let MODS = store.get('modelos', null);
const modelos = () => MODS || (MODS = clone(K.modelos));
const saveMods = () => store.set('modelos', MODS);
const MD = id => modelos().find(m => m.id === id);
function refControl(b, bi){
  const opt = (v, l, sel) => `<option value="${esc(v)}" ${String(sel)===String(v)?'selected':''}>${esc(l)}</option>`;
  if (b.tipo === 'hino') return `<select data-mb="${bi}:ref">${C.hinos.map(h => opt(h.n, `${h.n} · ${h.t}`, b.ref)).join('')}</select>`;
  if (['musica','fundo','infantil'].includes(b.tipo)){ const fs = b.tipo==='infantil' ? C.faixas.filter(f => f.kids) : b.tipo==='fundo' ? C.faixas.filter(f => /Instrumental|Salmo|Paz|Lugar|Carta|Preciosa/i.test(f.t + f.album)) : C.faixas.filter(f => !f.kids); return `<select data-mb="${bi}:ref">${fs.map(f => opt(f.id, f.t, b.ref)).join('')}</select>`; }
  if (b.tipo === 'biblia') return `<select data-mb="${bi}:ref">${K.biblia.passagens.map(p => opt(p.ref, p.ref, b.ref)).join('')}</select>`;
  if (b.tipo === 'egw') return `<select data-mb="${bi}:ref">${K.egw.map(e => opt(e.t, e.t, b.ref)).join('')}</select>`;
  if (b.tipo === 'cronometro') return `<label class="minl"><input type="number" min="1" max="120" value="${esc(b.ref||5)}" data-mb="${bi}:ref"> min</label>`;
  return '';
}
let curMod = null;
function sModelo(id){
  curMod = id; const m = MD(id); if (!m) return;
  const keep = $('#sheet .bd') && $('#sheet').classList.contains('on') && $('#sheet')._mod === id ? $('#sheet .bd').scrollTop : 0;
  openSheet(`<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">MODELO DE CULTO<b>${esc(m.nome)}</b></div><button class="ib" data-act="dupmodelo" aria-label="Duplicar">${ic('plus')}</button></div><div class="bd">
  <div class="form" style="margin-top:6px"><label>Nome do modelo<input value="${esc(m.nome)}" data-mm="nome"></label><label>Quando<input value="${esc(m.sub)}" data-mm="sub"></label></div>
  ${sec('Partes do culto', m.blocos.length + ' itens')}
  <div class="mblist">${m.blocos.map((b,bi) => `<div class="mb"><input type="time" value="${esc(b.h)}" data-mb="${bi}:h" aria-label="Horário"><div class="mbx"><input class="mbt" value="${esc(b.titulo)}" data-mb="${bi}:titulo" aria-label="Título"><div class="mbs"><select data-mb="${bi}:tipo" aria-label="Tipo">${Object.entries(BT).map(([k,l]) => `<option value="${k}" ${b.tipo===k?'selected':''}>${l}</option>`).join('')}</select>${refControl(b,bi)}</div></div><div class="mbo"><button class="ib" data-mup="${bi}" aria-label="Subir">${ic('up','width:16px;height:16px')}</button><button class="ib" data-mdown="${bi}" aria-label="Descer">${ic('down','width:16px;height:16px')}</button><button class="ib" data-mdel="${bi}" aria-label="Remover">${ic('trash','width:15px;height:15px')}</button></div></div>`).join('')}</div>
  <div style="padding:6px 20px 0;display:flex;gap:8px;flex-wrap:wrap"><select id="newbt" style="width:auto;flex:1">${Object.entries(BT).map(([k,l]) => `<option value="${k}">${l}</option>`).join('')}</select><button class="btn sm ghost" data-act="addbloco">${ic('plus','width:15px;height:15px')} Adicionar parte</button></div>
  <div style="padding:16px 20px 0;display:grid;gap:8px"><button class="btn block" data-act="usemodelo">${ic('check','width:17px;height:17px')} Usar no culto de sábado</button><button class="btn block ghost" data-act="resetmodelo">Restaurar modelos padrão</button>${m.custom?`<button class="btn block ghost" data-act="delmodelo">Excluir este modelo</button>`:''}</div>
  <div class="note">As alterações ficam salvas neste navegador. No app final, o modelo fica na conta da igreja e todos os operadores da equipe veem a mesma versão.</div></div>`);
  $('#sheet')._mod = id; if (keep) $('#sheet .bd').scrollTop = keep;
}
function blocoToItem(b){
  const base = { h:b.h, titulo:b.titulo };
  if (b.tipo === 'hino') return { ...base, k:'hino', n:+b.ref || 403 };
  if (['musica','fundo','infantil'].includes(b.tipo)){ const f = F(b.ref) || F('digno'); return { ...base, k:'faixa', id:f.id, modo: b.tipo==='musica' && f.pb ? 'playback' : 'cantado' }; }
  if (b.tipo === 'biblia') return { ...base, k:'biblia', ref:b.ref || 'João 3:16', tr:'ARC' };
  if (b.tipo === 'egw') return { ...base, k:'egw', livro:b.ref || 'Caminho a Cristo', cap:0 };
  if (b.tipo === 'cronometro') return { ...base, k:'timer', min:+b.ref || 5 };
  if (b.tipo === 'sorteio') return { ...base, k:'sorteio', nomes:NOMES.slice(), res:'' };
  return { ...base, k:'texto', slides:[b.titulo || BT[b.tipo]] };
}
const defRef = tipo => ({hino:'403',musica:'digno',fundo:'sabadochegou',infantil:'celebrai',biblia:'João 3:16',egw:'Caminho a Cristo',cronometro:'5'})[tipo] || '';

/* ---------- player em tela cheia ---------- */
function renderPlayer(){
  const f = S.cur, el = $('#player'); if (!f) return;
  const a = A(f.a), liked = S.liked.includes(f.id), mi = {cantado:0,playback:1}[S.mode] || 0, isMusic = !f.kind, hasPb = f.pb || (MS[f.id]||{}).playback;
  el.innerHTML = `<div class="hd"><button class="ib" data-act="closeplayer" aria-label="Fechar">${ic('down')}</button><div class="tt">${f.kind==='pod'?'PODCAST':f.kind==='book'?'AUDIOBOOK':f.kind==='serie'?'SÉRIE':'TOCANDO DE'}<b>${esc(f.album)}</b></div><button class="ib" data-act="queue" aria-label="Fila">${ic('list')}</button></div>
  <div class="bd">${cover(f.id+'p',{...capaF(f),q:'hqdefault',cls:'pcover',title:f.album,kick:a.nome,fs:22,mk:1})}
  <div class="ptitle"><div class="tx"><h3>${esc(f.t)}${S.src?'<span class="tag r">TRECHO 30s</span>':''}</h3><button class="a" ${profAttr(f.a)}>${esc(a.nome)}${C.artistas.some(x=>x.id===a.id)?verified:''}</button></div><button class="ib" data-like="${f.id}" aria-label="Curtir" style="color:${liked?'#F5A623':'#dbe3f0'}">${ic('heart', liked?'fill:#F5A623':'')}</button><button class="ib" data-more="${f.id}" aria-label="Mais opções">${ic('more')}</button></div>
  ${isMusic ? `<div class="seg"><span class="thumb" style="transform:translateX(${mi*100}%)"></span><button class="${S.mode==='cantado'?'on':''}" data-mode="cantado">Cantado</button><button class="${S.mode==='playback'?'on':''} ${hasPb?'':'na'}" data-mode="playback">Playback</button><button class="na" data-mode="vocal">Vocal de Apoio</button></div>
  <div class="modeinfo">${S.mode==='playback'?'Playback oficial · troca sem perder o ponto da música':hasPb?'Toque em Playback para cantar com a igreja':'Playback desta faixa entra com o acervo da gravadora'}</div>
  <button class="lyr" id="lyr" data-act="letra"><div class="k"><span>LETRA SINCRONIZADA</span><span>${S.mode==='playback'?'Modo karaokê':'Acompanhe'}</span></div>${[78,64,84,58].map(w => `<div class="ln" style="width:${w}%"></div>`).join('')}</button>`
  : `<div class="modeinfo" style="margin-top:14px">${f.kind==='book'?'Narração · retome de onde parou em qualquer aparelho':'Episódio · velocidade 1x'}</div><div class="spd">${['0.8x','1x','1.25x','1.5x','2x'].map(s => `<button class="chip ${s==='1x'?'on':''}" data-speed="${s}">${s}</button>`).join('')}</div>`}
  <div class="prog"><div class="track" id="ptrack"><i></i><b style="left:0"></b></div><div class="times"><span id="pt1">0:00</span><span id="pt2">${esc(S.src?'0:30':f.dur||'')}</span></div></div>
  <div class="ctr"><button class="ib" data-act="prev" aria-label="Anterior">${ic('prev','width:26px;height:26px')}</button><button class="play" data-act="toggle" id="pbtn" aria-label="Tocar ou pausar">${ic(S.playing?'pause':'play')}</button><button class="ib" data-act="next" aria-label="Próxima">${ic('next','width:26px;height:26px')}</button></div>
  <div class="proj"><button class="btn ghost sm" data-addpl="${f.id}">${ic('plus','width:16px;height:16px')} Playlist</button>${isMusic?`<button class="btn ghost sm" data-act="projetar">${ic('cast','width:16px;height:16px;color:#F5A623')} Projetar</button>`:''}<button class="btn ghost sm" data-act="share">${ic('share','width:16px;height:16px')} Enviar</button></div></div>`;
  $('#ptrack').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), p = (e.clientX - r.left) / r.width; if (S.src) AUD.currentTime = p * curDur(); S.t = p * curDur(); tick(true); };
  tick(true);
}
function syncPlay(){ const b = $('#pbtn'); if (b) b.innerHTML = ic(S.playing?'pause':'play'); }
function openPlayer(){ $('#player').classList.add('on'); renderPlayer(); }
function closePlayer(){ $('#player').classList.remove('on'); }
function renderMini(){
  const m = $('#mini'), f = S.cur; if (!f || S.tab === 'shorts'){ m.classList.remove('on'); return; }
  m.classList.add('on');
  m.innerHTML = `${cover(f.id,{...capaF(f),zoom:1})}<button class="tx" data-act="openplayer"><div class="t1">${esc(f.t)}</div><div class="t2">${esc(A(f.a).nome)}${S.mode==='playback'&&!f.kind?' · Playback':''}</div></button><button class="ib" data-act="toggle" aria-label="Tocar ou pausar">${ic(S.playing?'pause':'play','fill:currentColor;stroke:none;width:20px;height:20px')}</button><button class="ib" data-act="next" aria-label="Próxima">${ic('next','width:20px;height:20px')}</button><div class="bar"><i></i></div>`;
}

/* ---------- folhas (telas de detalhe) ---------- */
function openSheet(html){ const s = $('#sheet'); s.innerHTML = html; s.classList.add('on'); s._mod = null; bindDrag(s); }
function closeSheet(){ $('#sheet').classList.remove('on'); }
const backBtn = `<button class="back" data-act="closesheet" aria-label="Voltar">${ic('back')}</button>`;
function sArtist(id){
  const a = A(id), fs = C.faixas.filter(f => f.a === id), vs = C.videos.filter(v => fs.some(f => f.v === v.v) || v.canal === a.nome), sh = K.shorts.filter(s => s.a === id), ps = K.presaves.filter(p => p.a === id);
  openSheet(`<div class="bd"><div class="ahead">${cover(a.id+'h',{v:a.capa,q:'maxresdefault'})}<div class="in"><div class="eyebrow">${esc(a.tipo)} · perfil oficial</div><h3>${esc(a.nome)} ${verified}</h3><div class="hst">${kfmt(20000 + hash(id)%180000 + (isFollow(id)?1:0))} seguidores</div></div></div>${backBtn}
  <div style="padding:4px 20px 0;color:#cbd5e1;font-size:14px">${esc(a.bio)}</div>
  <div style="display:flex;gap:8px;padding:14px 20px 0;flex-wrap:wrap">${fs.length?`<button class="btn" data-play="${fs[0].id}" data-list="${fs.map(f=>f.id).join(',')}">${ic('play','fill:#1b1100;stroke:none;width:16px')} Tocar</button>`:''}${followBtn(id,'btn ghost')}<button class="btn ghost" data-act="share">${ic('share','width:16px;height:16px')}</button></div>
  ${window.rvArtistTop?window.rvArtistTop(id):''}
  ${ps.length?sec('Em breve')+`<div class="row">${ps.map(presaveCard).join('')}</div>`:''}
  ${fs.length?sec('Músicas')+`<div class="list">${fs.map(f => trackRow(f, fs.map(x=>x.id).join(','))).join('')}</div>`:''}
  ${a.id==='cpb'?sec('Hinos')+`<div class="list">${C.hinos.map(hinoRow).join('')}</div>`:''}
  ${sh.length?sec('Shorts')+`<div class="row">${sh.map(s => shortThumb(s, shortsList().indexOf(s))).join('')}</div>`:''}
  ${vs.length?sec('Vídeos')+`<div class="row">${vs.map(videoCard).join('')}</div>`:''}
  ${window.rvArtistBottom?window.rvArtistBottom(id):''}</div>`);
}
function sPlaylist(id){
  const p = PL(id); if (!p) return;
  const fs = p.faixas.map(F).filter(Boolean), liked = S.likedPl.includes(id), dono = p.dono === 'me' ? ME : p.dono === 'NT Music Play' ? {nome:'NT Music Play'} : A(p.dono);
  const ids = fs.map(f => f.id).join(',');
  openSheet(`<div class="bd"><div class="ahead" style="height:250px">${p.ic ? `<div class="cv" style="position:absolute;inset:0">${art(p.id,2,p.cor)}<span class="mic big">${ic(p.ic,'width:64px;height:64px')}</span></div>` : p.mine ? cover(p.id+'h',{cor:[p.cor||'#1A73E8','#0a1424'],deco:1}) : cover(p.id+'h',{v:fs[0]&&fs[0].v,q:'maxresdefault'})}<div class="in"><div class="eyebrow">${esc(p.kind)}</div><h3>${esc(p.t)}</h3><div style="color:#cbd5e1;font-size:13.5px;margin-top:4px">${esc(p.sub||'')} · ${fs.length} músicas</div></div></div>${backBtn}
  <div class="plmeta"><button ${p.dono==='me'?'data-user="me"':p.dono==='NT Music Play'?'data-act="sobre"':profAttr(p.dono)} class="owner">${p.dono==='NT Music Play'?mark(18):avatarOf(dono,24)} ${esc(dono.nome)}</button><span>${kfmt(plLikes(p))} curtidas</span>${p.plays?`<span>${kfmt(p.plays.sempre)} plays</span>`:''}${p.mine?`<span>${p.pub?'Pública':'Privada'}</span>`:''}</div>
  <div class="plact">${fs.length?`<button class="btn" data-play="${fs[0].id}" data-list="${ids}" data-from="${id}">${ic('play','fill:#1b1100;stroke:none;width:16px')} Tocar</button><button class="ib" data-shuffle="${id}" aria-label="Aleatório">${ic('shuffle')}</button>`:''}${p.mine?'':`<button class="ib" data-likepl="${id}" aria-label="Curtir playlist" style="color:${liked?'#F5A623':'#dbe3f0'}">${ic('heart', liked?'fill:#F5A623':'')}</button>`}<button class="ib" data-act="share" aria-label="Compartilhar">${ic('share')}</button>${p.mine?`<button class="ib" data-editpl="${id}" aria-label="Editar">${ic('edit')}</button>`:''}</div>
  ${p.mine?`<div style="padding:0 20px 6px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" data-addsongs="${id}">${ic('plus','width:15px;height:15px')} Adicionar músicas</button><button class="btn sm ghost" data-pubpl="${id}">${p.pub?'Tornar privada':'Tornar pública'}</button></div>`:''}
  <div class="list">${fs.length ? fs.map(f => trackRow(f, ids, id, p.mine?`<button class="ib" data-rmsong="${id}:${f.id}" aria-label="Remover" style="width:34px;color:var(--mut)">${ic('x','width:15px;height:15px')}</button>`:'')).join('') : `<button class="note" data-addsongs="${id}" style="margin:10px 0">Playlist vazia. Toque para adicionar músicas.</button>`}</div>
  ${p.mine?'':`${sec('Quem curtiu também ouve')}<div class="row">${K.comunidade.filter(c => c.id !== id).slice(0,4).map(c => playlistCard(PL(c.id))).join('')}</div>`}</div>`);
}
function sShow(kind, id){
  const p = kind==='pod' ? K.podcasts.find(x => x.id === id) : kind==='book' ? K.audiobooks.find(x => x.id === id) : K.series.find(x => x.id === id); if (!p) return;
  const ids = p.eps.map(e => e.id).join(','), autor = kind==='pod' ? A(p.autor) : null, fk = 'show:'+id;
  openSheet(`<div class="bd"><div class="ahead" style="height:250px">${kind==='serie' ? cover(p.id+'h',{cor:p.cor,deco:0}) : kind==='book' ? cover(p.id+'h',{deco:2,cor:p.kids?['#0e6b4e','#04190f']:['#5b3a12','#140b03']}) : cover(p.id+'h',{v:p.v,q:'maxresdefault'})}<div class="in"><div class="eyebrow">${kind==='pod'?'Podcast':kind==='book'?'Audiobook · '+esc(p.narr):'Série temática · '+esc(p.temp)}</div><h3>${esc(p.t)}</h3><div style="color:#cbd5e1;font-size:13.5px;margin-top:4px">${esc(p.sub)}${kind==='book'?' · '+esc(p.autor):''}</div></div></div>${backBtn}
  <div class="plact"><button class="btn" data-play="${p.eps[0].id}" data-list="${ids}">${ic('play','fill:#1b1100;stroke:none;width:16px')} ${kind==='serie'?'Assistir':'Ouvir'} do início</button>${followBtn(fk,'btn ghost')}<button class="ib" data-act="share" aria-label="Compartilhar">${ic('share')}</button></div>
  ${autor ? `<div class="list"><div class="trw"><button class="tr" ${profAttr(p.autor)}>${avatarOf(autor,40)}<div class="tx"><div class="t1">${esc(autor.nome)}</div><div class="t2">Apresentação</div></div></button></div></div>` : ''}
  ${sec(kind==='book'?'Capítulos':'Episódios', p.eps.length + (kind==='serie'?' em vídeo e áudio':''))}<div class="list">${p.eps.map(e => epRow(F(e.id), ids)).join('')}</div>
  ${kind==='serie'?`<button class="cta" data-tab="church" style="margin-top:14px">${ic('church')}<span><b>Usar na igreja</b><br>Projete o episódio no Modo Igreja para estudos em grupo.</span>${ic('fwd')}</button>`:''}</div>`);
}
function sCreator(id){
  const c = K.criadores.find(x => x.id === id); if (!c) return;
  const vids = C.videos.filter(v => v.canal === c.nome || (c.id==='cr-ceceu' && v.kids)), pods = K.podcasts.filter(p => p.autor === id), sh = K.shorts.filter(s => s.a === id || (c.id==='cr-ceceu' && s.a==='ceceu'));
  openSheet(`<div class="bd"><div class="ahead">${c.capa?cover(c.id+'h',{v:c.capa,q:'maxresdefault'}):cover(c.id+'h',{deco:1})}<div class="in"><div class="eyebrow">${esc(c.tipo)} · criador ${c.ver?'verificado':'aprovado pela curadoria'}</div><h3>${esc(c.nome)} ${c.ver?verified:''}</h3><div class="hst">${kfmt(c.seg + (isFollow(id)?1:0))} seguidores · ${c.tags.join(' · ')}</div></div></div>${backBtn}
  <div style="padding:4px 20px 0;color:#cbd5e1;font-size:14px">${esc(c.bio)}</div>
  <div style="display:flex;gap:8px;padding:14px 20px 0">${followBtn(id,'btn')}<button class="btn ghost" data-act="share">${ic('share','width:16px;height:16px')} Compartilhar</button></div>
  ${vids.length?sec('Vídeos e clipes')+`<div class="row">${vids.map(videoCard).join('')}</div>`:''}
  ${pods.length?sec('Podcasts')+`<div class="row">${pods.map(podCard).join('')}</div>`:''}
  ${sh.length?sec('Shorts')+`<div class="row">${sh.map(s => shortThumb(s, shortsList().indexOf(s))).join('')}</div>`:''}
  ${!vids.length && !pods.length && !sh.length ? `<div class="note">Conteúdos de exemplo deste criador entram após a aprovação da curadoria.</div>` : ''}</div>`);
}
function sComp(id){
  const c = K.compositores.find(x => x.id === id); if (!c) return;
  const obras = (c.obras||[]).map(F).filter(Boolean), demos = (c.demos||[]).map((_,i) => F(c.id+'-d'+i));
  openSheet(`<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">COMPOSITOR ${c.nivel==='profissional'?'PROFISSIONAL':'AMADOR'}<b>${esc(c.nome)}</b></div><button class="ib" data-act="share" aria-label="Compartilhar">${ic('share')}</button></div><div class="bd">
  <div class="cphead">${avatarOf({...c, cor:c.nivel==='profissional'?'linear-gradient(135deg,#F5A623,#8a5a07)':'linear-gradient(135deg,#10B981,#0e4a3e)'},72)}<div><div style="font:800 20px var(--hd)">${esc(c.nome)}</div><div style="color:var(--mut);font-size:13px">${esc(c.cidade)} · ${kfmt(c.seg + (isFollow(id)?1:0))} seguidores</div><span class="pill ${c.nivel==='profissional'?'gold':'ok'}" style="margin-top:6px">${esc(c.status)}</span></div></div>
  <div style="padding:0 20px;color:#cbd5e1;font-size:14px">${esc(c.bio)}</div>
  <div style="display:flex;gap:8px;padding:14px 20px 0;flex-wrap:wrap">${followBtn(id,'btn')}<button class="btn ghost" data-act="contato">${ic('comment','width:16px;height:16px')} ${c.nivel==='profissional'?'Falar com a editora':'Propor gravação'}</button></div>
  ${obras.length?sec('Obras gravadas', obras.length)+`<div class="list">${obras.map(f => trackRow(f, obras.map(x=>x.id).join(','))).join('')}</div>`:''}
  ${demos.length?sec('Demos de 30s', demos.length)+`<div class="list">${demos.map(f => trackRow(f, demos.map(x=>x.id).join(','))).join('')}</div>`:''}
  <div class="note">Perfil de exemplo. Direitos autorais e contratos ficam registrados no painel da gravadora.</div></div>`);
}
function sUser(id){
  const me = id === 'me', u = me ? ME : K.usuarios.find(x => x.id === id) || A(id);
  const pls = me ? S.myPls : K.comunidade.filter(p => p.dono === id);
  const segs = me ? K.usuarios.slice(0,3) : [];
  openSheet(`<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">PERFIL<b>${esc(u.nome)}</b></div><button class="ib" data-act="share" aria-label="Compartilhar">${ic('share')}</button></div><div class="bd">
  <div class="cphead">${avatarOf(u,72)}<div><div style="font:800 20px var(--hd)">${esc(u.nome)}</div><div style="color:var(--mut);font-size:13px">${me?'IASD Central':esc(u.bio||'')}</div><div class="mest" style="margin-top:6px"><span><b>${me?myFollowers():kfmt((u.seg||100)+(isFollow(id)?1:0))}</b> seguidores</span><span><b>${me?S.follow.length:40+hash(id)%90}</b> seguindo</span></div></div></div>
  <div style="display:flex;gap:8px;padding:0 20px">${me?`<button class="btn ghost" data-act="editprofile">${ic('edit','width:16px;height:16px')} Editar perfil</button><button class="btn ghost" data-act="newpl">${ic('plus','width:16px;height:16px')} Nova playlist</button>`:followBtn(id,'btn')}</div>
  ${sec(me?'Suas playlists públicas':'Playlists públicas')}<div class="row">${pls.filter(p => !me || p.pub).map(p => playlistCard(PL(p.id))).join('') || '<div class="note" style="margin:0">Nenhuma playlist pública.</div>'}</div>
  ${me?sec('Seguem você')+`<div class="list">${segs.map(s => userRow(s)).join('')}</div>`:''}</div>`);
}
function sNotif(){
  const tabs = ['Tudo','Lançamentos','Pré-saves','Social','Igreja'], map = {Lançamentos:'lanc','Pré-saves':'presave',Social:'social',Igreja:'igreja'};
  const ns = notifs().filter(n => S.nf === 'Tudo' || n.cat === map[S.nf]);
  openSheet(`<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">SININHO<b>Notificações</b></div><button class="ib" data-act="nsettings" aria-label="Configurar">${ic('settings')}</button></div><div class="bd">
  <div class="chips" style="padding-top:6px">${tabs.map(x => `<button class="chip ${S.nf===x?'on':''}" data-nf="${x}">${x}</button>`).join('')}</div>
  <div style="display:flex;justify-content:flex-end;padding:8px 20px 0"><button class="more-l" data-act="readall">Marcar todas como lidas</button></div>
  <div class="list">${ns.map(n => `<button class="tr nrow ${S.read.includes(n.id)?'':'unr'}" data-nid="${n.id}" ${n.go}>${n.v?cover(n.id,{v:n.v,zoom:1}):`<div class="num">${ic(n.ic||'bell','width:20px;height:20px')}</div>`}<div class="tx"><div class="t1" style="white-space:normal">${esc(n.t)}</div><div class="t2">${esc(n.q)}</div></div>${S.read.includes(n.id)?'':'<span class="udot"></span>'}</button>`).join('') || '<div class="note">Nada por aqui.</div>'}</div></div>`);
}
function notifs(){
  const my = S.myPls[0];
  const base = [
    {id:'n1',cat:'lanc',t:'Arautos do Rei lançou "Este é o Tempo"',q:'há 2 horas',v:'vhBsO9RXcdw',go:'data-play="esteeotempo"'},
    {id:'n2',cat:'presave',ic:'cal',t:`Faltam ${daysTo(K.presaves[0].data)} dias para o novo single do Novo Tom`,q:'Pré-save disponível',go:`data-presaveinfo="${K.presaves[0].id}"`},
    {id:'n3',cat:'social',ic:'user',t:'Mariana S. começou a seguir você',q:'há 5 horas',go:'data-user="u-mari"'},
    {id:'n4',cat:'social',ic:'heart',t:my?`João Pedro curtiu sua playlist "${my.t}"`:'João Pedro curtiu uma playlist sua',q:'ontem',go:my?`data-pl="${my.id}"`:'data-lib="playlists"'},
    {id:'n5',cat:'lanc',ic:'video',t:'Novo episódio: Bíblia Fácil · O sábado',q:'ontem',go:'data-serie="s-bibliafacil"'},
    {id:'n6',cat:'lanc',ic:'pod',t:'Bastidores da Gravadora: Ep. 12 já está no ar',q:'ontem',go:'data-pod="pc-bastidores"'},
    {id:'n7',cat:'igreja',ic:'church',t:'IASD Central: a ordem do culto de sábado está pronta',q:'há 2 dias',go:'data-tab="church"'},
    {id:'n8',cat:'social',ic:'trophy',t:'"Manhã com Deus" é a playlist nº 1 da semana',q:'há 2 dias',go:'data-explore="ranking"'},
    {id:'n9',cat:'lanc',ic:'shorts',t:'Trailer novo: Adoradores 6',q:'há 3 dias',go:'data-tab="shorts"'}
  ];
  const ps = S.presaved.map(id => K.presaves.find(p => p.id === id)).filter(Boolean).map(p => ({id:'np-'+p.id,cat:'presave',v:p.v,t:`Pré-save confirmado: "${p.t}" entra na sua biblioteca em ${dmy(p.data)}`,q:'agora',go:`data-presaveinfo="${p.id}"`}));
  return [...ps, ...base];
}
function sAdmin(){
  const top = [['Digno',48210],['Tenho Paz',31877],['Sonda-me',27430],['Santo Espírito',25096],['Hino 403',19554]], mx = 48210;
  const reg = [['Sudeste',612],['Sul',248],['Nordeste',187],['Norte',114],['Centro-Oeste',75]];
  const carregadas = M.musicas.filter(m => m.arquivo).length, clipes = M.clipes.filter(c => c.arquivo).length;
  openSheet(`<div class="hd"><button class="ib" data-act="closesheet" aria-label="Voltar">${ic('back')}</button><div class="tt">ADMINISTRAÇÃO<b>Painel da gravadora</b></div><span style="width:42px"></span></div><div class="bd">
  <div class="note" style="margin-top:6px">Números de exemplo para mostrar o que a gravadora acompanha.</div>
  <div class="kpis">${[['18,4 mil','assinantes ativos','+6%'],['1.236','igrejas licenciadas','+41'],['2,1 mi','execuções no mês',''],['412','playlists públicas novas',''],['37','podcasts e séries',''],['R$ 11,7 mil','anunciantes parceiros/mês','']].map(([b,s,e]) => `<button class="kpi" data-act="kpi"><b>${b}</b><span>${s}</span> ${e?`<em>${e}</em>`:''}</button>`).join('')}</div>
  ${window.rvAdmin?window.rvAdmin():''}
  ${sec('Trechos de 30s e clipes', `${carregadas}/10 músicas · ${clipes}/10 clipes`)}<div class="tbl"><table><thead><tr><th>Vaga</th><th>Música</th><th class="n">Áudio</th><th class="n">Clipe</th></tr></thead><tbody>${M.musicas.map((m,i) => { const c = M.clipes[i] || {}; const f = F(m.faixa); return `<tr><td>${m.vaga}</td><td>${esc(f?f.t:m.titulo||m.faixa)}</td><td class="n">${m.arquivo?'<span class="st done">Carregado</span>':'<span class="st nx">Aguardando</span>'}</td><td class="n">${c.arquivo?'<span class="st done">Carregado</span>':'<span class="st nx">Aguardando</span>'}</td></tr>`; }).join('')}</tbody></table></div>
  ${window.rvAdsTable?window.rvAdsTable():''}
  ${sec('Mais tocadas no mês','streams')}<div class="bars">${top.map(([n,v]) => `<div class="r"><span>${n}</span><span class="b"><i style="width:${v/mx*100}%"></i></span><span class="v">${v.toLocaleString('pt-BR')}</span></div>`).join('')}</div>
  ${sec('Igrejas licenciadas por região')}<div class="tbl"><table><thead><tr><th>Região</th><th class="n">Igrejas</th><th class="n">Cultos no mês</th></tr></thead><tbody>${reg.map(([r,n]) => `<tr><td>${r}</td><td class="n">${n}</td><td class="n">${(n*9).toLocaleString('pt-BR')}</td></tr>`).join('')}</tbody></table></div>
  ${sec('Subir nova faixa')}
  <form class="form" id="upform"><label>Título<input value="Nova canção"></label><label>Artista<select>${C.artistas.map(a => `<option>${esc(a.nome)}</option>`).join('')}</select></label>
  <div class="files">${[['music','Cantado'],['mic','Playback'],['music','Vocal de apoio'],['list','Letra sincronizada'],['file','Cifra'],['file','Partitura PDF'],['film','Clipe'],['shorts','Short / trailer'],['cal','Data de pré-save']].map(([i,n]) => `<button type="button" class="fz" data-act="fz">${ic(i,'width:18px;height:18px')}${n}</button>`).join('')}</div>
  <label>Liberação de direitos<select><option>100% gravadora</option><option>Editora parceira com contrato</option><option>Pendente (não publicar)</option></select></label>
  <button class="btn block">${ic('upload','width:17px;height:17px')} Enviar para revisão</button></form>
  ${sec('Curadoria pendente')}<div class="list">${[['Ministério de louvor (exemplo)','Criador · 3 vídeos'],['Lucas Prado (exemplo)','Compositor amador · 2 demos'],['Família em Foco','Podcast · 2 episódios']].map(([n,d]) => `<div class="trw"><div class="tr"><div class="tx"><div class="t1">${n}</div><div class="t2">${d}</div></div></div><button class="btn sm" data-act="approve">Aprovar</button></div>`).join('')}</div></div>`);
  $('#upform').onsubmit = e => { e.preventDefault(); toast('Enviado para revisão da curadoria'); };
}

/* ---------- modais ---------- */
function modal(html){ $('#mbox').innerHTML = '<div class="grab"></div>' + html; $('#modal').classList.add('on'); }
function closeModal(){ $('#modal').classList.remove('on'); }
const closeBtn = (l='Fechar') => `<button class="btn block ghost" style="margin-top:10px" data-act="closemodal">${l}</button>`;
function upsell(msg){ modal(`<h3>Assine o NT Music Play</h3><p style="color:var(--mut);margin-top:0">${esc(msg)}</p><div class="prof"><button data-plan="individual">${ic('user')}<span class="sp">Individual</span><b style="color:#F5A623">R$ 14,90</b></button><button data-plan="igreja">${ic('church')}<span class="sp">Licença Igreja</span><b style="color:#F5A623">R$ 49,90</b></button></div>${closeBtn('Agora não')}`); }
function mVideo(id){
  const v = C.videos.find(x => x.id === id); if (!v) return; if (S.playing) togglePlay();
  modal(`<button class="vprev" data-act="vplay">${cover(v.id+'m',{v:v.v,q:'maxresdefault',title:v.canal,kick:v.c,fs:20})}<div class="pb"><span>${ic('play','fill:#0A111F;stroke:none;width:24px;height:24px')}</span></div></button>
  <h3 style="margin-top:14px">${esc(v.t)}</h3><div style="color:var(--mut);font-size:13.5px">${esc(v.canal)}${v.dur?' · '+esc(v.dur):''}${v.kids?' · Seguro para crianças':''}${v.live?' · Ao vivo':''}</div>
  <div class="prof" style="margin-top:12px"><button data-act="share">${ic('share')}<span class="sp">Compartilhar</span></button><button data-act="vlater">${ic('plus')}<span class="sp">Assistir depois</span></button></div>
  <div class="note" style="margin:14px 0 0">Na prévia, os vídeos longos não tocam. Os clipes de 30s entram nos Shorts e tocam de verdade.</div>${closeBtn()}`);
}
function mHino(n){
  const h = H(n);
  modal(`<div class="eyebrow">Novo Hinário Adventista · Hino ${h.n}</div><h3>${esc(h.t)}</h3>
  <div class="prof"><button data-act="hplay">${ic('music')}<span class="sp">Ouvir cantado</span>${h.dur}</button><button data-act="hplay">${ic('mic')}<span class="sp">Playback para a igreja</span></button><button data-act="partitura">${ic('file')}<span class="sp">Partitura em PDF</span></button></div>
  <button class="btn block" style="margin-top:12px" data-addhino="${h.n}">${ic('plus','width:16px;height:16px')} Adicionar ao culto</button>${closeBtn()}`);
}
function mMore(id){
  const f = F(id); if (!f) return; const liked = S.liked.includes(id);
  modal(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">${cover(id+'mm',{...capaF(f),style:'width:52px;height:52px;border-radius:10px;flex:none',zoom:1})}<div><div style="font-weight:700">${esc(f.t)}</div><div style="font-size:12.5px;color:var(--mut)">${esc(A(f.a).nome)}</div></div></div>
  <div class="prof"><button data-addpl="${id}">${ic('plus')}<span class="sp">Adicionar à playlist</span></button><button data-like="${id}">${ic('heart', liked?'fill:#F5A623;color:#F5A623':'')}<span class="sp">${liked?'Remover das curtidas':'Curtir'}</span></button>${f.kind?'':`<button data-addfaixa="${id}">${ic('church')}<span class="sp">Adicionar ao culto</span></button>`}<button ${profAttr(f.a)}>${ic('user')}<span class="sp">Ver ${f.kind?'perfil':'artista'}</span></button><button data-act="share">${ic('share')}<span class="sp">Compartilhar</span></button><button data-act="dlone">${ic('dl')}<span class="sp">Baixar para ouvir offline</span></button></div>${closeBtn()}`);
}
function mAddPl(id){
  const f = F(id);
  modal(`<h3>Adicionar à playlist</h3><div style="font-size:13px;color:var(--mut);margin:-4px 0 12px">${esc(f?f.t:'')}</div><div class="prof"><button data-act="newpl" data-seed="${id}">${ic('plus')}<span class="sp"><b>Nova playlist</b></span></button>${S.myPls.map(p => `<button data-topl="${p.id}:${id}">${ic('list')}<span class="sp">${esc(p.t)}</span>${p.faixas.includes(id)?ic('check','width:16px;height:16px;color:#10B981'):`<span style="color:var(--mut);font-size:12px">${p.faixas.length}</span>`}</button>`).join('')}</div>${closeBtn()}`);
}
const PLCORES = ['#1A73E8','#F5A623','#10B981','#C2185B','#7c4dff','#E65100'];
function mNewPl(seed, edit){
  const p = edit ? S.myPls.find(x => x.id === edit) : null;
  modal(`<h3>${p?'Editar playlist':'Nova playlist'}</h3><div class="form" style="padding:0"><label>Nome<input id="pln" value="${esc(p?p.t:'')}" placeholder="Ex.: Louvor da manhã" maxlength="40"></label><label>Descrição<input id="pld" value="${esc(p?p.desc||'':'')}" placeholder="Opcional" maxlength="80"></label>
  <div><div style="font-size:12.5px;color:var(--mut);margin-bottom:6px">Cor da capa</div><div class="cores">${PLCORES.map((c,i) => `<button data-plcor="${c}" class="${(p?p.cor:PLCORES[0])===c?'on':''}" style="background:${c}" aria-label="Cor ${i+1}"></button>`).join('')}</div></div>
  <label class="tgl"><input type="checkbox" id="plp" ${!p||p.pub?'checked':''}> Pública: aparece no seu perfil e no ranking</label></div>
  <button class="btn block" style="margin-top:14px" data-act="saveplaylist" data-seed="${esc(seed||'')}" data-edit="${esc(edit||'')}">${p?'Salvar':'Criar playlist'}</button>${p?`<button class="btn block ghost" style="margin-top:8px" data-delpl="${p.id}">Excluir playlist</button>`:''}${closeBtn('Cancelar')}`);
  setTimeout(() => { const i = $('#pln'); if (i) i.focus(); }, 60);
}
function mAddSongs(plid){
  const p = S.myPls.find(x => x.id === plid); if (!p) return;
  modal(`<h3>Adicionar músicas</h3><input id="asq" placeholder="Buscar no catálogo" style="margin-bottom:10px"><div class="prof" id="asl">${addSongsList(p,'')}</div><button class="btn block" style="margin-top:10px" data-pl="${plid}">Pronto</button>`);
  $('#asq').oninput = e => { $('#asl').innerHTML = addSongsList(p, e.target.value); };
}
const addSongsList = (p, q) => C.faixas.filter(f => !q || (f.t + A(f.a).nome).toLowerCase().includes(q.toLowerCase())).slice(0,30).map(f => `<button data-topl="${p.id}:${f.id}" data-stay="1">${ic(p.faixas.includes(f.id)?'check':'plus', p.faixas.includes(f.id)?'color:#10B981':'')}<span class="sp">${esc(f.t)}<br><small style="color:var(--mut)">${esc(A(f.a).nome)}</small></span></button>`).join('');
function mProfile(){
  modal(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><div class="avatar" style="width:48px;height:48px;font-size:18px">G</div><div><div style="font:700 17px var(--hd)">Gabriel</div><div style="font-size:12.5px;color:var(--mut)">IASD Central · ${esc(PLANS[S.plan])}</div></div></div><div class="prof">
  <button data-user="me">${ic('user')}<span class="sp">Meu perfil público</span>${ic('arrowR','width:16px;height:16px')}</button>
  <button data-tab="lib">${ic('lib')}<span class="sp">Minha biblioteca</span>${ic('arrowR','width:16px;height:16px')}</button>
  ${window.rvProfile?window.rvProfile():''}
  <button data-act="nsettings">${ic('bell')}<span class="sp">Notificações</span>${ic('arrowR','width:16px;height:16px')}</button>
  <button data-act="admin">${ic('chart')}<span class="sp">Painel da gravadora</span>${ic('arrowR','width:16px;height:16px')}</button>
  <button data-explore="loja">${ic('bag')}<span class="sp">Loja, planos e benefícios</span>${ic('arrowR','width:16px;height:16px')}</button>
  <button data-act="lang">${ic('globe')}<span class="sp">Idioma</span>${S.lang==='pt'?'Português':'Español'}</button>
  ${Object.entries(PLANS).map(([k,n]) => `<button data-plan="${k}">${ic(k==='igreja'?'church':'user')}<span class="sp">Ver como: ${n}</span>${S.plan===k?ic('check','width:16px;height:16px;color:#10B981'):''}</button>`).join('')}
  <button data-act="sobre">${ic('file')}<span class="sp">Sobre o protótipo e a marca</span></button>
  </div>${closeBtn()}`);
}
function mSobre(){
  modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><img src="img/logo-novotempo.png" alt="Logo Novo Tempo" style="height:52px"><div><div style="font:800 18px var(--hd)">NT Music Play</div><div style="font-size:12.5px;color:var(--mut)">App oficial da Gravadora Novo Tempo (protótipo)</div></div></div>
  <div style="font-size:13.5px;color:#cbd5e1;display:grid;gap:10px">
  <p style="margin:0"><b>Marca.</b> O símbolo usado é o da Rede Novo Tempo (pessoa de braços abertos sobre o cartão azul), a marca-mãe da Gravadora NT, que também o usa em roxo nas redes sociais. Referência: arquivo do símbolo enviado neste projeto e a página do logotipo Novo Tempo no seeklogo.com. Para a versão final, use o arquivo vetorial do manual de marca oficial da Novo Tempo.</p>
  <p style="margin:0"><b>Trechos de 30s.</b> As 10 músicas e os 10 clipes entram pelo arquivo midia.js. Cada vaga já aponta para uma música do catálogo; basta incluir o arquivo.</p>
  <p style="margin:0"><b>Conteúdo.</b> Capas e vídeos vêm dos canais públicos da gravadora no YouTube. Podcasts, compositores, usuários, números e campanhas são exemplos.</p></div>${closeBtn()}`);
}
function mPair(){ modal(`<h3>Controlar o telão pelo celular</h3><p style="color:var(--mut);font-size:13.5px;margin-top:0">No computador ligado ao projetor, abra o telão. Ele mostra um código de 4 dígitos. Digite aqui para controlar os slides e o playback do seu celular.</p><div class="code4" style="color:#F5A623;margin:10px 0 16px">4 8 2 7</div><button class="btn block" data-act="dopair">Conectar</button>${closeBtn('Cancelar')}`); }
function mTexto(){ modal(`<h3>Slide de texto ou aviso</h3><input id="tt1" placeholder="Título (ex.: Avisos)" style="margin-bottom:8px"><textarea id="tt2" rows="6" placeholder="Cada tela separada por uma linha em branco"></textarea><button class="btn block" style="margin-top:12px" data-act="savetexto">Adicionar ao culto</button>${closeBtn('Cancelar')}`); }
function mDownload(){
  modal(`<h3>Baixar culto completo</h3><p style="color:var(--mut);font-size:13.5px;margin-top:0">Áudios em 320 kbps e slides de ${CH.items.length} itens, para tocar mesmo sem internet no templo.</p><div style="height:8px;border-radius:8px;background:#ffffff14;overflow:hidden"><i id="dlb" style="display:block;height:100%;width:0;background:#F5A623;transition:width .2s"></i></div><div id="dlt" style="font-size:12.5px;color:var(--mut);margin-top:8px">Preparando…</div>`);
  let p = 0; const iv = setInterval(() => { p += 7; const b = $('#dlb'); if (!b){ clearInterval(iv); return; } b.style.width = Math.min(p,100) + '%'; $('#dlt').textContent = p < 100 ? `Baixando item ${Math.min(CH.items.length, 1 + Math.floor(p/100*CH.items.length))} de ${CH.items.length}…` : 'Pronto. O culto está disponível offline.'; if (p >= 100){ clearInterval(iv); S.offline = true; setTimeout(() => { closeModal(); render(); }, 900); } }, 150);
}
function mPresave(id){
  const p = K.presaves.find(x => x.id === id); if (!p) return; const on = S.presaved.includes(id), a = A(p.a), d = daysTo(p.data);
  modal(`<div class="vprev">${cover(p.id+'pv',{v:p.v,q:'maxresdefault',title:p.t,kick:p.tipo,fs:20})}</div><h3 style="margin-top:14px">${esc(p.t)}</h3><div style="color:var(--mut);font-size:13.5px">${esc(a.nome)} · ${p.tipo} · lançamento em ${dmy(p.data)}</div>
  <div class="cd">${[[d,'dias'],[(23 - new Date().getHours() + 24) % 24,'horas'],[59 - new Date().getMinutes(),'min']].map(([n,l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  ${window.rvEarlyModal?window.rvEarlyModal(p):''}<button class="btn block" data-presave="${id}">${on?ic('check','width:16px;height:16px')+' Pré-salvo · toque para cancelar':ic('bell','width:16px;height:16px')+' Pré-salvar'}</button>
  <div class="prof" style="margin-top:8px"><button ${profAttr(p.a)}>${ic('user')}<span class="sp">Ver ${esc(a.nome)}</span></button><button data-act="share">${ic('share')}<span class="sp">Compartilhar o pré-save</span></button></div>${closeBtn()}`);
}
function mAd(id){
  const ad = K.parceiros.find(x => x.id === id); if (!ad) return;
  modal(`<div class="adb" style="background:linear-gradient(120deg,${ad.cor[0]},${ad.cor[1]});margin:0;cursor:default"><span class="adtag">${ic('mega','width:13px;height:13px')} ${esc(ad.tag)}</span><b>${esc(ad.t)}</b><span class="adsub">${esc(ad.sub)}</span></div>
  <p style="color:var(--mut);font-size:13px">Poucos anúncios, só de parceiros aprovados pela gravadora (como CPB, Superbom e Educação Adventista), que pagam uma mensalidade fixa, e de projetos da igreja. Ninguém paga para tirar anúncio. Campanha de exemplo. Alcance: ${esc(ad.alcance)}.</p>
  <button class="btn block" data-act="adcta" data-cta="${esc(ad.cta)}">${esc(ad.cta)}</button><button class="btn block ghost" style="margin-top:8px" data-act="share">Compartilhar com a igreja</button>${closeBtn()}`);
}
function mComments(id){
  const cs = [['Mariana S.','Que lindo! Já pré-salvei 🙏'],['João Pedro','Vamos tocar no culto de sábado'],['Rafa Lima','O arranjo está incrível']].concat(store.get('com_'+id, []));
  modal(`<h3>Comentários</h3><div class="list" style="padding:0" id="coml">${cs.map(([n,tx]) => `<div class="tr"><span class="uav" style="width:34px;height:34px;font-size:13px">${esc(initials(n))}</span><div class="tx"><div class="t1">${esc(n)}</div><div class="t2" style="white-space:normal;color:#cbd5e1">${esc(tx)}</div></div></div>`).join('')}</div>
  <div style="display:flex;gap:8px;margin-top:10px"><input id="comi" placeholder="Escreva um comentário" maxlength="140"><button class="btn sm" data-sendcom="${id}">Enviar</button></div>${closeBtn()}`);
}
function mTool(k){
  if (k === 'timer') return modal(`<h3>Cronômetro</h3><div class="bigtm"><span class="tmv">${fmt(TM.left)}</span></div><div class="chips" style="padding:0 0 10px;justify-content:center;flex-wrap:wrap;overflow:visible">${[1,3,5,10,15,30].map(m => `<button class="chip" data-tmset="${m}">${m} min</button>`).join('')}</div><div style="display:flex;gap:8px;justify-content:center"><button class="btn sm tmb" data-act="tmrun">${ic(TM.run?'pause':'play','width:16px;height:16px')}${TM.run?' Pausar':' Iniciar'}</button><button class="btn sm ghost" data-act="tmreset">Zerar</button></div><button class="btn block" style="margin-top:14px" data-act="tmproj">${ic('screen','width:16px;height:16px')} Mostrar no telão</button>${closeBtn()}`);
  if (k === 'sorteio') return modal(`<h3>Sorteio</h3><p style="color:var(--mut);font-size:13px;margin-top:0">Um nome por linha. Pode ser classe, unidade de desbravadores ou família.</p><textarea id="srn" rows="6">${NOMES.join('\n')}</textarea><div id="srr" class="srr">—</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-act="srdo">${ic('shuffle','width:16px;height:16px')} Sortear</button><button class="btn ghost" data-act="srproj">${ic('screen','width:16px;height:16px')} No telão</button></div>${closeBtn()}`);
  if (k === 'biblia') return mBiblia('ARC', K.biblia.passagens[0].ref);
  if (k === 'egw') return mEgw(0, null);
  if (k === 'fundo') return modal(`<h3>Fundos musicais</h3><p style="color:var(--mut);font-size:13px;margin-top:0">Instrumentais para entrada, oração e ofertório. Tocam no som da igreja sem aparecer no telão.</p><div class="prof">${C.faixas.filter(f => /sullivan|daniel/.test(f.a) || f.id==='lugardepaz').map(f => `<button data-fundo="${f.id}">${ic('music')}<span class="sp">${esc(f.t)}<br><small style="color:var(--mut)">${esc(A(f.a).nome)}</small></span>${ic('play','width:16px;height:16px')}</button>`).join('')}</div>${closeBtn()}`);
  if (k === 'infantil') return modal(`<h3>Adoração infantil</h3><div class="prof">${C.faixas.filter(f => f.kids).map(f => `<button data-addfaixa="${f.id}">${ic('star')}<span class="sp">${esc(f.t)}<br><small style="color:var(--mut)">${esc(A(f.a).nome)} · adicionar ao culto</small></span>${ic('plus','width:16px;height:16px')}</button>`).join('')}<button data-book="ab-herois">${ic('book')}<span class="sp">Heróis da Bíblia (audiobook)<br><small style="color:var(--mut)">Histórias narradas para contar às crianças</small></span>${ic('fwd','width:16px;height:16px')}</button></div>${closeBtn()}`);
  if (k === 'doxologia'){ insertNext({k:'texto', titulo:'Doxologia', slides:['Doxologia']}, true); render(); renderTel(); toast('Doxologia no telão'); return; }
  if (k === 'aviso') return mTexto();
}
function mBiblia(tr, ref){
  const p = passagem(ref);
  modal(`<h3>Bíblia</h3><div class="chips" style="padding:0 0 8px">${K.biblia.traducoes.map(([k,n]) => `<button class="chip ${tr===k?'on':''}" data-bib="${k}|${esc(ref)}" title="${esc(n)}">${k}</button>`).join('')}</div>
  <select id="bibref" data-bibsel="${tr}">${K.biblia.passagens.map(x => `<option ${x.ref===ref?'selected':''}>${esc(x.ref)}</option>`).join('')}</select>
  <div class="bibtx"><small>${esc(p.ref)} · ${tr}</small>${esc(p.txt)}${tr!=='ARC'?'<em>Texto de exemplo em Almeida (ARC). A tradução escolhida entra com a licença da editora.</em>':''}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-bibproj="${esc(p.ref)}|${tr}">${ic('screen','width:16px;height:16px')} No telão</button><button class="btn ghost" data-bibadd="${esc(p.ref)}|${tr}">${ic('plus','width:16px;height:16px')} Ao culto</button></div>${closeBtn()}`);
}
function mEgw(bi, ci){
  const b = K.egw[bi];
  modal(`<h3>Livros de Ellen G. White</h3><div class="chips" style="padding:0 0 8px">${K.egw.map((x,i) => `<button class="chip ${i===bi?'on':''}" data-egwb="${i}">${esc(x.t)}</button>`).join('')}</div>
  <div class="prof">${b.caps.map((c,i) => `<button data-egwc="${bi}:${i}" class="${ci===i?'sel':''}">${ic('file')}<span class="sp">Cap. ${i+1} · ${esc(c)}</span>${ci===i?ic('check','width:16px;height:16px;color:#10B981'):''}</button>`).join('')}</div>
  ${ci!=null?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="btn" data-egwproj="${bi}:${ci}">${ic('screen','width:16px;height:16px')} No telão</button><button class="btn ghost" data-egwadd="${bi}:${ci}">${ic('plus','width:16px;height:16px')} Ao culto</button></div>`:'<div class="note" style="margin:10px 0 0">Escolha um capítulo. O texto completo entra pelo acervo licenciado (CPB / Ellen G. White Estate).</div>'}${closeBtn()}`);
}
function mNSettings(){
  const L = [['lanc','Lançamentos dos artistas que sigo'],['eps','Novos episódios de podcasts e séries'],['presave','Pré-saves e contagem regressiva'],['social','Seguidores e curtidas'],['igreja','Avisos da minha igreja']];
  modal(`<h3>Notificações</h3><div class="prof">${L.map(([k,l]) => `<button data-nset="${k}"><span class="sp">${l}</span><span class="sw ${S.nset[k]?'on':''}"><i></i></span></button>`).join('')}</div>${closeBtn('Pronto')}`);
}
function mForm(title, fields, okMsg){
  modal(`<h3>${title}</h3><form class="form" style="padding:0" id="gform">${fields.map(([l,ph,tp]) => tp==='file' ? `<button type="button" class="fz" data-act="fz">${ic('upload','width:18px;height:18px')}${l}</button>` : tp==='area' ? `<label>${l}<textarea rows="4" placeholder="${esc(ph)}"></textarea></label>` : `<label>${l}<input placeholder="${esc(ph)}"></label>`).join('')}<button class="btn block">Enviar para a curadoria</button></form>${closeBtn('Cancelar')}`);
  $('#gform').onsubmit = e => { e.preventDefault(); closeModal(); toast(okMsg); };
}

/* ---------- render ---------- */
function bindDrag(root){ (root||document).querySelectorAll('.row,.chips,.abas,#cartrk,.shf,.spd').forEach(enableDrag); }
function render(){
  const V = { home:vHome, explore:vExplore, church:vChurch, shorts:vShorts, lib:vLib };
  const main = $('#main'), keep = main._tab === S.tab ? main.scrollTop : 0;
  const ab = $('#abas'), abKeep = ab ? ab.scrollLeft : 0;
  main.classList.toggle('fs', S.tab === 'shorts');
  main.innerHTML = V[S.tab](); main._tab = S.tab; main.scrollTop = keep;
  const ab2 = $('#abas'); if (ab2) ab2.scrollLeft = abKeep;
  const NAV = [['home','home'],['explore','search'],['church','church'],['shorts','shorts'],['lib','lib']];
  $('#nav').innerHTML = NAV.map(([k,i]) => `<button class="${S.tab===k?'on':''} ${k==='church'?'mid':''}" data-tab="${k}">${k==='church'?`<span class="ic">${ic(i)}</span>`:ic(i)}<span>${esc(t(k))}</span></button>`).join('');
  const q = $('#q'); if (q) q.oninput = () => { S.q = q.value; const pos = q.selectionStart; render(); const q2 = $('#q'); q2.focus(); q2.setSelectionRange(pos,pos); };
  bindDrag(main); carBind(); if (S.tab === 'shorts') shortsBind(); else { pauseShorts(); if (shObs){ shObs.disconnect(); shObs = null; } }
  renderMini();
}
const refreshSheet = () => { const s = $('#sheet'); if (!s.classList.contains('on')) return; const fn = s._re; if (fn){ const k = $('#sheet .bd') ? $('#sheet .bd').scrollTop : 0; fn(); if ($('#sheet .bd')) $('#sheet .bd').scrollTop = k; } };
const openS = (fn) => { fn(); $('#sheet')._re = fn; };
function refreshAll(){ render(); refreshSheet(); }

const SEL = '[data-tab],[data-play],[data-artist],[data-creator],[data-user],[data-comp],[data-pl],[data-pod],[data-book],[data-serie],[data-video],[data-hino],[data-mode],[data-act],[data-ex],[data-vf],[data-crf],[data-compf],[data-rank],[data-lib],[data-explore],[data-plan],[data-like],[data-likepl],[data-follow],[data-presave],[data-presaveinfo],[data-more],[data-addpl],[data-topl],[data-plcor],[data-editpl],[data-delpl],[data-pubpl],[data-addsongs],[data-rmsong],[data-shuffle],[data-go],[data-tgo],[data-goto],[data-ctab],[data-addhino],[data-addfaixa],[data-del],[data-imode],[data-modelo],[data-mup],[data-mdown],[data-mdel],[data-tool],[data-tmset],[data-bib],[data-bibproj],[data-bibadd],[data-egwb],[data-egwc],[data-egwproj],[data-egwadd],[data-fundo],[data-dot],[data-car],[data-shortgo],[data-shf],[data-slike],[data-stap],[data-comments],[data-sendcom],[data-ad],[data-adtog],[data-nf],[data-nid],[data-nset],[data-buy],[data-speed]';
document.addEventListener('click', e => {
  const b = e.target.closest(SEL);
  if (!b){ if (e.target.id === 'modal') closeModal(); return; }
  if (b.tagName === 'FORM') return;
  const d = b.dataset;
  if (d.nid && !S.read.includes(d.nid)){ S.read.push(d.nid); store.set('read', S.read); }
  if (d.imode){ const [i,m] = d.imode.split(':'); CH.items[+i].modo = m; saveSet(); render(); renderTel(); return; }
  if (d.tab){ S.tab = d.tab; closeSheet(); closePlayer(); closeModal(); render(); $('#main').scrollTop = 0; return; }
  if (d.play){ const list = (d.list || d.play).split(','); closeModal(); playList(list, Math.max(0, list.indexOf(d.play)), d.from); return; }
  if (d.artist){ closePlayer(); closeModal(); openS(() => sArtist(d.artist)); return; }
  if (d.creator){ closePlayer(); closeModal(); openS(() => sCreator(d.creator)); return; }
  if (d.user){ closePlayer(); closeModal(); openS(() => sUser(d.user)); return; }
  if (d.comp){ closePlayer(); closeModal(); openS(() => sComp(d.comp)); return; }
  if (d.pl){ closePlayer(); closeModal(); openS(() => sPlaylist(d.pl)); return; }
  if (d.pod){ closeModal(); openS(() => sShow('pod', d.pod)); return; }
  if (d.book){ closeModal(); openS(() => sShow('book', d.book)); return; }
  if (d.serie){ closeModal(); openS(() => sShow('serie', d.serie)); return; }
  if (d.video){ mVideo(d.video); return; }
  if (d.hino){ mHino(+d.hino); return; }
  if (d.mode){ setMode(d.mode); return; }
  if (d.ex){ S.ex = d.ex; S.q = ''; render(); return; }
  if (d.explore){ S.tab = 'explore'; S.ex = d.explore; S.q = ''; closeSheet(); closeModal(); closePlayer(); render(); $('#main').scrollTop = 0; return; }
  if (d.vf){ S.vfilt = d.vf; render(); return; }
  if (d.crf){ S.crf = d.crf; render(); return; }
  if (d.compf){ S.comp = d.compf; render(); return; }
  if (d.rank){ S.rank = d.rank; render(); return; }
  if (d.lib){ S.tab = 'lib'; S.lib = d.lib; closeSheet(); closeModal(); render(); return; }
  if (d.plan){ S.plan = d.plan; store.set('plan', d.plan); closeModal(); render(); toast('Vendo como: ' + PLANS[d.plan]); return; }
  if (d.like){ const i = S.liked.indexOf(d.like); i<0 ? S.liked.push(d.like) : S.liked.splice(i,1); store.set('liked', S.liked); toast(i<0 ? 'Adicionada às curtidas' : 'Removida das curtidas'); if ($('#modal').classList.contains('on')) closeModal(); if ($('#player').classList.contains('on')) renderPlayer(); if (S.tab==='lib') render(); return; }
  if (d.likepl){ const i = S.likedPl.indexOf(d.likepl); i<0 ? S.likedPl.push(d.likepl) : S.likedPl.splice(i,1); store.set('likedPl', S.likedPl); toast(i<0 ? 'Playlist curtida' : 'Curtida removida'); refreshAll(); return; }
  if (d.follow){ const i = S.follow.indexOf(d.follow); i<0 ? S.follow.push(d.follow) : S.follow.splice(i,1); store.set('follow', S.follow); toast(i<0 ? 'Seguindo · você recebe as novidades no sininho' : 'Deixou de seguir'); refreshAll(); return; }
  if (d.presave){ const i = S.presaved.indexOf(d.presave); const p = K.presaves.find(x => x.id === d.presave); i<0 ? S.presaved.push(d.presave) : S.presaved.splice(i,1); store.set('presaved', S.presaved); toast(i<0 ? `Pré-salvo. Chega na sua biblioteca em ${dmy(p.data)}` : 'Pré-save cancelado'); if ($('#modal').classList.contains('on')) mPresave(d.presave); refreshAll(); return; }
  if (d.presaveinfo){ mPresave(d.presaveinfo); return; }
  if (d.more){ mMore(d.more); return; }
  if (d.addpl){ mAddPl(d.addpl); return; }
  if (d.topl){ const [pid, fid] = d.topl.split(':'), p = S.myPls.find(x => x.id === pid); if (!p) return; const i = p.faixas.indexOf(fid); if (i < 0){ p.faixas.push(fid); toast(`Adicionada a "${p.t}"`); } else if (d.stay){ p.faixas.splice(i,1); } else toast('Já está nessa playlist'); saveMy(); if (d.stay){ b.outerHTML; $('#asl').innerHTML = addSongsList(p, $('#asq').value); refreshSheet(); } else { closeModal(); refreshAll(); } return; }
  if (d.plcor){ document.querySelectorAll('[data-plcor]').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (d.editpl){ mNewPl(null, d.editpl); return; }
  if (d.delpl){ S.myPls = S.myPls.filter(x => x.id !== d.delpl); saveMy(); closeModal(); closeSheet(); toast('Playlist excluída'); render(); return; }
  if (d.pubpl){ const p = S.myPls.find(x => x.id === d.pubpl); p.pub = !p.pub; saveMy(); toast(p.pub ? 'Pública: já aparece no ranking' : 'Agora é privada'); refreshAll(); return; }
  if (d.addsongs){ mAddSongs(d.addsongs); return; }
  if (d.rmsong){ const [pid, fid] = d.rmsong.split(':'), p = S.myPls.find(x => x.id === pid); p.faixas = p.faixas.filter(x => x !== fid); saveMy(); refreshAll(); return; }
  if (d.shuffle){ const p = PL(d.shuffle), l = p.faixas.slice().sort(() => Math.random() - .5); playList(l, 0, d.shuffle); return; }
  if (d.go){ go(+d.go); return; }
  if (d.tgo){ go(+d.tgo); return; }
  if (d.goto){ CH.cur = +d.goto; CH.slide = 0; CH.black = false; activate(); render(); renderTel(); return; }
  if (d.ctab){ CH.tab = d.ctab; render(); return; }
  if (d.addhino){ CH.items.push({ k:'hino', n:+d.addhino }); saveSet(); closeModal(); toast('Hino adicionado à ordem do culto'); render(); return; }
  if (d.addfaixa){ const f = F(d.addfaixa); CH.items.push({ k:'faixa', id:f.id, modo:f.pb?'playback':'cantado' }); saveSet(); closeModal(); toast('Adicionado à ordem do culto'); render(); return; }
  if (d.del){ CH.items.splice(+d.del,1); if (CH.cur >= CH.items.length) CH.cur = Math.max(0, CH.items.length-1); CH.slide = 0; saveSet(); render(); return; }
  if (d.modelo){ openS(() => sModelo(d.modelo)); return; }
  if (d.mup || d.mdown || d.mdel){ const m = MD(curMod), i = +(d.mup ?? d.mdown ?? d.mdel); if (d.mdel != null) m.blocos.splice(i,1); else { const j = d.mup != null ? i-1 : i+1; if (j < 0 || j >= m.blocos.length) return; [m.blocos[i], m.blocos[j]] = [m.blocos[j], m.blocos[i]]; } saveMods(); sModelo(curMod); return; }
  if (d.tool){ mTool(d.tool); return; }
  if (d.tmset){ TM.total = TM.left = +d.tmset * 60; TM.run = false; document.querySelectorAll('.tmv').forEach(el => el.textContent = fmt(TM.left)); return; }
  if (d.bib){ const [tr, ref] = d.bib.split('|'); mBiblia(tr, ref); return; }
  if (d.bibproj || d.bibadd){ const [ref, tr] = (d.bibproj || d.bibadd).split('|'), it = {k:'biblia', ref, tr}; if (d.bibproj){ insertNext(it, true); closeModal(); render(); openTel(); } else { CH.items.push(it); saveSet(); closeModal(); render(); toast('Leitura adicionada ao culto'); } return; }
  if (d.egwb){ mEgw(+d.egwb, null); return; }
  if (d.egwc){ const [bi, ci] = d.egwc.split(':').map(Number); mEgw(bi, ci); return; }
  if (d.egwproj || d.egwadd){ const [bi, ci] = (d.egwproj || d.egwadd).split(':').map(Number), it = {k:'egw', livro:K.egw[bi].t, cap:ci}; if (d.egwproj){ insertNext(it, true); closeModal(); render(); openTel(); } else { CH.items.push(it); saveSet(); closeModal(); render(); toast('Leitura adicionada ao culto'); } return; }
  if (d.fundo){ S.tplay = true; closeModal(); render(); toast(`Fundo musical: ${F(d.fundo).t} (no som da igreja)`); return; }
  if (d.dot != null){ carHold = Date.now(); carGo(+d.dot); return; }
  if (d.car){ carHold = Date.now(); carGo(carIdx() + +d.car); return; }
  if (d.shortgo != null){ const all = shortsList(), s = all[+d.shortgo]; S.shf = 'Para você'; shStart = Math.max(0, all.indexOf(s)); S.tab = 'shorts'; closeSheet(); closePlayer(); render(); return; }
  if (d.shf){ S.shf = d.shf; render(); return; }
  if (d.slike){ const i = S.shLiked.indexOf(d.slike); i<0 ? S.shLiked.push(d.slike) : S.shLiked.splice(i,1); store.set('shLiked', S.shLiked); const s = shortsList().find(x => x.id === d.slike); b.classList.toggle('on', i<0); b.innerHTML = `${ic('heart', i<0?'fill:#F5A623;color:#F5A623':'')}<span>${kfmt(s.likes + (i<0?1:0))}</span>`; return; }
  if (d.stap){ const sec = b.closest('.short'), v = sec.querySelector('video'); if (v){ if (S.playing) togglePlay(); if (v.paused){ v.muted = !S.shSound; v.play().catch(() => {}); } else v.pause(); } else { sec.classList.toggle('paused'); toast('Prévia sem vídeo: o clipe de 30s entra aqui'); } return; }
  if (d.comments){ mComments(d.comments); return; }
  if (d.sendcom){ const v = $('#comi').value.trim(); if (!v) return; const l = store.get('com_'+d.sendcom, []); l.push(['Gabriel', v]); store.set('com_'+d.sendcom, l); mComments(d.sendcom); toast('Comentário publicado'); return; }
  if (d.ad){ mAd(d.ad); return; }
  if (d.adtog){ S.ads[d.adtog] = S.ads[d.adtog] === false; store.set('ads', S.ads); b.classList.toggle('on', S.ads[d.adtog] !== false); toast(S.ads[d.adtog] !== false ? 'Campanha ativa' : 'Campanha pausada'); render(); return; }
  if (d.nf){ S.nf = d.nf; sNotif(); return; }
  if (d.nset){ S.nset[d.nset] = !S.nset[d.nset]; store.set('nset', S.nset); mNSettings(); return; }
  if (d.buy){ toast(`${d.buy}: compra dentro do app (demonstração)`); return; }
  if (d.speed){ document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('on', x === b)); AUD.playbackRate = parseFloat(d.speed); toast('Velocidade ' + d.speed); return; }
  if (d.nid) { render(); return; }
  switch (d.act){
    case 'profile': mProfile(); break;
    case 'notif': closeModal(); S.nf = 'Tudo'; openS(sNotif); break;
    case 'readall': notifs().forEach(n => { if (!S.read.includes(n.id)) S.read.push(n.id); }); store.set('read', S.read); sNotif(); render(); break;
    case 'nsettings': mNSettings(); break;
    case 'closemodal': closeModal(); break;
    case 'closesheet': closeSheet(); render(); break;
    case 'openplayer': openPlayer(); break;
    case 'closeplayer': closePlayer(); break;
    case 'toggle': togglePlay(); break;
    case 'next': nextTrack(); break;
    case 'prev': prevTrack(); break;
    case 'queue': modal(`<h3>Fila</h3><div class="list" style="padding:0">${S.queue.map((id,i) => { const f = F(id); return `<button class="tr" data-play="${id}" data-list="${S.queue.join(',')}" style="${i===S.qi?'color:#F5A623':''}"><div class="tx"><div class="t1">${i+1}. ${esc(f.t)}</div><div class="t2">${esc(A(f.a).nome)}</div></div></button>`; }).join('')}</div>${closeBtn()}`); break;
    case 'letra': toast('A letra oficial sincronizada entra com o acervo da gravadora'); break;
    case 'radio': toast('Rádio Novo Tempo ao vivo (na prévia, sem áudio)'); break;
    case 'admin': closeModal(); openS(sAdmin); break;
    case 'sobre': mSobre(); break;
    case 'lang': S.lang = S.lang==='pt'?'es':'pt'; store.set('lang', S.lang); closeModal(); render(); toast(S.lang==='es'?'Idioma: español (Nuevo Tiempo)':'Idioma: português'); break;
    case 'copy': try{ navigator.clipboard.writeText('NTPLAY15'); }catch(err){} toast('Cupom NTPLAY15 copiado'); break;
    case 'anjos': toast('Cadastro de doador vinculado (demonstração)'); break;
    case 'approve': b.textContent = 'Aprovado'; b.disabled = true; toast('Aprovado e publicado'); break;
    case 'partitura': toast('Partitura oficial em PDF (demonstração)'); break;
    case 'hplay': toast('No app final, o hino toca aqui'); break;
    case 'share': try{ navigator.clipboard.writeText(location.href); }catch(err){} toast('Link copiado para compartilhar'); break;
    case 'dlone': toast('Baixado para ouvir offline'); closeModal(); break;
    case 'vplay': toast('Na prévia o vídeo longo não toca; os clipes de 30s tocam nos Shorts'); break;
    case 'vlater': toast('Salvo em Assistir depois'); closeModal(); break;
    case 'agenda': toast('Agenda e ingressos ficam na loja oficial do artista'); break;
    case 'kpi': toast('Relatório detalhado no painel completo'); break;
    case 'fz': toast('Selecione o arquivo (demonstração)'); break;
    case 'nolink': toast('Perfil em breve'); break;
    case 'igrejainfo': toast('IASD Central · 3 operadores · Licença ativa até 12/2027'); break;
    case 'contato': toast('Mensagem enviada. A resposta chega no sininho'); break;
    case 'editprofile': toast('Edição de perfil (foto, nome e bio) no app final'); break;
    case 'newpl': mNewPl(b.dataset.seed || ''); break;
    case 'saveplaylist': {
      const n = $('#pln').value.trim(); if (!n){ $('#pln').focus(); toast('Dê um nome à playlist'); break; }
      const cor = (document.querySelector('[data-plcor].on') || {}).dataset?.plcor || PLCORES[0], pub = $('#plp').checked, desc = $('#pld').value.trim();
      if (b.dataset.edit){ const p = S.myPls.find(x => x.id === b.dataset.edit); Object.assign(p, {t:n, desc, cor, pub}); saveMy(); closeModal(); toast('Playlist atualizada'); refreshAll(); break; }
      const id = 'my-' + Date.now().toString(36); S.myPls.unshift({id, t:n, desc, faixas: b.dataset.seed ? [b.dataset.seed] : [], pub, cor}); saveMy(); closeModal(); toast(`Playlist "${n}" criada`); render(); openS(() => sPlaylist(id)); if (!b.dataset.seed) mAddSongs(id); break; }
    case 'newpod': mForm('Enviar podcast', [['Nome do podcast','Ex.: Fé no dia a dia'],['Link do feed RSS','https://'],['Sobre o podcast','Tema, público e frequência','area']], 'Podcast enviado para a curadoria'); break;
    case 'sendsong': mForm('Enviar composição', [['Título da canção','Ex.: Luz no Caminho'],['Letra completa','','area'],['Demo de 30s (MP3)','','file'],['Partitura ou cifra (opcional)','','file']], 'Composição enviada. A curadoria responde pelo sininho'); break;
    case 'becreator': mForm('Quero ser criador', [['Nome do canal','Ex.: Coral Jovem de Campinas'],['Igreja ou instituição','IASD ...'],['Tipo de conteúdo','Vídeos, clipes, podcasts...'],['Amostra do conteúdo','','file']], 'Pedido enviado para aprovação'); break;
    case 'newad': mForm('Nova campanha', [['Nome do projeto','Ex.: Semana Santa 2027'],['Alcance','Mundial, Divisão, União, Associação ou igreja'],['Período','Ex.: 01/03 a 31/03'],['Arte do banner','','file']], 'Campanha enviada para aprovação'); break;
    case 'adcta': toast(`${b.dataset.cta}: abre a página do projeto (demonstração)`); closeModal(); break;
    case 'clearq': S.q = ''; render(); break;
    case 'shsound': S.shSound = !S.shSound; document.querySelectorAll('.svid').forEach(v => v.muted = !S.shSound); document.querySelectorAll('[data-act="shsound"]').forEach(x => x.innerHTML = `${ic(S.shSound?'vol':'mute')}<span>Som</span>`); toast(S.shSound ? 'Som ligado' : 'Som desligado'); break;
    case 'tosetlist': if (S.cur){ CH.items.push({ k:'faixa', id:S.cur.id, modo:S.mode==='playback'?'playback':'cantado' }); saveSet(); toast('Adicionado ao culto de sábado'); } break;
    case 'projetar': if (S.plan !== 'igreja'){ upsell('Projetar no telão faz parte da Licença Igreja.'); break; } if (S.cur){ insertNext({ k:'faixa', id:S.cur.id, modo:S.mode==='playback'?'playback':'cantado' }, true); } closePlayer(); S.tab = 'church'; render(); break;
    case 'tel': openTel(); break;
    case 'telclose': $('#tel').classList.remove('on'); try{ document.fullscreenElement && document.exitFullscreen(); }catch(err){} break;
    case 'pair': mPair(); break;
    case 'dopair': S.paired = true; closeModal(); toast('Telão conectado'); render(); break;
    case 'black': CH.black = !CH.black; render(); renderTel(); break;
    case 'tplay': S.tplay = !S.tplay; render(); toast(S.tplay ? 'Tocando no som da igreja' : 'Pausado'); break;
    case 'dlculto': mDownload(); break;
    case 'addtexto': mTexto(); break;
    case 'savetexto': { const ti = $('#tt1').value.trim() || 'Aviso'; const sl = $('#tt2').value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean); insertNext({ k:'texto', titulo:ti, slides: sl.length ? sl : [ti] }); closeModal(); render(); toast('Slide adicionado depois do item atual'); break; }
    case 'tmrun': TM.run = !TM.run; if (!TM.left) TM.left = TM.total; document.querySelectorAll('.tmb').forEach(el => el.innerHTML = ic(TM.run?'pause':'play','width:16px;height:16px') + (TM.run?' Pausar':' Iniciar')); break;
    case 'tmreset': TM.run = false; TM.left = TM.total; document.querySelectorAll('.tmv').forEach(el => el.textContent = fmt(TM.left)); document.querySelectorAll('.tmb').forEach(el => el.innerHTML = ic('play','width:16px;height:16px') + ' Iniciar'); break;
    case 'tmplus': TM.left += 60; TM.total += 60; document.querySelectorAll('.tmv').forEach(el => el.textContent = fmt(TM.left)); break;
    case 'tmproj': { const min = Math.max(1, Math.round(TM.total/60)); const left = TM.left, run = TM.run; insertNext({k:'timer', min, titulo:'Cronômetro'}, true); TM.left = left; TM.run = run; closeModal(); render(); openTel(); break; }
    case 'srdo': case 'srproj': {
      const ns = $('#srn').value.split('\n').map(s => s.trim()).filter(Boolean); if (!ns.length){ toast('Inclua ao menos um nome'); break; }
      const res = ns[Math.floor(Math.random() * ns.length)];
      if (d.act === 'srproj'){ insertNext({k:'sorteio', titulo:'Sorteio', nomes:ns, res:''}, true); closeModal(); render(); openTel(); setTimeout(() => sortear(), 400); break; }
      let n = 0; const el = $('#srr'); const iv = setInterval(() => { el.textContent = ns[n++ % ns.length]; if (n > 14){ clearInterval(iv); el.textContent = res; el.classList.add('win'); } }, 70); break; }
    case 'sortear': sortear(); break;
    case 'usemodelo': { const m = MD(curMod); CH.items = m.blocos.map(blocoToItem); CH.cur = 0; CH.slide = 0; CH.tab = 'setlist'; CH.culto = `${m.nome} · ${m.sub}`; activate(); saveSet(); closeSheet(); render(); toast(`Modelo "${m.nome}" carregado na ordem do culto`); break; }
    case 'addbloco': { const m = MD(curMod), tp = $('#newbt').value, last = m.blocos[m.blocos.length-1]; m.blocos.push({h: last ? last.h : '09:00', tipo:tp, titulo:BT[tp], ref:defRef(tp)}); saveMods(); sModelo(curMod); setTimeout(() => { const bd = $('#sheet .bd'); bd.scrollTop = bd.scrollHeight; }, 30); break; }
    case 'dupmodelo': { const m = clone(MD(curMod)); m.id = 'md-' + Date.now().toString(36); m.nome += ' (cópia)'; m.custom = true; modelos().push(m); saveMods(); sModelo(m.id); toast('Modelo duplicado'); break; }
    case 'newmodelo': { const m = {id:'md-' + Date.now().toString(36), nome:'Novo modelo', sub:'Defina o dia e horário', custom:true, blocos:[{h:'09:00',tipo:'abertura',titulo:'Abertura'}]}; modelos().push(m); saveMods(); openS(() => sModelo(m.id)); break; }
    case 'delmodelo': MODS = modelos().filter(x => x.id !== curMod); saveMods(); closeSheet(); render(); toast('Modelo excluído'); break;
    case 'resetmodelo': MODS = clone(K.modelos); saveMods(); closeSheet(); render(); toast('Modelos restaurados'); break;
  }
});
function sortear(){
  const it = CH.items[CH.cur]; if (!it || it.k !== 'sorteio') return;
  const ns = it.nomes && it.nomes.length ? it.nomes : NOMES; let n = 0;
  const iv = setInterval(() => { it.res = ns[Math.floor(Math.random() * ns.length)]; renderTel(); render(); if (++n > 14){ clearInterval(iv); saveSet(); toast('Sorteado: ' + it.res); } }, 80);
}
function openTel(){ $('#tel').classList.add('on'); renderTel(); try{ $('#tel').requestFullscreen?.().catch(() => {}); }catch(err){} }
/* edição dos modelos (inputs) */
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.mb){ const m = MD(curMod), [bi, field] = el.dataset.mb.split(':'); m.blocos[+bi][field] = el.value; if (field === 'tipo'){ m.blocos[+bi].ref = defRef(el.value); if (!m.blocos[+bi].titulo || Object.values(BT).includes(m.blocos[+bi].titulo)) m.blocos[+bi].titulo = BT[el.value]; } if (field === 'h') m.blocos.sort((a,b) => a.h.localeCompare(b.h)); saveMods(); if (field === 'tipo' || field === 'h') sModelo(curMod); else toast('Modelo salvo'); }
  if (el.dataset.mm){ MD(curMod)[el.dataset.mm] = el.value; saveMods(); toast('Modelo salvo'); render(); }
  if (el.dataset.bibsel){ mBiblia(el.dataset.bibsel, el.value); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'comi'){ const b = $('[data-sendcom]'); if (b) b.click(); return; }
  if (e.key === 'Enter' && e.target.id === 'pln'){ const b = $('[data-act="saveplaylist"]'); if (b) b.click(); return; }
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const telOn = $('#tel').classList.contains('on');
  if (e.key === 'Escape'){ if (telOn){ $('#tel').classList.remove('on'); return; } if ($('#modal').classList.contains('on')){ closeModal(); return; } if ($('#player').classList.contains('on')){ closePlayer(); return; } if ($('#sheet').classList.contains('on')){ closeSheet(); return; } }
  if (S.tab === 'home' && !telOn && !$('#sheet.on,#player.on,#modal.on')){ if (e.key === 'ArrowRight'){ carHold = Date.now(); carGo(carIdx()+1); } if (e.key === 'ArrowLeft'){ carHold = Date.now(); carGo(carIdx()-1); } return; }
  if (!telOn && S.tab !== 'church') return;
  if (['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(1); }
  if (['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(-1); }
  if (e.key.toLowerCase() === 'b'){ CH.black = !CH.black; render(); renderTel(); }
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('#tel').classList.remove('on'); });
window.addEventListener('resize', () => { const tr = $('#cartrk'); if (tr) tr.scrollLeft = carIdx() * tr.clientWidth; });

$('#sideLogo').innerHTML = `<img src="img/logo-novotempo.png" alt="Novo Tempo" style="height:56px">`;
render();
/* fotos reais quando o ambiente permitir carregar imagens externas */
{ const probe = new Image(); probe.onload = () => { if (probe.naturalWidth > 0){ PHOTOS = true; render(); refreshSheet(); } }; probe.src = 'https://i.ytimg.com/vi/qjLe3v3_VXk/mqdefault.jpg'; }
