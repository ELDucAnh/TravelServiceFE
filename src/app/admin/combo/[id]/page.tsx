"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ComboEditorForm from "@/components/admin/ComboEditorForm";
import { useComboCms } from "@/context/ComboCmsContext";

export default function AdminEditComboPage() {
  const params = useParams<{ id: string }>();
  const { combos } = useComboCms();
  const target = useMemo(() => combos.find((c) => c.id === params.id), [combos, params.id]);

  if (!target) {
    return (
      <div className="admin-card">
        <p>Không tìm thấy combo với ID: {params.id}</p>
        <Link href="/admin/combo" style={{ color: "var(--orange)", fontWeight: 700 }}>
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div>
        <Link href="/admin/combo" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
          <ArrowLeft size={14} /> Quay lại danh sách Combo
        </Link>
        <h1 className="section-title" style={{ fontSize: "28px", marginTop: "8px" }}>
          Chỉnh Sửa: {target.title}
        </h1>
      </div>
      <ComboEditorForm initialCombo={target} />
    </div>
  );
}
