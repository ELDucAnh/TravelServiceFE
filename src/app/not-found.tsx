import Link from "next/link";
import { ViewState } from "@/components/ViewState";

export default function NotFound() {
  return (
    <main className="recovery">
      <ViewState
        icon="explore"
        title="Không tìm thấy trang"
        action={
          <div className="row">
            <Link href="/" className="pill">
              Về trang chủ
            </Link>
            <Link href="/ban-do" className="pill">
              Khám phá bản đồ
            </Link>
          </div>
        }
      >
        Liên kết này có thể đã thay đổi hoặc nội dung đã được gỡ.
      </ViewState>
    </main>
  );
}
