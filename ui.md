# UI 가이드

**AI 뉴스 수집기**의 UI 가이드다. 메인 화면은 뉴스를 카드로 보여주는 대시보드이고, 깔끔하고 읽기 편한 라이트 모드 스타일을 쓴다. 기능 명세는 `PRD.md` 3.4~3.6절을 따른다.

## 1. 디자인 원칙

- **읽기가 먼저다.** 카드의 주인공은 번역 제목과 요약이다. 장식은 줄이고 글자 크기, 줄 간격, 여백으로 위계를 만든다.
- **색은 아껴 쓴다.** 바탕은 흰색과 회색 계열로 두고, 강조색은 주요 버튼과 카테고리 뱃지에만 쓴다.
- **한 화면에 정보 하나씩.** 카드 하나에 기사 하나, 한 번에 하나의 동작만 보여준다.
- **상태는 항상 보인다.** 로딩, 빈 목록, 저장 완료, 에러를 모두 화면에 표시한다.
- 라이트 모드만 지원한다. `globals.css`의 `prefers-color-scheme: dark` 블록은 제거한다.

## 2. 디자인 토큰

Tailwind 기본 팔레트를 그대로 쓰고, 별도 테마 값은 만들지 않는다.

### 색상

| 용도 | 클래스 |
|------|--------|
| 페이지 배경 | `bg-slate-50` |
| 카드/헤더 배경 | `bg-white` |
| 기본 텍스트 | `text-slate-900` |
| 보조 텍스트 (요약, 메타 정보) | `text-slate-600` / `text-slate-500` |
| 테두리 | `border-slate-200` |
| 주요 버튼/포커스 | `bg-indigo-600`, `hover:bg-indigo-700`, `ring-indigo-500` |
| 저장 완료 | `text-emerald-600`, `bg-emerald-50` |
| 에러 | `text-red-600`, `bg-red-50` |

카테고리 색은 DB `categories.color`(HEX)를 쓴다. Tailwind 클래스로 만들 수 없으므로 `style`로 넣고, 배경은 같은 색에 투명도를 준다.

```jsx
<span
  className="rounded-full px-2.5 py-0.5 text-xs font-medium"
  style={{ color: category.color, backgroundColor: `${category.color}1A` }}
>
  {category.name}
</span>
```

### 타이포그래피

폰트는 Geist Sans(`font-sans`)를 쓰고, 한글은 시스템 폰트로 대체된다. `globals.css`의 `font-family: Arial` 선언은 지우고 `font-sans`를 쓴다.

| 요소 | 클래스 |
|------|--------|
| 앱 이름 | `text-lg font-bold tracking-tight` |
| 페이지 제목 | `text-2xl font-bold` |
| 카드 제목 | `text-lg font-semibold leading-snug` |
| 카드 요약 | `text-sm leading-relaxed text-slate-600` |
| 메타 정보 (출처, 날짜) | `text-xs text-slate-500` |

### 간격과 모서리

- 간격은 4의 배수 단위(`p-4`, `gap-6`)를 쓴다.
- 카드와 모달은 `rounded-xl`, 버튼과 입력은 `rounded-lg`, 뱃지와 칩은 `rounded-full`로 통일한다.
- 그림자는 `shadow-sm`만 쓰고, 카드 hover에서만 `shadow-md`로 올린다.

## 3. 대시보드 레이아웃

```
┌──────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                        [뉴스 가져오기] [사용자] │  헤더 (sticky)
├──────────────────────────────────────────────────────┤
│  오늘의 AI 뉴스                                         │
│  총 24건                                               │
│                                                      │
│  [전체] [LLM/생성AI] [로보틱스] [이미지/영상AI] ... [+ 추가] │  카테고리 바
│                                                      │
│  ┌────────┐  ┌────────┐  ┌────────┐                  │
│  │  카드   │  │  카드   │  │  카드   │                  │  카드 그리드
│  └────────┘  └────────┘  └────────┘                  │
└──────────────────────────────────────────────────────┘
```

- 페이지 컨테이너: `mx-auto max-w-6xl px-4 sm:px-6 lg:px-8`
- 페이지 배경은 `min-h-screen bg-slate-50`, 본문 위아래 여백은 `py-8`
- 카테고리 바와 카드 그리드 사이 간격은 `mb-6`

### 헤더

- `sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur`
- 높이 `h-16`, 좌측에 앱 이름 'AI 뉴스 수집기', 우측에 '뉴스 가져오기' 버튼과 Clerk `UserButton`
- 앱 이름은 `/dashboard` 링크로 연결한다.

### 뉴스 가져오기 버튼

- 주요 버튼 스타일: `rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700`
- 수집 중에는 `disabled:opacity-60`을 적용하고 라벨을 '가져오는 중...'으로 바꾸고 스피너를 붙인다.
- 완료되면 상단에 '새 기사 N건을 추가했어요' 토스트를 3초간 보여준다.

## 4. 카테고리 바

뉴스 카드 목록 **바로 위**에 가로로 한 줄로 배치한다. 순서는 `전체` → 각 카테고리 → `+ 카테고리 추가` 버튼이다.

```jsx
<div className="mb-6 flex flex-wrap items-center gap-2">
  <button className={chip(selected === null)}>전체</button>
  {categories.map((c) => (
    <button key={c.id} className={chip(selected === c.id)}>{c.name}</button>
  ))}
  <button className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600">
    <span aria-hidden>+</span> 카테고리 추가
  </button>
</div>
```

### 카테고리 칩 스타일

| 상태 | 클래스 |
|------|--------|
| 기본 | `rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100` |
| 선택됨 | `rounded-full border border-indigo-600 bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white` |

