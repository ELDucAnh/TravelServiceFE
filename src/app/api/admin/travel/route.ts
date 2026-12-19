import { refreshCatalog } from "@/lib/supabase/catalog";
import { requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { change, writeChange } from "@/lib/cms/store";

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return jsonError("Cần dữ liệu JSON.", 415);
  const parsed = change.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return jsonError(
      "Dữ liệu chưa hợp lệ. Kiểm tra các trường bắt buộc và ngày khởi hành.",
    );
  if (
    parsed.data.op === "booking" &&
    parsed.data.status === "DA_XUAT_VE" &&
    !parsed.data.pnr
  )
    return jsonError("Cần mã PNR do hãng cấp để ghi nhận đã xuất vé.");
  const { data, error } = await writeChange(parsed.data);
  if (error) {
    if (parsed.data.op === "booking" && error.code === "PGRST116")
      return jsonError("Đơn đã thay đổi. Hãy tải lại trước khi xử lý.", 409);
    if (error.message.includes("Cancellation decision"))
      return jsonError("Hãy duyệt hủy hoặc ghi lý do từ chối.", 409);
    if (error.code === "23503")
      return jsonError(
        "Đã có đơn liên quan. Hãy ẩn sản phẩm và giữ lịch đã đặt.",
        409,
      );
    if (error.code === "23505")
      return jsonError("Trùng đường dẫn hoặc ngày khởi hành.", 409);
    if (error.code === "42501") return jsonError("Bạn không có quyền.", 403);
    if (error.message.includes("transition"))
      return jsonError("Không thể chuyển sang trạng thái đã chọn.", 409);
    if (error.message.includes("Schedule unavailable"))
      return jsonError("Lịch không còn khả dụng hoặc không đủ chỗ.", 409);
    return jsonError("Không thể lưu. Kiểm tra lịch, giá và sức chứa.", 409);
  }
  if (parsed.data.op !== "reply") refreshCatalog();
  return jsonOk({ ok: true, id: typeof data === "string" ? data : data?.id });
}
