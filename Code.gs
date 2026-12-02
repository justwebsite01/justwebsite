/**
 * Dhende Associates — MACT Estimator → Google Sheets feed
 *
 * SETUP (about 3 minutes)
 * 1. Create a Google Sheet (e.g. "MACT Estimator Leads").
 * 2. Extensions → Apps Script. Delete the default code, paste this file, save.
 * 3. Change SECRET below to any long random string. Use the SAME value as SHEETS_TOKEN in the HTML.
 * 4. Run setup() once from the editor (authorise when asked). It creates the header row.
 * 5. Deploy → New deployment → type "Web app"
 *      Execute as: Me      Who has access: Anyone
 *    Copy the Web app URL (ends in /exec).
 * 6. In motor-accident-claim-estimator.html paste that URL into SHEETS_WEBHOOK_URL.
 * 7. After any later edit to this script: Deploy → Manage deployments → Edit → New version.
 *
 * Data is sent by the page ONLY when the visitor ticks the consent box.
 */

const SHEET_NAME = 'Estimates';
const SECRET = 'Asmi@1102';          // must equal SHEETS_TOKEN in the HTML
const MAX_CELL = 20000;               // truncate very long text

// Order here = column order in the sheet. 'received_at' is filled by the server.
const COLUMNS = [
  'received_at', 'report_id', 'submitted_local', 'page_url',
  'claim_type', 'name', 'dob', 'accident_date', 'filing_date', 'place', 'fir_no', 'police_station',
  'forum', 'case_no', 'vehicle_no',
  'insurer', 'policy_no', 'policy_type', 'policy_start', 'policy_end', 'coverage_status', 'limitation_status',
  'age_years', 'age_months', 'age_days', 'multiplier',
  'employment', 'monthly_income', 'monthly_tax', 'dependents', 'future_prospects_pct', 'deduction_pct',
  'disability_type', 'disability_pct', 'functional_pct', 'incapacity_years',
  'treatment_expenses', 'pain_suffering', 'attendant_charges',
  'conv_consortium', 'conv_estate', 'conv_funeral',
  'interest_rate', 'years_pending',
  'annual_net_income', 'enhanced_income', 'loss_of_dependency_or_earning',
  'base_amount', 'interest_amount', 'total_estimate',
  'advocate_notes', 'contact_mobile', 'contact_email', 'consent', 'user_agent'
];

function setup() {
  const sh = getSheet_();
  sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold').setBackground('#1a0d3b').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetTimeZone('Asia/Kolkata');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const data = JSON.parse(e.postData.contents);
    if (data.token !== SECRET) return json_({ ok: false, error: 'unauthorized' });
    if (data.consent !== 'Yes') return json_({ ok: false, error: 'no consent' });

    const sh = getSheet_();
    if (sh.getLastRow() === 0) setup();

    // de-duplicate retries (same report_id already stored)
    if (data.report_id && sh.getLastRow() > 1) {
      const ids = sh.getRange(2, COLUMNS.indexOf('report_id') + 1, sh.getLastRow() - 1, 1).getValues().flat();
      if (ids.indexOf(data.report_id) !== -1) return json_({ ok: true, duplicate: true });
    }

    const row = COLUMNS.map(function (k) {
      return k === 'received_at' ? new Date() : clean_(data[k]);
    });
    sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) { }
  }
}

// Health check: open the /exec URL in a browser — should print {"ok":true,...}
function doGet() {
  return json_({ ok: true, service: 'MACT estimator feed' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

// numbers stay numbers; text is trimmed, truncated and protected against formula injection
function clean_(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'number') return isFinite(v) ? v : '';
  let t = String(v).trim().slice(0, MAX_CELL);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
