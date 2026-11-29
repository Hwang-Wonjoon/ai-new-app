import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// 로그인이 필요한 경로 (대시보드, API)
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/api(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  // 비인증 사용자는 로그인 페이지(/)로 리디렉션
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Next.js 내부 경로와 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 경로는 항상 실행
    "/(api|trpc)(.*)",
  ],
};
