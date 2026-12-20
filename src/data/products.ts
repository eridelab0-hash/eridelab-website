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
// Words accepted in the "stock" column (French, Arabic and English all work).
const stockAliases: Record<string, Stock> = {
  'en stock': 'in_stock', disponible: 'in_stock', 'متوفر': 'in_stock', 'in stock': 'in_stock',
  'stock faible': 'low', faible: 'low', 'kmiya s8ira': 'low', 'كمية محدودة': 'low', low: 'low',
  'sur commande': 'on_order', commande: 'on_order', 'بالطلب': 'on_order', 'on order': 'on_order',
  rupture: 'out', epuise: 'out', 'épuisé': 'out', 'غير متوفر': 'out', 'out of stock': 'out',
};
function toStock(v: string): Stock {
  const k = (v || '').trim().toLowerCase();
  if (stocks.includes(k as Stock)) return k as Stock;
  return stockAliases[k] ?? 'on_order';
}
/** Accepts a site path (/images/x.webp), any image URL, or a Google Drive share link. */
function toPhoto(v: string): string | null {
  if (!v) return null;
  const m = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000` : v;
}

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
    stock: toStock(r.stock),
    photo: toPhoto(r.photo),
    featured: ['yes', 'oui', '1', 'true', 'x'].includes((r.featured || '').toLowerCase()),
  };
}

let cache: Product[] | null = null;

export async function getProducts(): Promise<Product[]> {
  if (cache) return cache;
  const localFile = () => fs.readFileSync(path.join(process.cwd(), 'src/data/products.csv'), 'utf8');
  let text: string;
  if (site.productsCsvUrl) {
    try {
      const res = await fetch(site.productsCsvUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      text = await res.text();
      if (!text.trim().toLowerCase().startsWith('id,')) throw new Error('not a product CSV');
    } catch (e) {
      // Sheet unreachable: build with the last copy saved in the repo instead of failing.
      console.warn(`[products] Google Sheet not reachable (${(e as Error).message}), using src/data/products.csv`);
      text = localFile();
    }
  } else {
    text = localFile();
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
