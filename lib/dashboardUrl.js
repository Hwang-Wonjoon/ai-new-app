// 대시보드 주소를 만든다. 카테고리(category), 검색어(q), 페이지(page)는 URL 쿼리로 유지한다
// 1페이지와 비어 있는 값은 쿼리에서 생략한다
export function dashboardHref({ category, q, page } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}
