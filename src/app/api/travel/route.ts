import { refreshCatalog } from "@/lib/supabase/catalog";
import { operation } from "@/lib/cms/requests";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import {
  booking,
  contact,
  travel,
  workspace,
  type Booking,
  type Inquiry,
} from "@/lib/travel";
import { createClient } from "@/lib/supabase/server";
import { parsePlan } from "@/lib/trips";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  try {
    const result = params.has("plans")
      ? await travel("plans")
      : await workspace(params.has("admin"));
    return Response.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("Không tải được dữ liệu của bạn.", 503);
  }
}

export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return jsonError("Cần dữ liệu JSON.", 415);
  const parsed = operation.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return jsonError("Kiểm tra ngày đi, số khách và thông tin liên hệ.");
  const action = parsed.data;
  try {
    switch (action.op) {
      case "requestCancel":
        return jsonOk(await travel("requestCancel", action, true));
      case "combo":
      case "flight": {
        if (action.input.infants > action.input.adults)
          return jsonError("Số em bé không được vượt số người lớn.");
        const order = await travel<Booking>("reserve", action.input, true);
        refreshCatalog();
        return jsonOk(booking(order), 201);
      }
      case "inquiry":
        return jsonOk(
          contact(await travel<Inquiry>("inquiry", action.input, true)),
          201,
        );
      case "favorite":
        return jsonOk(await travel("favorite", action.input, true));
      case "dismiss":
        return jsonOk(await travel("dismiss", { id: action.id }, true));
      case "recent":
        return jsonOk(await travel("recent", action.recent, true));
      case "savePlans":
        if (!action.trips[action.index])
          return jsonError("Lịch trình không hợp lệ.");
        return jsonOk(
          await travel(
            "savePlans",
            {
              ...action,
              trips: action.trips.map((plan) =>
                parsePlan(plan as Parameters<typeof parsePlan>[0]),
              ),
            },
            true,
          ),
        );
      case "read": {
        const q = (await createClient())
          .from("notifications")
          .update({ read_at: new Date().toISOString() })
          .is("read_at", null);
        if (action.id) q.eq("id", action.id);
        else if (action.admin) q.eq("kind", "registration");
        else q.neq("kind", "registration");
        const { error } = await q;
        if (error) return jsonError("Không thể cập nhật thông báo.", 403);
        return jsonOk({ ok: true });
      }
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg.includes("Booking unavailable"))
      return jsonError(
        "Đơn đã thay đổi hoặc không thể yêu cầu hủy. Vui lòng tải lại.",
        409,
      );
    if (msg.includes("Price changed"))
      return jsonError(
        "Giá đã thay đổi. Vui lòng tải lại và kiểm tra giá mới trước khi đặt.",
        409,
      );
    if (msg.includes("Stale itinerary"))
      return jsonError(
        "Lịch trình đã thay đổi ở tab khác. Hãy tải lại trước khi sửa tiếp.",
        409,
      );
    if (/Schedule|return date/i.test(msg))
      return jsonError(
        "Lịch không khả dụng. Kiểm tra ngày đi, ngày về và số chỗ còn lại.",
        409,
      );
    return jsonError("Chưa lưu được. Kiểm tra dữ liệu và thử lại.", 503);
  }
}
