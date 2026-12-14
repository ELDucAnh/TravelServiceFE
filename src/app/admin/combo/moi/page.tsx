"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ComboEditorForm from "@/components/admin/ComboEditorForm";

export default function AdminNewComboPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div>
        <Link href="/admin/combo" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
          <ArrowLeft size={14} /> Quay lại danh sách Combo
        </Link>
        <h1 className="section-title" style={{ fontSize: "28px", marginTop: "8px" }}>
          Tạo Combo Trọn Gói Mới
        </h1>
      </div>
      <ComboEditorForm />
    </div>
  );
}
