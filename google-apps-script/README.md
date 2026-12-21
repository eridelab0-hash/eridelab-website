# Quote forms backend (Google Apps Script)

The website forms send requests to a small Google Apps Script that runs in the eridelab0@gmail.com Google account.
For each request it adds a row in the sheet **"E-Ride Lab – Demandes du site"** (tab "Demandes"),
saves the photo in the Drive folder **"E-Ride Lab – Photos des demandes"**, and sends an e-mail to eridelab0@gmail.com.
Free: Gmail allows 100 e-mails a day from scripts.

## Set up or update
1. Open the sheet > Extensions > Apps Script. Replace the code with `Code.gs` from this folder. Save.
2. Choose `setup` in the toolbar and click Run. Google asks for permission (Sheets, Drive, send e-mail): allow it with the eridelab0 account.
3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
4. Copy the Web app URL (ends with `/exec`) into `formsUrl` in `src/site.config.ts`.

After changing the code later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy. The URL stays the same.

## Statut column
Use it to follow each request: Nouveau, En cours, Devis envoyé, Terminé.
If `formsUrl` is empty, the forms open WhatsApp with the filled-in summary instead.
