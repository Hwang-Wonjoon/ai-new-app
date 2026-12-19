import { auth } from "@clerk/nextjs/server";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import { fetchAllFeeds } from "@/lib/rss/parser";
import { processArticles } from "@/lib/claude/processor";

// rss-parser는 Node 전용이다
export const runtime = "nodejs";
// Claude 처리 시간이 길 수 있다
export const maxDuration = 300;

// RSS 수집 → 신규 기사만 Claude 처리 → DB 저장
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const { articles: fetched, failedFeeds, total } = await fetchAllFeeds();

  // 모든 피드가 실패한 경우
  if (failedFeeds.length === total) {
    return Response.json(
      { error: "모든 RSS 피드를 가져오지 못했습니다.", failedFeeds },
      { status: 502 },
    );
  }

  try {
    // 이미 저장된 guid는 Claude로 다시 처리하지 않는다 (비용)
    let fresh = fetched;
    if (fetched.length > 0) {
      const existing = await db
        .select({ guid: articles.guid })
        .from(articles)
        .where(inArray(articles.guid, fetched.map((a) => a.guid)));
      const known = new Set(existing.map((e) => e.guid));
      fresh = fetched.filter((a) => !known.has(a.guid));
    }

    let inserted = [];
    let failedCount = 0;
    if (fresh.length > 0) {
      const categoryRows = await db.select().from(categories);
      const categoryIds = new Map(categoryRows.map((c) => [c.name, c.id]));

      const { processed, failed } = await processArticles(
        fresh,
        categoryRows.map((c) => c.name),
      );
      failedCount = failed.length;

      // 처리에 성공한 기사만 저장한다. 실패분은 다음 수집 때 재시도된다.
      if (processed.length > 0) {
        const rows = processed.map(({ category, ...article }) => ({
          ...article,
          categoryId:
            categoryIds.get(category) ?? categoryIds.get("기타") ?? null,
        }));
        inserted = await db
          .insert(articles)
          .values(rows)
          .onConflictDoNothing({ target: articles.guid })
          .returning({ id: articles.id });
      }
    }

    return Response.json({
      fetched: fetched.length,
      inserted: inserted.length,
      skipped: fetched.length - fresh.length,
      failed: failedCount,
      failedFeeds,
    });
  } catch (error) {
    console.error("뉴스 처리/저장 실패", error);
    return Response.json(
      { error: "기사를 처리하거나 저장하지 못했습니다." },
      { status: 500 },
    );
  }
}
