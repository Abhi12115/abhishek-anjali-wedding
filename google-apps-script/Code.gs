/**
 * Abhishek & Anjali Wedding RSVP — Google Apps Script Web App
 *
 * Columns created automatically in the "RSVPs" sheet:
 *   Timestamp | Name | Phone | Guest Counts | Function Picker | Message | Invite Type
 *
 * Setup steps are in SETUP.md in this same folder.
 */

const SPREADSHEET_ID = '1CFYZuI1MaeT4KtjDBJNqN-RisIF8MRztvntWtDuM4o4';
const SHEET_NAME = 'RSVPs';
const HEADERS = [
  'Timestamp',
  'Name',
  'Phone',
  'Guest Counts',
  'Function Picker',
  'Message',
  'Invite Type',
];
const MAX_GUESTS = 20;

function doGet() {
  return jsonResponse({
    ok: true,
    status: 'Abhishek & Anjali RSVP endpoint is live.',
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    // Wait up to 10 seconds to prevent simultaneous duplicate submissions.
    lock.waitLock(10000);
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'Too many submissions right now. Please try again in a few seconds.',
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing RSVP details.' });
    }

    const data = JSON.parse(e.postData.contents);

    // Silent spam-bot trap (honeypot field must stay empty).
    if (data.website && String(data.website).trim() !== '') {
      return jsonResponse({ ok: true, message: 'Thank you for your response.' });
    }

    const name = cleanText(data.name, 100);
    if (name.length < 2) {
      return jsonResponse({ ok: false, error: 'Please enter your full name.' });
    }

    const phoneRaw = String(data.phone || '').trim();
    const phoneDigits = normalizePhone(phoneRaw);
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return jsonResponse({
        ok: false,
        error: 'Please enter a valid 10-digit mobile number.',
      });
    }

    const attending = Boolean(data.attending);
    const rawFunctions = Array.isArray(data.functions) ? data.functions : [];
    const functions = rawFunctions
      .map(function (f) { return cleanText(f, 80); })
      .filter(Boolean);

    if (attending && functions.length === 0) {
      return jsonResponse({
        ok: false,
        error: 'Please select at least one function you plan to attend.',
      });
    }

    let guestCount = attending ? Number(data.guestCount) : 0;
    if (attending && (!Number.isFinite(guestCount) || guestCount < 1 || guestCount > MAX_GUESTS)) {
      return jsonResponse({
        ok: false,
        error: 'Please enter a valid guest count between 1 and ' + MAX_GUESTS + '.',
      });
    }
    guestCount = Math.round(guestCount);

    const message = cleanText(data.message, 500);
    const ALLOWED_INVITES = [
      'full',
      'abhishek',
      'abhishek-grahsatak-reception',
      'abhishek-reception-marriage',
      'abhishek-reception',
      'anjali',
      'anjali-marriage',
    ];
    const inviteType = ALLOWED_INVITES.indexOf(data.inviteType) >= 0
      ? data.inviteType
      : 'full';

    const sheet = getOrCreateSheet();
    const existingRows = sheet.getLastRow();

    // Duplicate prevention: compare normalized phone keys (last 10 digits for Indian/intl numbers).
    const phoneKey = getPhoneKey(phoneDigits);
    if (existingRows > 1) {
      const phoneValues = sheet.getRange(2, 3, existingRows - 1, 1).getValues();
      for (let i = 0; i < phoneValues.length; i++) {
        const storedDigits = normalizePhone(String(phoneValues[i][0] || ''));
        if (storedDigits && getPhoneKey(storedDigits) === phoneKey) {
          return jsonResponse({
            ok: false,
            duplicate: true,
            error: 'We already received an RSVP with this phone number. To make any changes, please contact the family directly.',
          });
        }
      }
    }

    const timestampIST = Utilities.formatDate(
      new Date(),
      'Asia/Kolkata',
      'dd MMM yyyy, hh:mm a'
    ) + ' IST';

    const functionSummary = attending ? functions.join(', ') : 'Unable to attend';

    sheet.appendRow([
      timestampIST,
      escapeFormula(name),
      "'" + phoneDigits, // Stored as text so Excel/Sheets never drops digits or adds scientific notation.
      guestCount,
      escapeFormula(functionSummary),
      escapeFormula(message),
      inviteType,
    ]);

    return jsonResponse({
      ok: true,
      message: 'Thank you! Your RSVP has been recorded.',
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'Could not save your RSVP right now. Please try again shortly.',
    });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateSheet() {
  const ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setFontWeight('bold')
      .setBackground('#4b0f22')
      .setFontColor('#fff6e6');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 175);
    sheet.setColumnWidth(5, 290); // Function Picker
    sheet.setColumnWidth(6, 260); // Message
  }
  return sheet;
}

function cleanText(val, maxLen) {
  return String(val || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizePhone(raw) {
  return String(raw || '').replace(/\D/g, '');
}

function getPhoneKey(digits) {
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function escapeFormula(text) {
  if (!text) return '';
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
