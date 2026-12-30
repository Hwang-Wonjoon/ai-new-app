import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";

export const runtime = "nodejs";

// 뉴스 한 건을 DB에서 삭제
export async function DELETE(request, { params }) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId < 1) {
    return Response.json({ error: "기사 ID가 올바르지 않습니다." }, { status: 400 });
  }

  try {
    const deleted = await db
      .delete(articles)
      .where(eq(articles.id, articleId))
      .returning({ id: articles.id });
    if (deleted.length === 0) {
      return Response.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
    }
    return Response.json({ id: articleId });
  } catch (error) {
    console.error("뉴스 삭제 실패", error);
    return Response.json({ error: "뉴스를 삭제하지 못했습니다." }, { status: 500 });
  }
}
