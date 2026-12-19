import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";

// 카테고리 이름으로 URL용 slug를 만든다 (한글은 그대로 둔다)
function makeSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

// 카테고리 추가
export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const color = body?.color;

  if (!name || name.length > 100) {
    return Response.json(
      { error: "이름은 1~100자로 입력해 주세요." },
      { status: 400 },
    );
  }
  if (typeof color !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(color)) {
    return Response.json({ error: "색상이 올바르지 않습니다." }, { status: 400 });
  }
  const slug = makeSlug(name);
  if (!slug) {
    return Response.json({ error: "이름에 문자를 포함해 주세요." }, { status: 400 });
  }

  try {
    // 이름이 같은 카테고리가 둘이면 Claude 분류가 모호해지므로 막는다
    const dup = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.name, name))
      .limit(1);
    if (dup.length > 0) {
      return Response.json(
        { error: "이미 있는 카테고리 이름입니다." },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(categories)
      .values({ name, slug, color })
      .onConflictDoNothing({ target: categories.slug })
      .returning();
    if (!created) {
      return Response.json(
        { error: "이미 있는 카테고리 이름입니다." },
        { status: 409 },
      );
    }
    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error("카테고리 추가 실패", error);
    return Response.json(
      { error: "카테고리를 추가하지 못했습니다." },
      { status: 500 },
    );
  }
}
