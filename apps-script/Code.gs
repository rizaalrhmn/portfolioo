// Google Apps Script — Deploy as Web App (Execute as: Me, Who has access: Anyone)
// Sheet ID: 1UvSWzms770imZIb5Toq6EGtU-dhsn-Aq00JHcvnj_wc

var SHEET_ID = '1UvSWzms770imZIb5Toq6EGtU-dhsn-Aq00JHcvnj_wc';
var NOTIFY_EMAIL = 'rizalrahman8055@gmail.com';
var HEADERS = [
  'Timestamp (Asia/Riyadh)',
  'Name',
  'Email',
  'Phone / WhatsApp',
  'Service',
  'Budget',
  'Message',
  'Page URL',
  'Language'
];

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    // Honeypot spam check
    if (data.botcheck) {
      return jsonResponse({ ok: true, skipped: true });
    }

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheets()[0];

    // Create header row automatically if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Riyadh', 'yyyy-MM-dd HH:mm:ss');
    var name = String(data.name || '').trim();
    var email = String(data.email || '').trim();
    var phone = String(data.phone || '').trim();
    var service = String(data.services || data.service || '').trim();
    var budget = String(data.budget || '').trim();
    var message = String(data.message || '').trim();
    var pageUrl = String(data.pageUrl || '').trim();
    var lang = String(data.language || 'EN').toUpperCase();

    sheet.appendRow([timestamp, name, email, phone, service, budget, message, pageUrl, lang]);

    // Email notification
    var subject = 'New enquiry from rizalrhmn.com — ' + (name || 'Website Visitor');
    var body = [
      'New enquiry received on rizalrhmn.com',
      '',
      'Timestamp (Asia/Riyadh): ' + timestamp,
      'Name: ' + name,
      'Email: ' + email,
      'Phone / WhatsApp: ' + (phone || 'Not provided'),
      'Service: ' + (service || 'Not specified'),
      'Budget: ' + (budget || 'Not specified'),
      'Language: ' + lang,
      'Page URL: ' + pageUrl,
      '',
      'Message:',
      message
    ].join('\n');

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email || NOTIFY_EMAIL,
      subject: subject,
      body: body
    });

    return jsonResponse({ ok: true, timestamp: timestamp });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Unknown error' });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
