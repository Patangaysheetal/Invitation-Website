/**
 * Vinay & Varsha — photo wall + "notify me" backend (Google Apps Script)
 *
 * What it does
 *  • Saves guest photos into a Google Drive folder in YOUR account, shared "anyone with the link can view"
 *    so the photo wall can show them.
 *  • Lists those photos for the photo wall (newest first).
 *  • Saves "notify me when the official photos are ready" sign-ups into a Google Sheet.
 *
 * Setup: see README.md, step 2. In short: paste this file into a new Apps Script project,
 * run setup() once, then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 */

var FOLDER_NAME = 'Vinay & Varsha — Guest Photos (#ForeVVer)';
var SHEET_NAME  = 'Vinay & Varsha — Official photo notifications';
var MAX_BYTES   = 15 * 1024 * 1024;           // 15 MB per photo (the site sends ~0.5–1.5 MB)
var ALLOWED     = ['image/jpeg', 'image/png', 'image/webp'];

/** Run this once from the editor (select "setup" → Run) to create the folder + sheet and grant access. */
function setup() {
  var folder = getFolder_();
  var sheet = getSheet_();
  Logger.log('Photos folder: ' + folder.getUrl());
  Logger.log('Notify sheet:  ' + sheet.getParent().getUrl());
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  if (action === 'list') {
    var files = getFolder_().getFiles();
    var out = [];
    while (files.hasNext()) {
      var f = files.next();
      if (String(f.getMimeType()).indexOf('image/') !== 0) continue;
      if (f.isTrashed()) continue;
      out.push({ id: f.getId(), name: f.getDescription() || '', t: f.getDateCreated().getTime() });
    }
    out.sort(function (a, b) { return b.t - a.t; });
    return json_({ ok: true, photos: out.slice(0, 1000) });
  }
  return json_({ ok: true, hello: 'Vinay & Varsha photo wall' });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || '{}');

    if (body.action === 'upload') {
      if (ALLOWED.indexOf(body.mime) < 0) return json_({ ok: false, error: 'type' });
      var bytes = Utilities.base64Decode(String(body.data || ''));
      if (!bytes.length || bytes.length > MAX_BYTES) return json_({ ok: false, error: 'size' });
      var guest = clean_(body.guest, 60);
      var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmmss');
      var fname = stamp + (guest ? ' — ' + guest : '') + '.jpg';
      var file = getFolder_().createFile(Utilities.newBlob(bytes, body.mime, fname));
      file.setDescription(guest);
      try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
      return json_({ ok: true, id: file.getId() });
    }

    if (body.action === 'notify') {
      var contact = clean_(body.contact, 120);
      if (!contact) return json_({ ok: false, error: 'contact' });
      var lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        getSheet_().appendRow([new Date(), safe_(clean_(body.name, 80)), safe_(contact), clean_(body.type, 10), clean_(body.lang, 4)]);
      } finally { lock.releaseLock(); }
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'action' });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  }
}

/* ---------- helpers ---------- */
function getFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var folder = DriveApp.createFolder(FOLDER_NAME);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty('FOLDER_ID', folder.getId());
  return folder;
}

function getSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (e) {} }
  var ss = SpreadsheetApp.create(SHEET_NAME);
  var sh = ss.getSheets()[0];
  sh.setName('Sign-ups');
  sh.appendRow(['When', 'Name', 'Email or phone', 'Type', 'Language']);
  sh.setFrozenRows(1);
  props.setProperty('SHEET_ID', ss.getId());
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

/** Keep values like "+91 77028…" or "=…" as plain text in the sheet (never a formula). */
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
