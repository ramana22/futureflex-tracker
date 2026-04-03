// ══════════════════════════════════════════════════════════════════════
//  FutureFlux — Google Apps Script (CORS-fixed version)
//
//  IMPORTANT: After pasting this code you MUST create a NEW deployment
//  (not update the existing one) for CORS headers to take effect.
//
//  Steps:
//  1. Paste this code
//  2. Deploy → New Deployment (NOT "Manage Deployments" → edit)
//  3. Type: Web App
//  4. Execute as: Me
//  5. Who has access: Anyone
//  6. Click Deploy → Authorize if prompted → Copy the NEW URL
// ══════════════════════════════════════════════════════════════════════

const SPREADSHEET_ID = '1VjrmcGpoG-xcZ0b_LWi9foUSxMdj8zC1n-2CcGgm62'; // ← Replace with your Sheet ID

const API_APPLICATIONS = 'https://api.futureflux.ai/myapplications';
const API_STUDENT      = 'https://api.futureflux.ai/getStudentData';

const SHEET_JOBS    = 'Job Applications';
const SHEET_PROFILE = 'Student Profiles';
const SHEET_LOG     = 'Sync Log';

// ══════════════════════════════════════════════════════════════════════
//  KEY FIX: Both doGet and doPost must return proper CORS headers.
//  Google Apps Script does NOT support OPTIONS preflight natively,
//  so the dashboard uses GET for health checks and POST for data.
// ══════════════════════════════════════════════════════════════════════

function doGet(e) {
  const action = e?.parameter?.action || 'health';

  if (action === 'health') {
    return buildResponse({ status: 'ok', message: 'FutureFlux script is running ✓' });
  }

  // Also allow fetchAndSave via GET for testing
  const userId = e?.parameter?.userId || e?.parameter?.userID;
  if (action === 'fetchAll' && userId) {
    return handleFetchAll(userId);
  }

  return buildResponse({ status: 'ok', info: 'Use POST with { action, userId }' });
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const action  = payload.action;
    const userId  = payload.userId || payload.userID || payload.userid;

    if (!action)  return buildResponse({ success: false, error: 'Missing action' });
    if (!userId)  return buildResponse({ success: false, error: 'Missing userId' });

    if (action === 'fetchAll')     return handleFetchAll(userId);
    if (action === 'fetchAndSave') return handleFetchAndSave(userId);
    if (action === 'save') {
      return handleSave(userId, payload.jobs || [], payload.profile || {});
    }

    return buildResponse({ success: false, error: 'Unknown action: ' + action });

  } catch (err) {
    return buildResponse({ success: false, error: err.message });
  }
}

// ══════════════════════════════════════════════════════════════════════
//  HANDLERS
// ══════════════════════════════════════════════════════════════════════

function handleFetchAll(userId) {
  const appsData    = callAPI(API_APPLICATIONS, { userid: userId });
  const studentData = callAPI(API_STUDENT,      { userID: userId });
  const jobs        = flattenJobs(appsData);

  return buildResponse({
    success: true,
    jobs:    jobs,
    profile: studentData,
    raw:     { applications: appsData }
  });
}

function handleFetchAndSave(userId) {
  const appsData    = callAPI(API_APPLICATIONS, { userid: userId });
  const studentData = callAPI(API_STUDENT,      { userID: userId });
  const jobs        = flattenJobs(appsData);

  const ss          = SpreadsheetApp.openById(SPREADSHEET_ID);
  ensureSheets(ss);

  const savedJobs    = saveJobs(ss, userId, jobs);
  const savedProfile = saveProfile(ss, userId, studentData);
  logSync(ss, userId, jobs.length, savedJobs.newCount, savedJobs.dupCount);

  return buildResponse({
    success:        true,
    jobs:           jobs,
    profile:        studentData,
    newJobsSaved:   savedJobs.newCount,
    dupJobsSkipped: savedJobs.dupCount,
    profileSaved:   savedProfile,
    raw:            { applications: appsData }
  });
}

function handleSave(userId, jobs, profile) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  ensureSheets(ss);

  const savedJobs    = saveJobs(ss, userId, jobs);
  const savedProfile = saveProfile(ss, userId, profile);
  logSync(ss, userId, jobs.length, savedJobs.newCount, savedJobs.dupCount);

  return buildResponse({
    success:        true,
    newJobsSaved:   savedJobs.newCount,
    dupJobsSkipped: savedJobs.dupCount,
    profileSaved:   savedProfile
  });
}

