// 예제 기사 seed: node scripts/seed-sample-articles.mjs
// 모두 가상의 예시 데이터이며, guid에 "example"이 들어 있다.
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { articles, categories } from "../lib/db/schema.js";

process.loadEnvFile(".env.local");

const db = drizzle(neon(process.env.DATABASE_URL));

const sampleArticles = [
  {
    categorySlug: "llm",
    guid: "https://techcrunch.com/2026/12/04/example-reasoning-model-launch/",
    sourceUrl: "https://techcrunch.com/2026/12/04/example-reasoning-model-launch/",
    sourceName: "TechCrunch AI",
    author: "Maria Chen",
    originalTitle:
      "Startup unveils open-weight reasoning model that rivals frontier systems",
    originalSummary:
      "A San Francisco startup released an open-weight reasoning model that matches leading proprietary models on math and coding benchmarks while running on a single server GPU.",
    translatedTitle: "스타트업, 최상위 모델에 견주는 오픈 웨이트 추론 모델 공개",
    translatedSummary:
      "샌프란시스코의 한 스타트업이 수학과 코딩 벤치마크에서 선도적인 상용 모델에 필적하면서도 서버 GPU 한 장으로 구동되는 오픈 웨이트 추론 모델을 공개했다.",
    imageUrl: "https://techcrunch.com/wp-content/uploads/2026/12/reasoning-model.jpg",
    publishedAt: new Date("2026-12-04T15:30:00Z"),
  },
  {
    categorySlug: "robotics",
    guid: "https://www.theverge.com/2026/12/3/example-warehouse-humanoid-pilot",
    sourceUrl: "https://www.theverge.com/2026/12/3/example-warehouse-humanoid-pilot",
    sourceName: "The Verge Tech",
    author: "Daniel Park",
    originalTitle: "Humanoid robots begin pilot shifts in a major logistics warehouse",
    originalSummary:
      "A logistics company has started a three-month pilot putting humanoid robots on night shifts to move totes, reporting early gains in throughput but ongoing safety reviews.",
    translatedTitle: "휴머노이드 로봇, 대형 물류 창고에서 시범 근무 시작",
    translatedSummary:
      "한 물류 기업이 야간 근무조에 휴머노이드 로봇을 투입해 3개월간 상자 운반 시범 운영을 시작했다. 초기 처리량은 개선됐지만 안전성 검토는 계속 진행 중이다.",
    imageUrl: "https://www.theverge.com/images/2026/12/humanoid-warehouse.jpg",
    publishedAt: new Date("2026-12-03T09:10:00Z"),
  },
  {
    categorySlug: "image-video",
    guid: "https://techcrunch.com/2026/12/02/example-video-generator-update/",
    sourceUrl: "https://techcrunch.com/2026/12/02/example-video-generator-update/",
    sourceName: "TechCrunch AI",
    author: null,
    originalTitle: "New video generator adds multi-shot editing and consistent characters",
    originalSummary:
      "The latest update to a popular AI video tool lets creators chain several shots together while keeping characters visually consistent, targeting short-form filmmakers.",
    translatedTitle: "새 영상 생성 AI, 멀티샷 편집과 캐릭터 일관성 기능 추가",
    translatedSummary:
      "인기 AI 영상 도구의 최신 업데이트로 여러 장면을 이어 붙이면서도 등장인물의 외형을 일관되게 유지할 수 있게 됐다. 숏폼 영상 제작자를 겨냥한 기능이다.",
    imageUrl: null,
    publishedAt: new Date("2026-12-02T18:45:00Z"),
  },
  {
    categorySlug: "policy",
    guid: "https://www.theverge.com/2026/12/1/example-ai-transparency-rules",
    sourceUrl: "https://www.theverge.com/2026/12/1/example-ai-transparency-rules",
    sourceName: "The Verge Tech",
    author: "Sofia Alvarez",
    originalTitle: "Regulators propose transparency rules for high-risk AI systems",
    originalSummary:
      "A draft proposal would require developers of high-risk AI systems to publish training data summaries and report serious incidents within 15 days.",
    translatedTitle: "규제 당국, 고위험 AI 시스템 투명성 규정안 제시",
    translatedSummary:
      "규정 초안은 고위험 AI 시스템 개발사가 학습 데이터 요약을 공개하고, 중대한 사고를 15일 이내에 보고하도록 요구한다.",
    imageUrl: "https://www.theverge.com/images/2026/12/ai-regulation.jpg",
    publishedAt: new Date("2026-12-01T12:00:00Z"),
  },
  {
    categorySlug: "business",
    guid: "https://techcrunch.com/2026/11/30/example-ai-chip-funding-round/",
    sourceUrl: "https://techcrunch.com/2026/11/30/example-ai-chip-funding-round/",
    sourceName: "TechCrunch AI",
    author: "James Okafor",
    originalTitle: "AI inference chip startup raises $400M to challenge GPU incumbents",
    originalSummary:
      "The company said the new funding will scale production of its inference-focused chips, which it claims cut energy use per query by more than half.",
    translatedTitle: "AI 추론 칩 스타트업, 기존 GPU 업체에 도전하며 4억 달러 유치",
    translatedSummary:
      "회사는 이번 투자금으로 추론 특화 칩 생산을 확대할 계획이라고 밝혔다. 이 칩은 질의당 에너지 사용량을 절반 이상 줄인다고 주장한다.",
    imageUrl: "https://techcrunch.com/wp-content/uploads/2026/11/inference-chip.jpg",
    publishedAt: new Date("2026-11-30T21:20:00Z"),
  },
];

// slug로 카테고리 id를 찾아 연결한다
const categoryRows = await db.select().from(categories);
const idBySlug = Object.fromEntries(categoryRows.map((c) => [c.slug, c.id]));

const values = sampleArticles.map(({ categorySlug, ...rest }) => {
  if (!idBySlug[categorySlug]) {
    throw new Error(`카테고리가 없습니다: ${categorySlug} (scripts/seed.mjs를 먼저 실행하세요)`);
  }
  return { ...rest, categoryId: idBySlug[categorySlug] };
});

// guid가 이미 있으면 건너뛰므로 여러 번 실행해도 안전하다
const inserted = await db
  .insert(articles)
  .values(values)
  .onConflictDoNothing({ target: articles.guid })
  .returning({ id: articles.id });

console.log(`추가된 예제 기사: ${inserted.length}개`);
