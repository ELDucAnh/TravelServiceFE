import { getPublicContent } from "@/lib/queries";

export async function GET() {
  return Response.json(await getPublicContent(), { headers: { "Cache-Control": "private, no-store" } });
}
