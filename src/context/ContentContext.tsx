"use client";

import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { contentChanged } from "@/lib/account";
import { useComboCms } from "@/context/ComboCmsContext";
import type { SiteContent } from "@/lib/cms/content";

const Context = createContext<SiteContent | null>(null);

// The server layout must import a client component, not a raw React context.
export function ContentProvider({ value, children }: { value: SiteContent; children: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useContent() {
  const data = useContext(Context);
  if (!data) throw new Error("Missing ContentProvider");
  return data;
}

type Row = { id: string; version: string };
type Collection = "destinations" | "articles" | "banners";

export function useEditor() {
  const { notifyToast } = useComboCms();
  const [saving, setSaving] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const router = useRouter();

  async function change(body: object) {
    if (saving || refreshing) return false;
    setSaving(true);
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        notifyToast(result.error || "Không thể lưu nội dung.");
        return false;
      }
      notifyToast("Đã cập nhật nội dung.");
      startTransition(() => router.refresh());
      contentChanged();
      return true;
    } catch {
      notifyToast("Chưa thể kết nối. Hãy kiểm tra lại trước khi lưu tiếp.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    busy: saving || refreshing,
    save: (kind: Collection, row: Row | null, value: object) =>
      change({ kind, id: row?.id, version: row?.version, value }),
    publish: (kind: Collection, row: Row & { published: boolean }) =>
      change({ kind, id: row.id, version: row.version, published: !row.published }),
    remove: (kind: Collection, row: Row, title: string) =>
      window.confirm("Xóa “" + title + "”? Thao tác này không thể hoàn tác.") &&
      change({ kind, id: row.id, version: row.version, remove: true }),
    settings: (kind: "brand" | "faqs" | "baggage" | "visa" | "policies" | "testimonials" | "airports", version: string | undefined, value: object) =>
      change({ kind, version, value }),
  };
}
