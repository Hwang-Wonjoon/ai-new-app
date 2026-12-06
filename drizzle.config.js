import { defineConfig } from "drizzle-kit";

// drizzle-kit은 .env.local을 자동으로 읽지 않으므로 직접 불러온다
try {
  process.loadEnvFile(".env.local");
} catch {
  // 파일이 없으면 이미 설정된 환경변수를 그대로 사용한다
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.js",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
