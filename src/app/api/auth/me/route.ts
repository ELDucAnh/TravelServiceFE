import { getAdminSession } from "@/lib/auth";
import { jsonOk } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAdminSession();
  return jsonOk({ user });
}
