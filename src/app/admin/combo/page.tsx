"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import CustomSelect from "@/components/CustomSelect";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Edit, Plus, Search, Star, Trash2, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, ComboPackage, ComboType } from "@/types/combo";

export default function AdminComboListPage() {
  const { combos, destinations, updateCombo, deleteCombo, formatMoney } = useComboCms();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"" | ComboType>("");
  const [deleteTarget, setDeleteTarget] = useState<ComboPackage | null>(null);

  const filtered = useMemo(() => {
    return combos.filter((c) => {
      if (typeFilter && c.type !== typeFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!c.title.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [combos, typeFilter, query]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>Quản Lý Combo ({combos.length})</h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>Thêm, sửa, bật/tắt hiển thị và xóa combo trọn gói Châu Á.</p>
        </div>
        <Link href="/admin/combo/moi" className="btn-primary" style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <Plus size={16} /> Thêm Combo Mới
        </Link>
      </div>

      <div className="admin-card" style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }} />
          <input
            className="form-input"
            style={{ paddingLeft: "36px" }}
            placeholder="Tìm tên combo..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ width: "240px" }}>
          <CustomSelect
            variant="form"
            ariaLabel="Lọc theo hình thức combo"
            value={typeFilter}
            onChange={(val) => setTypeFilter(val as "" | ComboType)}
            options={[
              { value: "", label: "Tất cả hình thức" },
              ...(Object.keys(COMBO_TYPE_META) as ComboType[]).map((k) => ({
                value: k,
                label: COMBO_TYPE_META[k].label,
              })),
            ]}
          />
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Combo</th>
              <th>Điểm đến</th>
              <th>Hình thức</th>
              <th>Giá từ</th>
              <th>Hiển thị</th>
              <th>Nổi bật</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const dest = destinations.find((d) => d.id === c.destinationId);
              return (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <TravelPhoto sizes="64px" src={c.coverImage} alt={formatComboTitle(c.title)} style={{ width: "60px", height: "44px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700 }}>{formatComboTitle(c.title)}</div>
                        <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{c.days}N{c.nights}Đ · {c.departures.length} lịch khởi hành</div>
                      </div>
                    </div>
                  </td>
                  <td>{dest ? `${dest.name}, ${dest.country}` : "—"}</td>
                  <td>
                    <span style={{ fontSize: "11.5px", fontWeight: 700, padding: "3px 9px", borderRadius: "999px", background: COMBO_TYPE_META[c.type].badgeBg, color: COMBO_TYPE_META[c.type].badgeColor }}>
                      {COMBO_TYPE_META[c.type].shortLabel}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(c.priceFrom)}</td>
                  <td>
                    <button
                      type="button"
                      className="filter-pill"
                      style={c.published ? { background: "rgba(35,155,102,0.14)", color: "#197a4f", borderColor: "transparent" } : undefined}
                      onClick={() => updateCombo(c.id, { published: !c.published })}
                    >
                      {c.published ? "Đang mở" : "Tạm ẩn"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => updateCombo(c.id, { featured: !c.featured })}
                      title="Bật/tắt nổi bật"
                    >
                      <Star size={18} fill={c.featured ? "var(--star-yellow)" : "none"} stroke={c.featured ? "var(--star-yellow)" : "var(--light-muted)"} />
                    </button>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <Link href={`/admin/combo/${c.id}`} style={{ color: "var(--ink)", display: "inline-flex", alignItems: "center", gap: "4px", fontWeight: 600 }}>
                        <Edit size={15} /> Sửa
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        style={{ color: "#c93b47", display: "inline-flex", alignItems: "center", gap: "4px", fontWeight: 600 }}
                      >
                        <Trash2 size={15} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Centered Delete Confirmation Popup */}
      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setDeleteTarget(null)}>
              <X size={17} />
            </button>
            <h2 className="section-title" style={{ fontSize: "24px" }}>Xác nhận xóa combo?</h2>
            <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.55 }}>
              Bạn có chắc muốn xóa <strong>{deleteTarget.title}</strong> khỏi hệ thống? Thao tác này không thể hoàn tác.
            </p>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button type="button" className="see-all-btn" style={{ flex: 1 }} onClick={() => setDeleteTarget(null)}>
                Huỷ
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1, background: "#c93b47" }}
                onClick={async () => {
                  if (!await deleteCombo(deleteTarget.id)) return;
                  setDeleteTarget(null);
                }}
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
