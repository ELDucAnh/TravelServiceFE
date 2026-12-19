import { requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { getSiteSettings, updateSiteSettings } from "@/lib/queries";
import { SiteSettings } from "@/types/krung";

export const dynamic = "force-dynamic";

export async function GET() {
  return jsonOk({ settings: await getSiteSettings() });
}

export async function PATCH(req: Request) {
  const { errorResponse } = await requireAdmin(true);
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<Partial<SiteSettings>>(req);
  if (!body) {
    return jsonError("Dữ liệu cấu hình không hợp lệ.", 400);
  }

  const settings = await updateSiteSettings(body);
  revalidatePublicSite();
  return jsonOk({ settings });
}
