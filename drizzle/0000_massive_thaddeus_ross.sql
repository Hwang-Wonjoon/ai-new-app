CREATE TABLE "articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"guid" varchar(500) NOT NULL,
	"original_title" varchar(500) NOT NULL,
	"original_summary" text,
	"translated_title" varchar(500),
	"translated_summary" text,
	"source_url" varchar(1000) NOT NULL,
	"source_name" varchar(100) NOT NULL,
	"image_url" varchar(1000),
	"category_id" integer,
	"published_at" timestamp,
	"fetched_at" timestamp DEFAULT now() NOT NULL,
	"notion_page_id" varchar(200),
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "articles_guid_unique" UNIQUE("guid")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"color" varchar(7) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;