// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // URL pubblico del sito: da qui Astro costruisce URL canonici,
  // sitemap e link Open Graph. Cambialo solo qui se il dominio cambia.
  site: 'https://matteociancola.dev',

  // Sito completamente statico: la build produce solo HTML, CSS e asset
  // in dist/, senza server. È anche il default, ma lo esplicitiamo.
  output: 'static',

  // Ogni pagina è una cartella con index.html (es. /en/), quindi gli URL
  // finiscono sempre con "/". Cloudflare fa lo stesso (html_handling in
  // wrangler.jsonc): così URL canonici, sitemap e link interni coincidono
  // con quelli serviti.
  trailingSlash: 'always',

  // Tutto il CSS (pochi KB) va dentro l'HTML: nessuna richiesta in più che
  // blocchi il primo disegno della pagina. Ideale per un sito di una pagina.
  build: {
    inlineStylesheets: 'always',
  },

  // Il vetro (three.js) è un file solo, circa 530 KB, 140 KB compresso: lo scarica
  // dopo la pagina solo chi può vederlo. Il limite evita un avviso a ogni build.
  vite: {
    build: {
      chunkSizeWarningLimit: 600,
    },
  },

  // Italiano alla radice (/), inglese sotto /en/.
  i18n: {
    locales: ['it', 'en'],
    defaultLocale: 'it',
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // Font Inter ospitato sul sito stesso (nessuna richiesta a servizi esterni).
  // Il file viene dal pacchetto npm @fontsource-variable/inter: un unico file
  // "variabile" contiene tutti i pesi (100–900) per l'alfabeto latino.
  // Astro genera @font-face, il preload e un fallback calibrato sulle metriche
  // di Inter, così il testo non "salta" quando il font finisce di caricarsi.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      options: {
        variants: [
          {
            src: ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
  ],

  integrations: [
    // Genera sitemap-index.xml con tutte le pagine (la 404 è esclusa) e,
    // per ognuna, il collegamento alla versione nell'altra lingua.
    sitemap({
      i18n: {
        defaultLocale: 'it',
        locales: { it: 'it', en: 'en' },
      },
    }),
  ],
});
