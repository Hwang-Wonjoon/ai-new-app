# MCP 개요

AI 뉴스 앱에 '뉴스 저장' 기능을 만들면서 나눈 MCP 관련 질문과 답변을 주제별로 정리한 문서다.

## 요약

- **MCP는 특정 서버가 아니라 통신 규약**이다. 규약대로 동작하는 프로그램이면 어디서 실행되든 MCP 서버다.
- **AI 모델이 없어도 MCP를 쓸 수 있다.** 이 앱은 코드가 직접 도구를 호출한다.
- **Claude Code의 Notion 연결과 뉴스 앱의 Notion 연결은 별개**다.
- 이 앱은 현재 **내 Mac에서 실행하는 MCP 서버**를 거쳐 Notion에 저장한다.

---

## 1. MCP의 기본 개념

MCP(Model Context Protocol)는 "어떤 도구가 있고, 어떻게 호출하는가"를 정한 통신 규약이다.

| 구분 | 역할 | 이 프로젝트의 예 |
|---|---|---|
| MCP 클라이언트 | 접속해서 도구 호출을 요청 | 뉴스 앱 (`lib/notion/mcp.js`), Claude Code |
| MCP 서버 | 요청을 받아 도구를 실행 | `@notionhq/notion-mcp-server`, `mcp.notion.com` |
| 도구(tool) | 서버가 제공하는 기능 | 페이지 생성 (`API-post-page`) |

### AI 모델이 꼭 필요한가

필요 없다. 차이는 **누가 도구를 고르느냐**다.

| 클라이언트 | 도구를 고르는 쪽 | 예 |
|---|---|---|
| Claude Code | AI 모델 | "노션에 컬럼 추가해 줘"를 해석해 도구와 값을 결정 |
| 뉴스 앱 | 미리 작성한 코드 | 버튼을 누르면 항상 같은 도구를 같은 방식으로 호출 |

```js
// lib/notion/mcp.js: AI 없이 코드가 직접 도구를 지정한다
await callTool(client, "post-page", { parent, properties });
```

---

## 2. MCP 서버를 제공하는 방식

| | 호스티드(원격) 방식 | 패키지 방식 |
|---|---|---|
| 실행하는 곳 | 제공자의 서버 | 내 PC 또는 내 서버 |
| 사용 준비 | URL 등록 | 패키지 설치 후 실행 |
| 접속 방식 | HTTP | stdio 또는 HTTP |
| 인증 | 주로 OAuth 로그인 | 주로 API 토큰 |
| 업데이트 | 제공자가 처리 | 직접 버전을 올림 |
| Notion의 예 | `https://mcp.notion.com/mcp` | `@notionhq/notion-mcp-server` |

- 두 방식을 모두 제공하지 않는 서비스도 많다.
- Notion의 패키지는 README에 "더 이상 적극적으로 관리하지 않으며 향후 중단될 수 있다"고 적혀 있다.

### 패키지 방식의 실행 위치

패키지 방식은 "로컬 전용"이 아니다.

| 실행 위치 | 주소 예 | 가능한 접속 방식 |
|---|---|---|
| 내 PC (앱과 같은 곳) | `http://127.0.0.1:3001/mcp` | stdio 또는 HTTP |
| 원격 서버 | `https://내서버주소/mcp` | HTTP |

원격 서버에 올릴 때는 HTTPS, 인증, 외부 접속 허용(`--host`) 설정이 필요하고, 앱의 `NOTION_MCP_SERVER_URL`을 그 주소로 바꿔야 한다.

### stdio와 HTTP

| | stdio | HTTP |
|---|---|---|
| 서버를 켜는 주체 | 클라이언트가 자식 프로세스로 실행 | 따로 켜 두고 접속 |
| 통신 | 표준 입출력 | 포트에서 요청 대기(listening) |
| 적합한 경우 | 한 컴퓨터에서 혼자 사용 | 서버를 공유하거나 다른 컴퓨터에 둘 때 |

listening하는 쪽은 클라이언트가 아니라 서버다. 뉴스 앱은 클라이언트이고, `npm run notion-mcp`로 켠 프로세스가 서버다.

---

## 3. `claude mcp add`가 하는 일

패키지를 내려받지 않고, **어떤 MCP 서버에 어떻게 접속할지 Claude Code 설정에 등록**한다.

| 방식 | 등록하는 것 | 서버가 실행되는 곳 |
|---|---|---|
| `http` | 서버 URL | 제공자의 서버 |
| `stdio` | 실행 명령 (예: `npx ...`) | 내 Mac |

