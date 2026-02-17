# Gmail Attachment Saver

Gmail 첨부파일을 자동으로 Google Drive에 저장하는 Google Apps Script 프로젝트입니다.

## 주요 기능

- **Gmail 검색 쿼리** 기반 대상 메일 필터링
- **MIME 타입 필터링** — PDF, 이미지, 엑셀 등 원하는 파일만 저장
- **Drive 폴더 자동 정리** — 발신자별/날짜별 하위 폴더 자동 생성
- **파일명 규칙** — `발신자_날짜_원본파일명` 형식 적용
- **중복 방지** — 파일명 + 크기 기반 중복 체크
- **처리 완료 라벨링** — 재처리 방지
- **로그 시트** — 날짜, 발신자, 파일명, 크기, 저장 경로 자동 기록
- **자동 실행** — 매 시간 또는 매일 트리거

## 설치 방법

### 1. 스크립트 생성

1. [Google Apps Script](https://script.google.com) 접속
2. **새 프로젝트** 생성
3. `Code.gs`와 `Config.gs` 파일 내용을 복사하여 붙여넣기

### 2. 설정

`Config.gs`에서 환경에 맞게 값을 수정합니다:

```javascript
DRIVE_FOLDER_ID: 'YOUR_FOLDER_ID_HERE',  // Drive 폴더 ID
GMAIL_QUERY: 'has:attachment -label:attachment-saved',  // 검색 쿼리
```

**Drive 폴더 ID 확인 방법:**
Google Drive에서 대상 폴더를 열면 URL이 `https://drive.google.com/drive/folders/1ABC...` 형태입니다. `folders/` 뒤의 문자열이 폴더 ID입니다.

### 3. 권한 승인

최초 실행 시 Gmail, Drive, Spreadsheet 접근 권한을 요청합니다. **고급** → **안전하지 않은 앱으로 이동**을 클릭하여 승인합니다.

### 4. 트리거 설정

Apps Script 편집기에서 함수를 실행합니다:

- `createHourlyTrigger()` — 매시간 자동 실행
- `createDailyTrigger()` — 매일 오전 9시 실행

## 설정 옵션

| 옵션 | 설명 | 기본값 |
|------|------|--------|
| `GMAIL_QUERY` | Gmail 검색 쿼리 | `has:attachment -label:attachment-saved` |
| `DRIVE_FOLDER_ID` | 저장 대상 Drive 폴더 ID | (필수 입력) |
| `SUBFOLDER_MODE` | 하위 폴더 구조 (`sender`/`date`/`both`/`none`) | `both` |
| `ALLOWED_MIME_TYPES` | 허용 파일 타입 (빈 배열=전체) | PDF, 이미지, Office |
| `FILENAME_PATTERN` | 파일명 규칙 | `{sender}_{date}_{original}` |
| `MAX_FILE_SIZE` | 최대 파일 크기 | 25MB |
| `MAX_THREADS` | 한 번에 처리할 최대 메일 수 | 20 |
| `LOG_SPREADSHEET_ID` | 로그 시트 ID (빈 문자열=로그 안 함) | `` |

## 이커머스 활용 예시

### 📄 거래명세서 자동 수집

```javascript
GMAIL_QUERY: 'from:accounting@supplier.com subject:거래명세서 has:attachment',
ALLOWED_MIME_TYPES: ['application/pdf'],
SUBFOLDER_MODE: 'date',
```

### 📦 공급사 송장 정리

```javascript
GMAIL_QUERY: 'label:공급사 has:attachment',
SUBFOLDER_MODE: 'sender',
FILENAME_PATTERN: '{sender}_{date}_{original}',
```

### 📝 계약서 아카이브

```javascript
GMAIL_QUERY: 'subject:계약서 OR subject:contract has:attachment',
ALLOWED_MIME_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
```

### 🖼️ 상품 이미지 수집

```javascript
GMAIL_QUERY: 'from:designer@company.com subject:상품이미지 has:attachment',
ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png'],
SUBFOLDER_MODE: 'date',
```

## 폴더 구조 예시

```
Google Drive/
└── 첨부파일저장/              ← DRIVE_FOLDER_ID
    ├── 홍길동/                ← 발신자
    │   ├── 2026-02-17/       ← 날짜
    │   │   ├── 홍길동_2026-02-17_invoice.pdf
    │   │   └── 홍길동_2026-02-17_receipt.xlsx
    │   └── 2026-02-18/
    │       └── 홍길동_2026-02-18_contract.pdf
    └── 김철수/
        └── 2026-02-17/
            └── 김철수_2026-02-17_report.pdf
```

## 로그 시트 예시

| 날짜 | 발신자 | 파일명 | 크기(bytes) | 저장 경로 | 메일 제목 |
|------|--------|--------|-------------|-----------|-----------|
| 2026-02-17 10:30 | hong@example.com | 홍길동_2026-02-17_invoice.pdf | 245,760 | 첨부파일저장/홍길동/2026-02-17/... | 2월 거래명세서 |

## 라이선스

MIT License
