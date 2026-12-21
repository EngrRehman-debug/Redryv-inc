/**
 * Redryv waitlist → Google Sheet
 *
 * 1. Create a Google Sheet. Row 1: Email | Date | Source | User Agent
 * 2. Extensions → Apps Script, paste this file, save.
 * 3. (Optional) Project Settings → Script properties → add SECRET with any random value,
 *    and put the same value in GOOGLE_SHEETS_SECRET in .env.local.
 * 4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 5. Copy the Web app URL into GOOGLE_SHEETS_WEBHOOK_URL in .env.local.
 */
function doPost(e) {
  var p = e.parameter || {};
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (secret && p.secret !== secret) {
    return ContentService.createTextOutput('forbidden');
  }

  var email = String(p.email || '').trim().toLowerCase();
  if (!email) return ContentService.createTextOutput('missing email');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sheet.appendRow([email, new Date(), p.source || '', p.userAgent || '']);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}
