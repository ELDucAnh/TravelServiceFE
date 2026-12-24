import { requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { createInquiry, listInquiries } from "@/lib/queries";
import { InquiryType } from "@/types/krung";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  return jsonOk({ items: await listInquiries() });
}

export async function POST(req: Request) {
  const body = await parseJsonBody<{
    type?: InquiryType;
    title?: string;
    subtitle?: string;
    visitorName?: string;
    visitorPhone?: string;
    visitorEmail?: string;
    travelPeriod?: string;
    groupSize?: number;
    note?: string;
  }>(req);

  if (
    !body ||
    typeof body.visitorName !== "string" ||
    !body.visitorName.trim() ||
    body.visitorName.length > 100 ||
    typeof body.visitorPhone !== "string" ||
    body.visitorPhone.length > 25 ||
    !/^\+?\d{8,15}$/.test(body.visitorPhone.replace(/[\s().-]/g, ""))
  ) {
    return jsonError("Kiểm tra họ tên và số điện thoại (8–15 chữ số).");
  }
  if (
    body.visitorEmail != null &&
    (typeof body.visitorEmail !== "string" ||
      body.visitorEmail.length > 254 ||
      (body.visitorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.visitorEmail)))
  )
    return jsonError("Email không hợp lệ.");
  if (
    !["itinerary", "destination", "partner", "contact"].includes(body.type ?? "contact") ||
    !Number.isInteger(body.groupSize ?? 2) ||
    (body.groupSize ?? 2) < 1 ||
    (body.groupSize ?? 2) > 20 ||
    [body.title, body.subtitle, body.travelPeriod].some(
      (v) => v != null && (typeof v !== "string" || v.length > 300),
    ) ||
    (body.note != null && (typeof body.note !== "string" || body.note.length > 8000))
  ) {
    return jsonError("Kiểm tra số người (1–20) và độ dài nội dung yêu cầu.");
  }

  const item = await createInquiry({
    type: body.type || "contact",
    title: body.title?.trim() || "Tư vấn hành trình Bangkok",
    subtitle: body.subtitle?.trim() || "Gợi ý lịch trình & điểm đến bản địa",
    visitorName: body.visitorName,
    visitorPhone: body.visitorPhone,
    visitorEmail: body.visitorEmail || "",
    travelPeriod: body.travelPeriod || "Linh hoạt",
    groupSize: body.groupSize ?? 2,
    note: body.note || "",
  });

  revalidatePublicSite();
  return jsonOk({ item }, 201);
}
