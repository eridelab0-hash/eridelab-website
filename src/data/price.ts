// Price text, shared by the pages (build time) and the basket (browser).
import type { Lang } from '../i18n';

/** "1 899 TND" style price, or null when the price is on request. */
export function formatPrice(price: number | null, lang: Lang): string | null {
  if (price === null) return null;
  const n = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-FR', { maximumFractionDigits: 3 }).format(price);
  return lang === 'ar' ? `${n} د.ت` : `${n} TND`;
}
