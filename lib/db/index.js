import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Neon HTTP 드라이버로 연결한다 (서버리스 환경에 적합)
const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, { schema });
