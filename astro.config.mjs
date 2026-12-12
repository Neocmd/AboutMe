// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // URL pubblico del sito: da qui Astro costruisce URL canonici,
  // sitemap e link Open Graph. Cambialo solo qui se il dominio cambia.
  site: 'https://matteociancola.dev',

  // Sito completamente statico: la build produce solo HTML, CSS e asset
  // in dist/, senza server. È anche il default, ma lo esplicitiamo.
  output: 'static',

  // Ogni pagina è una cartella con index.html (es. /en/), quindi gli URL
  // finiscono sempre con "/". Cloudflare Pages fa lo stesso: così URL
  // canonici, sitemap e link interni coincidono con quelli serviti.
  trailingSlash: 'always',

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
});
