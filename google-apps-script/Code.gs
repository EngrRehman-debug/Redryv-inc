/**
 * Redryv → Google Sheet
 *
 * Two forms post here:
 *   - the waitlist email form   → first tab, "Waitlist Emails" (Email | Timestamp | Source | User Agent)
 *   - "Request an audience"     → "Audience Requests" tab (made on first use)
 *
 * Setup:
 * 1. In the Google Sheet: Extensions → Apps Script, paste this file, save.
 * 2. (Optional) Project Settings → Script properties → add SECRET with any random value,
 *    and put the same value in GOOGLE_SHEETS_SECRET.
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *    After changing this file: Deploy → Manage deployments → Edit → Version: New version,
 *    so the web app URL stays the same.
 * 4. Copy the Web app URL into GOOGLE_SHEETS_WEBHOOK_URL.
 */
var AUDIENCE_SHEET = 'Audience Requests';
var AUDIENCE_HEADERS = [
  'Timestamp',
  'Contact (Email or Phone)',
  'What do you struggle with as a Real-Estate Broker',
  "Do you use any software's to make your work easier?",
  'Are you using AI in your practice in any way?',
  'Source',
  'User Agent',
];

function doPost(e) {
  var p = (e && e.parameter) || {};
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (secret && p.secret !== secret) {
    return ContentService.createTextOutput('forbidden');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (p.form === 'audience') return saveAudience(p);
    return saveEmail(p);
  } finally {
    lock.releaseLock();
  }
}

function saveEmail(p) {
  var email = String(p.email || '').trim().toLowerCase();
  if (!email) return ContentService.createTextOutput('missing email');

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Email', 'Timestamp', 'Source', 'User Agent']);
  }
  sheet.appendRow([email, new Date(), p.source || '', p.userAgent || '']);
  return ContentService.createTextOutput('ok');
}

function saveAudience(p) {
  var contact = String(p.contact || '').trim();
  if (!contact) return ContentService.createTextOutput('missing contact');

  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(AUDIENCE_SHEET);
  if (!sheet) sheet = book.insertSheet(AUDIENCE_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(AUDIENCE_HEADERS);
    sheet.getRange(1, 1, 1, AUDIENCE_HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([
    new Date(),
    "'" + contact, // keeps phone numbers like +1 512... as text
    asText(p.struggle),
    asText(p.software),
    asText(p.ai),
    p.source || '',
    p.userAgent || '',
  ]);
  return ContentService.createTextOutput('ok');
}

// Stops typed answers that start with = + - @ from being read as spreadsheet formulas.
function asText(value) {
  var v = String(value || '');
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
