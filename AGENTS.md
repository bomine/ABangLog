# Development Guide

이 프로젝트는 개인/소규모 방탈출 기록 MVP입니다. Vercel Hobby + Next.js Route Handler + Google Sheets 조합을 전제로 합니다.

## 절대 지켜야 할 규칙

- `Records` 시트 헤더 순서를 바꾸지 마세요. `lib/records.ts`의 `RECORD_HEADERS` 순서가 저장/수정 매핑의 기준입니다.
- `spoilerMemo`는 비관리자 API 응답에 절대 포함하면 안 됩니다.
- Google 서비스 계정 이메일, private key, 세션 시크릿, 관리자 PIN hash를 클라이언트 컴포넌트나 `NEXT_PUBLIC_` 환경변수에 노출하지 마세요.
- Google Sheets 접근 코드는 서버 전용 모듈에서만 호출하세요.
- 모든 API 입력은 `zod` 스키마로 검증하세요.
- create/update/delete는 매번 서버에서 쿠키 JWT를 검증해야 합니다.
- 삭제는 행 삭제가 아니라 `isDeleted = TRUE` soft delete만 사용하세요.
- 기능 변경 시 README의 설정, 보안, 운영 설명도 함께 갱신하세요.

## 작업 메모

- Google Sheets는 DB가 아니므로 동시 수정, 대규모 트래픽, 복잡한 쿼리에 취약합니다.
- update/delete는 항상 최신 시트를 읽고 id에 해당하는 row number를 다시 찾아야 합니다.
- `GOOGLE_PRIVATE_KEY`는 `process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n")` 형태로 줄바꿈을 복원해야 합니다.
