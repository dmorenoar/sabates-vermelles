"use strict";

// app.js: tot el que fa la pàgina quan algú hi interacciona.
//
// El fitxer va de dalt a baix, més o menys com pensa el programa:
//   1. L'estat (què està seleccionat ara mateix)
//   2. Els elements de la pàgina que necessitem
//   3. Les funcions que pinten i actualitzen coses
//   4. El que passa quan algú clica o prem una tecla
//   5. L'arrencada
//   6. El service worker (perquè la web funcioni com una app)
//
// La idea de fons és molt simple: guardem l'estat en un sol lloc i, cada cop que
// canvia, tornem a pintar la pantalla a partir d'ell. Així no pot passar que
// la pantalla digui una cosa i les dades una altra. React o Flutter fan el mateix,
// però aquí ho fem a mà i en petit.
//
// «use strict» (la primera línia) fa que JavaScript es queixi d'errors típics,
// com fer servir una variable que no hem declarat, en comptes de callar.


// ---------------------------------------------------------------------
// 1. Estat
// ---------------------------------------------------------------------

const TOTES = "Totes";   // valor especial del filtre: vol dir «no filtris res»

const estat = {
  frases: [],            // totes les frases (arriben de dades.js)
  etapa: TOTES,          // l'etapa triada al filtre
  index: 0               // posició de la frase oberta dins la llista ja filtrada
};

// Els graus que gira cada sabata. Els hem escrit a mà i no amb Math.random()
// perquè així la pàgina es veu igual cada vegada que s'obre.
const GIRS = [-5, 3, -2, 6, -4, 2, -6, 4];

// Posem l'ample i l'alçada de la imatge perquè el navegador reservi el lloc
// abans que carregui, i el text no salti de lloc quan arribi.
const SABATA = { src: "sabata.webp", ample: 440, alcada: 232 };


// ---------------------------------------------------------------------
// 2. Elements de la pàgina
// ---------------------------------------------------------------------

// Una drecera: $("#id") en lloc d'escriure document.querySelector(...) cada cop.
const $ = (selector) => document.querySelector(selector);

const elFiltres = $("#filtres");
const elGrid = $("#grid");
const elRecompte = $("#recompte");
const elBuit = $("#buit");
const elDetall = $("#detall");
const elVideo = $("#video");
const elVideoIframe = $("#video-iframe");
const elAnterior = $("#anterior");
const elSeguent = $("#seguent");
const elTema = $("#tema");
const elCarrusel = $("#carrusel");


// ---------------------------------------------------------------------
// 3. Funcions
// ---------------------------------------------------------------------

// --- Dades (aquestes no toquen la pàgina, només calculen) ---

// Les etapes que han de sortir al filtre, en l'ordre de ETAPES (dades.js).
// Les oficials hi surten sempre, encara que ara no tinguin cap frase: així es
// veu que hi ha lloc per a tothom i que encara hi poden participar.
// Si al full hi ha una etapa que no és a la llista (per exemple, una errada en
// escriure-la), la posem al final. Millor veure l'error que perdre la frase.
function llistarEtapes(frases) {
  const presents = new Set(frases.map((f) => f.etapa));          // un Set no té repetits
  const desconegudes = [...presents].filter((etapa) => !ETAPES.includes(etapa));
  return [...ETAPES, ...desconegudes];
}

function frasesFiltrades() {
  if (estat.etapa === TOTES) return estat.frases;
  return estat.frases.filter((f) => f.etapa === estat.etapa);
}

function comptarEtapa(etapa) {
  if (etapa === TOTES) return estat.frases.length;
  return estat.frases.filter((f) => f.etapa === etapa).length;
}

// --- Pintar la pàgina ---
//
// Una cosa important: sempre fem servir textContent i mai innerHTML. Les frases
// les escriu l'alumnat, i si algú escrivís <script>... i ho enganxéssim amb
// innerHTML, el navegador l'executaria (això es diu atac XSS). Amb textContent
// sempre es tracta com a text normal. Tot el que ve de fora és text, mai codi.

// Crea els botons del filtre. Només es fa una vegada, quan carreguem.
function pintarFiltres() {
  const botons = [TOTES, ...llistarEtapes(estat.frases)].map((etapa) => {
    const boto = document.createElement("button");
    boto.type = "button";
    boto.className = "filtre";
    boto.dataset.etapa = etapa;                // queda guardat a l'element: data-etapa="CFGS"

    const recompte = document.createElement("span");
    recompte.className = "filtre__n";
    recompte.textContent = comptarEtapa(etapa);

    boto.append(etapa, recompte);
    return boto;
  });
  elFiltres.replaceChildren(...botons);
}

