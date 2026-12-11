/* ============================================================
   TRECHOS OFICIAIS (músicas, playbacks, clipes e Shorts)
   ------------------------------------------------------------
   Usa o player oficial do YouTube (modo privacidade, youtube-nocookie)
   tocando só um trecho de cada vídeo público dos canais da gravadora,
   com início e fim definidos. Nenhum áudio é baixado ou cortado.
   - Para mudar onde o trecho começa, edite TRECHO_INICIO abaixo (segundos).
   - Arquivos próprios em midia.js continuam tendo prioridade.
   - Onde o navegador ou a plataforma bloqueia players externos
     (como o link de prévia do Claude), o app mostra a capa e um botão
     "Ouvir este trecho no YouTube", que abre o mesmo ponto do vídeo.
   ============================================================ */
const TRECHO_SEG = 30;           // duração de cada trecho de música
const TRECHO_PADRAO = 60;        // início padrão (segundos) quando a música não está na lista abaixo
const TRECHO_INICIO = {          // início do trecho por música (id do catalogo.js). Ajuste à vontade.
  digno:75, intensamente:70, graca:62, santoespirito:68, esoar:80, usame:66, esteeotempo:58, tenhopaz:72,
  meulugar:55, fiel:64, sondame:90, ese:70, maranata:52, clareou:40, pedacos:75, celebrai:20, aelegloria:120
};
(function(){
const YT = { ok: true, key: '', base: 0, t0: 0, fails: 0 };
const ini = f => TRECHO_INICIO[f.id] ?? (f.kids ? 20 : TRECHO_PADRAO);
const ytUrl = (id, start, end, o={}) => `https://www.youtube-nocookie.com/embed/${id}?start=${Math.floor(start)}&end=${Math.floor(end)}&autoplay=1&playsinline=1&controls=${o.controls?1:0}&rel=0&modestbranding=1&iv_load_policy=3&fs=0&enablejsapi=1${o.mute?'&mute=1':''}${o.loop?`&loop=1&playlist=${id}`:''}`;
const watchUrl = (id, start) => `https://www.youtube.com/watch?v=${id}&t=${Math.floor(start)}s`;
const frame = (src, cls='') => `<iframe class="ytf ${cls}" src="${src}" title="Trecho oficial no YouTube" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" loading="eager"></iframe>`;
const cmd = (ifr, func, args=[]) => { try { ifr && ifr.contentWindow && ifr.contentWindow.postMessage(JSON.stringify({event:'command', func, args}), '*'); } catch(e){} };
window.YTREF = YT;

/* ---- API oficial do YouTube: um único player que continua vivo entre as músicas.
   No iPhone, o primeiro toque precisa ser no próprio vídeo; depois disso as próximas tocam sozinhas. ---- */
let P = null, pReady = false, api = 'idle', pending = null, hintT = 0;
function goFallback(){
  if (!YT.ok) return; YT.ok = false; layerHide(); document.querySelectorAll('.ytf').forEach(x => x.remove()); document.body.classList.add('noyt');
  if ($('#player').classList.contains('on')) renderPlayer();
}
document.addEventListener('securitypolicyviolation', e => { if (/youtube|ytimg/.test(e.blockedURI || '')) goFallback(); });
function loadApi(){
  if (api !== 'idle') return; api = 'loading';
  const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = goFallback; document.head.appendChild(sc);
  setTimeout(() => { if (api === 'loading') goFallback(); }, 12000);
}
const _prevReady = window.onYouTubeIframeAPIReady;
window.onYouTubeIframeAPIReady = () => { api = 'ready'; if (_prevReady) _prevReady(); if (pending){ const q = pending; pending = null; playIn(q.id, q.start, q.end); } };

/* camada fixa do player */
const phone = $('#phone');
const layer = document.createElement('div'); layer.id = 'ytlayer'; layer.innerHTML = '<div class="ythost"><div id="ytp"></div></div><div class="ythint">Toque no vídeo para tocar com som</div><button class="ytx" aria-label="Fechar mini vídeo">×</button>';
phone.appendChild(layer);
layer.querySelector('.ytx').onclick = e => { e.stopPropagation(); if (S.playing) togglePlay(); layerHide(); };
layer.addEventListener('click', e => { if (layer.classList.contains('pip') && !e.target.closest('.ytx')) openPlayer(); });
function layerHide(){ layer.className = ''; layer.classList.remove('hint'); try { if (P && pReady) P.pauseVideo(); } catch(e){} YT.key = ''; }
function onState(e){
  const st = e.data;
  if (st === 1){ S.playing = true; layer.classList.remove('hint'); clearTimeout(hintT); }
  else if (st === 2){ S.playing = false; }
  else if (st === 0){ if (S.yt && YT.key){ S.t = 0; YT.key = ''; nextTrack(); return; } S.playing = false; }
  else return;
  document.body.classList.toggle('isplaying', S.playing); renderMini(); syncPlay();
}
function playIn(id, start, end){
  YT.key = id + '@' + Math.floor(start); YT.base = ini(S.cur);
  if (api !== 'ready'){ pending = {id, start, end}; loadApi(); layerPlace(); return; }
  if (!P){
    P = new window.YT.Player('ytp', {width:'100%', height:'100%', host:'https://www.youtube-nocookie.com', videoId:id,
      playerVars:{start:Math.floor(start), end:Math.floor(end), autoplay:1, playsinline:1, controls:1, rel:0, modestbranding:1, iv_load_policy:3, fs:0},
      events:{ onReady:ev => { pReady = true; if (P._next){ const q = P._next; P._next = null; ev.target.loadVideoById(q); } else ev.target.playVideo(); }, onStateChange:onState,
               onError:() => toast('Este vídeo não pode tocar aqui; abra no YouTube') }});
  } else if (pReady) P.loadVideoById({videoId:id, startSeconds:Math.floor(start), endSeconds:Math.floor(end)});
  else P._next = {videoId:id, startSeconds:Math.floor(start), endSeconds:Math.floor(end)};
  clearTimeout(hintT); hintT = setTimeout(() => { try { if (!P || !pReady || P.getPlayerState() !== 1) layer.classList.add('hint'); } catch(e){} }, 1800);
  layerPlace();
}
function layerPlace(){
  if (!YT.key){ layer.classList.remove('on'); return; }
  const hint = layer.classList.contains('hint') ? ' hint' : '';
  const pOn = $('#player').classList.contains('on'), ph = pOn && $('#player .ytph');
  if (ph){ const r = ph.getBoundingClientRect(), pr = phone.getBoundingClientRect();
    if (r.bottom < pr.top + 60 || r.top > pr.bottom){ layer.className = 'on off' + hint; return; }
    layer.className = 'on full' + hint; Object.assign(layer.style, {left:(r.left-pr.left)+'px', top:(r.top-pr.top)+'px', width:r.width+'px', height:r.height+'px'}); }
  else if (S.tab === 'shorts' || !S.playing){ layer.className = 'on off' + hint; }
  else { layer.className = 'on pip'; layer.style.left = layer.style.top = layer.style.width = layer.style.height = ''; }
}
window.addEventListener('resize', layerPlace);
new MutationObserver(layerPlace).observe($('#player'), {attributes:true, attributeFilter:['class']});
if (YT.ok) loadApi();

function stopPlayer(){ if (S.playing && S.yt) togglePlay(); if (!$('#player').classList.contains('on')) layerHide(); }
const vidFor = f => { if (!f || f.kind || !f.v || S.src) return ''; return S.mode === 'playback' && f.pb ? f.pb : f.v; };

/* ---- player: a capa vira o vídeo oficial ---- */
const _renderPlayer = renderPlayer;
renderPlayer = function(){
  _renderPlayer();
  const f = S.cur, id = vidFor(f), pc = $('#player .pcover'); if (!pc) return;
  if (!id){ if (YT.key) layerHide(); S.yt = false; return; }
  S.yt = true;
  const start = ini(f) + Math.floor(S.t), end = ini(f) + TRECHO_SEG;
  const pb = S.mode === 'playback' && f.pb;
  pc.outerHTML = `<div class="ytph ${YT.ok?'':'fb'}">${YT.ok ? '' : cover(f.id+'p',{...capaF(f),q:'hqdefault',title:f.album,kick:A(f.a).nome,fs:22,mk:1})}
    <span class="ytbadge">${pb?'PLAYBACK OFICIAL':'TRECHO OFICIAL'} · ${TRECHO_SEG}s</span>
    ${YT.ok ? '' : `<a class="ytopen" href="${watchUrl(id, start)}" target="_blank" rel="noopener">${ic('play','fill:#1b1100;stroke:none;width:15px;height:15px')} Ouvir este trecho no YouTube</a>`}</div>`;
  const h3 = $('#player .ptitle h3'); if (h3 && !h3.querySelector('.tag.r')) h3.insertAdjacentHTML('beforeend', `<span class="tag r">TRECHO ${TRECHO_SEG}s</span>`);
  const t2 = $('#pt2'); if (t2) t2.textContent = fmt(TRECHO_SEG);
  const bd = $('#player .bd'); if (bd && !bd._yt){ bd._yt = 1; bd.addEventListener('scroll', layerPlace, {passive:true}); }
  $('#ptrack').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); S.t = Math.max(0, Math.min(TRECHO_SEG-1, (e.clientX - r.left) / r.width * TRECHO_SEG)); if (YT.ok && P && pReady && YT.key){ P.seekTo(YT.base + S.t, true); } tick(true); };
  if (YT.ok){
    if (!YT.key.startsWith(id + '@') && S.playing) playIn(id, start, end);
    requestAnimationFrame(layerPlace);
  }
  tick(true);
};
/* ---- tempo do trecho ---- */
const _tick = tick;
tick = function(force){
  if (!S.cur || !S.yt) return _tick(force);
  if (YT.ok && P && pReady && YT.key){ try { const c = P.getCurrentTime(); if (c) S.t = Math.max(0, Math.min(TRECHO_SEG, c - YT.base)); } catch(e){} }
  else if (S.playing && !force){ S.t += .5; if (S.t >= TRECHO_SEG){ S.t = 0; YT.key = ''; nextTrack(); return; } }
  const pct = Math.min(100, S.t / TRECHO_SEG * 100);
  const mb = $('#mini .bar i'); if (mb) mb.style.width = pct + '%';
  const tr = $('#ptrack'); if (tr){ tr.querySelector('i').style.width = pct + '%'; tr.querySelector('b').style.left = pct + '%'; $('#pt1').textContent = fmt(S.t); }
  const lines = document.querySelectorAll('#lyr .ln'); if (lines.length){ const k = Math.floor(S.t / 4) % lines.length; lines.forEach((l,i) => l.classList.toggle('on', i === k)); }
};
const _toggle = togglePlay;
togglePlay = function(){
  if (!S.yt) return _toggle();
  S.playing = !S.playing;
  const f = S.cur, id = vidFor(f);
  if (YT.ok && id){
    if (S.playing){ if (P && pReady && YT.key.startsWith(id + '@')) P.playVideo(); else playIn(id, ini(f) + Math.floor(S.t), ini(f) + TRECHO_SEG); }
    else if (P && pReady) P.pauseVideo();
  }
  document.body.classList.toggle('isplaying', S.playing);
  renderMini(); syncPlay(); layerPlace();
};
const _load = loadCur;
loadCur = function(){ YT.key = ''; S.t = 0; _load(); document.body.classList.toggle('isplaying', S.playing); };
const _setMode = setMode;
setMode = function(m){ _setMode(m); };
const _mini = renderMini;
renderMini = function(){ _mini(); const m = $('#mini'); if (m && S.cur && !m.querySelector('.meq')) m.insertAdjacentHTML('beforeend', `<span class="meq ${S.playing?'on':''}"><i></i><i></i><i></i></span>`); document.body.classList.toggle('isplaying', !!(S.cur && S.playing)); layerPlace(); };

