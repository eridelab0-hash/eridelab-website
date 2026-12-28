import fr from './fr.json';
import ar from './ar.json';
import en from './en.json';
import { site } from '../site.config';

export const languages = { fr: 'Français', ar: 'عربي', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'fr';

const dictionaries: Record<Lang, Record<string, string>> = { fr, ar, en };

/** Translated text for a key. Falls back to French, then to the key itself. */
export function t(lang: Lang, key: string): string {
  return dictionaries[lang][key] ?? dictionaries[defaultLang][key] ?? key;
}

export const dir = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

/**
 * Page slugs per language. Add a line here when a new page is created.
 * French is served at the root, the others under /ar/ and /en/.
 */
export const routes = {
  home: { fr: '', ar: '', en: '' },
  services: { fr: 'services', ar: 'services', en: 'services' },
  shop: { fr: 'boutique', ar: 'shop', en: 'shop' },
  batteries: { fr: 'batteries-sur-mesure', ar: 'custom-batteries', en: 'custom-battery-packs' },
  about: { fr: 'a-propos', ar: 'about', en: 'about' },
  contact: { fr: 'contact', ar: 'contact', en: 'contact' },
  cart: { fr: 'panier', ar: 'basket', en: 'basket' },
} satisfies Record<string, Record<Lang, string>>;
export type RouteKey = keyof typeof routes;

export function pathFor(route: RouteKey, lang: Lang): string {
  const slug = routes[route][lang];
  const prefix = lang === defaultLang ? '' : `/${lang}`;
  return `${prefix}/${slug ? slug + '/' : ''}`;
}

/** URL of a product page, e.g. /boutique/segway-max-g30/ or /ar/shop/segway-max-g30/ */
export function productPath(id: string, lang: Lang): string {
  return `${pathFor('shop', lang)}${id}/`;
}

/** wa.me link with a pre-filled message. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
