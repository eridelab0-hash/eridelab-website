// Product catalogue. Read once at build time.
// Source: the Google Sheet CSV link in site.config.ts if set, otherwise src/data/products.csv.
import fs from 'node:fs';
import path from 'node:path';
import { site } from '../site.config';
import type { Lang } from '../i18n';

export type Stock = 'in_stock' | 'low' | 'on_order' | 'out';
export interface Product {
  id: string;
  category: string;
  brand: string;
  name: Record<Lang, string>;
  short: Record<Lang, string>;
  price: number | null; // TND, null = price on request
  stock: Stock;
  photo: string | null;
  featured: boolean;
}

/** Minimal CSV parser (handles quotes, commas and line breaks inside quotes). */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows.filter((r) => r.some((v) => v.trim() !== ''));
  const keys = header.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

const stocks: Stock[] = ['in_stock', 'low', 'on_order', 'out'];

function toProduct(r: Record<string, string>): Product | null {
  if (!r.id || !r.name_fr) return null;
  const price = Number(String(r.price_tnd).replace(/\s/g, '').replace(',', '.'));
  const pick = (base: string): Record<Lang, string> => ({
    fr: r[`${base}_fr`] || '',
    ar: r[`${base}_ar`] || r[`${base}_fr`] || '',
    en: r[`${base}_en`] || r[`${base}_fr`] || '',
  });
  return {
    id: r.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    category: (r.category || 'accessory').toLowerCase(),
    brand: r.brand || '',
    name: pick('name'),
    short: pick('short'),
    price: r.price_tnd && Number.isFinite(price) && price > 0 ? price : null,
    stock: stocks.includes(r.stock as Stock) ? (r.stock as Stock) : 'on_order',
    photo: r.photo || null,
    featured: ['yes', 'oui', '1', 'true', 'x'].includes((r.featured || '').toLowerCase()),
  };
}

let cache: Product[] | null = null;

export async function getProducts(): Promise<Product[]> {
  if (cache) return cache;
  let text: string;
  if (site.productsCsvUrl) {
    const res = await fetch(site.productsCsvUrl);
    if (!res.ok) throw new Error(`Could not download the product sheet (${res.status})`);
    text = await res.text();
  } else {
    text = fs.readFileSync(path.join(process.cwd(), 'src/data/products.csv'), 'utf8');
  }
  cache = parseCsv(text).map(toProduct).filter((p): p is Product => p !== null);
  return cache;
}

/** "1 899 TND" style price, or null when the price is on request. */
export function formatPrice(price: number | null, lang: Lang): string | null {
  if (price === null) return null;
  const n = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-FR', { maximumFractionDigits: 3 }).format(price);
  return lang === 'ar' ? `${n} د.ت` : `${n} TND`;
}