// ══════════════════════════════════════════════════════════════════════
//  RESPONSE BUILDER — always sets CORS + JSON headers
// ══════════════════════════════════════════════════════════════════════

function buildResponse(data) {
  const output = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}

// ══════════════════════════════════════════════════════════════════════
//  EXTERNAL API CALL (server-side — zero CORS restrictions)
// ══════════════════════════════════════════════════════════════════════

function callAPI(url, body) {
  const res  = UrlFetchApp.fetch(url, {
    method:      'post',
    contentType: 'application/json',
    payload:     JSON.stringify(body),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code !== 200) throw new Error('API ' + url + ' returned ' + code + ': ' + text.slice(0, 200));
  return JSON.parse(text);
}

// Flatten all buckets into a deduplicated list by _id.
// The API returns today's jobs inside week, and week inside month —
// so naive concatenation would triple-count every job.
function flattenJobs(appsData) {
  if (Array.isArray(appsData)) return appsData;
  const all = [
    ...(appsData.today || []),
    ...(appsData.thisWeek  || []),
    ...(appsData.thisMonth || [])
  ];
  const seen = new Set();
  return all.filter(j => {
    const id = j._id || j.jobId;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// ══════════════════════════════════════════════════════════════════════
//  SHEETS HELPERS
// ══════════════════════════════════════════════════════════════════════

function ensureSheets(ss) {
  ensureSheet(ss, SHEET_JOBS, [
    'Saved At','User ID','Job ID','Title','Company','Applied By','Created At','Record ID'
  ]);
  ensureSheet(ss, SHEET_PROFILE, [
    'Saved At','User ID','Full Name','Email','Role','LinkedIn','Today','Week','Month'
  ]);
  ensureSheet(ss, SHEET_LOG, [
    'Timestamp','User ID','Total Fetched','New Saved','Dups Skipped'
  ]);
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    const r = sheet.getRange(1, 1, 1, headers.length);
    r.setValues([headers])
     .setFontWeight('bold')
     .setBackground('#1a1712')
     .setFontColor('#f5f0e8');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function saveJobs(ss, userId, jobs) {
  if (!jobs.length) return { newCount: 0, dupCount: 0 };

  const sheet   = ss.getSheetByName(SHEET_JOBS);
  const lastRow = sheet.getLastRow();
  const existing = new Set();

  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 8).getValues().forEach(row => {
      if (String(row[1]) === String(userId) && row[7]) existing.add(String(row[7]));
    });
  }

  const newRows  = [];
  let   dupCount = 0;
  const seenNow  = new Set();

  jobs.forEach(job => {
    const id = String(job._id || '');
    if (!id || existing.has(id) || seenNow.has(id)) { dupCount++; return; }
    newRows.push([
      new Date().toISOString(), userId,
      job.jobId || '', job.title || '', job.company || '',
      job.clerkid || '', job.created || '', id
    ]);
    seenNow.add(id);
  });

  if (newRows.length) {
    sheet.getRange(lastRow + 1, 1, newRows.length, 8).setValues(newRows);
  }
  return { newCount: newRows.length, dupCount };
}

function saveProfile(ss, userId, profile) {
  const sheet   = ss.getSheetByName(SHEET_PROFILE);
  const today   = new Date().toDateString();
  const lastRow = sheet.getLastRow();

  if (lastRow > 1) {
    const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (const row of rows) {
      if (String(row[1]) === String(userId) &&
          new Date(row[0]).toDateString() === today) return false;
    }
  }

  const name = [profile.name || '', profile.lastname || ''].join(' ').trim();
  sheet.appendRow([
    new Date().toISOString(), userId, name,
    profile.email    || '',
    profile.role     || '',
    profile.linkedin || '',
    profile.today    ?? '',
    profile.week     ?? '',
    profile.month    ?? ''
  ]);
  return true;
}

function logSync(ss, userId, total, saved, skipped) {
  ss.getSheetByName(SHEET_LOG)
    .appendRow([new Date().toISOString(), userId, total, saved, skipped]);
}
