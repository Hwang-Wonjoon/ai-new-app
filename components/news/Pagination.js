import Link from "next/link";

const itemBase =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";
const itemOn = "border-indigo-600 bg-indigo-600 text-white";
const itemOff = "border-slate-200 bg-white text-slate-600 hover:bg-slate-100";
const itemDisabled = "border-slate-200 bg-white text-slate-300";

// 현재 페이지 기준 앞뒤로 보여줄 페이지 수
const SIBLINGS = 2;

// 첫/마지막 페이지와 현재 페이지 주변만 보여주고, 끊기는 구간은 '…'로 줄인다
// 예: 1 … 48 49 [50] 51 52 … 100 (주변이 1이나 마지막과 이어지면 해당 '…'는 생략)
function getPageItems(current, total) {
  const pages = new Set([1, total]);
  for (let p = current - SIBLINGS; p <= current + SIBLINGS; p++) pages.add(p);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("ellipsis");
    items.push(p);
  });
  return items;
}

// 처음/이전/다음/끝 버튼. href가 없으면 비활성화 상태로 그린다
function NavButton({ href, children }) {
  if (!href) {
    return (
      <span aria-disabled="true" className={`${itemBase} ${itemDisabled}`}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={`${itemBase} ${itemOff}`}>
      {children}
    </Link>
  );
}

// 페이지 번호 내비게이션. 카테고리 필터(?category=)는 유지한다
export default function Pagination({ page, totalPages, categorySlug }) {
  if (totalPages <= 1) return null;

  // 1페이지는 page 파라미터를 생략한다
  function hrefFor(p) {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    if (p > 1) params.set("page", String(p));
    const query = params.toString();
    return query ? `/dashboard?${query}` : "/dashboard";
  }

  return (
    <nav
      aria-label="페이지 이동"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <NavButton href={page > 1 ? hrefFor(1) : null}>처음</NavButton>
      <NavButton href={page > 1 ? hrefFor(page - 1) : null}>이전</NavButton>

      {getPageItems(page, totalPages).map((item, i) =>
        item === "ellipsis" ? (
          <span key={`e${i}`} className="px-1 text-slate-400" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${itemBase} ${item === page ? itemOn : itemOff}`}
          >
            {item}
          </Link>
        ),
      )}

      <NavButton href={page < totalPages ? hrefFor(page + 1) : null}>
        다음
      </NavButton>
      <NavButton href={page < totalPages ? hrefFor(totalPages) : null}>
        끝
      </NavButton>
    </nav>
  );
}
