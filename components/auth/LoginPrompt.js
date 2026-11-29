"use client";

import { useEffect } from "react";
import { SignInButton, SignUpButton, useClerk } from "@clerk/nextjs";

// 접속 시 로그인 모달을 자동으로 열고, 닫았을 때를 대비해 버튼도 제공
export default function LoginPrompt() {
  const { loaded, openSignIn } = useClerk();

  useEffect(() => {
    if (!loaded) return;

    // 구글 등 소셜 로그인 후 돌아온 경우, Clerk가 URL의 __clerk_modal_state로
    // 기존 모달(로그인/회원가입)을 이어서 열기 때문에 새 모달을 열지 않는다
    const params = new URLSearchParams(window.location.search);
    if (params.has("__clerk_modal_state")) return;

    openSignIn({});
  }, [loaded, openSignIn]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white px-4 text-center">
      <h1 className="text-3xl font-bold text-gray-900">AI 뉴스 수집</h1>
      <p className="text-gray-600">
        해외 AI 뉴스를 한국어로 번역/요약해서 보여드립니다.
      </p>
      <div className="flex gap-3">
        <SignInButton mode="modal">
          <button
            type="button"
            className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-700"
          >
            로그인
          </button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button
            type="button"
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-900 hover:bg-gray-100"
          >
            회원가입
          </button>
        </SignUpButton>
      </div>
    </main>
  );
}
