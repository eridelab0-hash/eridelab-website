/**
 * E-Ride Lab – receives the quote forms from the website.
 * Lives in the Google Sheet "E-Ride Lab – Demandes du site" (Extensions > Apps Script).
 * For each request it: saves the photo in Drive, adds a row to the "Demandes" tab, and e-mails the shop.
 * Deployed as a web app: Execute as "Me", Who has access "Anyone".
 */
const NOTIFY_EMAIL = 'eridelab0@gmail.com';
const PHOTO_FOLDER = 'E-Ride Lab – Photos des demandes';
const SHEET_NAME = 'Demandes';
const HEADERS = ['Date', 'Demande', 'Nom', 'Téléphone', 'Ville', 'Modèle', 'Message', 'Photo', 'Langue', 'Page', 'Statut'];
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json({ ok: true }); // spam trap

    const clean = (v, max) => {
      let s = String(v == null ? '' : v).trim().slice(0, max);
      if (/^[=+\-@]/.test(s)) s = "'" + s; // stop formulas being injected into the sheet
      return s;
    };
    const r = {
      type: clean(d.typeLabel || d.type, 80),
      name: clean(d.name, 80),
      phone: clean(d.phone, 40),
      city: clean(d.city, 60),
      model: clean(d.model, 80),
      message: clean(d.message, 2000),
      lang: clean(d.lang, 5),
      page: clean(d.page, 200),
    };
    if (r.phone.replace(/\D/g, '').length < 8 || r.message.length < 3) return json({ ok: false, error: 'missing fields' });

    let photoUrl = '';
    if (d.photo && d.photo.data) {
      const bytes = Utilities.base64Decode(String(d.photo.data));
      if (bytes.length <= MAX_PHOTO_BYTES) {
        const stamp = Utilities.formatDate(new Date(), 'Africa/Tunis', 'yyyy-MM-dd_HH-mm');
        const blob = Utilities.newBlob(bytes, 'image/jpeg', stamp + '_' + r.phone.replace(/\D/g, '') + '.jpg');
        photoUrl = photoFolder_().createFile(blob).getUrl();
      }
    }

    lock.waitLock(20000);
    const sheet = sheet_();
    sheet.appendRow([new Date(), r.type, r.name, r.phone, r.city, r.model, r.message, photoUrl, r.lang, r.page, 'Nouveau']);
    lock.releaseLock();

    const wa = 'https://wa.me/' + r.phone.replace(/\D/g, '').replace(/^(?!216)(\d{8})$/, '216$1');
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'Nouvelle demande site – ' + r.type + ' – ' + (r.name || r.phone),
      body: [
        'Nouvelle demande depuis le site E-Ride Lab', '',
        'Demande : ' + r.type,
        'Nom : ' + r.name,
        'Téléphone : ' + r.phone,
        'Répondre sur WhatsApp : ' + wa,
        'Ville : ' + r.city,
        'Modèle : ' + r.model, '',
        'Message :', r.message, '',
        photoUrl ? 'Photo : ' + photoUrl : 'Pas de photo',
        'Page : ' + r.page + ' (' + r.lang + ')', '',
        'Toutes les demandes : ' + SpreadsheetApp.getActive().getUrl(),
      ].join('\n'),
    });
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'server error' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet() {
  return json({ ok: true, service: 'E-Ride Lab forms' });
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME, 0);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function photoFolder_() {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
}

/** Run once from the editor (Run > setup) to create the tab and folder and grant permissions. */
function setup() {
  sheet_();
  photoFolder_();
}
