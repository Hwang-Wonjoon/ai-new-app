import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { fetchAllFeeds } from "@/lib/rss/parser";

// rss-parser는 Node 전용이다
export const runtime = "nodejs";

// RSS 수집 → DB 저장. 카테고리 분류/번역은 이후 단계에서 채운다.
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { articles: fetched, failedFeeds, total } = await fetchAllFeeds();

  // 모든 피드가 실패한 경우
  if (failedFeeds.length === total) {
    return Response.json(
      { error: "모든 RSS 피드를 가져오지 못했습니다.", failedFeeds },
      { status: 502 },
    );
  }

  // guid 중복은 DB unique 제약으로 건너뛴다
  let inserted = [];
  if (fetched.length > 0) {
    try {
      inserted = await db
        .insert(articles)
        .values(fetched)
        .onConflictDoNothing({ target: articles.guid })
        .returning({ id: articles.id });
    } catch (error) {
      console.error("기사 저장 실패", error);
      return Response.json(
        { error: "기사를 저장하지 못했습니다." },
        { status: 500 },
      );
    }
  }

  return Response.json({
    fetched: fetched.length,
    inserted: inserted.length,
    skipped: fetched.length - inserted.length,
    failedFeeds,
  });
}
