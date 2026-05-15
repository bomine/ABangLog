# A Bang Log

방탈출 플레이 기록을 개인 또는 아주 작은 모임에서 관리하기 위한 Next.js MVP입니다. Vercel 무료 Hobby 플랜에 올리고, 별도 DB 없이 Google Sheets를 저장소처럼 사용합니다.

이 프로젝트는 개인/소규모 MVP용이며 민감정보 저장에 부적합합니다. Google Sheets는 진짜 데이터베이스가 아니므로 동시 수정, 대규모 트래픽, 복잡한 권한 관리, 강한 정합성이 필요한 서비스에는 맞지 않습니다.

## 구조

- Frontend: Next.js App Router, React, TypeScript
- API: `app/api/*` Route Handlers
- Storage: Google Spreadsheet
- Auth: 관리자 PIN + bcrypt hash
- Session: httpOnly secure cookie에 저장한 JWT
- Google 인증: Google Cloud Service Account

주요 폴더:

- `app/`: 화면과 Route Handler
- `components/`: UI 컴포넌트
- `lib/`: 인증, Google Sheets, 스키마, 통계 로직
- `scripts/`: PIN hash 생성, 시트 초기화

## 왜 Vercel + Next.js + Google Sheets인가

무료에 가깝게 빠르게 배포할 수 있고, 소규모 기록 서비스에서는 Google Sheets가 관리자용 백오피스처럼 동작합니다. 브라우저는 Google Sheets API를 직접 호출하지 않고, Next.js 서버리스 API만 Google Sheets에 접근합니다. 덕분에 서비스 계정 private key가 클라이언트 번들에 들어가지 않습니다.

한계도 분명합니다. Google Sheets는 DB가 아니므로 동시 수정 충돌, API quota, 느린 응답, 복잡한 검색/정렬, 대규모 데이터 처리에 약합니다. 중요한 개인정보나 민감정보는 저장하지 마세요.

## Google Cloud 설정

1. Google Cloud Console에서 새 프로젝트를 만듭니다.
2. APIs & Services에서 Google Sheets API를 활성화합니다.
3. IAM & Admin 또는 Service Accounts에서 서비스 계정을 만듭니다.
4. 서비스 계정 JSON key를 생성합니다.
5. JSON의 `client_email`을 복사합니다.
6. 사용할 Google Spreadsheet를 만들고 서비스 계정 email에 Editor 권한을 부여합니다.
7. Spreadsheet URL의 `/d/{SPREADSHEET_ID}/edit` 부분에서 Spreadsheet ID를 복사합니다.

## 환경변수

`.env.local`을 만들고 아래 값을 채웁니다.

```env
GOOGLE_SHEETS_SPREADSHEET_ID="your-spreadsheet-id"
THEME_LIST_SPREADSHEET_ID="1aPaLlU-rbkp1mgcy2JUPlh9dMPQUSPCHStnWdACe5Ig"
GOOGLE_SERVICE_ACCOUNT_EMAIL="escape-records@your-project.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_PIN_HASH="\$2a\$10\$..."
SESSION_SECRET="replace-with-at-least-32-random-characters"
```

Vercel 환경변수에 `GOOGLE_PRIVATE_KEY`를 넣을 때 줄바꿈이 깨질 수 있습니다. 한 줄 문자열에 `\n`을 포함해 넣으면 코드에서 `replace(/\\n/g, "\n")`로 복원합니다.

민감정보에는 절대 `NEXT_PUBLIC_` 접두사를 붙이지 마세요.

## 로컬 실행

```bash
npm install
npm run hash-pin
npm run init-sheet
npm run dev
```

`npm run hash-pin`은 PIN을 입력받아 bcrypt hash를 출력합니다. 인자로도 실행할 수 있습니다.

```bash
npm run hash-pin -- 123456
```

출력된 hash를 `ADMIN_PIN_HASH`에 넣습니다.
`.env.local`에 직접 넣을 때 bcrypt hash의 `$`는 변수 확장으로 해석될 수 있으므로 `\$2b\$10...`처럼 `$` 앞에 역슬래시를 붙이세요.

