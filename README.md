# AI 뉴스 수집 앱

해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·분류해서 카드로 보여주는 웹 앱입니다. 마음에 드는 뉴스는 버튼 하나로 Notion에 저장할 수 있습니다.

## 주요 기능

- **뉴스 수집**: TechCrunch AI, The Verge AI의 RSS를 병렬로 가져옵니다(최근 24시간). 피드 일부가 실패해도 나머지는 처리하고, 이미 저장한 기사(`guid` 기준)는 Claude로 다시 처리하지 않습니다.
- **AI 처리**: Claude(`claude-haiku-5-5`)가 한국어 번역, 3~4문장 요약, 카테고리 분류를 합니다. 맞는 카테고리가 없으면 '기타'로 분류합니다.
- **대시보드**: 뉴스 카드 목록, 카테고리 필터, 페이지네이션을 제공합니다. Clerk로 로그인해야 접근할 수 있습니다.
- **카테고리 관리**: 카테고리를 추가할 수 있습니다. 수정과 삭제는 아직 구현 전입니다.
- **뉴스 저장**: 카드의 '뉴스 저장' 버튼을 누르면 Notion 데이터베이스에 저장하고, 버튼이 '✓ 저장됨'으로 바뀝니다.

## 기술 스택

| 구분 | 기술 |
|---|---|
| 프레임워크 | Next.js 15 (App Router), JavaScript |
| 스타일 | Tailwind CSS v4 (라이트 모드) |
| 인증 | Clerk |
| 데이터베이스 | Neon PostgreSQL + Drizzle ORM |
| AI | Claude (`@anthropic-ai/sdk`) |
| RSS | `rss-parser` |
| Notion 저장 | Notion MCP 서버 (`@modelcontextprotocol/sdk`, `@notionhq/notion-mcp-server`) |

## 시작하기

### 준비물

