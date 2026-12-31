// 뉴스 카드 모양 로딩 스켈레톤 (ui.md 6장)
export default function NewsCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-1 flex-col gap-3 p-5">
        {/* 카테고리 뱃지와 메타 정보 */}
        <div className="flex items-center gap-3">
          <div className="h-5 w-20 rounded-full bg-slate-200" />
          <div className="h-4 w-32 rounded bg-slate-200" />
        </div>
        {/* 제목 두 줄 */}
        <div className="space-y-2">
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-2/3 rounded bg-slate-200" />
        </div>
        {/* 요약 네 줄 */}
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
        </div>
        {/* 하단 링크와 버튼 */}
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="h-4 w-16 rounded bg-slate-200" />
          <div className="h-8 w-24 rounded-lg bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
