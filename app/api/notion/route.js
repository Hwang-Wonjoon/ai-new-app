import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import { saveArticleToNotion } from "@/lib/notion/mcp";

export const runtime = "nodejs";

// 저장 중인 기사 ID. 같은 기사를 동시에 두 번 저장하지 않게 한다 (서버 인스턴스 단위)
const saving = new Set();

// 선택한 뉴스를 Notion에 저장
export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const articleId = body?.articleId;
  if (!Number.isInteger(articleId) || articleId < 1) {
    return Response.json({ error: "기사 ID가 올바르지 않습니다." }, { status: 400 });
  }
  const missing = [
    "NOTION_MCP_SERVER_URL",
    "NOTION_MCP_AUTH_TOKEN",
    "NOTION_DATABASE_ID",
  ].filter((key) => !process.env[key]);
  if (missing.length > 0) {
    return Response.json(
      { error: `${missing.join(", ")}가 설정되지 않았습니다.` },
      { status: 500 },
    );
  }

  if (saving.has(articleId)) {
    return Response.json({ error: "저장 중인 기사입니다." }, { status: 409 });
  }
  saving.add(articleId);

  try {
    const [article] = await db
      .select({
        originalTitle: articles.originalTitle,
        originalSummary: articles.originalSummary,
        translatedTitle: articles.translatedTitle,
        translatedSummary: articles.translatedSummary,
        sourceUrl: articles.sourceUrl,
        sourceName: articles.sourceName,
        publishedAt: articles.publishedAt,
        notionPageId: articles.notionPageId,
        categoryName: categories.name,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article) {
      return Response.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
    }
    // 이미 저장한 기사는 다시 만들지 않는다
    if (article.notionPageId) {
      return Response.json({ notionPageId: article.notionPageId });
    }

    const notionPageId = await saveArticleToNotion(article);
    await db
      .update(articles)
      .set({ notionPageId })
      .where(eq(articles.id, articleId));
    return Response.json({ notionPageId }, { status: 201 });
  } catch (error) {
    console.error("Notion 저장 실패", error);
    return Response.json(
      { error: "Notion에 저장하지 못했습니다." },
      { status: 502 },
    );
  } finally {
    saving.delete(articleId);
  }
}
