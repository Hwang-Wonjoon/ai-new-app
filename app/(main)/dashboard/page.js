import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import CategoryFilter from "@/components/category/CategoryFilter";
import NewsGrid from "@/components/news/NewsGrid";

// 요청마다 최신 데이터를 읽는다
export const dynamic = "force-dynamic";

// 한 번에 보여줄 최대 기사 수 (페이지네이션은 이후 단계에서 추가)
const ARTICLE_LIMIT = 60;

export default async function DashboardPage({ searchParams }) {
  // 선택한 카테고리는 URL 쿼리(?category=slug)로 전달된다
  const { category: selectedSlug } = await searchParams;

  const categoryList = await db
    .select()
    .from(categories)
    .orderBy(categories.id);
  // 존재하지 않는 slug는 '전체'로 취급한다
  const selected = categoryList.find((c) => c.slug === selectedSlug) ?? null;

  // 카테고리가 삭제된 기사도 보여야 하므로 leftJoin을 쓴다
  const articleList = await db
    .select({
      id: articles.id,
      originalTitle: articles.originalTitle,
      originalSummary: articles.originalSummary,
      translatedTitle: articles.translatedTitle,
      translatedSummary: articles.translatedSummary,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
      publishedAt: articles.publishedAt,
      fetchedAt: articles.fetchedAt,
      notionPageId: articles.notionPageId,
      categoryName: categories.name,
      categoryColor: categories.color,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(selected ? eq(articles.categoryId, selected.id) : undefined)
    // 발행일 최신순, 발행일이 없는 기사는 뒤로 보낸다
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.id))
    .limit(ARTICLE_LIMIT);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">오늘의 AI 뉴스</h1>
        <p className="mt-1 text-sm text-slate-500">총 {articleList.length}건</p>
      </div>

      <CategoryFilter
        categories={categoryList}
        selectedId={selected?.id ?? null}
      />
      <NewsGrid articles={articleList} filtered={Boolean(selected)} />
    </main>
  );
}
