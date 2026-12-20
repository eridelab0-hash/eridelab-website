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

To change a sentence, edit the same key in the three language files. If a key is missing in Arabic or English, the French text is shown.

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
