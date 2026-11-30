# Sabates vermelles · 25N

Web que l'Institut Tecnològic de Barcelona (ITB) ha fet per al 25N, el Dia internacional per a l'eliminació de la violència contra les dones.

https://dmorenoar.github.io/sabates-vermelles/

## De què va

Unes sabates vermelles buides ocupen el lloc d'una dona que ja no hi és. És un símbol que ens ve de lluny i que dona nom al projecte.

Al centre hem partit d'un curtmetratge. Quan l'acaben de veure, l'alumnat i el personal escriuen una frase, i totes juntes formen un mur amb les veus de la comunitat: PFI, cicles de grau mitjà i superior, màster, professorat i personal del centre, i també les persones que ens visiten.

## Com participar

Primer mira el curt, que s'obre dins la mateixa pàgina. Després omple el formulari amb el teu nom i el primer cognom, l'etapa i la teva frase. Si la web s'està projectant en una pantalla, pots escanejar el codi QR amb el mòbil i contestar des d'allà.

Les frases es revisen abans de publicar-se, i quan la teva estigui aprovada la trobaràs al mur. Només hi surt el teu nom i la inicial del cognom (per exemple, «Raquel S.»), perquè hi ha molta gent amb el mateix nom. La resta de dades es queden al full de respostes i no es mostren mai.

## Què hi trobaràs

El mur té una casella per cada frase. Si hi cliques, s'obre la frase i pots passar a la següent o a l'anterior. A sobre hi ha un carrusel amb frases en ordre aleatori; les més llargues hi surten retallades, i es poden llegir senceres al mur.

Es pot filtrar per etapa. Les etapes surten sempre, encara que encara no tinguin cap frase. Quan s'aproven frases noves, apareixen soles en un màxim de 20 minuts, sense haver de recarregar.

La web té tema clar i fosc i es veu bé en mòbil, tauleta i ordinador. També es pot instal·lar com una aplicació, i un cop oberta es veu sense connexió amb les últimes frases que s'hagin carregat.

## Si necessites ajuda

Si tu o algú del teu entorn pateix violència masclista, truca al 900 900 120 (gratuït, 24 hores) o al 016. Si hi ha un perill immediat, truca al 112.

## Crèdits

El curtmetratge és d'Adrián Vereda, que se n'encarrega del guió, el muntatge i la direcció. El pots trobar al seu [web](https://adrianvereda.es/), al seu [Instagram](https://www.instagram.com/adrivereda/) i al [vídeo original a YouTube](https://youtu.be/n_5vaz1dehQ).

El projecte s'inspira en *Zapatos Rojos*, l'obra de l'artista Elina Chauvet. Tens més informació al [seu web](https://www.elinachauvet.art/zapatos-rojos).

La il·lustració de la sabata s'ha fet amb eines d'IA generativa. El logotip és de l'Institut Tecnològic de Barcelona.

## Com està fet

Només hi ha HTML, CSS i JavaScript, sense llibreries ni res per compilar. Per provar-lo a casa n'hi ha prou amb servir la carpeta amb qualsevol servidor estàtic. Obrint `index.html` amb doble clic gairebé tot funciona, però el service worker (el que permet instal·lar-lo) només va amb HTTPS o localhost.

Cada fitxer fa una sola feina:

- `index.html` és l'estructura de la pàgina.
- `estils.css` és l'aspecte, amb el tema clar i el fosc.
- `app.js` és la part interactiva: el carrusel, els filtres, les finestres, el tema i el reproductor.
- `dades.js` llegeix les frases publicades i les converteix en objectes.
- `sw.js` i `manifest.webmanifest` són la PWA.
- `qr-formulari.svg` és el codi QR del formulari.

Les frases viuen en un full de càlcul de Google. Les respostes del formulari hi arriben, i quan una s'aprova passa a una segona pestanya, que només té el nom, l'etapa i la frase. Aquesta pestanya es publica com a CSV i és el que llegeix la web.

L'adreça d'aquest CSV, la del formulari i la del curt es canvien en un sol lloc: l'objecte `CONFIG` de `dades.js`. Si canvia l'adreça del formulari, també s'ha de tornar a generar `qr-formulari.svg`.

---

Institut Tecnològic de Barcelona · 25N
