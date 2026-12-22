/**
 * ReDryv → Google Sheet
 *
 * Two forms post here:
 *   - the landing page email box → "Waitlist" tab
 *   - "Request an audience"      → "Request Access" tab, plus an email to NOTIFY_EMAIL
 *
 * Setup:
 * 1. In the Google Sheet: Extensions → Apps Script, paste this file, save.
 * 2. (Optional) Project Settings → Script properties → add SECRET with any random value,
 *    and put the same value in GOOGLE_SHEETS_SECRET.
 * 3. Choose "setup" next to the Run button and run it once. Allow the permissions Google asks for.
 *    It prepares both tabs (older tabs are renamed and keep their rows) and sends a test email.
 * 4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *    After changing this file: Deploy → Manage deployments → Edit → Version: New version,
 *    so the web app URL stays the same.
 * 5. Copy the Web app URL into GOOGLE_SHEETS_WEBHOOK_URL.
 */
var NOTIFY_EMAIL = 'info@redryv.ai';

var WAITLIST_SHEET = 'Waitlist';
var OLD_WAITLIST_SHEET = 'Waitlist Emails';
var WAITLIST_HEADERS = ['Email', 'Timestamp', 'Source', 'User Agent'];

var ACCESS_SHEET = 'Request Access';
var OLD_ACCESS_SHEET = 'Audience Requests';
var ACCESS_HEADERS = [
  'Timestamp',
  'Name',
  'Email or phone number',
  'I am a...',
  'Brokerage or company',
  'Biggest struggle right now',
  'Software used today',
  'Uses AI in work',
  'Agreed to contact',
  'Source',
  'User Agent',
];

function setup() {
  waitlistSheet();
  accessSheet();
  MailApp.sendEmail(NOTIFY_EMAIL, 'ReDryv form notifications are on', 'New access requests will be sent to this address.');
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (secret && p.secret !== secret) {
    return ContentService.createTextOutput('forbidden');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (p.form === 'audience') return saveAccess(p);
    return saveEmail(p);
  } finally {
    lock.releaseLock();
  }
}

function saveEmail(p) {
  var email = String(p.email || '').trim().toLowerCase();
  if (!email) return ContentService.createTextOutput('missing email');

  waitlistSheet().appendRow([asText(email), new Date(), p.source || '', p.userAgent || '']);
  return ContentService.createTextOutput('ok');
}

function saveAccess(p) {
  var contact = String(p.contact || '').trim();
  if (!contact) return ContentService.createTextOutput('missing contact');

  accessSheet().appendRow([
    new Date(),
    asText(p.name),
    "'" + contact, // keeps phone numbers like +1 512... as text
    asText(p.role),
    asText(p.company),
    asText(p.struggle),
    asText(p.software),
    asText(p.ai),
    p.consent === 'yes' ? 'Yes' : '',
    p.source || '',
    p.userAgent || '',
  ]);

  // The entry is already saved, so a mail problem must not make the form show an error.
  try {
    notify(p, contact);
  } catch (err) {
    console.error('Notification email failed: ' + err);
  }
  return ContentService.createTextOutput('ok');
}

function notify(p, contact) {
  var message = {
    to: NOTIFY_EMAIL,
    subject: 'New ReDryv access request: ' + String(p.name || contact).replace(/\s+/g, ' '),
    body: [
      'Name: ' + (p.name || ''),
      'Email or phone number: ' + contact,
      'I am a: ' + (p.role || ''),
      'Brokerage or company: ' + (p.company || ''),
      'Biggest struggle right now: ' + (p.struggle || ''),
      'Software used today: ' + (p.software || ''),
      'Uses AI in work: ' + (p.ai || ''),
      '',
      'All responses: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    ].join('\n'),
  };
  if (contact.indexOf('@') > 0) message.replyTo = contact;
  MailApp.sendEmail(message);
}

function waitlistSheet() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(WAITLIST_SHEET);
  if (!sheet) {
    sheet = book.getSheetByName(OLD_WAITLIST_SHEET);
    if (!sheet) {
      // Emails used to go to the first tab, whatever its name was.
      var first = book.getSheets()[0];
      var isWaitlist = first.getLastRow() === 0 || String(first.getRange(1, 1).getValue()).indexOf('Email') === 0;
      if (isWaitlist && first.getName() !== ACCESS_SHEET && first.getName() !== OLD_ACCESS_SHEET) sheet = first;
    }
    if (sheet) sheet.setName(WAITLIST_SHEET);
    else sheet = book.insertSheet(WAITLIST_SHEET, 0);
  }
  // Also repairs a heading row that was pasted into the single cell A1.
  var heading = String(sheet.getRange(1, 1).getValue());
  if (sheet.getLastRow() === 0 || /^Email\s+Timestamp/.test(heading)) writeHeaders(sheet, WAITLIST_HEADERS);
  return sheet;
}

function accessSheet() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(ACCESS_SHEET);
  if (!sheet) {
    sheet = book.getSheetByName(OLD_ACCESS_SHEET);
    if (sheet) sheet.setName(ACCESS_SHEET);
    else sheet = book.insertSheet(ACCESS_SHEET);
  }
  if (sheet.getLastRow() === 0) {
    writeHeaders(sheet, ACCESS_HEADERS);
  } else if (sheet.getRange(1, 2).getValue() === 'Contact (Email or Phone)') {
    // Old layout: Timestamp, Contact, Struggle, Software, AI, Source, User Agent.
    // Add the new columns from right to left, so existing answers stay under the right heading.
    sheet.insertColumnsAfter(5, 1); // Agreed to contact
    sheet.insertColumnsAfter(2, 2); // I am a..., Brokerage or company
    sheet.insertColumnsAfter(1, 1); // Name
    writeHeaders(sheet, ACCESS_HEADERS);
  }
  return sheet;
}

function writeHeaders(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

// Stops typed answers that start with = + - @ from being read as spreadsheet formulas.
function asText(value) {
  var v = String(value || '');
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
