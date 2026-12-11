/* ============================================================
   MÍDIA REAL DO PROTÓTIPO (trechos de 30 segundos)
   ------------------------------------------------------------
   Como usar:
   1. Coloque os arquivos nas pastas:
        midia/musicas/01.mp3 ... 10.mp3   (trechos cantados de 30s)
        midia/playbacks/01.mp3 ...        (opcional: o mesmo trecho em playback)
        midia/clipes/01.mp4 ... 10.mp4    (clipes verticais ou horizontais de até 30s)
        midia/capas/01.jpg ...            (opcional: capa quadrada da música)
   2. Preencha "arquivo" de cada vaga abaixo (e "faixa", se for outra música).
      "faixa" é o id da música em catalogo.js (ex.: 'digno', 'tenhopaz').
      Para uma música que ainda não existe no catálogo, preencha "titulo" e "artista".
   3. Vaga com "arquivo" vazio continua funcionando como simulação.
   O app toca o arquivo real no player, nos Shorts e no Modo Igreja.
   ============================================================ */
window.MIDIA = {
 musicas: [
  {vaga:1,  faixa:'digno',        arquivo:'', playback:'', capa:''},
  {vaga:2,  faixa:'esteeotempo',  arquivo:'', playback:'', capa:''},
  {vaga:3,  faixa:'santoespirito',arquivo:'', playback:'', capa:''},
  {vaga:4,  faixa:'meulugar',     arquivo:'', playback:'', capa:''},
  {vaga:5,  faixa:'fiel',         arquivo:'', playback:'', capa:''},
  {vaga:6,  faixa:'sondame',      arquivo:'', playback:'', capa:''},
  {vaga:7,  faixa:'ese',          arquivo:'', playback:'', capa:''},
  {vaga:8,  faixa:'maranata',     arquivo:'', playback:'', capa:''},
  {vaga:9,  faixa:'clareou',      arquivo:'', playback:'', capa:''},
  {vaga:10, faixa:'celebrai',     arquivo:'', playback:'', capa:''}
 ],
 clipes: [
  {vaga:1,  titulo:'Digno · clipe',               faixa:'digno',       arquivo:'', tipo:'Clipe'},
  {vaga:2,  titulo:'Este é o Tempo · clipe',      faixa:'esteeotempo', arquivo:'', tipo:'Clipe'},
  {vaga:3,  titulo:'Meu Lugar no Mundo · clipe',  faixa:'meulugar',    arquivo:'', tipo:'Clipe'},
  {vaga:4,  titulo:'Fiel · clipe',                faixa:'fiel',        arquivo:'', tipo:'Clipe'},
  {vaga:5,  titulo:'Sonda-me · clipe',            faixa:'sondame',     arquivo:'', tipo:'Clipe'},
  {vaga:6,  titulo:'E Se... · clipe',             faixa:'ese',         arquivo:'', tipo:'Clipe'},
  {vaga:7,  titulo:'Maranata · clipe',            faixa:'maranata',    arquivo:'', tipo:'Clipe'},
  {vaga:8,  titulo:'Clareou · clipe',             faixa:'clareou',     arquivo:'', tipo:'Clipe'},
  {vaga:9,  titulo:'Pedaços · clipe',             faixa:'pedacos',     arquivo:'', tipo:'Clipe'},
  {vaga:10, titulo:'Celebrai · clipe',            faixa:'celebrai',    arquivo:'', tipo:'Clipe'}
 ]
};