/* ---- vídeos: trecho de 1 minuto no modal ---- */
const _mVideo = mVideo;
mVideo = function(id){
  _mVideo(id); const v = C.videos.find(x => x.id === id); if (!v) return;
  const st = v.ini ?? (secs(v.dur) > 1200 ? 600 : 45), box = $('#mbox .vprev'); if (!box) return;
  stopPlayer();
  box.outerHTML = YT.ok ? `<div class="vprev ytv">${frame(ytUrl(v.v, st, st + 60, {controls:1}))}</div>` : `<div class="vprev">${cover(v.id+'m',{v:v.v,q:'maxresdefault',title:v.canal,kick:v.c,fs:20})}<a class="ytopen big" href="${watchUrl(v.v, st)}" target="_blank" rel="noopener">${ic('play','fill:#1b1100;stroke:none;width:16px;height:16px')} Ver trecho no YouTube</a></div>`;
  const n = $('#mbox .note'); if (n) n.textContent = YT.ok ? 'Trecho oficial de 1 minuto, direto do canal da gravadora. No iPhone, toque no vídeo para começar.' : 'Este link de prévia bloqueia players externos. O botão abre o mesmo trecho no YouTube.';
};

/* ---- Shorts: o trecho toca quando o Short aparece na tela ---- */
let ytShObs = null;
const _shBind = shortsBind;
shortsBind = function(){
  _shBind(); const root = $('#shorts'); if (!root) return;
  if (ytShObs) ytShObs.disconnect();
  ytShObs = new IntersectionObserver(es => es.forEach(en => {
    const sec = en.target, sid = sec.dataset.sid, s = shortsList().find(x => x.id === sid); if (!s || s.src || !s.v) return;
    const bg = sec.querySelector('.sbg');
    if (en.isIntersecting){
      stopPlayer();
      const st = s.ini ?? (s.faixa && F(s.faixa) ? ini(F(s.faixa)) : 30);
      if (YT.ok && !bg.querySelector('iframe')) bg.insertAdjacentHTML('beforeend', frame(ytUrl(s.v, st, st + TRECHO_SEG, {mute:!S.shSound, loop:true}), 'sh'));
      if (!YT.ok && !sec.querySelector('.ytopen')) sec.insertAdjacentHTML('beforeend', `<a class="ytopen sh" href="${watchUrl(s.v, st)}" target="_blank" rel="noopener">${ic('play','fill:#1b1100;stroke:none;width:14px;height:14px')} Ver no YouTube</a>`);
    } else { const f = bg.querySelector('iframe'); if (f) f.remove(); }
  }), {root, threshold:.6});
  root.querySelectorAll('.short').forEach(s => ytShObs.observe(s));
  root.querySelectorAll('.shnote').forEach(n => n.textContent = YT.ok ? 'Trecho oficial · toque em Som para ouvir' : 'Abra o trecho no YouTube');
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="shsound"]'); if (b){ setTimeout(() => { document.body.classList.toggle('shs', !!S.shSound); document.querySelectorAll('iframe.sh').forEach(f => cmd(f, S.shSound ? 'unMute' : 'mute')); if (S.shSound) toast('Som ligado. No iPhone, toque no vídeo se ele continuar mudo'); }, 0); }
  const st = e.target.closest('[data-stap]'); if (st){ const f = st.closest('.short').querySelector('iframe.sh'); if (f){ const p = st.closest('.short').classList.toggle('ytpaused'); cmd(f, p ? 'pauseVideo' : 'playVideo'); } }
  const c = e.target.closest('[data-ytclip]'); if (c){ const f = F(c.dataset.ytclip); if (f) mClip(f); }
  if (e.target.closest('[data-tab]')) setTimeout(reveal, 30);
}, true);

