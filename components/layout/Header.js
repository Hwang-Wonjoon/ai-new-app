import { Show, UserButton } from "@clerk/nextjs";

// 로그인한 사용자 정보와 로그아웃 메뉴를 표시하는 헤더
export default function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
      <span className="font-semibold text-gray-900">AI 뉴스 수집기</span>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </header>
  );
}
