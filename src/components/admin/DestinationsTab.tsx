"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { matchesPlace } from "@/lib/places";
import { CategoryKey, Destination, DistrictKey } from "@/types/krung";

const DISTRICT_OPTIONS: { key: DistrictKey; label: string }[] = [
  { key: "riverside", label: "Ven sông Chao Phraya" },
  { key: "silom", label: "Silom & Sathorn" },
  { key: "sukhumvit", label: "Sukhumvit" },
  { key: "oldtown", label: "Phố Cổ Charoen Krung" },
  { key: "bangna", label: "Bang Na" },
];

const CATEGORY_OPTIONS: { key: CategoryKey; label: string }[] = [
  { key: "heritage", label: "Di sản & Kiến trúc" },
  { key: "cuisine", label: "Ẩm thực bản địa" },
  { key: "lifestyle", label: "Nghệ thuật & Café" },
  { key: "nature", label: "Thiên nhiên & Thư giãn" },
];

interface DestFormState {
  id: number | null;
  name: string;
  slug: string;
  area: string;
  districtKey: DistrictKey;
  categoryKey: CategoryKey;
  categoryLabel: string;
  bestTime: string;
  durationSuggest: string;
  lat: string;
  lng: string;
  landmark: string;
  gallery: Destination["gallery"];
  photo700: string;
  photo1400: string;
  tagline: string;
  about: string;
  highlightsText: string;
  tipsText: string;
  featured: boolean;
  isPublished: boolean;
}

const EMPTY_FORM: DestFormState = {
  id: null,
  name: "",
  slug: "",
  area: "Bangkok",
  districtKey: "riverside",
  categoryKey: "heritage",
  categoryLabel: "Di sản & Kiến trúc",
  bestTime: "Buổi chiều · 16:30 – 18:30",
  durationSuggest: "Nửa ngày",
  lat: "",
  lng: "",
  landmark: "",
  photo700: "",
  gallery: [],
  photo1400: "",
  tagline: "",
  about: "",
  highlightsText: "",
  tipsText: "",
  featured: true,
  isPublished: true,
};

