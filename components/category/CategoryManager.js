"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// 미리 정한 색상 (ui.md: 8~10개 중 선택)
const COLORS = [
  "#6366F1",
  "#F97316",
  "#EC4899",
  "#14B8A6",
  "#EAB308",
  "#22C55E",
  "#0EA5E9",
  "#A855F7",
  "#EF4444",
  "#6B7280",
];

const buttonFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

// '+ 카테고리 추가' 버튼과 추가 모달 (수정/삭제는 Phase 5에서 이어서 붙인다)
export default function CategoryManager() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  function close() {
    setOpen(false);
    setName("");
    setColor(COLORS[0]);
    setError(null);
  }

  // 열릴 때 첫 입력으로 포커스를 옮기고, ESC로 닫는다
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "카테고리를 추가하지 못했습니다.");
        return;
      }
      close();
      // 서버 컴포넌트의 카테고리 목록을 다시 읽는다
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`shrink-0 rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600 inline-flex items-center gap-1 ${buttonFocus}`}
      >
        <span aria-hidden>+</span> 카테고리 추가
      </button>

      {open && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/40"
          onClick={close}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="mx-auto mt-24 w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2
              id="category-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              카테고리 추가
            </h2>

            <label
              htmlFor="category-name"
              className="mt-4 block text-sm font-medium text-slate-700"
            >
              이름
            </label>
            <input
              id="category-name"
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 ${buttonFocus}`}
            />

            <fieldset className="mt-4">
              <legend className="text-sm font-medium text-slate-700">색상</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={`색상 ${c}`}
                    aria-pressed={color === c}
                    style={{ backgroundColor: c }}
                    className={`h-8 w-8 rounded-full ${buttonFocus} ${
                      color === c ? "ring-2 ring-slate-900 ring-offset-2" : ""
                    }`}
                  />
                ))}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={close}
                className={`rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 ${buttonFocus}`}
              >
                취소
              </button>
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className={`rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 ${buttonFocus}`}
              >
                {saving ? "추가 중…" : "추가"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
