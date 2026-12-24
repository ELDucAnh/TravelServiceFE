"use client";

import React, { useMemo, useState } from "react";
import { MessageSquareReply, Search, Trash2, X } from "lucide-react";
import CustomSelect from "@/components/CustomSelect";
import { useComboCms } from "@/context/ComboCmsContext";
import {
  CONTACT_STATUS_META,
  ContactInquiry,
  ContactInquiryStatus,
} from "@/types/info";

const STATUS_TABS: { key: "" | ContactInquiryStatus; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "MOI", label: "Mới tiếp nhận" },
  { key: "DANG_XU_LY", label: "Đang xử lý" },
  { key: "DA_PHAN_HOI", label: "Đã phản hồi" },
];

export default function AdminContactInboxPage() {
  const { contactInquiries, updateContactInquiryStatus, deleteContactInquiry } = useComboCms();

  const [statusFilter, setStatusFilter] = useState<"" | ContactInquiryStatus>("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [nextStatus, setNextStatus] = useState<ContactInquiryStatus>("DA_PHAN_HOI");
  const [adminReply, setAdminReply] = useState("");

  const filtered = useMemo(() => {
    return contactInquiries.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${c.code} ${c.fullName} ${c.phone} ${c.email} ${c.topic} ${c.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [contactInquiries, statusFilter, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": contactInquiries.length };
    for (const c of contactInquiries) map[c.status] = (map[c.status] || 0) + 1;
    return map;
  }, [contactInquiries]);

  const openReply = (item: ContactInquiry) => {
    setSelected(item);
    setNextStatus(item.status === "MOI" ? "DA_PHAN_HOI" : item.status);
    setAdminReply(item.adminReply || "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!await updateContactInquiryStatus(selected.id, nextStatus, adminReply.trim())) return;
    setSelected(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h1 className="section-title" style={{ fontSize: "28px" }}>
          Hộp Thư Liên Hệ &amp; Tư Vấn ({contactInquiries.length})
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
          Tiếp nhận và phản hồi câu hỏi của khách hàng gửi từ trang /lien-he (tự động gửi chuông thông báo cho khách có tài khoản).
        </p>
      </div>

      {/* Status Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {STATUS_TABS.map((t) => (
          <button
            key={t.key || "all"}
            type="button"
            className={`filter-pill${statusFilter === t.key ? " is-active" : ""}`}
            onClick={() => setStatusFilter(t.key)}
          >
            {t.label} ({counts[t.key] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="admin-card">
        <div style={{ position: "relative" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
          />
          <input
            className="form-input"
            style={{ paddingLeft: "36px" }}
            placeholder="Tìm theo mã LH-..., tên khách, SĐT, email hoặc nội dung..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã yêu cầu</th>
              <th>Khách hàng</th>
              <th>Chủ đề &amp; Nội dung</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const st = CONTACT_STATUS_META[item.status];
              return (
                <tr key={item.id}>
                  <td style={{ fontWeight: 700, color: "var(--orange)", whiteSpace: "nowrap" }}>
                    {item.code}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.fullName}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{item.phone}</div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{item.email}</div>
                  </td>
                  <td style={{ maxWidth: "380px" }}>
                    <div style={{ fontWeight: 700, fontSize: "13px" }}>{item.topic}</div>
                    <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "3px", lineHeight: 1.45 }}>
                      {item.message}
                    </div>
                    {item.adminReply && (
                      <div style={{ fontSize: "12px", color: "#197a4f", marginTop: "5px", fontWeight: 600 }}>
                        ↳ Đã trả lời: {item.adminReply}
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color, whiteSpace: "nowrap" }}>
                      {st.label}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => openReply(item)}
                        style={{ color: "var(--orange)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <MessageSquareReply size={14} /> Phản hồi
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteContactInquiry(item.id)}
                        style={{ color: "#c93b47", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Reply Modal */}
      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal-card" style={{ width: "min(560px, 100%)", padding: "26px" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setSelected(null)}>
              <X size={17} />
            </button>
            <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--orange)", textTransform: "uppercase" }}>
              Phản hồi tin nhắn tư vấn
            </span>
            <h2 className="section-title" style={{ fontSize: "24px", marginTop: "4px", marginBottom: "14px" }}>
              Yêu cầu {selected.code}
            </h2>

            <div style={{ padding: "14px", borderRadius: "14px", background: "#fdf6f0", fontSize: "13px", lineHeight: 1.6, marginBottom: "16px" }}>
              <div><strong>Người gửi:</strong> {selected.fullName} ({selected.phone} · {selected.email})</div>
              <div><strong>Chủ đề:</strong> {selected.topic}</div>
              <div style={{ marginTop: "6px" }}><strong>Nội dung:</strong> {selected.message}</div>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Trạng thái xử lý</label>
                <CustomSelect
                  variant="form"
                  ariaLabel="Trạng thái xử lý yêu cầu"
                  value={nextStatus}
                  onChange={(val) => setNextStatus(val as ContactInquiryStatus)}
                  options={[
                    { value: "MOI", label: "Mới tiếp nhận" },
                    { value: "DANG_XU_LY", label: "Đang xử lý" },
                    { value: "DA_PHAN_HOI", label: "Đã phản hồi" },
                  ]}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nội dung phản hồi tới khách hàng</label>
                <textarea
                  rows={4}
                  className="form-input"
                  placeholder="Nhập câu trả lời tư vấn chi tiết cho khách..."
                  value={adminReply}
                  onChange={(e) => setAdminReply(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                Lưu Phản Hồi &amp; Gửi Thông Báo
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