export default function DestinationsTab({
  items,
  onChange,
  notify,
}: {
  items: Destination[];
  onChange: (next: Destination[]) => void;
  notify: (msg: string, kind?: "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<DestFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((d) => matchesPlace(d, q));
  }, [items, search]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (d: Destination) => {
    setForm({
      id: d.id,
      name: d.name,
      slug: d.slug,
      area: d.area,
      districtKey: d.districtKey,
      categoryKey: d.categoryKey,
      categoryLabel: d.categoryLabel,
      bestTime: d.bestTime,
      durationSuggest: d.durationSuggest,
      lat: d.point?.lat.toString() ?? "",
      lng: d.point?.lng.toString() ?? "",
      landmark: d.point?.label ?? "",
      gallery: d.gallery,
      photo700: d.photo700,
      photo1400: d.photo1400,
      tagline: d.tagline,
      about: d.about,
      highlightsText: d.highlights.join("\n"),
      tipsText: d.tips.join("\n"),
      featured: d.featured,
      isPublished: d.isPublished,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.area.trim() || !form.photo700.trim() || !form.about.trim()) {
      notify("Vui lòng nhập đầy đủ Tên, Khu vực, URL ảnh và Mô tả.", "error");
      return;
    }

    if (
      (form.lat || form.lng || form.landmark.trim()) &&
      (!form.lat || !form.lng || !form.landmark.trim())
    ) {
      notify("Điền đủ tên mốc, vĩ độ và kinh độ hoặc để trống cả ba.", "error");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      area: form.area.trim(),
      districtKey: form.districtKey,
      categoryKey: form.categoryKey,
      categoryLabel: form.categoryLabel.trim(),
      bestTime: form.bestTime.trim(),
      durationSuggest: form.durationSuggest.trim(),
      point: form.landmark.trim()
        ? { label: form.landmark.trim(), lat: Number(form.lat), lng: Number(form.lng) }
        : null,
      gallery: form.gallery
        .filter((photo) => photo.url.trim())
        .map((photo) => ({ url: photo.url.trim(), alt: photo.alt.trim() || form.name.trim() })),
      photo700: form.photo700.trim(),
      photo1400: form.photo1400.trim() || form.photo700.trim(),
      tagline: form.tagline.trim() || form.about.trim().slice(0, 110),
      about: form.about.trim(),
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      tips: form.tipsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      isPublished: form.isPublished,
    };

    try {
      const url = form.id ? `/api/destinations/${form.id}` : "/api/destinations";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { item?: Destination; error?: string };
      if (!res.ok || !data.item) {
        notify(data.error || "Không thể lưu điểm đến.", "error");
        setSaving(false);
        return;
      }

      if (form.id) {
        onChange(items.map((x) => (x.id === data.item!.id ? data.item! : x)));
        notify(`Đã cập nhật "${data.item.name}".`);
      } else {
        onChange([data.item, ...items]);
        notify(`Đã thêm điểm đến "${data.item.name}".`);
      }
      setModalOpen(false);
    } catch {
      notify("Lỗi kết nối khi lưu điểm đến.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (dest: Destination) => {
    const res = await fetch(`/api/destinations/${dest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !dest.isPublished }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: Destination };
      onChange(items.map((x) => (x.id === dest.id ? data.item : x)));
      notify(data.item.isPublished ? `Đã hiển thị "${dest.name}".` : `Đã ẩn "${dest.name}".`);
    }
  };

  const handleDelete = async (dest: Destination) => {
    if (!window.confirm(`Xóa điểm đến "${dest.name}"? Hành động này không thể hoàn tác.`)) return;
    const res = await fetch(`/api/destinations/${dest.id}`, { method: "DELETE" });
    if (res.ok) {
      onChange(items.filter((x) => x.id !== dest.id));
      notify(`Đã xóa "${dest.name}".`);
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-h2">Quản Lý Điểm Đến ({items.length})</h2>
          <p className="admin-sub">
            Thêm mới, chỉnh sửa mô tả, mẹo bản địa và ẩn/hiện điểm đến trên trang chủ.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--light-muted)",
              }}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Tìm tên, khu vực..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "34px", width: "220px" }}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{
              width: "auto",
              padding: "0 18px",
              height: "40px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
            onClick={openCreate}
          >
            <Plus size={16} />
            <span>Thêm Điểm Đến</span>
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Điểm đến</th>
              <th>Khu vực &amp; Chủ đề</th>
              <th>Thời điểm đẹp</th>
              <th>Tương tác</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <img
                      src={d.photo700}
                      alt={d.name}
                      style={{
                        width: "52px",
                        height: "40px",
                        borderRadius: "8px",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>{d.name}</div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>/{d.slug}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{d.area}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>{d.categoryLabel}</div>
                </td>
                <td style={{ fontSize: "13px" }}>{d.bestTime}</td>
                <td style={{ fontSize: "13px" }}>
                  ♥ {d.likesCount} · ★ {d.reviewsCount}
                </td>
                <td>
                  <span
                    className={`admin-badge ${d.isPublished ? "admin-badge--green" : "admin-badge--muted"}`}
                  >
                    {d.isPublished ? "Đang hiển thị" : "Đang ẩn"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                    {d.isPublished && (
                      <Link
                        href={`/diem-den/${d.slug}`}
                        target="_blank"
                        className="admin-icon-btn"
                        title="Xem trang công khai"
                      >
                        <ExternalLink size={14} />
                      </Link>
                    )}
                    <button
                      type="button"
                      className="admin-icon-btn"
                      title={d.isPublished ? "Ẩn điểm đến" : "Hiện điểm đến"}
                      onClick={() => void handleTogglePublish(d)}
                    >
                      {d.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      title="Chỉnh sửa"
                      onClick={() => openEdit(d)}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn admin-icon-btn--danger"
                      title="Xóa"
                      onClick={() => void handleDelete(d)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div
            className="modal-card"
            style={{ width: "min(680px, 100%)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
              <X size={16} />
            </button>
            <h3 className="admin-h2" style={{ marginBottom: "16px" }}>
              {form.id ? "Chỉnh Sửa Điểm Đến" : "Thêm Điểm Đến Mới"}
            </h3>

            <form onSubmit={handleSave}>
              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Tên điểm đến *</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Slug URL (tự tạo nếu để trống)</label>
                  <input
                    className="form-input"
                    placeholder="vi-du-chao-phraya"
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Khu vực hiển thị *</label>
                  <input
                    className="form-input"
                    value={form.area}
                    onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bộ lọc quận</label>
                  <select
                    className="form-input"
                    value={form.districtKey}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, districtKey: e.target.value as DistrictKey }))
                    }
                  >
                    {DISTRICT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Chủ đề lọc</label>
                  <select
                    className="form-input"
                    value={form.categoryKey}
                    onChange={(e) => {
                      const nextKey = e.target.value as CategoryKey;
                      const matched = CATEGORY_OPTIONS.find((c) => c.key === nextKey);
                      setForm((f) => ({
                        ...f,
                        categoryKey: nextKey,
                        categoryLabel: matched ? matched.label : f.categoryLabel,
                      }));
                    }}
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nhãn hiển thị trên thẻ</label>
                  <input
                    className="form-input"
                    value={form.categoryLabel}
                    onChange={(e) => setForm((f) => ({ ...f, categoryLabel: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Thời điểm đẹp nhất</label>
                  <input
                    className="form-input"
                    value={form.bestTime}
                    onChange={(e) => setForm((f) => ({ ...f, bestTime: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Thời lượng gợi ý</label>
                  <input
                    className="form-input"
                    value={form.durationSuggest}
                    onChange={(e) => setForm((f) => ({ ...f, durationSuggest: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Mốc bắt đầu trên bản đồ
                  <input
                    className="form-input"
                    maxLength={120}
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  />
                </label>
                <label className="form-label">
                  Vĩ độ
                  <input
                    type="number"
                    min={-85}
                    max={85}
                    step="any"
                    className="form-input"
                    value={form.lat}
                    onChange={(e) => setForm({ ...form, lat: e.target.value })}
                  />
                </label>
                <label className="form-label">
                  Kinh độ
                  <input
                    type="number"
                    min={-180}
                    max={180}
                    step="any"
                    className="form-input"
                    value={form.lng}
                    onChange={(e) => setForm({ ...form, lng: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-group">
                <label className="form-label">URL Ảnh chính *</label>
                <input
                  className="form-input"
                  value={form.photo700}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, photo700: e.target.value, photo1400: "" }))
                  }
                  required
                />
                {form.photo700 && (
                  <img
                    src={form.photo700}
                    alt="Xem trước"
                    style={{
                      marginTop: "8px",
                      width: "100%",
                      height: "140px",
                      objectFit: "cover",
                      borderRadius: "10px",
                    }}
                  />
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  URL ảnh chi tiết
                  <input
                    className="form-input"
                    value={form.photo1400}
                    placeholder="Mặc định dùng ảnh chính"
                    onChange={(e) => setForm({ ...form, photo1400: e.target.value })}
                  />
                </label>
                <div className="form-label">Ảnh bổ sung</div>
                {form.gallery.map((photo, i) => (
                  <div key={i} className="row">
                    <input
                      aria-label={"URL ảnh " + (i + 1)}
                      placeholder="URL ảnh"
                      className="form-input"
                      value={photo.url}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          gallery: form.gallery.map((p, k) =>
                            k === i ? { ...p, url: e.target.value } : p,
                          ),
                        })
                      }
                    />
                    <input
                      aria-label={"Mô tả ảnh " + (i + 1)}
                      placeholder="Mô tả ảnh"
                      className="form-input"
                      value={photo.alt}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          gallery: form.gallery.map((p, k) =>
                            k === i ? { ...p, alt: e.target.value } : p,
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="pill"
                      onClick={() =>
                        setForm({ ...form, gallery: form.gallery.filter((_, k) => k !== i) })
                      }
                    >
                      Bỏ ảnh
                    </button>
                  </div>
                ))}
                {form.gallery.length < 3 && (
                  <button
                    type="button"
                    className="pill"
                    onClick={() =>
                      setForm({ ...form, gallery: [...form.gallery, { url: "", alt: "" }] })
                    }
                  >
                    + Thêm ảnh
                  </button>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Câu giới thiệu ngắn (Tagline)</label>
                <input
                  className="form-input"
                  value={form.tagline}
                  onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nội dung mô tả chi tiết *</label>
                <textarea
                  rows={4}
                  className="form-input"
                  value={form.about}
                  onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))}
                  required
                />
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Điểm nhấn (mỗi dòng 1 ý)</label>
                  <textarea
                    rows={3}
                    className="form-input"
                    value={form.highlightsText}
                    onChange={(e) => setForm((f) => ({ ...f, highlightsText: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mẹo tham quan (mỗi dòng 1 ý)</label>
                  <textarea
                    rows={3}
                    className="form-input"
                    value={form.tipsText}
                    onChange={(e) => setForm((f) => ({ ...f, tipsText: e.target.value }))}
                  />
                </div>
              </div>

              <div
                style={{ display: "flex", gap: "18px", marginBottom: "16px", fontSize: "13.5px" }}
              >
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                  />
                  <span>Ưu tiên nổi bật</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                  />
                  <span>Hiển thị công khai</span>
                </label>
              </div>

              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Đang lưu..." : form.id ? "Lưu Thay Đổi" : "Tạo Điểm Đến"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
