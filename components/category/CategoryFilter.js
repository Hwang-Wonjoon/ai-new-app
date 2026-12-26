import Link from "next/link";
import CategoryManager from "./CategoryManager";
import { dashboardHref } from "@/lib/dashboardUrl";

const chipBase =
  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";
const chipOn = "border-indigo-600 bg-indigo-600 text-white";
const chipOff = "border-slate-200 bg-white text-slate-600 hover:bg-slate-100";

// 카테고리 칩 목록과 끝의 '카테고리 추가' 버튼 (ui.md 4장)
// 칩은 ?category=slug 링크로 이동하고, 기사 필터링은 서버에서 한다 (검색어 q는 유지한다)
// 카테고리 추가는 CategoryManager 모달에서 한다
export default function CategoryFilter({ categories, selectedId, keyword }) {
  return (
    <div className="mb-6 flex flex-nowrap items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible">
      <Link
        href={dashboardHref({ q: keyword })}
        aria-current={selectedId === null ? "page" : undefined}
        className={`${chipBase} ${selectedId === null ? chipOn : chipOff}`}
      >
        전체
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={dashboardHref({ category: category.slug, q: keyword })}
          aria-current={selectedId === category.id ? "page" : undefined}
          className={`${chipBase} ${selectedId === category.id ? chipOn : chipOff}`}
        >
          {category.name}
        </Link>
      ))}
      <CategoryManager />
    </div>
  );
}
