import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-haiku-5-5";
// 동시에 처리할 기사 수 (PRD: 3~5개)
const CONCURRENCY = 4;
const FALLBACK_CATEGORY = "기타";

const SYSTEM_PROMPT = `당신은 AI 뉴스 편집자입니다. 영어 기사의 제목과 본문 요약을 받아 다음을 수행하세요.
1. translatedTitle: 제목을 자연스러운 한국어로 번역
2. translatedSummary: 내용을 3~4문장의 한국어로 요약 (본문에 없는 내용을 지어내지 말 것)
3. category: 주어진 카테고리 목록 중 가장 알맞은 하나를 선택. 맞는 것이 없으면 '${FALLBACK_CATEGORY}'.
기업명, 제품명, 모델명은 원문 표기를 유지해도 됩니다.`;

let client;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY가 설정되지 않았습니다.");
  }
  client ??= new Anthropic();
  return client;
}

// 기사 1건을 번역/요약/분류한다
export async function processArticle(article, allCategoryNames) {
  // 카테고리가 비어 있으면 enum이 빈 배열이 되어 API가 거부하므로 '기타'를 항상 포함한다
  const categoryNames = allCategoryNames.includes(FALLBACK_CATEGORY)
    ? allCategoryNames
    : [...allCategoryNames, FALLBACK_CATEGORY];
  const message = await getClient().messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `카테고리 목록: ${categoryNames.join(", ")}\n\n제목: ${article.originalTitle}\n\n본문 요약: ${article.originalSummary ?? "(없음)"}`,
      },
    ],
    output_config: {
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            translatedTitle: { type: "string" },
            translatedSummary: { type: "string" },
            category: { type: "string", enum: categoryNames },
          },
          required: ["translatedTitle", "translatedSummary", "category"],
          additionalProperties: false,
        },
      },
    },
  });

  const text = message.content.find((b) => b.type === "text")?.text;
  const result = JSON.parse(text ?? "");
  const translatedTitle = result.translatedTitle?.trim();
  const translatedSummary = result.translatedSummary?.trim();
  if (!translatedTitle || !translatedSummary) {
    throw new Error("Claude 응답에 번역 결과가 비어 있습니다.");
  }
  return {
    translatedTitle: translatedTitle.slice(0, 500),
    translatedSummary,
    category: categoryNames.includes(result.category)
      ? result.category
      : FALLBACK_CATEGORY,
  };
}

// 여러 기사를 CONCURRENCY개씩 병렬 처리한다. 실패한 기사는 failed로 분리한다.
export async function processArticles(articles, categoryNames) {
  const processed = [];
  const failed = [];

  for (let i = 0; i < articles.length; i += CONCURRENCY) {
    const batch = articles.slice(i, i + CONCURRENCY);
    const settled = await Promise.allSettled(
      batch.map((a) => processArticle(a, categoryNames)),
    );
    settled.forEach((r, j) => {
      if (r.status === "fulfilled") {
        processed.push({ ...batch[j], ...r.value });
      } else {
        console.error(`Claude 처리 실패: ${batch[j].originalTitle}`, r.reason);
        failed.push(batch[j]);
      }
    });
  }

  return { processed, failed };
}