- 모바일(`sm` 미만)에서는 `flex-wrap` 대신 `flex-nowrap overflow-x-auto`로 가로 스크롤하고 칩에 `shrink-0`을 준다.
- '카테고리 추가' 버튼은 항상 목록 **맨 끝**에 둔다. 실선이 아니라 점선 테두리로 그려서 필터 칩과 구분한다.
- 카테고리 추가 버튼을 누르면 이름과 색상을 입력하는 모달이 열린다. 수정과 삭제는 같은 모달 방식의 카테고리 관리 화면에서 한다. (PRD 3.5)
- 카테고리 삭제 시 확인 문구에 "이 카테고리의 기사는 미분류로 남아요"를 넣는다.

### 카테고리 추가 모달

- 오버레이: `fixed inset-0 z-20 bg-slate-900/40`
- 패널: `mx-auto mt-24 w-full max-w-md rounded-xl bg-white p-6 shadow-xl`
- 입력 항목은 이름(텍스트)과 색상(미리 정한 8~10개 색상 중 선택)이다.
- 하단 버튼은 오른쪽 정렬로 `취소`(보조), `추가`(주요) 순서다.
- ESC 키와 오버레이 클릭으로 닫는다.

## 5. 뉴스 카드

3.4절의 항목을 위에서 아래로 배치한다.

```
┌─────────────────────────────┐
│ ┌──────────┐                │
│ │ LLM/생성AI │  TechCrunch · 2026.12.06 │
│ └──────────┘                │
│ 번역된 제목이 최대 두 줄까지     │
│ 표시됩니다                    │
│                             │
│ 한국어 요약 3~4문장이 여기에     │
│ 표시되고 최대 4줄까지 보여요      │
│ ─────────────────────────── │
│ 원문 보기 ↗        [Notion 저장] │
└─────────────────────────────┘
```

- 카드: `flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md`
- 본문 영역: `flex flex-1 flex-col gap-3 p-5`
- 썸네일 이미지는 쓰지 않는다. 외부 이미지가 깨지는 경우가 있어 모든 카드를 텍스트 중심의 같은 형태로 통일한다.
- 제목: `line-clamp-2`, 요약: `line-clamp-4`로 카드 높이를 맞춘다.
- 하단 영역은 `mt-auto border-t border-slate-100 pt-4`로 항상 카드 바닥에 붙인다.
- 원문 제목(영어)은 카드에 보이지 않는다. 필요하면 제목에 `title` 속성으로 넣는다.

### 카드 그리드

`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3`

### 원문 보기 링크

`text-sm font-medium text-slate-600 hover:text-indigo-600`, `target="_blank"`와 `rel="noopener noreferrer"`를 반드시 붙인다.

### Notion 저장 버튼

`articles.notion_page_id` 값으로 상태를 판단한다.

| 상태 | 모양 |
|------|------|
| 저장 전 | `rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50` — 'Notion 저장' |
| 저장 중 | 같은 스타일에 `disabled:opacity-60`, 라벨 '저장 중...' |
| 저장 완료 | `rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-600` — '✓ 저장됨', 버튼 비활성화 |
| 실패 | 버튼은 저장 전 상태로 돌아가고, 카드 안에 `text-xs text-red-600`으로 '저장에 실패했어요. 다시 시도해 주세요' 표시 |

## 6. 상태 화면

| 상태 | 표시 |
|------|------|
| 로딩 | 카드 모양 스켈레톤 6개 (`animate-pulse`, `bg-slate-200` 블록) |
| 빈 목록 (기사 없음) | 가운데 정렬 안내 '아직 수집된 뉴스가 없어요' + '뉴스 가져오기' 버튼 |
| 빈 목록 (카테고리 필터 결과 없음) | '이 카테고리에는 아직 기사가 없어요' |
| 수집 실패 | 목록 위에 `rounded-lg bg-red-50 p-4 text-sm text-red-600` 배너. 일부 피드만 실패했으면 성공한 기사는 그대로 보여주고 실패한 출처 이름을 배너에 적는다. |

## 7. 접근성과 반응형

- 모든 버튼은 `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2`를 적용한다.
- 아이콘만 있는 버튼은 `aria-label`을 붙인다.
- 본문 텍스트 대비는 WCAG AA(4.5:1) 이상을 지킨다. `text-slate-400`은 본문에 쓰지 않는다.
- 선택된 카테고리 칩에는 `aria-pressed="true"`를 준다.
- 모달은 `role="dialog"`, `aria-modal="true"`를 쓰고 열릴 때 첫 입력으로 포커스를 옮긴다.
- 브레이크포인트는 Tailwind 기본값을 따른다: 모바일 1열, `md`(768px) 2열, `lg`(1024px) 3열.

## 8. 컴포넌트 구성

PRD 7장 디렉토리 구조와 파일명(`.js`)을 따른다.

| 컴포넌트 | 역할 |
|----------|------|
| `components/layout/Header.js` | 앱 이름, 뉴스 가져오기 버튼, 사용자 메뉴 (이미 있음) |
| `components/news/FetchNewsButton.js` | '뉴스 가져오기' 버튼과 수집 중 상태 |
| `components/category/CategoryFilter.js` | 카테고리 칩 목록과 끝의 '카테고리 추가' 버튼 |
| `components/category/CategoryManager.js` | 카테고리 추가/수정/삭제 모달 |
| `components/news/NewsCard.js` | 뉴스 카드 하나 |
| `components/news/NewsGrid.js` | 카드 그리드와 로딩/빈 상태 |

상호작용이 필요한 컴포넌트(`FetchNewsButton`, `CategoryFilter`, `CategoryManager`, `NewsCard`)만 `'use client'`를 쓴다. 목록 조회는 서버 컴포넌트에서 한다.
