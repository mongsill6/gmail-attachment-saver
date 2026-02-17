/**
 * Gmail Attachment Saver - 설정
 * 
 * 사용 전 반드시 아래 값들을 환경에 맞게 수정하세요.
 */

const CONFIG = {
  // ─── Gmail 검색 쿼리 ───
  // Gmail 검색 연산자 사용 가능: from, subject, label, has:attachment 등
  GMAIL_QUERY: 'has:attachment -label:attachment-saved',

  // ─── 처리 완료 라벨 ───
  PROCESSED_LABEL: 'attachment-saved',

  // ─── Drive 대상 폴더 ID ───
  // Google Drive 폴더 URL에서 folders/ 뒤의 ID
  // 예: https://drive.google.com/drive/folders/1ABC... → '1ABC...'
  DRIVE_FOLDER_ID: 'YOUR_FOLDER_ID_HERE',

  // ─── 하위 폴더 구조 ───
  // 'sender'  → 발신자별 폴더
  // 'date'    → 날짜별 폴더 (YYYY-MM-DD)
  // 'both'    → 발신자/날짜 2단계
  // 'none'    → 루트에 저장
  SUBFOLDER_MODE: 'both',

  // ─── 파일 타입 필터 (MIME 타입) ───
  // 빈 배열 [] → 모든 첨부파일 저장
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',  // xlsx
    'application/vnd.ms-excel',                                            // xls
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
    'application/msword',                                                  // doc
    'application/zip',
  ],

  // ─── 파일명 규칙 ───
  // '{sender}_{date}_{original}' → 홍길동_2026-02-17_invoice.pdf
  // '{original}' → 원본 파일명 그대로
  FILENAME_PATTERN: '{sender}_{date}_{original}',

  // ─── 최대 파일 크기 (바이트) ───
  // 25MB = 25 * 1024 * 1024
  MAX_FILE_SIZE: 25 * 1024 * 1024,

  // ─── 한 번 실행 시 최대 처리 메일 수 ───
  // GAS 실행 시간 제한(6분) 고려
  MAX_THREADS: 20,

  // ─── 로그 스프레드시트 ID ───
  // 빈 문자열이면 로그 기록 안 함
  LOG_SPREADSHEET_ID: '',

  // ─── 로그 시트 이름 ───
  LOG_SHEET_NAME: 'AttachmentLog',
};
