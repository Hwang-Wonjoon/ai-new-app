"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// '뉴스 저장' 버튼: Notion에 저장하고, 끝나면 '저장됨'으로 바뀐다
export default function SaveNewsButton({ articleId, initialSaved }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "저장하지 못했습니다.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={saved || saving}
        className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
          saved
            ? "border-emerald-50 bg-emerald-50 text-emerald-600"
            : "border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-60"
        }`}
      >
        {saved ? "✓ 저장됨" : saving ? "저장 중…" : "뉴스 저장"}
      </button>
    </div>
  );
}
