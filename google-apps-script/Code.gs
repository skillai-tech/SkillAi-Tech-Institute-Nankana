/**
 * SkillAI Tech Institute — Google Sheets & Google Drive Admissions Backend
 * Deploy this script as a Google Apps Script Web App (Execute as: Me, Who has access: Anyone).
 *
 * Script Properties (Project Settings -> Script Properties):
 *   - WEBHOOK_SECRET   : Strong shared secret matching server GOOGLE_APPS_SCRIPT_SECRET
 *   - DRIVE_FOLDER_ID  : Root Google Drive Folder ID for organizing student receipts
 *   - SHEET_ID         : (Optional) Google Spreadsheet ID if script is standalone rather than bound
 */

var TARGET_SHEET_NAME = 'SkillAI Student Database';
var DEFAULT_ROOT_FOLDER_NAME = 'SkillAI Fee Receipts';

var SHEET_HEADERS = [
  'Student ID',
  'Submitted At',
  'Full Name',
  'Father Name',
  'WhatsApp',
  'Email',
  'City',
  'Education',
  'Course',
  'Learning Mode',
  'Batch Timing',
  'Referral Source',
  'Total Fee (PKR)',
  'Paid Amount (PKR)',
  'Remaining Fee (PKR)',
  'Payment Method',
  'Payment Status',
  'Transaction ID (TID)',
  'Sender Account',
  'Payment Date',
  'Receipt File Name',
  'Google Drive Receipt URL',
  'Receipt Drive Path',
  'Notes'
];

