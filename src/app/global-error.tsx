"use client";

// The root layout loads the public content and may fail before the provider mounts.
export default function GlobalError() {
  return (
    <html lang="vi">
      <body
        style={{ margin: 0, background: "#fbe7da", color: "#1d1a1c", fontFamily: "sans-serif" }}
      >
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeContent: "center",
            textAlign: "center",
            padding: 24,
          }}
        >
          <h1>Krung Travel</h1>
          <p>Tạm thời chưa tải được nội dung. Vui lòng thử lại sau.</p>
          <button
            style={{
              margin: "16px auto",
              border: 0,
              borderRadius: 28,
              background: "#1d1a1c",
              color: "white",
              padding: "14px 24px",
            }}
            onClick={() => location.reload()}
          >
            Tải lại trang
          </button>
        </main>
      </body>
    </html>
  );
}
