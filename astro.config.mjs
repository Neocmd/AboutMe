// @ts-check
import { defineConfig } from 'astro/config';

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
});