function doGet() {
  return jsonResponse({
    ok: true,
    service: 'SkillAI Student Database & Drive Backend',
    sheetName: TARGET_SHEET_NAME
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (lockErr) {
    return jsonResponse({
      ok: false,
      code: 'SERVER_BUSY',
      error: 'Admission server is currently busy. Please try again in a few seconds.'
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, code: 'EMPTY_BODY', error: 'Empty request payload.' });
    }

    var payload = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = (props.getProperty('WEBHOOK_SECRET') || '').trim();

    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Unauthorized Google Apps Script webhook secret.'
      });
    }

    if (payload.action === 'fetch_receipt') {
      return handleFetchReceipt_(payload);
    }

    var sheet = getOrCreateDatabaseSheet_(props);

    if (payload.action === 'update_verification') {
      return handleVerificationUpdate_(sheet, payload);
    }

    return handleAdmissionSubmit_(sheet, props, payload);
  } catch (err) {
    return jsonResponse({
      ok: false,
      code: 'SCRIPT_ERROR',
      error: err && err.message ? String(err.message) : 'Unexpected Google Apps Script error.'
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdmissionSubmit_(sheet, props, payload) {
  var fullName = cleanStr_(payload.fullName, 120);
  var fatherName = cleanStr_(payload.fatherName, 120);
  var whatsapp = cleanStr_(payload.whatsapp, 40);
  var email = cleanStr_(payload.email, 160).toLowerCase();
  var city = cleanStr_(payload.city, 80);
  var education = cleanStr_(payload.education, 100);
  var course = cleanStr_(payload.course, 150);
  var mode = cleanStr_(payload.mode, 100);
  var timing = cleanStr_(payload.timing, 100);
  var referralSource = cleanStr_(payload.referralSource, 120);

  var totalFee = Math.max(0, Math.round(Number(payload.totalFee) || 0));
  var paidAmount = Math.max(0, Math.round(Number(payload.paidAmount) || 0));
  var remainingFee = Math.max(0, totalFee - paidAmount);
  var paymentMethod = cleanStr_(payload.paymentMethod, 80);
  var paymentStatus = 'Pending Verification';
  var transactionId = cleanStr_(payload.transactionId, 120);
  var senderAccount = cleanStr_(payload.senderAccount, 120);
  var paymentDate = cleanStr_(payload.paymentDate, 40) || formatDateIso_(new Date());
  var notes = cleanStr_(payload.notes, 400);

  if (!fullName || !fatherName || !whatsapp || !email || !course || !transactionId || paidAmount <= 0) {
    return jsonResponse({
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Required admission or payment fields are missing.'
    });
  }

  // 1. Check Duplicate Submission in "SkillAI Student Database"
  var duplicateCheck = findDuplicateAdmission_(sheet, email, whatsapp, course, transactionId);
  if (duplicateCheck.duplicate) {
    return jsonResponse({
      ok: false,
      duplicate: true,
      code: duplicateCheck.code,
      existingStudentId: duplicateCheck.existingStudentId,
      error: duplicateCheck.error
    });
  }

  // 2. Generate Sequential Unique Student ID (STU001, STU002, ...)
  var studentId = generateNextStudentId_(sheet);

  // 3. Validate & Upload Fee Receipt (JPG, PNG, PDF) to Google Drive -> Year / Month / StudentID
  var receipt = payload.receipt || {};
  var mimeType = cleanStr_(receipt.mimeType, 80).toLowerCase();
  var base64Data = typeof receipt.base64Data === 'string' ? receipt.base64Data : '';
  var allowedMimes = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'application/pdf': 'pdf'
  };

  if (!allowedMimes[mimeType] || !base64Data) {
    return jsonResponse({
      ok: false,
      code: 'INVALID_RECEIPT',
      error: 'A valid JPG, PNG, or PDF fee payment receipt is required.'
    });
  }

  var safeExt = allowedMimes[mimeType];
  var normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;
  var rawFileName = cleanStr_(receipt.fileName, 120) || (studentId + '_fee_receipt.' + safeExt);
  var safeFileName = studentId + '_' + rawFileName.replace(/[^a-zA-Z0-9._-]/g, '_');

  var driveResult = uploadReceiptToDrive_(
    props,
    payload.driveFolderId,
    studentId,
    paymentDate,
    safeFileName,
    normalizedMime,
    base64Data
  );

  var submittedAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Karachi', 'yyyy-MM-dd HH:mm:ss');

  // 4. Append Row to "SkillAI Student Database"
  sheet.appendRow([
    studentId,
    submittedAt,
    fullName,
    fatherName,
    whatsapp,
    email,
    city,
    education,
    course,
    mode,
    timing,
    referralSource,
    totalFee,
    paidAmount,
    remainingFee,
    paymentMethod,
    paymentStatus,
    transactionId,
    senderAccount,
    paymentDate,
    safeFileName,
    driveResult.fileUrl,
    driveResult.folderPath,
    notes
  ]);

  return jsonResponse({
    ok: true,
    studentId: studentId,
    totalFee: totalFee,
    paidAmount: paidAmount,
    remainingFee: remainingFee,
    paymentMethod: paymentMethod,
    paymentStatus: paymentStatus,
    driveReceiptUrl: driveResult.fileUrl,
    driveFileId: driveResult.fileId,
    receiptFolderPath: driveResult.folderPath,
    sheetName: TARGET_SHEET_NAME
  });
}

function handleVerificationUpdate_(sheet, payload) {
  var studentId = cleanStr_(payload.studentId, 50).toUpperCase();
  var nextStatus = cleanStr_(payload.paymentStatus, 60);
  if (!studentId || !nextStatus) {
    return jsonResponse({ ok: false, error: 'studentId and paymentStatus are required.' });
  }

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return jsonResponse({ ok: false, error: 'Student database is empty.' });
  }

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toUpperCase() === studentId) {
      var rowNum = i + 2;
      sheet.getRange(rowNum, 17).setValue(nextStatus); // Column Q = Payment Status
      if (payload.paidAmount !== undefined) {
        var totalFee = Number(sheet.getRange(rowNum, 13).getValue()) || 0;
        var paidAmount = Math.max(0, Math.round(Number(payload.paidAmount) || 0));
        sheet.getRange(rowNum, 14).setValue(paidAmount);
        sheet.getRange(rowNum, 15).setValue(Math.max(0, totalFee - paidAmount));
      }
      return jsonResponse({ ok: true, studentId: studentId, paymentStatus: nextStatus });
    }
  }

  return jsonResponse({ ok: false, error: 'Student ID not found in sheet.' });
}

function handleFetchReceipt_(payload) {
  var fileId = cleanStr_(payload.fileId, 160);
  if (!fileId || !/^[a-zA-Z0-9_-]{10,120}$/.test(fileId)) {
    return jsonResponse({
      ok: false,
      code: 'INVALID_FILE_ID',
      error: 'A valid Google Drive fileId is required.'
    });
  }

  try {
    var file = DriveApp.getFileById(fileId);
    if (!file) {
      return jsonResponse({ ok: false, code: 'FILE_NOT_FOUND', error: 'Receipt file not found in Google Drive.' });
    }
    var size = file.getSize();
    if (size > 8 * 1024 * 1024) {
      return jsonResponse({ ok: false, code: 'FILE_TOO_LARGE', error: 'Receipt file exceeds 8 MB limit.' });
    }
    var blob = file.getBlob();
    var mimeType = blob.getContentType() || 'application/octet-stream';
    var base64Data = Utilities.base64Encode(blob.getBytes());

    return jsonResponse({
      ok: true,
      fileId: file.getId(),
      fileName: file.getName(),
      mimeType: mimeType,
      fileUrl: file.getUrl(),
      base64Data: base64Data
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      code: 'DRIVE_FETCH_ERROR',
      error: err && err.message ? String(err.message) : 'Failed to fetch receipt from Google Drive.'
    });
  }
}

