# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 현재 상태

`PRD.md`가 제품 명세다. 지금은 Next.js 스캐폴드와 의존성 설치만 끝났고 앱 코드는 아직 없다. 구현은 PRD 9장의 Phase 1~7 순서로 진행한다. 새 기능을 만들기 전에 `PRD.md`의 해당 절(API 설계, 데이터 모델, 디렉토리 구조)을 먼저 확인한다.

UI를 만들거나 수정할 때는 `ui.md`(UI 가이드)를 먼저 확인한다. 디자인 토큰, 대시보드 레이아웃, 카테고리 바, 뉴스 카드 스타일이 정리되어 있다.

## 명령어

```bash
npm run dev      # 개발 서버 (turbopack), http://localhost:3000
npm run build    # 프로덕션 빌드 (turbopack)
npm run lint     # ESLint (flat config: eslint.config.mjs)
```

테스트 러너는 설정되어 있지 않다. DB 마이그레이션에는 `drizzle-kit`(devDependency)을 쓰며, `drizzle.config.js`는 Phase 2에서 만든다.

## 슬래시 명령

- `/news-workflow [브랜치 이름]` (`.claude/commands/news-workflow.md`): 새 기능 개발 워크플로우다. 사용자가 이 명령으로 시작한 작업은 파일에 정해진 순서를 따른다.
  1. main 브랜치인지 확인한다. 아니면 경고하고 이동할지 묻는다.
  2. 새 브랜치를 만든다. 이름이 없으면 기능을 물어보고 `feature/영어-소문자-하이픈` 형식으로 제안한다.
  3. "이제 개발을 시작하세요!"라고 안내하고 이 파일의 기술 스택과 컨벤션을 다시 알려준다.
  4. 사용자가 '완료' 또는 'done'이라고 하면 변경 파일 목록과 커밋 메시지를 제안하고, 확인을 받으면 커밋한 뒤 main에 병합한다(`--no-ff`).
  5. 병합 후 작업 내용을 요약한다. push와 브랜치 삭제는 요청이 있을 때만 한다.

## 아키텍처

AI 뉴스 수집 앱이다. RSS를 수집하고, Claude가 한국어 번역·요약·카테고리 분류를 한 뒤, 카드 UI로 보여주고 Notion에 저장한다.

- 스택: Next.js 15 App Router, JavaScript(TypeScript 아님), Tailwind v4(라이트 모드), Clerk 인증, Neon PostgreSQL + Drizzle ORM, `@anthropic-ai/sdk`, `rss-parser`, `@modelcontextprotocol/sdk`.
- 핵심 파이프라인은 `POST /api/news/fetch`다. RSS 피드를 병렬 수집하고 → `guid`로 이미 저장된 기사를 걸러내고 → 새 기사만 Claude로 3~5개씩 병렬 처리해서 → DB에 저장한다. 이 흐름은 여러 모듈에 걸쳐 있다 (`lib/rss/parser.js`, `lib/claude/processor.js`, `lib/db/*`).
- 분류는 DB의 `categories` 테이블 기준이고, 맞는 카테고리가 없으면 '기타'로 보낸다. 카테고리를 삭제해도 기사는 남고 미분류가 된다 (`articles.category_id`는 null 가능해야 한다).
- Notion 저장은 Notion API 직접 호출이 아니라 MCP 서버(`NOTION_MCP_SERVER_URL`)를 거친다 (`lib/notion/mcp.js`). 저장 후 `articles.notion_page_id`를 채우고, 이 값으로 카드의 저장 완료 상태를 판단한다.
- 인증은 `middleware.js`의 Clerk가 맡는다. `/dashboard`는 보호하고 `/sign-in`, `/sign-up`은 공개한다. 환경변수 목록은 PRD 8장에 있다.
- 비기능 요건: RSS 피드 일부가 실패해도 나머지는 처리해야 하고(에러 내성), 같은 기사를 Claude로 중복 처리하면 안 된다(비용).

## 컨벤션 (PRD 4장)

- JavaScript, 카멜 케이스, 2칸 들여쓰기, 주석은 한글로 쓴다.
- import 별칭은 `@/*`이고 프로젝트 루트를 가리킨다. `src/` 디렉토리는 없다.

## 주의사항

- Clerk 7.x가 react 19.1.4 이상을 요구해서 react/react-dom을 `~19.1.4`로 올려 뒀다. react를 내리면 설치가 깨진다.
- PRD 3.2절은 "3개 RSS 피드"라고 쓰는데 표에는 2개(TechCrunch AI, The Verge Tech)만 있다. 구현 전에 확정해야 한다.
- `.env.local`은 키 이름만 있고 값이 비어 있다. `.env*`는 gitignore 대상이다.
