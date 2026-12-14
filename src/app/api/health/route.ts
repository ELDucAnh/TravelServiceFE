import { getDb } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const db = getDb();
    const destCount = (db.prepare("SELECT COUNT(*) AS count FROM destinations").get() as { count: number }).count;
    const artCount = (db.prepare("SELECT COUNT(*) AS count FROM articles").get() as { count: number }).count;
    return jsonOk({
      ok: true,
      database: "sqlite",
      destinations: destCount,
      articles: artCount,
    });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Database error", 500);
  }
}
