# Como adicionar os trechos de 30s e os clipes

1. Coloque os arquivos nestas pastas (os nomes podem ser outros, desde que batam com o midia.js):
   - `midia/musicas/01.mp3` até `10.mp3` (trecho cantado de 30s)
   - `midia/playbacks/01.mp3` ... (opcional, o mesmo trecho em playback)
   - `midia/clipes/01.mp4` até `10.mp4` (clipe de até 30s, MP4 H.264)
   - `midia/capas/01.jpg` ... (opcional, capa quadrada)
2. Abra `midia.js` e preencha `arquivo` de cada vaga, por exemplo `arquivo:'midia/musicas/01.mp3'`.
   O campo `faixa` é o id da música no `catalogo.js` (ex.: 'digno'). Para uma música nova, troque `faixa` por
   `titulo:'Nome', artista:'Artista'`.
3. Pronto: o trecho toca no player (com a etiqueta "30s"), aparece em "Trechos oficiais" no Início,
   os clipes entram no topo dos Shorts e o painel da gravadora mostra a vaga como "Carregado".

Formatos aceitos na prévia publicada: MP3 ou WAV para áudio, MP4 ou WebM para vídeo, JPEG/PNG/WebP para capas.

## Trechos oficiais pelo YouTube (trechos.js)
Sem arquivo em midia.js, a música toca um trecho de 30s do vídeo oficial do canal da gravadora no YouTube
(player oficial, nada é baixado). Para mudar onde o trecho começa, edite `TRECHO_INICIO` no topo de `trechos.js`.
O link de prévia do Claude bloqueia players externos: lá aparece o botão "Ouvir este trecho no YouTube".
Hospedado num site comum (GitHub Pages, Netlify, servidor da gravadora), o trecho toca dentro do app.