/* ---- modal de clipe (30s do clipe oficial) ---- */
function mClip(f){
  stopPlayer();
  const st = ini(f), a = A(f.a);
  modal(`${YT.ok ? `<div class="vprev ytv">${frame(ytUrl(f.v, st, st + TRECHO_SEG, {controls:1}))}</div>` : `<div class="vprev">${cover(f.id+'c',{v:f.v,q:'maxresdefault',title:f.t,kick:a.nome,fs:20})}<a class="ytopen big" href="${watchUrl(f.v, st)}" target="_blank" rel="noopener">${ic('play','fill:#1b1100;stroke:none;width:16px;height:16px')} Ver o clipe no YouTube</a></div>`}
  <h3 style="margin-top:14px">${esc(f.t)}</h3><div style="color:var(--mut);font-size:13.5px">${esc(a.nome)} · clipe oficial · trecho de ${TRECHO_SEG}s</div>
  <div class="prof" style="margin-top:12px"><button data-play="${f.id}" data-list="${f.id}">${ic('music')}<span class="sp">Ouvir a música</span></button>${f.pb?`<button data-act="clippb" data-id="${f.id}">${ic('mic')}<span class="sp">Ouvir o playback oficial</span></button>`:''}<button ${profAttr(f.a)}>${ic('user')}<span class="sp">Ver ${esc(a.nome)}</span></button></div>${closeBtn()}`);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act="clippb"]'); if (!b) return; e.stopPropagation(); const f = F(b.dataset.id); closeModal(); S.mode = 'playback'; playList([f.id], 0); }, true);