// Només marca quin botó està premut. No tornem a crear els botons perquè, si ho
// féssim, qui navega amb el teclat perdria el focus cada cop que clica.
function marcarFiltreActiu() {
  for (const boto of elFiltres.querySelectorAll(".filtre")) {
    boto.setAttribute("aria-pressed", String(boto.dataset.etapa === estat.etapa));
  }
}

// Crea una casella del mur a partir d'una frase.
// Fem servir un <button> i no un <div> perquè ja funciona amb el teclat
// (Tab, Enter, Espai) i els lectors de pantalla l'entenen sense fer res més.
function crearTessella(frase, posicio) {
  const boto = document.createElement("button");
  boto.type = "button";
  boto.className = "tessella";
  boto.dataset.index = posicio;
  boto.setAttribute("aria-label", `Llegeix la frase de ${frase.nom}, ${frase.etapa}`);

  // La sabata és decorativa, per això alt="" (el botó ja té la seva etiqueta).
  const img = document.createElement("img");
  img.src = SABATA.src;
  img.alt = "";
  img.width = SABATA.ample;
  img.height = SABATA.alcada;
  img.decoding = "async";
  img.classList.add("sabata", "tessella__sabata");
  if (posicio % 2 === 1) img.classList.add("girada");          // una sí i una no, en mirall
  img.style.setProperty("--gir", GIRS[posicio % GIRS.length] + "deg");   // JS passa el valor al CSS

  const nom = document.createElement("span");
  nom.className = "tessella__nom";
  nom.textContent = frase.nom;

  const etapa = document.createElement("span");
  etapa.className = "tessella__etapa";
  etapa.textContent = frase.etapa;

  boto.append(img, nom, etapa);
  return boto;
}

function pintarGrid() {
  const llista = frasesFiltrades();

  // map ja envia la posició com a segon argument, per això crearTessella
  // rep (frase, posicio) sense que ho haguem d'escriure.
  elGrid.replaceChildren(...llista.map(crearTessella));

  const n = llista.length;
  const text = `${n} ${n === 1 ? "frase" : "frases"}`;
  elRecompte.textContent = estat.etapa === TOTES ? text : `${text} · ${estat.etapa}`;
  // Si l'etapa triada encara no té cap frase, ho diem amb un missatge amable
  elBuit.textContent = estat.etapa === TOTES
    ? "Encara no hi ha frases per mostrar."
    : `Encara no hi ha frases de ${estat.etapa}. Pots ser la primera!`;
  elBuit.hidden = n > 0;
}

// Cada canvi d'estat passa per aquí.
function actualitzar() {
  marcarFiltreActiu();
  pintarGrid();
}

// --- Carrusel ---
//
// Tres peces petites, cadascuna amb una sola feina:
//   barrejar()         posa les frases en ordre aleatori
//   pintarCarrusel()   crea les diapositives
//   engegarCarrusel()  les fa avançar soles cada pocs segons

const MS_CARRUSEL = 4500;     // el temps entre diapositives, en mil·lèsimes de segon
let rellotgeCarrusel = null;  // l'identificador del setInterval, per poder-lo aturar

// Barreja una llista amb l'algoritme de Fisher-Yates: anem de darrere cap
// endavant i canviem cada element per un altre d'una posició anterior triada a
// l'atzar. El truc típic .sort(() => Math.random() - 0.5) no barreja bé (alguns
// ordres surten més que d'altres), i per això no el fem servir.
// Treballem amb una còpia perquè no volem alterar la llista original.
function barrejar(llista) {
  const copia = [...llista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));   // un enter de 0 a i, tots dos inclosos
    [copia[i], copia[j]] = [copia[j], copia[i]];     // intercanvi sense variable temporal
  }
  return copia;
}

function crearDiapositiva(frase) {
  const targeta = document.createElement("figure");   // <figure>: un bloc amb contingut propi
  targeta.className = "diapositiva";

  const img = document.createElement("img");
  img.src = SABATA.src;
  img.alt = "";
  img.width = SABATA.ample;
  img.height = SABATA.alcada;
  img.className = "sabata diapositiva__sabata";

  const etapa = document.createElement("span");
  etapa.className = "diapositiva__etapa";
  etapa.textContent = frase.etapa;

  // <blockquote> és l'element pensat per a les cites. I textContent, no innerHTML.
  const cita = document.createElement("blockquote");
  cita.className = "diapositiva__frase";
  cita.textContent = frase.frase;

  const nom = document.createElement("figcaption");
  nom.className = "diapositiva__nom";
  nom.textContent = frase.nom;

  targeta.append(img, etapa, cita, nom);
  return targeta;
}

