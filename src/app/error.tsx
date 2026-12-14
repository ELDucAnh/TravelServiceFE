"use client";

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
            <a className="pill" href="/">
              Về trang chủ
            </a>
          </div>
        }
      >
        Vui lòng kiểm tra kết nối và thử lại.
      </ViewState>
    </main>
  );
}
