"use client";

import { useState } from "react";
import { accountAction } from "@/lib/account";

export default function GoogleLogin() {
  const [error, setError] = useState("");
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH !== "true") return null;
  return <>
    <button type="button" className="see-all-btn clickable" style={{ width: "100%", marginBottom: 16 }}
      onClick={async () => {
        const result = await accountAction("google");
        if (result.redirect) window.location.assign(result.redirect);
        else setError(result.error || "Chưa thể đăng nhập với Google.");
      }}>
      Đăng nhập với Google
    </button>
    {error && <p role="alert">{error}</p>}
  </>;
}