/* ---- Início: trechos e clipes ---- */
const SNIPS = ['digno','esteeotempo','sondame','ese','fiel','meulugar','maranata','clareou','santoespirito','pedacos','tenhopaz','aelegloria'].filter(F);
window.ytHome = () => `${sec('Ouça um trecho','30s de cada música')}<div class="row snips">${SNIPS.map((id,i) => { const f = F(id), on = S.cur && S.cur.id === id && S.playing;
    return `<button class="snip ${on?'on':''}" data-play="${id}" data-list="${SNIPS.join(',')}" style="--d:${i*60}ms">${cover('sn'+id,{...capaF(f),q:'hqdefault',zoom:1})}<span class="seq"><i></i><i></i><i></i><i></i></span><span class="splay">${ic(on?'pause':'play','fill:#1b1100;stroke:none;width:18px;height:18px')}</span><b>${esc(f.t)}</b><small>${esc(A(f.a).nome)}${f.pb?' · tem playback':''}</small></button>`; }).join('')}</div>
  ${sec('Clipes em 30 segundos','toque e assista')}<div class="row">${SNIPS.slice(0,8).map(id => { const f = F(id); return `<button class="card wide clipc" data-ytclip="${id}">${cover('cl'+id,{v:f.v,q:'mqdefault',title:PHOTOS?'':f.t,kick:PHOTOS?'':A(f.a).nome,fs:15,extra:`<span class="badge b-tl b-live">CLIPE</span><span class="badge b-br b-dur">0:30</span><span class="cplay">${ic('play','fill:#fff;stroke:none;width:22px;height:22px')}</span>`})}<div class="ttl">${esc(f.t)}</div><div class="sub">${esc(A(f.a).nome)}</div></button>`; }).join('')}</div>`;

/* ---- animações de entrada ---- */
let revObs = null;
function reveal(){
  const root = $('#main'); if (!root || !('IntersectionObserver' in window)) return;
  if (revObs) revObs.disconnect();
  revObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add('in'); revObs.unobserve(en.target); } }), {root, threshold:.08});
  root.querySelectorAll('h2,.row,.list,.mgrid,.ggrid,.rvgrid,.rvtiles,.adwrap,.plans,.prof').forEach(el => { if (!el.classList.contains('in')){ el.classList.add('rv-anim'); revObs.observe(el); } });
}
const _render = render;
render = function(){ _render(); reveal(); };
render();
})();
