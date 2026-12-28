# E-Ride Lab website

Static website for E-Ride Lab (Tunis) in French, Arabic (right-to-left) and English, built with [Astro](https://astro.build).

## Where things live

| What | File |
| --- | --- |
| Phone, WhatsApp, email, social links, address | `src/site.config.ts` |
| All page text, per language | `src/i18n/fr.json`, `src/i18n/ar.json`, `src/i18n/en.json` |
| Page URLs per language | `routes` in `src/i18n/index.ts` |
| Pages | `src/pages/` (French), `src/pages/ar/`, `src/pages/en/` |
| Images, logo | `public/` |
| Photo at the top of the home page | `src/assets/home-hero.jpg` (its description is `home.hero.alt` in the language files) |

To change a sentence, edit the same key in the three language files. If a key is missing in Arabic or English, the French text is shown.

## Edit text yourself (no installation needed)

All the words on the site live in three files: `src/i18n/fr.json` (French), `src/i18n/ar.json` (Arabic) and `src/i18n/en.json` (English). Each line is `"key": "text"`. Only change the text on the right, between the quotes.

1. Open the file on GitHub, for example https://github.com/eridelab0-hash/eridelab-website/blob/main/src/i18n/fr.json
2. Click the pencil icon (Edit this file).
3. Use Ctrl+F to find the sentence you want to change, and edit the text between the quotes.
4. Click **Commit changes…**, then **Commit changes** again.
5. Cloudflare rebuilds the site. The change is live in about a minute.

Rules that keep the site working:

- Keep the quotes `"` around the text and the comma `,` at the end of the line.
- To use a quote inside a sentence, write `\"` or use « » instead.
- Do the same change in the other two language files, using the same key.
- Don't rename the keys on the left.

If something breaks, Cloudflare keeps the previous version online, and GitHub's history lets you undo the change.

Home page keys, from top to bottom: `home.eyebrow`, `home.headline`, `home.sub`, `home.trust.1`–`4`, `home.scooters.*`, `home.services.*` and `svc.*`, `home.delivery.*` and `delivery.*`, `home.why.*` and `why.*`, `home.steps.*` and `step.*`, `home.visit.*`, `home.final.*`. The pre-filled WhatsApp messages are the `wa.*` keys. The browser tab title and the Google description are `meta.home.title` and `meta.home.description`.

To reorder or remove a home page section, edit `src/views/Home.astro` (each `<section>` block is one section) or ask Claude.

## Preview on Windows

One-time setup:

1. Install [Node.js LTS](https://nodejs.org) and [Git for Windows](https://git-scm.com/download/win) (default options are fine).
2. Open PowerShell and run:

   ```powershell
   git clone https://github.com/<your-account>/eridelab-website.git
   cd eridelab-website
   npm install
   ```

Each time you want to preview:

```powershell
npm run dev
```

Open http://localhost:4321 in your browser. Changes you save appear immediately. To see it on your phone (same Wi-Fi), open the "Network" address that the command prints. Press `Ctrl+C` to stop.

`npm run build` creates the final site in `dist/`. Cloudflare Pages runs this automatically on every change pushed to GitHub.

## Basket and orders

Visitors add products to a basket (`/panier/`, `/ar/basket/`, `/en/basket/`), then order on WhatsApp or directly on the site. No account, no online payment.

- The basket is kept in the visitor's own browser (`src/scripts/cart.ts`). Names and prices always come from the product sheet.
- Products without a price show "Prix sur demande" and are left out of the total. Products marked `out` can't be added.
- Every order goes to the "Demandes" sheet and by e-mail, through the same script as the quote forms, as "Commande WhatsApp" or "Commande sur le site". Orders placed on the site arrive only there, so check the sheet or the e-mails. If `formsUrl` is empty, only the WhatsApp button is shown.
- Delivery price: 5 TND under 100 TND of products, free from 100 TND, no fee for pickup. Change `deliveryFee` and `freeDeliveryFrom` in `src/site.config.ts`. When a product without a price could bring the order to the free amount, delivery shows "À confirmer".
- Text: the `cart.*` keys in the language files.

## Quote requests

Every "Demander un devis" button offers two ways: the form on the site or WhatsApp (`src/components/QuoteActions.astro`). The form is on the Services, Batteries, Shop and Contact pages, and on the page of each product without a price, where the product name is already filled in. Requests go to the "Demandes" sheet and by e-mail. Text: the `cta.quote*` and `form.*` keys.

## Edit products (Google Sheet)

Products come from the Google Sheet **"E-Ride Lab – Produits du site"** in the eridelab0@gmail.com Google Drive.
Edit it like any spreadsheet. Within about an hour the site updates by itself (a GitHub Action copies the
sheet and Cloudflare rebuilds). To update right away: GitHub > Actions > "Sync products from Google Sheet" > Run workflow.

| Column | What to put |
|---|---|
| id | Short unique name, lowercase with dashes (becomes the page address). Don't change it once published. |
| category | scooter, battery, cell, bms, charger, controller, tyre, brake, display, cable, accessory |
| brand | Xiaomi, Segway-Ninebot, KuKirin, Universel… |
| name_fr / name_ar / name_en | Product name. Arabic and English can stay empty (French is used). |
| price_tnd | Number only, e.g. 1899. Empty = "Prix sur demande". |
| stock | in_stock / low / on_order / out (French also works: en stock, stock faible, sur commande, rupture) |
| photo | A Google Drive share link (file shared "anyone with the link") or an image URL. Empty = placeholder. |
| short_fr / short_ar / short_en | One-line description. |
| featured | oui = shown on the home page. |

Keep the header row (row 1) exactly as it is. Deleting a row removes the product.
