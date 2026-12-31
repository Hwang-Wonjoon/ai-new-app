import NewsCardSkeleton from "@/components/news/NewsCardSkeleton";

// 로딩 중 보여줄 스켈레톤 카드 개수 (ui.md 6장)
const SKELETON_COUNT = 6;

// 대시보드 데이터를 불러오는 동안 보여주는 로딩 화면 (ui.md 6장)
export default function DashboardLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">오늘의 AI 뉴스</h1>
      <p className="sr-only" role="status">
        뉴스를 불러오는 중...
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <NewsCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}
