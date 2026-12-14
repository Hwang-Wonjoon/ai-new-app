import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import CategoryFilter from "@/components/category/CategoryFilter";
import NewsGrid from "@/components/news/NewsGrid";
import Pagination from "@/components/news/Pagination";
import FetchNewsButton from "@/components/news/FetchNewsButton";

// 요청마다 최신 데이터를 읽는다
export const dynamic = "force-dynamic";

// 한 페이지에 보여줄 기사 수
const PAGE_SIZE = 9;

export default async function DashboardPage({ searchParams }) {
  // 선택한 카테고리는 URL 쿼리(?category=slug)로 전달된다
  // 페이지 번호는 ?page=N 으로 전달된다
  const { category: selectedSlug, page: pageParam } = await searchParams;

  const categoryList = await db
    .select()
    .from(categories)
    .orderBy(categories.id);
  // 존재하지 않는 slug는 '전체'로 취급한다
  const selected = categoryList.find((c) => c.slug === selectedSlug) ?? null;

  const where = selected ? eq(articles.categoryId, selected.id) : undefined;

  // 전체 건수로 총 페이지 수를 구하고, 범위를 벗어난 페이지는 보정한다
  const [{ total }] = await db
    .select({ total: count() })
    .from(articles)
    .where(where);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requested = Number.parseInt(pageParam, 10);
  const page = Math.min(
    Math.max(Number.isNaN(requested) ? 1 : requested, 1),
    totalPages,
  );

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
    .where(where)
    // 발행일 최신순, 발행일이 없는 기사는 뒤로 보낸다
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">오늘의 AI 뉴스</h1>
          <p className="mt-1 text-sm text-slate-500">총 {total}건</p>
        </div>
        <FetchNewsButton />
      </div>

      <CategoryFilter
        categories={categoryList}
        selectedId={selected?.id ?? null}
      />
      <NewsGrid articles={articleList} filtered={Boolean(selected)} />
      <Pagination
        page={page}
        totalPages={totalPages}
        categorySlug={selected?.slug ?? null}
      />
    </main>
  );
}
