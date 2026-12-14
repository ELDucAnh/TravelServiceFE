"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { InquiryStatus, SiteSettings, TravelInquiry } from "@/types/krung";

export default function SettingsAndInquiriesTab({
  settings,
  inquiries,
  onSettingsChange,
  onInquiriesChange,
  notify,
}: {
  settings: SiteSettings;
  inquiries: TravelInquiry[];
  onSettingsChange: (next: SiteSettings) => void;
  onInquiriesChange: (next: TravelInquiry[]) => void;
  notify: (msg: string, kind?: "error") => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok || !data.settings) {
        notify(data.error || "Không thể lưu cấu hình.", "error");
      } else {
        onSettingsChange(data.settings);
        setForm(data.settings);
        notify("Đã cập nhật nội dung quảng bá toàn trang!");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: TravelInquiry };
      onInquiriesChange(inquiries.map((i) => (i.id === id ? data.item : i)));
      notify(`Đã chuyển trạng thái thành "${status}".`);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm("Xóa yêu cầu liên hệ này?")) return;
    const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
    if (res.ok) {
      onInquiriesChange(inquiries.filter((i) => i.id !== id));
      notify("Đã xóa yêu cầu liên hệ.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* Promotional Copy & Site Settings */}
      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Nội Dung Quảng Bá &amp; Thông Tin Thương Hiệu</h2>
            <p className="admin-sub">Chỉnh sửa tên thương hiệu, khối giới thiệu câu chuyện và thông tin liên hệ trên toàn trang.</p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings}>
          <div className="admin-grid-2">
            <div className="form-group">
              <label className="form-label">Tên thương hiệu</label>
              <input className="form-input" value={form.brandName} onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Nhãn thanh điều hướng trái</label>
              <input className="form-input" value={form.heroIntroLabel} onChange={(e) => setForm((f) => ({ ...f, heroIntroLabel: e.target.value }))} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Mô tả Footer</label>
            <textarea rows={2} className="form-input" value={form.brandTagline} onChange={(e) => setForm((f) => ({ ...f, brandTagline: e.target.value }))} />
          </div>

          <div className="admin-grid-2">
            <div className="form-group">
              <label className="form-label">Nhãn nhỏ khối Giới thiệu</label>
              <input className="form-input" value={form.trustEyebrow} onChange={(e) => setForm((f) => ({ ...f, trustEyebrow: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Tiêu đề khối Giới thiệu</label>
              <input className="form-input" value={form.trustTitle} onChange={(e) => setForm((f) => ({ ...f, trustTitle: e.target.value }))} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Nội dung câu chuyện quảng bá</label>
            <textarea rows={3} className="form-input" value={form.trustDescription} onChange={(e) => setForm((f) => ({ ...f, trustDescription: e.target.value }))} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
            <div className="form-group">
              <label className="form-label">Số liệu 1 (Giá trị / Nhãn)</label>
              <input className="form-input" value={form.stat1Value} onChange={(e) => setForm((f) => ({ ...f, stat1Value: e.target.value }))} style={{ marginBottom: "6px" }} />
              <input className="form-input" value={form.stat1Label} onChange={(e) => setForm((f) => ({ ...f, stat1Label: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Số liệu 2 (Giá trị / Nhãn)</label>
              <input className="form-input" value={form.stat2Value} onChange={(e) => setForm((f) => ({ ...f, stat2Value: e.target.value }))} style={{ marginBottom: "6px" }} />
              <input className="form-input" value={form.stat2Label} onChange={(e) => setForm((f) => ({ ...f, stat2Label: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Số liệu 3 (Giá trị / Nhãn)</label>
              <input className="form-input" value={form.stat3Value} onChange={(e) => setForm((f) => ({ ...f, stat3Value: e.target.value }))} style={{ marginBottom: "6px" }} />
              <input className="form-input" value={form.stat3Label} onChange={(e) => setForm((f) => ({ ...f, stat3Label: e.target.value }))} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
            <div className="form-group">
              <label className="form-label">Email liên hệ</label>
              <input className="form-input" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Hotline</label>
              <input className="form-input" value={form.contactPhone} onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Địa chỉ hiển thị</label>
              <input className="form-input" value={form.officeAddress} onChange={(e) => setForm((f) => ({ ...f, officeAddress: e.target.value }))} />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: "auto", padding: "0 24px" }} disabled={savingSettings}>
            {savingSettings ? "Đang lưu..." : "Lưu Nội Dung Quảng Bá"}
          </button>
        </form>
      </div>

      {/* Visitor Inquiries */}
      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Yêu Cầu Tư Vấn &amp; Hợp Tác ({inquiries.length})</h2>
            <p className="admin-sub">Danh sách phản hồi khách truy cập gửi từ modal tư vấn và bài viết cẩm nang.</p>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Chủ đề &amp; Ghi chú</th>
                <th>Thời gian / Nhóm</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Xóa</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "24px", color: "var(--muted)" }}>
                    Chưa có yêu cầu nào được gửi.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{inq.visitorName}</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>{inq.visitorPhone}</div>
                      {inq.visitorEmail && <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{inq.visitorEmail}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{inq.title}</div>
                      <div style={{ fontSize: "12.5px", color: "var(--muted)", marginTop: "3px", maxWidth: "340px" }}>
                        <span style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{inq.note}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: "13px" }}>
                      <div>{inq.travelPeriod}</div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{inq.groupSize} người</div>
                    </td>
                    <td>
                      <select
                        className="form-input"
                        style={{ padding: "6px 10px", fontSize: "12.5px", minWidth: "145px" }}
                        value={inq.status}
                        onChange={(e) => void handleStatusChange(inq.id, e.target.value as InquiryStatus)}
                      >
                        <option value="Mới tiếp nhận">Mới tiếp nhận</option>
                        <option value="Đã phản hồi">Đã phản hồi</option>
                        <option value="Đã lưu trữ">Đã lưu trữ</option>
                      </select>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => void handleDeleteInquiry(inq.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
