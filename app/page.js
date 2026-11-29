import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import LoginPrompt from "@/components/auth/LoginPrompt";

export default async function Home() {
  const { userId } = await auth();

  // 이미 로그인한 사용자는 대시보드로 이동
  if (userId) {
    redirect("/dashboard");
  }

  return <LoginPrompt />;
}
