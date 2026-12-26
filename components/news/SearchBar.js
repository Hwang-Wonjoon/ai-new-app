import Link from "next/link";
import { dashboardHref } from "@/lib/dashboardUrl";

// 뉴스 검색창. GET 폼이라 '검색' 버튼과 Enter 키 모두 /dashboard?q=키워드 로 이동한다
// 선택한 카테고리는 hidden 입력으로 함께 보내 유지한다 (검색하면 1페이지로 돌아간다)
export default function SearchBar({ keyword, categorySlug }) {
  return (
    <form
      action="/dashboard"
      method="get"
      role="search"
      className="mb-4 flex w-full items-center gap-2 md:w-1/2 lg:w-1/3"
    >
      {categorySlug && (
        <input type="hidden" name="category" value={categorySlug} />
      )}
      <label htmlFor="news-search" className="sr-only">
        뉴스 검색
      </label>
      {/* key가 바뀌면 입력창을 새로 그려서 이동 후에도 검색어가 맞게 보인다 */}
      <input
        key={keyword}
        id="news-search"
        type="search"
        name="q"
        defaultValue={keyword}
        maxLength={100}
        placeholder="제목이나 요약에서 키워드 검색"
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        검색
      </button>
      {keyword && (
        <Link
          href={dashboardHref({ category: categorySlug })}
          className="shrink-0 text-sm font-medium text-slate-500 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