// El carrusel ensenya totes les frases, tant se val quin filtre hi hagi, i en ordre aleatori.
function pintarCarrusel() {
  elCarrusel.replaceChildren(...barrejar(estat.frases).map(crearDiapositiva));
}

// Passa a la diapositiva següent. Quan arriba al final, torna a començar amb
// una barreja nova, així l'ordre no es repeteix igual. Com que barregem
// estat.frases, les frases noves del full entren soles al carrusel.
function avancarCarrusel() {
  const primera = elCarrusel.firstElementChild;
  if (!primera) return;
  const maxim = elCarrusel.scrollWidth - elCarrusel.clientWidth;   // fins on es pot desplaçar
  if (maxim <= 0) return;                                           // si tot hi cap, no cal moure res
  const buit = parseFloat(getComputedStyle(elCarrusel).columnGap) || 0;
  const pas = primera.getBoundingClientRect().width + buit;         // el que ocupa una diapositiva
  const alFinal = elCarrusel.scrollLeft >= maxim - 4;               // el -4 és un marge pels decimals
  if (alFinal) {
    pintarCarrusel();                // barreja nova
    elCarrusel.scrollLeft = 0;       // tornem a l'inici d'un cop, sense animació
    return;
  }
  elCarrusel.scrollTo({ left: elCarrusel.scrollLeft + pas, behavior: "smooth" });
}

function engegarCarrusel() {
  // Si algú té activat «reduir moviment» al sistema, no movem res sol.
  // El pot recórrer igualment amb el dit o el teclat.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  aturarCarrusel();                                  // així no hi ha mai dos rellotges alhora
  rellotgeCarrusel = setInterval(avancarCarrusel, MS_CARRUSEL);
}

function aturarCarrusel() {
  clearInterval(rellotgeCarrusel);
  rellotgeCarrusel = null;
}

// --- Finestra de detall (la frase oberta) ---

function mostrarDetall() {
  const llista = frasesFiltrades();
  const frase = llista[estat.index];

  $("#detall-frase").textContent = frase.frase;
  $("#detall-nom").textContent = frase.nom;
  $("#detall-etapa").textContent = frase.etapa;
  $("#posicio").textContent = `${estat.index + 1} / ${llista.length}`;

  // Amb una sola frase no té sentit navegar
  elAnterior.disabled = llista.length < 2;
  elSeguent.disabled = llista.length < 2;
}

function obrirDetall(index) {
  estat.index = index;
  mostrarDetall();
  // showModal() és del <dialog> natiu del navegador: bloqueja la resta de la
  // pàgina, deixa el focus a dins i es tanca amb Esc. En tancar-se, el focus
  // torna a la casella que l'havia obert. Tot això ja ve de sèrie.
  elDetall.showModal();
}

// pas val -1 (anterior) o +1 (següent). L'operador % fa que sigui circular:
// després de l'última frase tornem a la primera. Sumem «total» abans del % per
// evitar números negatius quan retrocedim des de la posició 0.
function moureDetall(pas) {
  const total = frasesFiltrades().length;
  if (total < 2) return;
  estat.index = (estat.index + pas + total) % total;
  mostrarDetall();
}

// --- Enllaços (curt i formulari) ---

function configurarEnllac(element, url) {
  if (url) {
    element.href = url;
    element.removeAttribute("aria-disabled");
  } else {
    element.removeAttribute("href");
    element.setAttribute("aria-disabled", "true");
  }
}

// Converteix l'enllaç normal del vídeo en el que cal per incrustar-lo.
// Cada plataforma té el seu: Drive acaba en /preview i YouTube fa servir /embed/.
// Si l'enllaç no és de cap de les dues, retorna null i el botó fa el de sempre:
// obrir l'enllaç en una pestanya nova.
function urlIncrustada(url) {
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;

  const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;

  return null;
}

function aplicarConfiguracio() {
  configurarEnllac($("#enllac-curt"), CONFIG.urlCurt);
  configurarEnllac($("#enllac-formulari"), CONFIG.urlFormulari);
  $("#video-extern").href = CONFIG.urlCurt || "#";
}