`npm run init-sheet`는 `Records` 시트를 만들고 헤더를 보정합니다. 이미 시트가 있으면 중복 생성하지 않습니다.

## 테마 목록 시트

`THEME_LIST_SPREADSHEET_ID`는 기록 등록 폼의 테마 선택 목록을 읽는 Spreadsheet ID입니다. 현재 기본값은 공유받은 테마 목록 시트 ID입니다.

첫 번째 시트의 첫 행을 헤더로 보고 아래 이름을 자동 인식합니다.

- 테마명: `roomName`, `themeName`, `테마명`, `테마`
- 브랜드: `brand`, `브랜드`
- 지점: `branch`, `지점`
- 지역: `area`, `지역`
- URL: `themeUrl`, `url`, `링크`, `예약링크`
- 장르: `genre`, `장르`
- 태그: `tags`, `태그`

헤더를 찾지 못하면 앞쪽 컬럼 순서대로 테마명, 브랜드, 지점, 지역, URL, 장르, 태그로 해석합니다.

Google Sheet를 수정하면 API는 캐시하지 않고 매번 최신 값을 읽습니다. 웹 화면은 목록/통계/테마 선택 목록을 30초마다 자동으로 다시 불러오며, 새로고침하거나 기록 폼을 다시 열어도 최신 시트 값을 읽습니다.

## Vercel 배포

1. GitHub에 저장소를 올립니다. `.env.local`과 서비스 계정 JSON key는 절대 커밋하지 마세요.
2. Vercel에서 New Project로 저장소를 연결합니다.
3. Environment Variables에 아래 값을 등록합니다.
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_PRIVATE_KEY`
   - `ADMIN_PIN_HASH`
   - `SESSION_SECRET`
4. 배포합니다.
5. 환경변수를 수정했다면 반드시 재배포해야 반영됩니다.

## 사용 방법

- 비로그인 사용자는 기록 목록, 검색, 필터, 공개 후기, 통계를 볼 수 있습니다.
- 관리자는 PIN 로그인 후 새 기록을 추가하고, 기존 기록을 수정하거나 삭제 처리할 수 있습니다.
- 삭제는 실제 행 삭제가 아니라 `isDeleted`를 `TRUE`로 바꿉니다.
- 스포일러 메모는 관리자 로그인 상태에서만 UI와 API 응답에 포함됩니다.

## 데이터 백업

- Google Sheet 파일을 복사합니다.
- Google Sheets에서 CSV로 다운로드합니다.

정기 백업이 필요한 수준의 데이터라면 실제 DB 사용을 검토하세요.

## 보안 주의

- 서비스 계정 key를 GitHub에 올리지 마세요.
- `GOOGLE_PRIVATE_KEY`, `SESSION_SECRET`, `ADMIN_PIN_HASH`는 서버 환경변수로만 관리하세요.
- `NEXT_PUBLIC_` 환경변수에 비밀값을 넣지 마세요.
- 이 프로젝트는 개인/소규모 MVP용이며 민감정보 저장에 부적합합니다.
- 관리자 PIN 원문은 저장하지 않고 bcrypt hash만 저장합니다.

## 문제 해결

Google Sheets API 권한 오류:
서비스 계정 email을 Sheet에 Editor로 공유했는지 확인하세요. Sheets API 활성화도 확인해야 합니다.

private key 줄바꿈 오류:
Vercel 환경변수의 private key를 한 줄로 넣고 줄바꿈을 `\n`으로 표현하세요.

서비스 계정에 Sheet 공유를 안 했을 때:
API는 403 또는 not found처럼 보이는 오류를 낼 수 있습니다. 사람 계정이 아니라 서비스 계정 email을 공유해야 합니다.

Vercel 환경변수가 반영되지 않을 때:
환경변수 저장 후 재배포가 필요합니다.

Records 시트 헤더가 꼬였을 때:
`npm run init-sheet`를 다시 실행해 헤더를 보정하세요. 헤더 순서는 `lib/records.ts`의 `RECORD_HEADERS`와 같아야 합니다.

관리자 PIN을 바꾸고 싶을 때:
`npm run hash-pin`으로 새 hash를 만들고 `ADMIN_PIN_HASH`를 교체한 뒤 재배포하세요.
