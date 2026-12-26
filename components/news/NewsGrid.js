import NewsCard from "./NewsCard";

// 뉴스 카드 그리드와 빈 상태 (ui.md 5~6장)
export default function NewsGrid({ articles, filtered = false, keyword = "" }) {
  if (articles.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-base font-medium text-slate-700">
          {keyword
            ? `'${keyword}'에 대한 검색 결과가 없어요`
            : filtered
              ? "이 카테고리에는 아직 기사가 없어요"
              : "아직 수집된 뉴스가 없어요"}
        </p>
        {keyword && (
          <p className="mt-1 text-sm text-slate-500">
            다른 키워드로 검색해 보세요.
          </p>
        )}
        {!filtered && !keyword && (
          <p className="mt-1 text-sm text-slate-500">
            뉴스를 가져오면 여기에 카드로 표시돼요.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <NewsCard key={article.id} article={article} />
      ))}
    </div>
  );
}
