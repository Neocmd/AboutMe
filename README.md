# Matteo Ciancola — sito personale

Il sito con cui mi presento a chi ha un'impresa e vuole un sito semplice, che dia risalto al suo marchio. Si apre con una lastra di vetro scuro rotta in schegge, che si inclina verso il puntatore. Sopra ci sono il messaggio e i lavori che ho svolto; un clic la manda in pezzi e mostra che cosa metto in un sito. Scorrendo, sotto ci sono tre siti da provare, di attività inventate. In **italiano** (`/`) e **inglese** (`/en/`).

Online su **https://matteociancola.dev**.

- **Astro 7** con output completamente statico: niente backend
- **Vetro in WebGL** con [three.js](https://threejs.org/), ospitato sul sito stesso: i visitatori non contattano servizi esterni
- **CSS semplice** con variabili
- **Accessibile**: HTML semantico, testo vero che si seleziona, navigazione da tastiera; senza JavaScript, senza WebGL o con le animazioni ridotte la pagina resta ferma, ed è completa
- **SEO**: title e description per lingua, `hreflang`, Open Graph, dati strutturati, sitemap, `robots.txt`
- **Cloudflare Workers** (Static Assets) con deploy automatico a ogni push su GitHub

La pagina pesa circa 190 KB compressa: 7 KB di HTML e CSS, 137 KB di vetro e 48 KB di carattere, più circa 10 KB per le statistiche di Cloudflare se sono attive (vedi le note tecniche). Chi vede la pagina ferma non scarica il vetro. Le immagini dei tre siti da provare si aggiungono a parte: da 65 a 150 KB in tutto, secondo lo schermo.

---

## Requisiti

- **Node.js 24**. La versione esatta è in [`.node-version`](.node-version) (24.24.0), la stessa usata da Cloudflare per la build. Gestori come [fnm](https://github.com/Schniz/fnm) la leggono da soli; altrimenti installala da [nodejs.org](https://nodejs.org/).
- **npm**, incluso in Node.js.

## Sviluppo locale

Installa le dipendenze, esattamente le versioni del `package-lock.json`:

```bash
npm ci
```

Avvia il server di sviluppo su http://localhost:4321, che si ricarica a ogni modifica:

```bash
npm run dev
```

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo con ricarica automatica |
| `npm run check` | Controllo dei tipi: segnala campi mancanti o sbagliati nei dati |
| `npm run build` | Controllo dei tipi + build statica nella cartella `dist/` |
| `npm run preview` | Serve la build di `dist/` per provarla in locale |
| `npm run preview:cloudflare` | Build + anteprima con il runtime di Cloudflare su http://localhost:8787 (header, pagina 404, redirect come in produzione) |

> In locale la versione inglese si apre su `/en/`, con la barra finale. In produzione `/en` reindirizza da solo a `/en/`.

## Struttura del progetto

```
├── public/                  copiati così come sono nella build
│   ├── _headers             header HTTP (cache e sicurezza) applicati da Cloudflare
│   ├── demo/                i tre siti da provare, già costruiti: non si modificano qui
│   ├── favicon.svg          icona del sito, più favicon.ico e apple-touch-icon.png
│   └── og-image.png         anteprima per i social (1200×630), più og-image-en.png per l'inglese
├── src/
│   ├── data/                ← I CONTENUTI: per aggiornare il sito modifichi qui
│   │   ├── site.ts          il messaggio, il pulsante, le cinque parole, l'email già iniziata, i contatti
│   │   ├── jobs.ts          i quattro lavori svolti
│   │   └── demos.ts         i tre siti da provare: testi, immagini, link
│   ├── assets/demos/        le immagini dei tre siti; la build le rimpicciolisce da sola
│   ├── i18n/
│   │   ├── ui.ts            testi dell'interfaccia (etichette, pagina 404) in IT/EN
│   │   └── utils.ts         funzioni di supporto (traduzioni, URL per lingua, email)
│   ├── components/
│   │   ├── HomePage.astro   la pagina: mette insieme tutto il resto
│   │   ├── Header.astro     la barra in alto, con il segno di Mark.astro
│   │   ├── Hero.astro       il messaggio e i due pulsanti
│   │   ├── Jobs.astro       i lavori, uno per scheggia
│   │   ├── Foot.astro       il fondo: email, nome, altra lingua
│   │   ├── Words.astro      la seconda vista, "in cinque parole"
│   │   └── Demos.astro      in fondo: i tre siti da provare
│   ├── scripts/glass/       il vetro: lo scarica solo chi può vederlo
│   │   ├── index.ts         la scena, il puntatore, i passaggi tra le due viste
│   │   ├── cuts.ts          dove passano i tagli, e come evitano i testi
│   │   ├── piece.ts         il materiale e le schegge
│   │   ├── sheet.ts         la stampa dei testi sul vetro
│   │   └── geometry.ts      i conti
│   ├── layouts/
│   │   └── BaseLayout.astro <html>, <head> con meta tag SEO e Open Graph
│   ├── pages/               ogni file è un URL
│   │   ├── index.astro      home italiana  →  /
│   │   ├── en/index.astro   home inglese   →  /en/
│   │   ├── 404.astro        pagina 404 bilingue
│   │   └── robots.txt.ts    robots.txt generato dal dominio
│   └── styles/
│       ├── global.css       colori, base, stampa
│       ├── home.css         i testi, i siti da provare e la pagina ferma
│       └── glass.css        cosa cambia quando c'è il vetro
├── astro.config.mjs         dominio, lingue, font, sitemap
├── wrangler.jsonc           configurazione di Cloudflare Workers
└── .node-version            versione di Node.js
```

## Aggiornare i contenuti

I testi stanno nei file di `src/data/`: i componenti non vanno toccati.

| Cosa vuoi cambiare | File |
|---|---|
| Messaggio, pulsante, cinque parole, email già iniziata, contatti | `src/data/site.ts` |
| Lavori svolti | `src/data/jobs.ts` |
| Siti da provare | `src/data/demos.ts`, immagini in `src/assets/demos/` (2080×1224) |
| Etichette, pagina 404 | `src/i18n/ui.ts` |
| Colori | le variabili in cima a `src/styles/global.css`. Nel vetro sono scritti a mano in `src/scripts/glass/`: sfondo e luce in `index.ts`, lastra in `piece.ts`, testi in `sheet.ts`. Le schegge della pagina ferma sono in `home.css`, `Hero.astro` e `404.astro`, la barra del browser sul telefono in `BaseLayout.astro` |
| Immagini per i social, icone | `public/` (stessi nomi e dimensioni). Le due anteprime social mostrano la domanda e il titolo: se li cambi, vanno rifatte |

Regole utili:

- **Ogni testo ha due lingue**: `{ it: '…', en: '…' }`. Se ne manca una, `npm run build` si ferma con un errore che indica file e riga. Una traduzione dimenticata non arriva mai online.
- **I testi devono stare sulle schegge.** I tagli si spostano da soli per non passare sopra le scritte piccole; se non basta, la pagina passa alle schegge in colonna, che si scorrono. Con frasi molto più lunghe di quelle di adesso succede anche sul computer: dopo una modifica guarda la pagina a 1280×720, in tutte e due le lingue.
- **I lavori sono quattro**, uno per scheggia. Per cambiarne il numero vanno ridisegnati i tagli in `src/scripts/glass/cuts.ts`.
- **I siti da provare sono di attività inventate**, e la pagina lo dice due volte: nella frase sotto il titolo e su ogni scheda. Come si aggiornano è spiegato sotto.

### Aggiornare i siti da provare

I tre siti sono progetti a parte: `demo-forno`, `demo-ristrutturazioni` e `demo-salone`, nella stessa cartella che contiene questo repository. Qui c'è solo la loro build, in `public/demo/<nome>/`, e Cloudflare la pubblica così com'è. Dopo una modifica, per esempio al forno:

1. In `demo-forno` esegui `npm run build`.
2. Svuota `public/demo/forno/` e copiaci dentro il contenuto di `demo-forno/dist/`. Svuotarla serve a non lasciare i file vecchi, che hanno un altro nome.
3. Se è cambiato l'inizio della pagina, rifai l'immagine in `src/assets/demos/forno.png`.

Per vederli dentro il sito servono `npm run build` e `npm run preview`: con `npm run dev` i loro indirizzi rispondono 404, perché il server di sviluppo di Astro non apre gli `index.html` dentro `public/`.

Prima di fare commit, verifica che tutto compili:

```bash
npm run build
```

## Flusso di lavoro Git (GitFlow)

| Branch | Ruolo | Su Cloudflare |
|---|---|---|
| `main` | Solo ciò che è in produzione | Deploy di produzione a ogni push |
| `develop` | Integrazione delle modifiche | Anteprima su un indirizzo `*.workers.dev` |
| `feature/<nome>` | Una modifica alla volta, parte da `develop` | Anteprima propria |
| `release/<versione>` | Preparazione di una versione, da `develop` verso `main` | Anteprima propria |
| `hotfix/<nome>` | Correzione urgente, parte da `main` | Anteprima propria |

Nuova modifica:

```bash
git switch develop
git pull
git switch -c feature/nuova-modifica
# … modifiche e commit …
git push -u origin feature/nuova-modifica
```

Poi apri una pull request verso `develop` e uniscila con **Create a merge commit**, l'equivalente del `--no-ff` di GitFlow.

Pubblicazione di una nuova versione (esempio `1.1.0`). Il tag è il numero di versione senza `v`, uguale a `version` in `package.json`, come `1.0.0` e `1.0.1`:

```bash
git switch develop
git pull
git switch -c release/1.1.0
# aggiorna "version" in package.json, poi commit
git switch main
git merge --no-ff release/1.1.0
git tag -a 1.1.0 -m "Versione 1.1.0"
git push origin main 1.1.0         # ← parte il deploy di produzione
git switch develop
git merge --no-ff release/1.1.0
git push origin develop
git branch -d release/1.1.0
```

In alternativa, dal sito di GitHub:
1. Pubblica il branch `release/1.1.0` e apri una pull request verso `main`.
2. Uniscila con **Create a merge commit**.
3. Crea il tag da **Releases** → **Draft a new release**: tag `1.1.0`, target `main`.
4. Riporta la release in `develop` con `git merge --no-ff release/1.1.0`.

## Pubblicazione su Cloudflare Workers

Il sito è statico: Cloudflare esegue `npm run build` e pubblica la cartella `dist/` come [Static Assets](https://developers.cloudflare.com/workers/static-assets/) di un Worker, senza codice lato server. Il deploy automatico da GitHub è gestito da [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/).

> **Prima di collegare il repository**, `main` deve contenere il sito con il file `wrangler.jsonc`, quindi almeno la release 1.0.0. Se Cloudflare non trova `wrangler.jsonc`, prova a configurare il progetto da solo e apre una pull request con modifiche che qui non servono.

### 1. Collegare il repository (una volta sola)

1. Nella dashboard di Cloudflare apri [**Workers & Pages**](https://dash.cloudflare.com/?to=/:account/workers-and-pages) → **Create application**.
2. Scegli **GitHub**, autorizza l'accesso se richiesto e seleziona il repository **AboutMe**.
3. Configura il progetto:

   | Campo | Valore |
   |---|---|
   | Project name | `aboutme` (deve coincidere con `name` in `wrangler.jsonc`, altrimenti la build fallisce) |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` (predefinito) |
   | Preview command | `npx wrangler preview` (predefinito) |
   | Root directory | vuoto |

   La versione di Node.js non va impostata: Cloudflare la legge da `.node-version`.

4. Seleziona **Save and Deploy**. Al termine il sito è online sul dominio collegato al passo 3. Senza dominio, serve `"workers_dev": true` in `wrangler.jsonc` per vederlo su `https://aboutme.<tuo-sottodominio>.workers.dev`.
5. In **Settings** → **Build** → **Branch control** verifica che il branch di produzione sia **`main`** e che **Enable Preview Builds** sia attivo.

Da qui in poi:

- **ogni push su `main`** aggiorna il sito in produzione;
- **ogni push su un altro branch** (`develop`, `feature/*`, …) crea o aggiorna un'**anteprima** con un suo indirizzo `*.workers.dev`. L'indirizzo compare nei log della build e nei commenti delle pull request su GitHub. Le anteprime hanno l'header `X-Robots-Tag: noindex`, quindi Google non le indicizza.

### 2. Registrare il dominio

Prima di iniziare, verifica l'email del tuo account Cloudflare: senza un'email verificata non si possono registrare domini.

1. Nella dashboard apri la pagina [**Register domains**](https://dash.cloudflare.com/?to=/:account/registrar/register).
2. Cerca `matteociancola.dev`, seleziona **Purchase** e scegli la durata. Il rinnovo automatico è attivo di default.
3. Inserisci i dati di contatto, solo con caratteri ASCII (per esempio "Citta" invece di "Città"), poi il pagamento, e seleziona **Complete purchase**.

Cloudflare Registrar vende i domini a prezzo di costo, anche al rinnovo, e usa già i nameserver di Cloudflare: non c'è DNS da configurare a mano. I dati di contatto sono obbligatori, ma Cloudflare li oscura nel WHOIS pubblico quando il registro lo permette. I domini `.dev` funzionano solo in HTTPS, e il certificato lo crea Cloudflare in automatico.

**DNSSEC (consigliato).** Aggiunge una firma ai record DNS, così nessuno può falsificare l'indirizzo del sito.

1. Apri [**Manage Domains**](https://dash.cloudflare.com/?to=/:account/registrar/domains) e seleziona **Manage** su `matteociancola.dev`.
2. Vai in **Configuration** → **Enable DNSSEC**.

In alternativa: **DNS** → **Settings** → **Enable DNSSEC**. La finestra che si apre mostra i valori del record DS: per un dominio registrato su Cloudflare non vanno copiati da nessuna parte, li invia Cloudflare.

Cloudflare firma subito la zona e invia da solo il record DS al registro: possono servire uno o due giorni. Quando ha finito, in **DNS** → **Settings** la sezione DNSSEC risulta attiva.

### 3. Collegare il dominio al sito

1. **Workers & Pages** → **aboutme** → **Settings** → **Domains & Routes** → **Add** → **Custom Domain**.
2. Inserisci `matteociancola.dev` e seleziona **Add Custom Domain**. Cloudflare crea il record DNS e il certificato.

In `wrangler.jsonc` c'è `"workers_dev": false`, quindi il sito di produzione risponde solo sul tuo dominio e non anche su `*.workers.dev`. Le anteprime dei branch continuano a funzionare, perché dipendono da `"preview_urls"`. **Non aggiungere `routes` a `wrangler.jsonc`**: il dominio è gestito dalla dashboard, e con `routes` nel file Wrangler lo sovrascriverebbe a ogni deploy.

**Facoltativo: `www`.** Per reindirizzare `www.matteociancola.dev` al dominio principale, vai in **Rules** → **Overview** → **Create rule** → **Redirect Rule**. Puoi partire dal modello per il redirect da WWW al dominio principale, oppure impostare a mano:

- *Request URL*: `https://www.*`
- *Target URL*: `https://${1}`
- *Status code*: `301`
- *Preserve query string*: attivo

Se la dashboard propone di creare un record DNS con proxy per `www`, accetta.

### 4. Dopo la pubblicazione

- **Dominio nel codice**: `site` in `astro.config.mjs` vale `https://matteociancola.dev`. Da qui vengono URL canonici, sitemap, `robots.txt` e Open Graph. Se usi un dominio diverso, cambialo solo lì.
- **Google Search Console**: aggiungi il dominio e invia la sitemap `https://matteociancola.dev/sitemap-index.xml`.
- **Anteprima social**: incolla l'URL nel [Post Inspector di LinkedIn](https://www.linkedin.com/post-inspector/) per vedere e aggiornare l'anteprima.

## Note tecniche

- **Il vetro**: la scena 3D disegna le schegge e i testi; gli stessi testi restano nel DOM, trasparenti e sovrapposti al disegno, così si selezionano, si leggono con un lettore di schermo e si premono. Sugli schermi larghi la lastra sta in una schermata, su telefoni e tablet le schegge si mettono in colonna. La tela resta ferma e la lastra segue lo scorrimento; quando è uscita dallo schermo il disegno si ferma. La seconda vista ha un suo indirizzo (`#parole`, `#words` in inglese), quindi il tasto Indietro del browser la chiude. Anche i siti da provare ne hanno uno, `#demo`.
- **La pagina ferma**: l'HTML pubblicato è già completo. Il vetro parte sopra solo se il browser ha WebGL 2 e il visitatore non ha chiesto meno animazioni. Se non arriva entro tre secondi, o se la scheda grafica smette di rispondere, resta la pagina ferma. Lo stesso succede in stampa.
- **three.js** è fissato alla versione 0.169: `piece.ts` modifica gli shader di quella versione. Se lo aggiorni, controlla che il vetro si veda come prima.
- **Font**: Inter viene dal pacchetto npm `@fontsource-variable/inter` ed è pubblicato in `/_astro/fonts/`, quindi i visitatori non contattano servizi esterni.
- **Header HTTP** (`public/_headers`): gli asset con hash in `/_astro/` restano in cache per un anno, compresi quelli dei siti da provare, che hanno anche `X-Robots-Tag: noindex` perché le attività sono inventate. Su tutte le risposte ci sono header di sicurezza: `nosniff`, `Referrer-Policy`, `Permissions-Policy` e una CSP che impedisce di incorporare il sito in altre pagine. La CSP non limita script e stili, perché alcuni sono inline, e resta compatibile con le funzioni di Cloudflare.
- **Web Analytics**: sui domini gestiti da Cloudflare le statistiche sono attive di default. Cloudflare inserisce nelle pagine uno script di circa 10 KB che non usa cookie e non raccoglie dati personali. I dati si vedono nella pagina [**Web Analytics**](https://dash.cloudflare.com/?to=/:account/web-analytics) della dashboard, dove con **Manage site** puoi disattivarle (**Disable**) o escludere i visitatori europei (**Enable, excluding visitor data in the EU**).
- **Email**: se nella zona del dominio è attiva *Email Address Obfuscation* (Scrape Shield), Cloudflare può sostituire l'indirizzo con un link che si rivela con un piccolo script. È una protezione dallo spam e funziona con la CSP del sito; se non la vuoi, si disattiva in **Security** → **Settings** della zona.
- **Script di installazione npm**: in `package.json`, `allowScripts` impedisce a npm di eseguire gli script di installazione di `esbuild` e `workerd`. Non servono, perché i loro binari arrivano già come dipendenze opzionali.
- **Wrangler** è la CLI di Cloudflare per Workers ed è inclusa come dipendenza di sviluppo: Workers Builds usa quella versione. Per un deploy manuale dal tuo computer (di solito non serve) usa `npx wrangler login` e poi `npm run build && npx wrangler deploy`.

## Crediti

- [three.js](https://threejs.org/), licenza MIT
- Font [Inter](https://rsms.me/inter/), [SIL Open Font License](https://openfontlicense.org/), tramite [Fontsource](https://fontsource.org/fonts/inter)
