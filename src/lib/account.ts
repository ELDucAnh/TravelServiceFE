import type { CmsUser } from "@/types/combo";

type Result = { error?: string; message?: string; user?: CmsUser; redirect?: string };

export async function accountAction(path: string, body: object = {}): Promise<Result> {
  try {
    const response = await fetch("/api/auth/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) return { error: result.error || "Không thể thực hiện yêu cầu." };
    return result;
  } catch {
    return { error: "Không thể kết nối máy chủ. Vui lòng thử lại." };
  }
}

// Reuse the receiver when posting. A second channel in this tab would trigger
// its own reload and cancel the navigation immediately after login.
let channel: BroadcastChannel | undefined;

export function listenForTabChanges(refreshContent: () => void) {
  if (typeof BroadcastChannel === "undefined") return;
  const listener = new BroadcastChannel("krung-session");
  channel = listener;
  listener.onmessage = ({ data }) => {
    if (data === "refresh") window.location.reload();
    if (data === "content") refreshContent();
  };
  return () => {
    listener.close();
    if (channel === listener) channel = undefined;
  };
}

export function contentChanged() {
  channel?.postMessage("content");
}

export function sessionChanged(destination: string) {
  channel?.postMessage("refresh");
  window.location.replace(destination);
}
