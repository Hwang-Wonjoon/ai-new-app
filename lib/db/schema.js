import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

// 카테고리 테이블
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  color: varchar("color", { length: 7 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 기사 테이블
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  // RSS 고유 식별자 (중복 처리 방지용)
  guid: varchar("guid", { length: 500 }).notNull().unique(),
  originalTitle: varchar("original_title", { length: 500 }).notNull(),
  originalSummary: text("original_summary"),
  translatedTitle: varchar("translated_title", { length: 500 }),
  translatedSummary: text("translated_summary"),
  sourceUrl: varchar("source_url", { length: 1000 }).notNull(),
  sourceName: varchar("source_name", { length: 100 }).notNull(),
  // 원문 작성자 (RSS에 없으면 null)
  author: varchar("author", { length: 200 }),
  imageUrl: varchar("image_url", { length: 1000 }),
  // 카테고리를 삭제해도 기사는 남기고 미분류(null)로 둔다
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  publishedAt: timestamp("published_at"),
  fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
  // Notion 저장 후 채워지며, 저장 완료 여부 판단에 쓴다
  notionPageId: varchar("notion_page_id", { length: 200 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