`stdio`에서 명령이 `npx`라면 실행할 때 패키지를 내려받는데, 이는 `claude mcp add`가 아니라 `npx`가 하는 일이다.

예: 이 프로젝트에 등록한 `notion`은 `http` 방식이고 주소는 `https://mcp.notion.com/mcp`다. Mac에 받은 서버 코드는 없다.

---

## 4. 이 프로젝트에는 Notion MCP 서버가 두 개다

```
Claude Code ──→ https://mcp.notion.com/mcp (Notion 클라우드) ──→ Notion API ──→ 내 DB
뉴스 앱     ──→ http://127.0.0.1:3001/mcp  (내 Mac)          ──→ Notion API ──→ 내 DB
```

| | Claude Code용 | 뉴스 앱용 |
|---|---|---|
| 서버 위치 | Notion 클라우드 | 내 Mac (3001 포트) |
| 준비 | URL 등록 | `npm install` 후 `npm run notion-mcp` |
| 인증 | OAuth 로그인 | `NOTION_API_TOKEN` |
| 용도 | 개발 도우미 (DB 확인, 정리 등) | '뉴스 저장' 버튼 |

- 두 서버는 목적지가 같지만 서로 연결되어 있지 않다.
- `claude mcp remove notion`을 해도 앱의 저장 기능에는 영향이 없다.
- Claude Code에서 한 OAuth 로그인은 뉴스 앱이 사용할 수 없다.

---

## 5. '뉴스 저장' 기능의 구현

### 동작 순서

```
브라우저에서 '뉴스 저장' 클릭
  → POST /api/notion (Next.js, 포트 3000)
  → Notion MCP 서버 (포트 3001)
  → Notion API (인터넷)
  → 'AI 뉴스 북마크' DB
  → articles.notion_page_id 저장, 버튼이 '✓ 저장됨'으로 변경
```

내 Mac의 MCP 서버는 **중계만** 한다. 데이터베이스는 Notion 클라우드에 있으므로 인터넷이 필요하다.

### 작성한 코드와 가져다 쓴 코드

MCP 서버 본체는 작성하지 않았다. Notion이 만든 패키지를 그대로 실행한다.

| 파일 | 작성 | 역할 |
|---|---|---|
| `node_modules/@notionhq/notion-mcp-server/` | Notion | MCP 서버 본체 |
| `scripts/notion-mcp.mjs` | 직접 | 서버 실행 |
| `lib/notion/mcp.js` | 직접 | MCP 클라이언트 |
| `app/api/notion/route.js` | 직접 | 저장 API |
| `components/news/SaveNewsButton.js` | 직접 | '뉴스 저장' 버튼 |

저장 한 번에 도구를 두 번 호출한다.

1. `API-retrieve-a-database`: DB의 data source ID를 확인한다.
2. `API-post-page`: 그 안에 뉴스 페이지를 만든다.

### Notion DB 컬럼

| 컬럼 | 타입 | 값 | 예 |
|---|---|---|---|
| 제목 | Title | `translated_title` | "새 AI 모델 공개" |
| 요약 | Text | `translated_summary` | 한국어 3~4문장 |
| 카테고리 | Select | `categories.name` | 기타 |
| 출처 | Select | `source_name` | TechCrunch AI |
| 원문 링크 | URL | `source_url` | https://example.com/article |
| 날짜 | Date | `published_at` | 2026-12-20 |

(값의 예는 설명용이다.) 컬럼 이름을 바꾸면 `lib/notion/mcp.js`도 함께 고쳐야 한다. 미분류 기사는 카테고리를 비워 둔다.

### 실행 방법

```bash
npm run notion-mcp   # 터미널 1: MCP 서버
npm run dev          # 터미널 2: 앱
```

- MCP 서버는 '뉴스 저장'에만 필요하다. 뉴스 가져오기와 목록 보기는 없어도 동작한다.
- 터미널을 닫거나 `Ctrl+C`를 누르면 서버가 꺼지고 저장이 실패한다.

---

## 6. 토큰

```
앱 ──(NOTION_MCP_AUTH_TOKEN)──→ MCP 서버 ──(NOTION_API_TOKEN)──→ Notion API
```

