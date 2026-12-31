import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import CategoryFilter from "@/components/category/CategoryFilter";
import NewsGrid from "@/components/news/NewsGrid";
import Pagination from "@/components/news/Pagination";
import FetchNewsButton from "@/components/news/FetchNewsButton";
import SearchBar from "@/components/news/SearchBar";
import NewsCountBadge from "@/components/news/NewsCountBadge";

// 요청마다 최신 데이터를 읽는다
export const dynamic = "force-dynamic";

// 한 페이지에 보여줄 기사 수
const PAGE_SIZE = 9;
// 검색어 최대 길이
const MAX_KEYWORD_LENGTH = 100;

// 검색어를 LIKE 패턴으로 바꾼다. %, _, \ 는 문자 그대로 찾도록 이스케이프한다
function toLikePattern(keyword) {
  return `%${keyword.replace(/[\\%_]/g, "\\$&")}%`;
}

export default async function DashboardPage({ searchParams }) {
  // 선택한 카테고리는 URL 쿼리(?category=slug)로 전달된다
  // 페이지 번호는 ?page=N, 검색어는 ?q=키워드 로 전달된다
  const { category: selectedSlug, page: pageParam, q } = await searchParams;
  const keyword = typeof q === "string" ? q.trim().slice(0, MAX_KEYWORD_LENGTH) : "";

  const categoryList = await db.select().from(categories).orderBy(categories.id);
  // 존재하지 않는 slug는 '전체'로 취급한다
  const selected = categoryList.find((c) => c.slug === selectedSlug) ?? null;

  // 카테고리와 검색어는 함께 적용한다. 검색은 번역/원문의 제목과 요약에서 찾는다
  const pattern = keyword ? toLikePattern(keyword) : null;
  const where = and(
    selected ? eq(articles.categoryId, selected.id) : undefined,
    pattern
      ? or(
          ilike(articles.translatedTitle, pattern),
          ilike(articles.translatedSummary, pattern),
          ilike(articles.originalTitle, pattern),
          ilike(articles.originalSummary, pattern),
        )
      : undefined,
  );

  // 전체 건수로 총 페이지 수를 구하고, 범위를 벗어난 페이지는 보정한다
  const [{ total }] = await db.select({ total: count() }).from(articles).where(where);
  // 필터와 무관하게 수집된 전체 뉴스 개수 (상단 배지용)
  const [{ allCount }] = await db.select({ allCount: count() }).from(articles);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requested = Number.parseInt(pageParam, 10);
  const page = Math.min(Math.max(Number.isNaN(requested) ? 1 : requested, 1), totalPages);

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
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">오늘의 AI 뉴스</h1>
            <NewsCountBadge count={allCount} />
          </div>
          {/* 전체 건수는 배지가 보여주므로, 검색 중일 때만 결과 건수를 표시한다 */}
          {keyword && (
            <p className="mt-1 text-sm text-slate-500">{`'${keyword}' 검색 결과 ${total}건`}</p>
          )}
        </div>
        <FetchNewsButton />
      </div>

      <SearchBar keyword={keyword} categorySlug={selected?.slug ?? null} />
      <CategoryFilter
        categories={categoryList}
        selectedId={selected?.id ?? null}
        keyword={keyword}
      />
      <NewsGrid articles={articleList} filtered={Boolean(selected)} keyword={keyword} />
      <Pagination
        page={page}
        totalPages={totalPages}
        categorySlug={selected?.slug ?? null}
        keyword={keyword}
      />
    </main>
  );
}
