import { SignUp } from "@clerk/nextjs";

// 소셜 로그인 시 신규 계정을 가입으로 전환할 때 Clerk가 이동하는 페이지
export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <SignUp />
    </main>
  );
}
