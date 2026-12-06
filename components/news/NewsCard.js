// 날짜를 'YYYY.MM.DD' 형식(한국 시간)으로 바꾼다
function formatDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(date)
    .replace(/\.\s/g, ".")
    .replace(/\.$/, "");
}

// 뉴스 카드 하나 (ui.md 5장)
export default function NewsCard({ article }) {
  const title = article.translatedTitle || article.originalTitle;
  const summary = article.translatedSummary || article.originalSummary;
  const date = formatDate(article.publishedAt ?? article.fetchedAt);
  const saved = Boolean(article.notionPageId);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {article.categoryName ? (
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{
                color: article.categoryColor,
                backgroundColor: `${article.categoryColor}1A`,
              }}
            >
              {article.categoryName}
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
              미분류
            </span>
          )}
          <span className="text-xs text-slate-500">
            {article.sourceName}
            {date && ` · ${date}`}
          </span>
        </div>

        <h2
          className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900"
          title={article.originalTitle}
        >
          {title}
        </h2>

        {summary && (
          <p className="line-clamp-4 text-sm leading-relaxed text-slate-600">
            {summary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            원문 보기 ↗
          </a>
          {saved ? (
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-600">
              ✓ 저장됨
            </span>
          ) : (
            // Notion 저장 기능은 Phase 6에서 연결한다
            <button
              type="button"
              disabled
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 disabled:opacity-60"
            >
              Notion 저장
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
