/* Demonstração com tempo limitado: 10 minutos a partir da primeira abertura neste aparelho. */
(function(){
  const LIM = 10 * 60 * 1000, KEY = 'ntmp.convite.inicio';
  let ini = 0; try { ini = +localStorage.getItem(KEY) || 0; if (!ini){ ini = Date.now(); localStorage.setItem(KEY, ini); } } catch(e){ ini = Date.now(); }
  const host = document.getElementById('phone') || document.body;
  const pill = document.createElement('div'); pill.className = 'cvpill'; host.appendChild(pill);
  const fim = document.createElement('div'); fim.className = 'cvend';
  fim.innerHTML = '<img src="img/logo-novotempo.png" alt="Novo Tempo" style="height:64px"><h2>Demonstração encerrada</h2><p>Obrigado por conhecer a prévia do <b>NT Music Play</b>, o app da Gravadora Novo Tempo com música, playbacks, Modo Igreja, ao vivo e muito mais.</p><p class="cvs">Gostou? Para saber mais, fale com quem te enviou este link.</p>';
  function tick(){
    const r = LIM - (Date.now() - ini);
    if (r <= 0){ pill.remove(); if (!fim.isConnected){ host.appendChild(fim); document.querySelectorAll('audio,video').forEach(m => { try { m.pause(); } catch(e){} }); } return; }
    const m = Math.floor(r / 60000), s = Math.floor(r / 1000) % 60;
    pill.textContent = 'Demo · ' + m + ':' + String(s).padStart(2, '0');
    pill.classList.toggle('low', r < 60000);
    setTimeout(tick, 1000);
  }
  tick();
})();
