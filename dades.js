// dades.js: les dades del mur i la configuració.
//
// Hi ha tres maneres d'omplir el mur, de la més senzilla a la més professional:
//
//   Nivell 1. Les frases escrites dins d'aquest fitxer (ara només serveixen
//   d'exemple). Cada frase nova obliga a tocar el codi, però no cal cap servidor
//   i tu revises tot el que es publica.
//
//   Nivell 2. Google Forms + Google Sheets publicat com a CSV. És el que fem
//   servir ara. La pàgina llegeix el full amb fetch() i no cal cap backend.
//   Mira la funció obtenirFrases() més avall.
//
//   Nivell 3. Un backend propi (Node + Express + una base de dades). Els
//   formularis són a la pròpia web i hi ha un panell per aprovar frases. És el
//   que es fa en una empresa. A sota hi ha un esbós.
//
// El que és important és que en els tres nivells només canvia la funció
// obtenirFrases(). app.js no es toca. Això és separar la capa de dades de la
// capa de presentació.
//
// Per què no fem servir mòduls (import/export)? Perquè els navegadors els
// bloquegen si obres index.html amb doble clic (protocol file://). Amb scripts
// clàssics funciona des de qualsevol lloc. El pas següent, més professional,
// seria passar a mòduls i treballar amb un servidor local, com Live Server de
// VS Code.


// ---------------------------------------------------------------------
// Configuració
// Tot el que canvia d'una edició a una altra, en un sol lloc.
// ---------------------------------------------------------------------
const CONFIG = {
  // L'enllaç al curtmetratge (YouTube, Vimeo, Drive...).
  // Si està buit, el botó apareix desactivat.
  urlCurt: "https://drive.google.com/file/d/1qNJCS0JzpUhEu2S5ytfxvqzxVhjmRezz/view",

  // L'enllaç al Google Forms on es deixa la frase.
  urlFormulari: "https://docs.google.com/forms/d/e/1FAIpQLSdhDr14V567pnlairoaU8YYrG76_O5O-5RKxuHx5zzbOM-sgg/viewform",

  // La pestanya «Publicades» del full de càlcul, publicada com a CSV.
  // Si la deixes buida, la web fa servir les frases d'exemple de més avall.
  urlCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTWnBd_nanxm56jAz17jW2BWrPdAOhgom3KGK7BQx6t4bnc7AOEW2pUzOFZKd58bB3LUG8fyqjszTLX/pub?gid=1119069832&single=true&output=csv",

  // Cada quants minuts la web torna a llegir el full per afegir frases noves
  // sense que ningú hagi de recarregar la pàgina. Amb 0 no ho fa mai.
  minutsRefresc: 20
};


// ---------------------------------------------------------------------
// Etapes educatives
//   PFI = Programes de Formació i Inserció
//   CFGM / CFGS = Cicles Formatius de Grau Mitjà / Grau Superior
//
// És una llista tancada i en ordre, per dos motius:
//   1. L'ordre dels filtres és el que volem (de menys a més nivell). En ordre
//      alfabètic, «PFI» quedaria l'última.
//   2. Si el formulari deixés escriure text lliure, sortirien «cfgs», «CFGS »,
//      «Cicle superior»... i cada variant seria un filtre diferent. Per això,
//      al Google Forms la pregunta de l'etapa ha de ser un desplegable amb
//      exactament aquestes sis opcions. En informàtica, això es diu
//      «vocabulari controlat».
//
// «VISITANTS / VISITORS» ha de coincidir, llevat de majúscules, amb l'opció del Forms.
// ---------------------------------------------------------------------
const ETAPES = ["PFI", "CFGM", "CFGS", "MÀSTER", "PERSONAL DEL CENTRE", "VISITANTS / VISITORS"];