- Node.js 20.12 이상 (`process.loadEnvFile`을 사용합니다)
- [Clerk](https://clerk.com) 애플리케이션
- [Neon](https://neon.tech) 데이터베이스
- [Anthropic API 키](https://console.anthropic.com)
- (뉴스 저장 기능을 쓸 때) Notion Integration 토큰과 저장용 데이터베이스

### 1. 설치

```bash
npm install
```

> Clerk 7.x가 react 19.1.4 이상을 요구해서 react와 react-dom을 `~19.1.4`로 고정했습니다. 내리면 설치가 깨집니다.

### 2. 환경변수

프로젝트 루트에 `.env.local`을 만들고 아래 값을 채웁니다. 이 파일은 `.gitignore` 대상이라 커밋되지 않습니다.

```bash
# Clerk 인증
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Neon PostgreSQL
DATABASE_URL=

# Claude
ANTHROPIC_API_KEY=

# Notion (뉴스 저장 기능)
NOTION_API_TOKEN=
NOTION_DATABASE_ID=
NOTION_MCP_SERVER_URL=http://127.0.0.1:3001/mcp
NOTION_MCP_AUTH_TOKEN=
```

| 변수 | 설명 |
|---|---|
| `DATABASE_URL` | Neon 연결 문자열 |
| `NOTION_API_TOKEN` | Notion Integration 토큰. MCP 서버가 Notion API를 호출할 때 씁니다. |
| `NOTION_DATABASE_ID` | 저장할 Notion 데이터베이스 ID (URL의 32자리) |
| `NOTION_MCP_SERVER_URL` | 앱이 접속할 MCP 서버 주소. 포트를 바꾸면 서버도 그 포트로 뜹니다. |
| `NOTION_MCP_AUTH_TOKEN` | 앱과 MCP 서버 사이의 인증 토큰. 임의의 긴 문자열이면 되고 `openssl rand -hex 32`로 만들 수 있습니다. |

### 3. 데이터베이스 준비

```bash
npx drizzle-kit migrate      # 테이블 생성
node scripts/seed.mjs        # 기본 카테고리 7개 등록 (여러 번 실행해도 안전)
```

화면 확인용 샘플 기사가 필요하면 `node scripts/seed-sample-articles.mjs`를 실행합니다.

### 4. 실행

```bash
npm run dev                  # 개발 서버: http://localhost:3000
```

뉴스 저장 기능을 쓰려면 터미널을 하나 더 열어 MCP 서버도 켭니다. 꺼져 있으면 저장이 실패하고, 뉴스 가져오기와 목록 보기는 영향이 없습니다.

```bash
npm run notion-mcp           # Notion MCP 서버: 127.0.0.1:3001
```

## Notion 저장 설정

1. [Notion Integration](https://www.notion.so/profile/integrations)을 만들고 토큰을 `NOTION_API_TOKEN`에 넣습니다.
2. 아래 컬럼으로 데이터베이스를 만듭니다. **컬럼 이름은 코드(`lib/notion/mcp.js`)가 그대로 쓰므로 바꾸면 안 됩니다.**

   | 컬럼 | 타입 |
   |---|---|
   | 제목 | Title |
   | 요약 | Text |
   | 카테고리 | Select |
   | 출처 | Select |
   | 원문 링크 | URL |
   | 날짜 | Date |

3. 데이터베이스 페이지의 `⋯ → 연결`에서 위 Integration을 추가합니다. 빠뜨리면 권한 오류가 납니다.
4. 데이터베이스 URL의 32자리 ID를 `NOTION_DATABASE_ID`에 넣습니다.

저장 흐름은 다음과 같습니다.

```
'뉴스 저장' 클릭 → POST /api/notion → Notion MCP 서버(내 PC) → Notion API → 데이터베이스
```

MCP 서버는 내 PC에서 실행되는 중계 프로그램이고, 데이터는 Notion 클라우드에 저장됩니다. 서버에 배포한다면 MCP 서버도 별도로 실행해야 하고 `NOTION_MCP_SERVER_URL`을 그 주소로 바꿔야 합니다. 자세한 설명은 [`mcp-개요.md`](mcp-개요.md)를 보세요.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 (Turbopack) |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint |
| `npm run notion-mcp` | Notion MCP 서버 실행 |
| `npx drizzle-kit generate` | 스키마 변경으로 마이그레이션 파일 생성 |
| `npx drizzle-kit migrate` | 마이그레이션 적용 |

테스트 러너는 설정되어 있지 않습니다.

## API

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/news/fetch` | RSS 수집 → 신규 기사만 Claude 처리 → DB 저장 |
| POST | `/api/categories` | 카테고리 추가 |
| POST | `/api/notion` | 기사 하나를 Notion에 저장 (`{ "articleId": 1 }`) |

모든 API는 로그인(Clerk)이 필요합니다. 대시보드의 기사 목록은 서버 컴포넌트가 DB에서 직접 읽습니다.

## 디렉토리 구조

```
app/
  (main)/dashboard/     대시보드 페이지
  api/                  news/fetch, categories, notion
components/
  news/                 뉴스 카드, 그리드, 페이지네이션, 가져오기·저장 버튼
  category/             카테고리 필터, 추가 모달
  auth/, layout/        로그인 안내, 헤더
lib/
  rss/                  피드 목록, RSS 파서
  claude/               번역·요약·분류 처리
  db/                   Drizzle 스키마와 연결
  notion/               Notion MCP 클라이언트
scripts/                seed, Notion MCP 서버 실행
drizzle/                마이그레이션
```

`src/` 디렉토리는 없고, import 별칭 `@/*`는 프로젝트 루트를 가리킵니다.

## 개발 현황

[`PRD.md`](PRD.md) 9장의 단계 기준입니다.

| 단계 | 내용 | 상태 |
|---|---|---|
| Phase 1 | Next.js 초기화, Clerk 인증 | 완료 |
| Phase 2 | Neon 연결, Drizzle 스키마, seed | 완료 |
| Phase 3 | RSS 수집, Claude 처리 파이프라인 | 완료 |
| Phase 4 | 대시보드, 뉴스 카드 | 완료 |
| Phase 5 | 카테고리 필터, 추가 | 진행 중 (수정·삭제 남음) |
| Phase 6 | Notion 저장 | 완료 (브라우저 동작 확인 남음) |
| Phase 7 | 에러 핸들링, 로딩 UX, 반응형 점검 | 예정 |

## 참고 문서

- [`PRD.md`](PRD.md): 제품 명세
- [`ui.md`](ui.md): UI 가이드 (디자인 토큰, 레이아웃, 카드 스타일)
- [`mcp-개요.md`](mcp-개요.md): MCP 개념과 Notion·Neon 연동 비교
- [`CLAUDE.md`](CLAUDE.md): Claude Code용 프로젝트 지침
