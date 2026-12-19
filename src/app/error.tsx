"use client";

import Link from "next/link";
import { ViewState } from "@/components/ViewState";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="recovery">
      <ViewState
        icon="error"
        title="Chưa tải được trang"
        action={
          <div className="row">
            <button className="pill" onClick={reset}>
              Thử lại
            </button>
            <Link className="pill" href="/">
              Về trang chủ
            </Link>
          </div>
        }
      >
        Vui lòng kiểm tra kết nối và thử lại.
      </ViewState>
    </main>
  );
}
