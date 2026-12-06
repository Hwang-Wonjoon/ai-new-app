// 기본 카테고리 seed: node scripts/seed.mjs
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { categories } from "../lib/db/schema.js";

process.loadEnvFile(".env.local");

const db = drizzle(neon(process.env.DATABASE_URL));

const defaultCategories = [
  { name: "LLM/생성AI", slug: "llm", color: "#6366F1" },
  { name: "로보틱스", slug: "robotics", color: "#F97316" },
  { name: "이미지/영상AI", slug: "image-video", color: "#EC4899" },
  { name: "자율주행", slug: "autonomous-driving", color: "#14B8A6" },
  { name: "AI 정책/규제", slug: "policy", color: "#EAB308" },
  { name: "기업/투자", slug: "business", color: "#22C55E" },
  { name: "기타", slug: "etc", color: "#6B7280" },
];

// slug가 이미 있으면 건너뛰므로 여러 번 실행해도 안전하다
const inserted = await db
  .insert(categories)
  .values(defaultCategories)
  .onConflictDoNothing({ target: categories.slug })
  .returning();

console.log(`추가된 카테고리: ${inserted.length}개`);
