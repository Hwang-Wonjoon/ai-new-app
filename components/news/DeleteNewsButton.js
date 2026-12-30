"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 카드 오른쪽 상단의 'X' 버튼: 뉴스를 DB에서 삭제하고 목록을 새로고침한다
export default function DeleteNewsButton({ articleId }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    if (!window.confirm("이 뉴스를 삭제할까요?")) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/articles/${articleId}`, { method: "DELETE" });
      // 이미 없는 기사(404)도 화면에서는 치워야 하므로 새로고침한다
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "삭제하지 못했습니다.");
        setDeleting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
      setDeleting(false);
    }
  }

  return (
    <div className="absolute right-3 top-3 flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={deleting}
        aria-label="뉴스 삭제"
        title="뉴스 삭제"
        className="flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
      >
        ×
      </button>
    </div>
  );
}
