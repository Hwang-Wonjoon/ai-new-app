import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

// Notion 텍스트 객체 하나에 담을 수 있는 최대 글자 수
const TEXT_LIMIT = 2000;

// 긴 문자열은 2000자 단위의 텍스트 객체 여러 개로 나눈다
function toRichText(value) {
  const chunks = [];
  for (let i = 0; i < (value?.length ?? 0); i += TEXT_LIMIT) {
    chunks.push({ text: { content: value.slice(i, i + TEXT_LIMIT) } });
  }
  return chunks;
}

// Select 옵션 이름에는 쉼표를 쓸 수 없다
function toSelect(name) {
  return { select: { name: name.replaceAll(",", " ").slice(0, 100) } };
}

// MCP 도구를 호출하고 Notion API 응답(JSON)을 돌려준다
async function callTool(client, name, args) {
  const result = await client.callTool({ name: `API-${name}`, arguments: args });
  const text = result.content?.[0]?.text ?? "";
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    // JSON이 아니면 아래에서 오류로 처리한다
  }
  if (result.isError || !data || data.object === "error" || data.status === "error") {
    throw new Error(`Notion MCP ${name} 실패: ${text}`);
  }
  return data;
}

// 기사 하나를 Notion 데이터베이스에 저장하고 페이지 ID를 돌려준다
export async function saveArticleToNotion(article) {
  const { NOTION_MCP_SERVER_URL, NOTION_MCP_AUTH_TOKEN, NOTION_DATABASE_ID } =
    process.env;

  const client = new Client({ name: "ai-news-collector", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL(NOTION_MCP_SERVER_URL),
    {
      requestInit: {
        headers: { Authorization: `Bearer ${NOTION_MCP_AUTH_TOKEN}` },
      },
    },
  );

  try {
    await client.connect(transport);

    // 페이지는 데이터베이스가 아니라 data source 아래에 만든다
    const database = await callTool(client, "retrieve-a-database", {
      database_id: NOTION_DATABASE_ID,
    });

    const title = article.translatedTitle || article.originalTitle;
    const summary = article.translatedSummary || article.originalSummary;
    const properties = {
      제목: { title: toRichText(title) },
      요약: { rich_text: toRichText(summary) },
      "원문 링크": { url: article.sourceUrl },
      출처: toSelect(article.sourceName),
    };
    // 미분류 기사와 발행일이 없는 기사는 해당 칸을 비워 둔다
    if (article.categoryName) {
      properties["카테고리"] = toSelect(article.categoryName);
    }
    if (article.publishedAt) {
      properties["날짜"] = { date: { start: article.publishedAt.toISOString() } };
    }

    const page = await callTool(client, "post-page", {
      parent: {
        type: "data_source_id",
        data_source_id: database.data_sources[0].id,
      },
      properties,
    });
    return page.id;
  } finally {
    await client.close();
  }
}
