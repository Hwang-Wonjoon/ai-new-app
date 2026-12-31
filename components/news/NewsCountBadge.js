// 수집된 뉴스 총 개수를 보여주는 배지 (서버 컴포넌트)
export default function NewsCountBadge({ count }) {
  return (
    <span
      className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-600 shadow-sm"
      aria-label={`수집된 뉴스 총 ${count}개`}
    >
      총 {count.toLocaleString("ko-KR")}개 뉴스
    </span>
  );
}
