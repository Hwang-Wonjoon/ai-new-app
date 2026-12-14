"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// '뉴스 가져오기' 버튼: RSS 수집 API를 호출하고 결과를 알린다
export default function FetchNewsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  // { type: "success" | "error", text }
  const [message, setMessage] = useState(null);

  async function handleClick() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/news/fetch", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error ?? "뉴스를 가져오지 못했습니다." });
        return;
      }
      let text = `${data.inserted}건 새로 저장 (${data.skipped}건 중복)`;
      if (data.failedFeeds.length > 0) {
        text += ` · 일부 피드 실패: ${data.failedFeeds.join(", ")}`;
      }
      setMessage({ type: data.failedFeeds.length > 0 ? "error" : "success", text });
      // 서버 컴포넌트의 카드 목록을 다시 읽는다
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "네트워크 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {message && (
        <span
          role="status"
          className={`rounded-lg px-3 py-1.5 text-sm ${
            message.type === "error"
              ? "bg-red-50 text-red-600"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {message.text}
        </span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {loading ? "가져오는 중…" : "뉴스 가져오기"}
      </button>
    </div>
  );
}