// --- Refresc automàtic ---
//
// La web carrega les frases quan s'obre, però algú pot tenir-la oberta hores
// (o dies, si és en una pantalla del centre) mentre al full s'aproven frases
// noves. Per això, cada CONFIG.minutsRefresc minuts tornem a llegir el full i,
// només si hi ha canvis, repintem.

async function refrescarDades() {
  // Si algú està llegint una frase, no li toquem res
  if (elDetall.open) return;
  try {
    const dades = await obtenirFrases();
    const noves = dades.filter((f) => f.nom && f.etapa && f.frase);

    // Comparem les dues llistes com a text. Si són iguals no repintem, perquè
    // la pàgina no parpellegi ni es perdi la posició del carrusel.
    if (JSON.stringify(noves) === JSON.stringify(estat.frases)) return;

    estat.frases = noves;
    // Si l'etapa triada ja no existeix als botons, tornem a «Totes» perquè no
    // quedi res buit. Les etapes oficials sempre hi són, encara que valguin 0.
    if (estat.etapa !== TOTES && !llistarEtapes(noves).includes(estat.etapa)) estat.etapa = TOTES;

    pintarFiltres();
    actualitzar();
    pintarCarrusel();
  } catch (error) {
    // Si falla (per exemple, sense xarxa) no fem res: la pàgina segueix amb el que ja té
    console.warn("No s'ha pogut refrescar el mur:", error);
  }
}

function programarRefresc() {
  const minuts = Number(CONFIG.minutsRefresc) || 0;
  if (minuts > 0) setInterval(refrescarDades, minuts * 60 * 1000);   // de minuts a mil·lèsimes de segon
}

// --- Tema clar i fosc ---
//
// Funciona en tres capes:
//   1. Per defecte, estils.css segueix el tema del sistema (prefers-color-scheme).
//   2. Si algú prem el botó del sol o la lluna, posem data-theme="light" o "dark"
//      a <html>, i el CSS ho fa passar per davant del sistema.
//   3. Guardem l'elecció a localStorage per a la visita següent.
//
// Només canviem un atribut perquè tots els colors són variables CSS: en canviar
// l'atribut canvien les variables i tota la pàgina es repinta sola. Cap línia de
// JavaScript toca cap color.

const CLAU_TEMA = "tema-sabates";   // és la mateixa clau que fa servir el script petit de l'index.html

// Quin tema es veu ara mateix?
function temaActual() {
  const triat = document.documentElement.dataset.theme;     // "light", "dark" o undefined
  if (triat === "light" || triat === "dark") return triat;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Posa al dia el botó. Guardem el tema actual a data-actual i el CSS decideix quina
// icona es veu (sol o lluna). També canviem l'etiqueta pels lectors de pantalla,
// perquè una icona sola no diu res.
function marcarTema() {
  const actual = temaActual();
  elTema.dataset.actual = actual;
  elTema.setAttribute("aria-label", actual === "dark" ? "Canvia al tema clar" : "Canvia al tema fosc");
  elTema.title = elTema.getAttribute("aria-label");   // el text que surt en passar-hi el ratolí
}

function triarTema(tema) {
  document.documentElement.dataset.theme = tema;
  // El try/catch és perquè localStorage pot estar bloquejat (mode privat, per
  // exemple). Si falla, el tema canvia igualment, només que no el recordarem.
  try {
    localStorage.setItem(CLAU_TEMA, tema);
  } catch (error) {
    console.warn("No s'ha pogut desar el tema:", error);
  }
  marcarTema();
}


// ---------------------------------------------------------------------
// 4. Què passa quan algú clica
// ---------------------------------------------------------------------

// Fem delegació d'esdeveniments: en lloc de posar un listener a cada botó
// (poden ser 20, 200 o 2000), en posem un sol al contenidor i mirem quin
// element s'ha clicat amb closest(). Així hi ha menys codi i també funciona
// amb els elements que es creen més tard.
elFiltres.addEventListener("click", (event) => {
  const boto = event.target.closest(".filtre");
  if (!boto) return;                    // el clic ha caigut en un espai buit
  estat.etapa = boto.dataset.etapa;
  actualitzar();
});

elGrid.addEventListener("click", (event) => {
  const tessella = event.target.closest(".tessella");
  if (!tessella) return;
  obrirDetall(Number(tessella.dataset.index));   // dataset sempre és text, per això el passem a número
});

elAnterior.addEventListener("click", () => moureDetall(-1));
elSeguent.addEventListener("click", () => moureDetall(1));
$("#tancar").addEventListener("click", () => elDetall.close());

// El curt s'obre en una finestra dins la mateixa pàgina.
// El botó continua sent un enllaç normal. Així, si el JavaScript falla o
// l'enllaç no es pot incrustar, s'obre en una pestanya nova com sempre. Si tot
// va bé, aturem aquesta navegació (preventDefault) i el mostrem aquí.
$("#enllac-curt").addEventListener("click", (event) => {
  const embed = CONFIG.urlCurt && urlIncrustada(CONFIG.urlCurt);
  if (!embed) return;                  // no es pot incrustar: deixem que l'enllaç faci la seva
  event.preventDefault();              // aturem la navegació a una altra pàgina
  elVideoIframe.src = embed;           // el vídeo no es carrega fins ara
  elVideo.showModal();
});

// En tancar (amb el botó, amb Esc o clicant al fons) buidem l'iframe. Si no ho
// féssim, el vídeo seguiria sonant amagat. L'esdeveniment «close» salta
// sempre, tanqui com tanqui.
elVideo.addEventListener("close", () => { elVideoIframe.src = "about:blank"; });
$("#tancar-video").addEventListener("click", () => elVideo.close());
elVideo.addEventListener("click", (event) => {
  if (event.target === elVideo) elVideo.close();
});

// Botó del tema: només n'hi ha un, que va alternant entre clar i fosc.
elTema.addEventListener("click", () => {
  triarTema(temaActual() === "dark" ? "light" : "dark");
});

// Si el tema canvia per un altre camí (algú canvia el del sistema, per exemple),
// el botó s'ha de mantenir al dia. MutationObserver avisa quan canvia un
// atribut d'un element; aquí, el data-theme de <html>.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", marcarTema);
new MutationObserver(marcarTema).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"]
});

