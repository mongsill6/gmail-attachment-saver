/**
 * Gmail Attachment Saver
 * Gmail 첨부파일을 자동으로 Google Drive에 저장하는 GAS 스크립트
 */

// ─── 메인 함수 ───

function saveAttachments() {
  const threads = GmailApp.search(CONFIG.GMAIL_QUERY, 0, CONFIG.MAX_THREADS);
  if (threads.length === 0) {
    Logger.log('처리할 메일이 없습니다.');
    return;
  }

  const rootFolder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const label = getOrCreateLabel_(CONFIG.PROCESSED_LABEL);
  let savedCount = 0;

  for (const thread of threads) {
    const messages = thread.getMessages();

    for (const message of messages) {
      const attachments = message.getAttachments();
      if (attachments.length === 0) continue;

      const sender = extractSenderName_(message.getFrom());
      const date = formatDate_(message.getDate());
      const targetFolder = getTargetFolder_(rootFolder, sender, date);

      for (const attachment of attachments) {
        if (!isAllowedType_(attachment)) continue;
        if (exceedsMaxSize_(attachment)) continue;

        const fileName = buildFileName_(sender, date, attachment.getName());

        if (isDuplicate_(targetFolder, fileName, attachment.getSize())) {
          Logger.log('중복 건너뜀: ' + fileName);
          continue;
        }

        const file = targetFolder.createFile(attachment.copyBlob().setName(fileName));
        savedCount++;

        logToSheet_({
          date: new Date(),
          sender: message.getFrom(),
          fileName: fileName,
          size: attachment.getSize(),
          path: getFolderPath_(targetFolder) + '/' + fileName,
          messageSubject: message.getSubject(),
        });

        Logger.log('저장 완료: ' + fileName);
      }
    }

    thread.addLabel(label);
  }

  Logger.log('총 ' + savedCount + '개 첨부파일 저장 완료');
}

// ─── 라벨 관리 ───

function getOrCreateLabel_(labelName) {
  let label = GmailApp.getUserLabelByName(labelName);
  if (!label) {
    label = GmailApp.createLabel(labelName);
  }
  return label;
}

// ─── 발신자 이름 추출 ───

function extractSenderName_(fromField) {
  // "홍길동 <hong@example.com>" → "홍길동"
  // "hong@example.com" → "hong"
  const match = fromField.match(/^"?([^"<]+)"?\s*</);
  if (match) return match[1].trim();

  const emailMatch = fromField.match(/^([^@]+)@/);
  return emailMatch ? emailMatch[1] : fromField;
}

// ─── 날짜 포맷 ───

function formatDate_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

// ─── 대상 폴더 결정 ───

function getTargetFolder_(rootFolder, sender, date) {
  switch (CONFIG.SUBFOLDER_MODE) {
    case 'sender':
      return getOrCreateSubfolder_(rootFolder, sanitizeFolderName_(sender));
    case 'date':
      return getOrCreateSubfolder_(rootFolder, date);
    case 'both':
      const senderFolder = getOrCreateSubfolder_(rootFolder, sanitizeFolderName_(sender));
      return getOrCreateSubfolder_(senderFolder, date);
    default:
      return rootFolder;
  }
}

function getOrCreateSubfolder_(parent, name) {
  const folders = parent.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parent.createFolder(name);
}

function sanitizeFolderName_(name) {
  return name.replace(/[\\/:*?"<>|]/g, '_').substring(0, 100);
}

// ─── 파일 타입 필터 ───

function isAllowedType_(attachment) {
  if (CONFIG.ALLOWED_MIME_TYPES.length === 0) return true;
  return CONFIG.ALLOWED_MIME_TYPES.includes(attachment.getContentType());
}

// ─── 파일 크기 체크 ───

function exceedsMaxSize_(attachment) {
  return attachment.getSize() > CONFIG.MAX_FILE_SIZE;
}

// ─── 파일명 생성 ───

function buildFileName_(sender, date, originalName) {
  return CONFIG.FILENAME_PATTERN
    .replace('{sender}', sanitizeFolderName_(sender))
    .replace('{date}', date)
    .replace('{original}', originalName);
}

// ─── 중복 체크 ───

function isDuplicate_(folder, fileName, fileSize) {
  const files = folder.getFilesByName(fileName);
  while (files.hasNext()) {
    if (files.next().getSize() === fileSize) return true;
  }
  return false;
}

// ─── 폴더 경로 ───

function getFolderPath_(folder) {
  const parts = [];
  let current = folder;
  while (current) {
    parts.unshift(current.getName());
    try {
      const parents = current.getParents();
      current = parents.hasNext() ? parents.next() : null;
    } catch (e) {
      break;
    }
  }
  return parts.join('/');
}

// ─── 로그 시트 ───

function logToSheet_(entry) {
  if (!CONFIG.LOG_SPREADSHEET_ID) return;

  try {
    const ss = SpreadsheetApp.openById(CONFIG.LOG_SPREADSHEET_ID);
    let sheet = ss.getSheetByName(CONFIG.LOG_SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.LOG_SHEET_NAME);
      sheet.appendRow(['날짜', '발신자', '파일명', '크기(bytes)', '저장 경로', '메일 제목']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
    }

    sheet.appendRow([
      entry.date,
      entry.sender,
      entry.fileName,
      entry.size,
      entry.path,
      entry.messageSubject,
    ]);
  } catch (e) {
    Logger.log('로그 기록 실패: ' + e.message);
  }
}

// ─── 트리거 설정 ───

function createHourlyTrigger() {
  deleteExistingTriggers_();
  ScriptApp.newTrigger('saveAttachments')
    .timeBased()
    .everyHours(1)
    .create();
  Logger.log('매시간 트리거 설정 완료');
}

function createDailyTrigger() {
  deleteExistingTriggers_();
  ScriptApp.newTrigger('saveAttachments')
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();
  Logger.log('매일 09시 트리거 설정 완료');
}

function deleteExistingTriggers_() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'saveAttachments')
    .forEach(t => ScriptApp.deleteTrigger(t));
}