| 토큰 | 확인하는 쪽 | 의미 | 발급 |
|---|---|---|---|
| `NOTION_API_TOKEN` | Notion | 이 Integration이 DB에 접근해도 되는가 | Notion Integration 설정 |
| `NOTION_MCP_AUTH_TOKEN` | MCP 서버 | 이 요청자가 MCP 서버를 써도 되는가 | 직접 만든 임의 문자열 |

`NOTION_API_TOKEN`은 서버를 **직접 실행하기 때문에** 필요하다. 원격 서버에 올려도 필요하다. 토큰은 `.env.local`에만 두고 커밋하지 않는다.

---

## 7. Claude API를 쓰면 MCP 설정이 필요 없는가

필요하다. 앱이 Claude API를 쓰는 것과 Notion에 접속하는 권한은 별개다.

Claude API의 **MCP connector**(베타)를 쓰면 요청에 `mcp_servers`로 호스티드 서버를 지정할 수 있어 로컬 서버가 필요 없다. 하지만 다음 조건이 있다.

- 앱이 OAuth 로그인을 처리해 받은 액세스 토큰을 `authorization_token`에 넣고 갱신해야 한다.
- 서버는 외부에서 접속할 수 있는 `https` 주소여야 한다. 로컬 stdio 서버는 직접 연결할 수 없다.
- 저장할 때마다 Claude가 도구를 호출해 토큰 비용이 들고 더 느리다.

참고: [MCP connector 공식 문서](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)

---

## 8. Neon과 비교: MCP를 쓰지 않는 연동

Claude Code에는 Neon의 호스티드 MCP 서버가 등록되어 있지만, **뉴스 앱은 Neon 연동에 MCP를 쓰지 않는다.** DB 드라이버로 접속해 SQL을 직접 실행한다.

```js
// lib/db/index.js
const sql = neon(process.env.DATABASE_URL);   // Neon 서버리스 드라이버
export const db = drizzle(sql, { schema });   // Drizzle ORM
```

```
Claude Code ──→ Neon MCP 서버 (https://mcp.neon.tech/mcp) ──→ Neon
뉴스 앱     ──→ Drizzle → Neon 드라이버 (HTTP로 SQL 전송) ──→ Neon DB
```

| | Claude Code | 뉴스 앱 |
|---|---|---|
| 방식 | 호스티드 MCP | DB 드라이버 |
| 인증 | OAuth 로그인 | `DATABASE_URL`의 계정과 비밀번호 |
| 용도 | 프로젝트·브랜치 관리, 테이블 확인 등 개발 작업 | 기사와 카테고리 읽기·쓰기 |
| 예 | "articles 테이블 구조를 보여줘" | 대시보드에서 기사 목록 조회 |

앱에 필요한 것은 `DATABASE_URL` 하나이고, Neon MCP를 따로 등록하지 않는다.

### Neon과 Notion의 앱 연동 비교

| | Neon | Notion |
|---|---|---|
| 앱의 접속 방식 | DB 드라이버 (MCP 없음) | 로컬 MCP 서버 경유 |
| 별도 서버 실행 | 불필요 | `npm run notion-mcp` 필요 |

Notion도 MCP 없이 API를 직접 호출할 수 있다. 지금 MCP를 거치는 것은 PRD에 그렇게 정해져 있기 때문이다.

---

## 9. 선택지와 현재 상태

| 방식 | 별도 서버 실행 | 특징 |
|---|---|---|
| **로컬 MCP 서버, HTTP (현재)** | 필요 | 테스트 저장 확인, PRD와 일치 |
| 로컬 MCP 서버, stdio | 불필요 | `npm run dev`만 실행하면 됨. 코드 수정 필요 |
| Claude API + 호스티드 MCP | 불필요 | OAuth 구현과 Claude 비용. 가장 복잡 |
| Notion API 직접 호출 | 불필요 | 가장 단순. PRD(MCP 사용)와 다름 |

- MCP를 써 보는 것이 목적이면 현재 방식을 유지한다. 실행을 간단히 하려면 stdio로 바꾼다.
- MCP가 꼭 필요하지 않으면 Notion API 직접 호출이 가장 단순하다.
- **아직 방식을 바꾸기로 결정하지 않았다.**

### 확인한 것과 남은 일

- 확인: lint, 프로덕션 빌드, 테스트 페이지 실제 저장(이후 휴지통으로 이동).
- 남은 일: 브라우저에서 '뉴스 저장' 버튼을 직접 눌러 확인.
- 남은 일: 배포한다면 MCP 서버를 따로 호스팅하거나 저장 방식을 바꿔야 한다.
