// /sitemap.xml – every page in every language, with hreflang links. Built automatically.
import type { APIRoute } from 'astro';
import { type Lang, type RouteKey, routes, languages, pathFor, productPath } from '../i18n';
import { getProducts } from '../data/products';

export const GET: APIRoute = async ({ site }) => {
  const langs = Object.keys(languages) as Lang[];
  const groups: Record<Lang, string>[] = [
    ...(Object.keys(routes) as RouteKey[]).filter((r) => r !== 'cart').map((r) => Object.fromEntries(langs.map((l) => [l, pathFor(r, l)])) as Record<Lang, string>),
    ...(await getProducts()).map((p) => Object.fromEntries(langs.map((l) => [l, productPath(p.id, l)])) as Record<Lang, string>),
  ];
  const abs = (p: string) => new URL(p, site).href;
  const urls = groups.flatMap((g) => langs.map((l) => `  <url>
    <loc>${abs(g[l])}</loc>
${langs.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${abs(g[a])}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(g.fr)}"/>
  </url>`));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
