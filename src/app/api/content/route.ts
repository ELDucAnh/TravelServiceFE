import { jsonOk } from "@/lib/api-helpers";
import { getPublicContent } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  return jsonOk(getPublicContent());
}