// El carrusel s'atura mentre algú el mira (amb el ratolí a sobre o amb el focus
// del teclat). No hi ha res més molest que una frase que se't escapa mentre la llegeixes.
elCarrusel.addEventListener("pointerenter", aturarCarrusel);
elCarrusel.addEventListener("pointerleave", engegarCarrusel);
elCarrusel.addEventListener("focusin", aturarCarrusel);
elCarrusel.addEventListener("focusout", engegarCarrusel);

// Clicar al fons fosc tanca la finestra. Quan es clica el fons, l'element clicat és
// el <dialog> mateix, perquè el contingut ocupa tot l'interior.
elDetall.addEventListener("click", (event) => {
  if (event.target === elDetall) elDetall.close();
});

// Les fletxes del teclat passen de frase en frase
elDetall.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") moureDetall(-1);
  if (event.key === "ArrowRight") moureDetall(1);
});


// ---------------------------------------------------------------------
// 5. Arrencada
// ---------------------------------------------------------------------

// Fem servir async/await perquè llegir les dades tarda i no volem bloquejar la
// pàgina mentre esperem. El try/catch és per si falla (xarxa, full mal
// publicat...): és millor mostrar un missatge que deixar la pàgina en blanc.
async function iniciar() {
  aplicarConfiguracio();
  programarRefresc();            // el refresc corre encara que la primera càrrega falli
  marcarTema();                  // el botó del tema ha de funcionar encara que no hi hagi dades

  try {
    const dades = await obtenirFrases();
    // Ens quedem només amb les entrades completes. No ens podem refiar
    // d'unes dades que no hem escrit nosaltres.
    estat.frases = dades.filter((f) => f.nom && f.etapa && f.frase);
  } catch (error) {
    console.error(error);
    elBuit.textContent = "No s'han pogut carregar les frases. Torna-ho a provar d'aquí a una estona.";
    elBuit.hidden = false;
    return;
  }

  pintarFiltres();
  actualitzar();
  pintarCarrusel();
  engegarCarrusel();
}

iniciar();


// ---------------------------------------------------------------------
// 6. Service worker (la web com a app)
// ---------------------------------------------------------------------

// Registrar sw.js és el que fa que el navegador ofereixi «Instal·la l'aplicació»
// i que la web s'obri encara que no hi hagi connexió. Només funciona amb HTTPS
// (o localhost); obrint index.html amb doble clic (file://) no, i per això ho
// comprovem abans.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  // Esperem l'esdeveniment «load» perquè registrar-lo no competeixi amb la càrrega de la pàgina
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.warn("No s'ha pogut registrar el service worker:", error);
    });
  });
}
