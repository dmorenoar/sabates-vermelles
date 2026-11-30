// sw.js: el service worker de la web, que és el que la converteix en una PWA.
//
// Un service worker és un script que el navegador executa en segon pla, separat
// de la pàgina. Es posa enmig entre la web i la xarxa: totes les peticions
// (HTML, CSS, imatges, dades...) passen per ell, i ell decideix si respon des de
// la memòria del navegador (la caché) o des d'Internet.
//
// Fem servir tres estratègies:
//   1. Cache first. Mira primer la caché i només va a la xarxa si no hi és.
//      És molt ràpid i funciona sense connexió, però pot donar còpies velles.
//      Ho fem servir per a imatges i logos, que gairebé no canvien.
//   2. Network first. Prova primer la xarxa i, si falla, cau a la caché.
//      Ho fem servir per a l'HTML, el CSS i el JS, perquè un canvi publicat es
//      vegi de seguida.
//   3. Mai a la caché. Les frases (el CSV de Google) han de ser sempre les
//      d'ara mateix. Si no hi ha xarxa, app.js ja ensenya el seu missatge. Així
//      mai no es veu una frase que s'ha retirat.
//
// Compte: si canvies algun dels fitxers de PRECACHE, o vols obligar tothom a
// renovar la caché, puja el número de VERSIO.

const VERSIO = "v9";
const CACHE = "sabates-" + VERSIO;

// Els fitxers que guardem d'entrada perquè la web s'obri sense connexió.
// Les rutes són relatives (sense «/» al davant) perquè la web no viu a l'arrel
// del domini, sinó a /sabates-vermelles/. Així funciona a qualsevol carpeta.
const PRECACHE = [
  "./",
  "index.html",
  "estils.css",
  "dades.js",
  "app.js",
  "sabata.webp",
  "logo-itb.svg",
  "qr-formulari.svg",
  "favicon.png",
  "apple-touch-icon.png",
  "icona-192.png",
  "icona-512.png",
  "manifest.webmanifest"
];

// 1. Instal·lació. Passa una vegada, quan el navegador descobreix el service worker.
// waitUntil() vol dir «no donis la instal·lació per acabada fins que això no acabi».
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

// 2. Activació. Esborra les caché de les versions anteriors; si no, s'anirien acumulant.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((nom) => nom !== CACHE).map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim())   // pren el control de les pestanyes que ja estan obertes
  );
});

// 3. Cada petició passa per aquí.
self.addEventListener("fetch", (event) => {
  const peticio = event.request;
  if (peticio.method !== "GET") return;                 // només gestionem lectures

  const url = new URL(peticio.url);

  // Els altres orígens (el full de Google amb les frases, les tipografies...) no els toquem.
  // Les frases han de ser sempre fresques, i les tipografies ja les guarda el navegador.
  if (url.origin !== self.location.origin) return;

  // Imatges i logos: cache first, perquè canvien molt poc.
  if (/\.(webp|png|svg)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(peticio).then((guardada) => guardada || desarDesDeXarxa(peticio))
    );
    return;
  }

  // La resta (HTML, CSS, JS, manifest): network first, amb la caché de reserva.
  event.respondWith(
    fetch(peticio)
      .then((resposta) => {
        const copia = resposta.clone();                  // una resposta només es pot llegir una vegada, per això en fem una còpia
        caches.open(CACHE).then((cache) => cache.put(peticio, copia));
        return resposta;
      })
      .catch(() => caches.match(peticio).then((guardada) => guardada || caches.match("index.html")))
  );
});

// Demana el fitxer a la xarxa, en guarda una còpia i retorna la resposta.
function desarDesDeXarxa(peticio) {
  return fetch(peticio).then((resposta) => {
    const copia = resposta.clone();
    caches.open(CACHE).then((cache) => cache.put(peticio, copia));
    return resposta;
  });
}