function getOrCreateDatabaseSheet_(props) {
  var sheetId = (props.getProperty('SHEET_ID') || '').trim();
  var ss = sheetId ? SpreadsheetApp.openById(sheetId) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Spreadsheet not found. Bind this script to your Google Sheet or set SHEET_ID in Script Properties.');
  }

  var sheet = ss.getSheetByName(TARGET_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TARGET_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SHEET_HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, SHEET_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#071328');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function findDuplicateAdmission_(sheet, email, whatsapp, course, transactionId) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { duplicate: false };

  var normEmail = email.trim().toLowerCase();
  var normPhone = whatsapp.replace(/\D/g, '');
  var normCourse = course.trim().toLowerCase();
  var normTid = transactionId.trim().toLowerCase();

  // Read columns A..R (1..18)
  var values = sheet.getRange(2, 1, lastRow - 1, 18).getValues();
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var existingId = String(row[0] || '').trim();
    var existingPhone = String(row[4] || '').replace(/\D/g, '');
    var existingEmail = String(row[5] || '').trim().toLowerCase();
    var existingCourse = String(row[8] || '').trim().toLowerCase();
    var existingTid = String(row[17] || '').trim().toLowerCase();

    if (normTid && existingTid && existingTid === normTid) {
      return {
        duplicate: true,
        code: 'DUPLICATE_TRANSACTION',
        existingStudentId: existingId,
        error: 'Duplicate submission blocked: Transaction ID "' + transactionId + '" has already been submitted (' + existingId + ').'
      };
    }

    var samePerson =
      (normEmail && existingEmail === normEmail) ||
      (normPhone.length >= 7 && existingPhone === normPhone);

    if (samePerson && existingCourse === normCourse) {
      return {
        duplicate: true,
        code: 'DUPLICATE_ADMISSION',
        existingStudentId: existingId,
        error: 'Duplicate submission blocked: You have already submitted an admission for "' + course + '" (Student ID: ' + existingId + ').'
      };
    }
  }

  return { duplicate: false };
}

function generateNextStudentId_(sheet) {
  var lastRow = sheet.getLastRow();
  var maxNum = 0;

  if (lastRow >= 2) {
    var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      var val = String(ids[i][0] || '').trim().toUpperCase();
      var match = val.match(/^STU(\d+)$/);
      if (match) {
        var n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) {
          maxNum = n;
        }
      }
    }
  }

  var nextNum = maxNum + 1;
  var padded = nextNum < 1000 ? ('000' + nextNum).slice(-3) : String(nextNum);
  return 'STU' + padded;
}

function uploadReceiptToDrive_(props, payloadFolderId, studentId, paymentDate, fileName, mimeType, base64Data) {
  var configuredFolderId = (props.getProperty('DRIVE_FOLDER_ID') || payloadFolderId || '').trim();
  var rootFolder;

  if (configuredFolderId) {
    rootFolder = DriveApp.getFolderById(configuredFolderId);
  } else {
    var existingRoots = DriveApp.getFoldersByName(DEFAULT_ROOT_FOLDER_NAME);
    rootFolder = existingRoots.hasNext()
      ? existingRoots.next()
      : DriveApp.createFolder(DEFAULT_ROOT_FOLDER_NAME);
  }

  var dateParts = parseDateParts_(paymentDate);
  var yearFolder = getOrCreateSubFolder_(rootFolder, dateParts.yearLabel);
  var monthFolder = getOrCreateSubFolder_(yearFolder, dateParts.monthLabel);
  var studentFolder = getOrCreateSubFolder_(monthFolder, studentId);

  var bytes = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = studentFolder.createFile(blob);

  return {
    fileId: file.getId(),
    fileUrl: file.getUrl(),
    folderPath: dateParts.yearLabel + ' / ' + dateParts.monthLabel + ' / ' + studentId
  };
}

function getOrCreateSubFolder_(parentFolder, name) {
  var existing = parentFolder.getFoldersByName(name);
  if (existing.hasNext()) {
    return existing.next();
  }
  return parentFolder.createFolder(name);
}

function parseDateParts_(dateStr) {
  var months = [
    '01 - January', '02 - February', '03 - March', '04 - April',
    '05 - May', '06 - June', '07 - July', '08 - August',
    '09 - September', '10 - October', '11 - November', '12 - December'
  ];

  var parsed = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(parsed.getTime())) {
    parsed = new Date();
  }

  return {
    yearLabel: String(parsed.getFullYear()),
    monthLabel: months[parsed.getMonth()] || '01 - January'
  };
}

function formatDateIso_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone() || 'Asia/Karachi', 'yyyy-MM-dd');
}

function cleanStr_(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