// ---------------------------------------------------------------------
// Nivell 1: les dades d'exemple
// Una llista d'objectes. Cada objecte és una frase, amb tres camps: nom, etapa
// i frase. L'etapa ha de ser una de les de ETAPES.
// Compte: aquests noms i frases són inventats. Només es fan servir si
// CONFIG.urlCsv està buit, per provar el disseny sense connexió.
// ---------------------------------------------------------------------
const FRASES_EXEMPLE = [
  { nom: "Àlex",    etapa: "PFI",    frase: "Crec en un món on ningú tingui por de dir que no." },
  { nom: "Nil",     etapa: "PFI",    frase: "Si la violència comença amb paraules, la prevenció també." },
  { nom: "Hugo",    etapa: "PFI",    frase: "Una broma que humilia no és una broma." },

  { nom: "Berta",   etapa: "CFGM",   frase: "Recordem-les amb noms, no amb xifres." },
  { nom: "Èric",    etapa: "CFGM",   frase: "Canviar la manera de mirar també és una manera de protegir." },
  { nom: "Irene",   etapa: "CFGM",   frase: "Demanar ajuda no és una debilitat. Oferir-la és responsabilitat de tothom." },

  { nom: "Aina",    etapa: "CFGS",   frase: "Vull poder tornar a casa sola, a l'hora que sigui, sense mirar enrere." },
  { nom: "Pau",     etapa: "CFGS",   frase: "Callar davant d'una agressió també és prendre partit." },
  { nom: "Martina", etapa: "CFGS",   frase: "Si algú et diu què has de vestir o amb qui has de parlar, això no és amor: és control." },
  { nom: "Laia",    etapa: "CFGS",   frase: "Cada parell de sabates buit és una conversa que ja no podrà tenir lloc." },
  { nom: "Marc",    etapa: "CFGS",   frase: "No és un problema de les dones, és un problema de tota la societat." },
  { nom: "Núria",   etapa: "CFGS",   frase: "Educar en igualtat és la millor manera de prevenir." },
  { nom: "Arnau",   etapa: "CFGS",   frase: "Quan veig una amiga angoixada, ja no miro cap a una altra banda." },
  { nom: "Júlia",   etapa: "CFGS",   frase: "Parlar-ne no és exagerar. És el primer pas per canviar-ho." },
  { nom: "Carla",   etapa: "CFGS",   frase: "Ningú hauria de caminar amb por pel seu propi carrer." },

  { nom: "Biel",    etapa: "MÀSTER", frase: "Els homes també hem de fer-nos responsables de canviar aquesta realitat." },
  { nom: "Mar",     etapa: "MÀSTER", frase: "Estimar no fa mal. Si fa mal, no és estimar." },

  { nom: "Jordi",   etapa: "PERSONAL DEL CENTRE", frase: "He après que escoltar sense jutjar pot canviar el rumb d'una vida." },
  { nom: "Oriol",   etapa: "PERSONAL DEL CENTRE", frase: "El respecte no es demana: es practica cada dia, també a les xarxes." },
  { nom: "Sara",    etapa: "PERSONAL DEL CENTRE", frase: "Aquestes sabates no caminaran més, però nosaltres sí que podem caminar cap a la igualtat." }
];


// ---------------------------------------------------------------------
// Nivell 2: Google Sheets publicat com a CSV (el que fem servir)
//
// El camí és: Google Forms → pestanya de respostes → pestanya «Publicades» →
// CSV públic → aquesta pàgina.
//
// A «Publicades» hi ha una fórmula FILTER que només deixa passar les files amb
// «SI» a la columna Publicar (així moderem) i, de passada, es queda només amb el
// nom i la inicial del cognom (per privacitat). El CSV públic té només tres
// columnes: Nom, Etapa i Frase. Les dades privades no hi surten mai.
//
// La funció és async perquè llegir un fitxer per xarxa tarda, i app.js fa
// «await obtenirFrases()»: espera la resposta sense bloquejar la pàgina.
// ---------------------------------------------------------------------

// Converteix un text CSV en una llista de files.
// El més fàcil seria fer text.split(","), però no serveix: una frase pot tenir
// comes (o fins i tot salts de línia) entre cometes. Per això recorrem el text
// caràcter a caràcter i recordem si som dins de cometes o no.
function analitzarCsv(text) {
  const files = [];
  let fila = [];
  let camp = "";
  let entreCometes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (entreCometes) {
      if (c === '"' && text[i + 1] === '"') { camp += '"'; i++; } // dues cometes seguides són una cometa de veritat
      else if (c === '"') entreCometes = false;
      else camp += c;
    } else if (c === '"') {
      entreCometes = true;
    } else if (c === ",") {
      fila.push(camp); camp = "";
    } else if (c === "\n") {
      fila.push(camp); files.push(fila); fila = []; camp = "";
    } else if (c !== "\r") {
      camp += c;
    }
  }
  if (camp !== "" || fila.length > 0) { fila.push(camp); files.push(fila); }
  return files;
}

const CLAU_FRASES = "frases-sabates";   // la clau de localStorage on guardem la còpia de seguretat

