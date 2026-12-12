import type { APIRoute } from 'astro';

// Genera /robots.txt in fase di build. L'indirizzo della sitemap viene da
// `site` in astro.config.mjs: se cambi dominio, si aggiorna da solo.
export const GET: APIRoute = ({ site }) => {
  const sitemapUrl = new URL('sitemap-index.xml', site);

  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