async function obtenirFrases() {
  // Sense URL configurada fem servir les dades d'exemple (va bé per provar en local)
  if (!CONFIG.urlCsv) return FRASES_EXEMPLE;

  // cache: "no-store" vol dir que no fem servir cap còpia que tingui el navegador.
  // Volem el full tal com està ara; sense això, el refresc podria tornar a llegir dades velles.
  try {
    const resposta = await fetch(CONFIG.urlCsv, { cache: "no-store" });
    if (!resposta.ok) throw new Error("No s'ha pogut llegir el full (" + resposta.status + ")");
    const frases = convertirCsv(await resposta.text());

    // Per a la PWA guardem al navegador les últimes frases que han anat bé.
    // El try/catch és perquè localStorage pot estar bloquejat (mode privat) i no
    // ha de trencar res.
    try { localStorage.setItem(CLAU_FRASES, JSON.stringify(frases)); } catch (error) { /* no passa res */ }
    return frases;
  } catch (error) {
    // Sense connexió (o amb Google caigut) mostrem les últimes frases que vam poder
    // llegir. Així l'app instal·lada no s'obre buida si el mòbil no té dades.
    try {
      const guardades = JSON.parse(localStorage.getItem(CLAU_FRASES) || "null");
      if (Array.isArray(guardades) && guardades.length) return guardades;
    } catch (errorLectura) { /* la còpia no es pot llegir: seguim amb l'error original */ }
    throw error;                       // sense còpia, app.js ensenya el seu missatge d'error
  }
}

// Converteix el text CSV en una llista d'objectes {nom, etapa, frase}.
function convertirCsv(text) {
  const files = analitzarCsv(text);
  const capcalera = files.shift().map((titol) => titol.trim().toLowerCase());

  // Busquem cada columna pel nom de la capçalera i no per la posició. Així, si
  // algú afegeix o canvia de lloc una columna del full, la web no es trenca.
  const colNom = capcalera.indexOf("nom");
  const colEtapa = capcalera.indexOf("etapa");
  const colFrase = capcalera.indexOf("frase");
  if (colNom < 0 || colEtapa < 0 || colFrase < 0) {
    throw new Error("Falten columnes al full: calen Nom, Etapa i Frase");
  }

  return files.map((fila) => ({
    nom: (fila[colNom] || "").trim(),
    // toUpperCase és una precaució extra per si arriba «cfgs » o «Màster»
    // (la llista ETAPES va en majúscules)
    etapa: (fila[colEtapa] || "").trim().toUpperCase(),
    frase: (fila[colFrase] || "").trim()
  }));
}

// Per desenvolupar: si vols tornar a les dades d'exemple, posa CONFIG.urlCsv = "".
// El bloc FRASES_EXEMPLE de dalt segueix aquí.


// ---------------------------------------------------------------------
// Nivell 3: una API pròpia (només és un esbós)
//
// Al navegador, la funció gairebé no canvia:
//
//   async function obtenirFrases() {
//     const resposta = await fetch("/api/frases");
//     if (!resposta.ok) throw new Error("Error " + resposta.status);
//     return resposta.json();
//   }
//
// I al servidor (Node + Express + better-sqlite3) tindríem això:
//
//   -- La base de dades també vigila l'etapa: no hi entra res que no sigui d'aquesta llista
//   CREATE TABLE frases (
//     id INTEGER PRIMARY KEY,
//     nom TEXT NOT NULL,
//     etapa TEXT NOT NULL CHECK (etapa IN ('PFI','CFGM','CFGS','MÀSTER','PERSONAL DEL CENTRE','VISITANTS / VISITORS')),
//     frase TEXT NOT NULL,
//     aprovada INTEGER NOT NULL DEFAULT 0
//   );
//
//   app.get("/api/frases", (req, res) => {
//     const files = db.prepare("SELECT nom, etapa, frase FROM frases WHERE aprovada = 1").all();
//     res.json(files);
//   });
//
//   app.post("/api/frases", (req, res) => {
//     // 1) comprovar que hi ha nom, etapa i frase, i que no són massa llargs
//     // 2) desar-la amb aprovada = 0, perquè algú del professorat l'aprovi
//     // 3) respondre amb un 201
//   });
//
// Amb aquest nivell s'aprèn a validar al servidor (mai no ens podem refiar del
// navegador), a posar restriccions a la base de dades, a moderar, a fer SQL
// amb paràmetres i a desplegar.
