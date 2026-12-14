"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { AVATARS, SEED_HERO_SLIDES } from "@/data/krungData";
import { Destination, ItineraryStep, TravelArticle } from "@/types/krung";

interface ArticleFormState {
  id: number | null;
  title: string;
  slug: string;
  badge: string;
  readTime: string;
  category: string;
  seasonTag: string;
  author: string;
  coverUrl: string;
  subtitle: string;
  content: string;
  relatedDestinationId: string;
  highlightsText: string;
  itineraryText: string;
  isPublished: boolean;
}

const EMPTY_ARTICLE: ArticleFormState = {
  id: null,
  title: "",
  slug: "",
  badge: "Cẩm Nang Bản Địa",
  readTime: "5 phút đọc",
  category: "Cẩm nang",
  seasonTag: "Đẹp nhất: Tháng 11 – Tháng 2",
  author: "Biên Tập Viên Krung",
  coverUrl: SEED_HERO_SLIDES[0].photoUrl,
  subtitle: "",
  content: "",
  relatedDestinationId: "",
  highlightsText: "",
  itineraryText: "Ngày 1 | Khởi đầu hành trình | Mô tả hoạt động buổi sáng và chiều...",
  isPublished: true,
};

function serializeItinerary(steps: ItineraryStep[]): string {
  return steps.map((s) => `${s.day} | ${s.title} | ${s.detail}`).join("\n");
}

function parseItinerary(text: string): ItineraryStep[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      return {
        day: parts[0] || "Gợi ý",
        title: parts[1] || parts[0] || "Hoạt động",
        detail: parts.slice(2).join(" | ") || "",
      };
    });
}

export default function ArticlesTab({
  items,
  destinations,
  onChange,
  notify,
}: {
  items: TravelArticle[];
  destinations: Destination[];
  onChange: (next: TravelArticle[]) => void;
  notify: (msg: string, kind?: "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ArticleFormState>(EMPTY_ARTICLE);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    );
  }, [items, search]);

  const openCreate = () => {
    setForm(EMPTY_ARTICLE);
    setModalOpen(true);
  };

  const openEdit = (a: TravelArticle) => {
    setForm({
      id: a.id,
      title: a.title,
      slug: a.slug,
      badge: a.badge,
      readTime: a.readTime,
      category: a.category,
      seasonTag: a.seasonTag,
      author: a.author,
      coverUrl: a.coverUrl,
      subtitle: a.subtitle,
      content: a.content,
      relatedDestinationId: a.relatedDestinationId ? String(a.relatedDestinationId) : "",
      highlightsText: a.highlights.join("\n"),
      itineraryText: serializeItinerary(a.itinerary),
      isPublished: a.isPublished,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.subtitle.trim() || !form.content.trim() || !form.coverUrl.trim()) {
      notify("Vui lòng điền Tiêu đề, Tóm tắt, Nội dung và Ảnh bìa.", "error");
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      badge: form.badge.trim(),
      readTime: form.readTime.trim(),
      category: form.category.trim(),
      seasonTag: form.seasonTag.trim(),
      author: form.author.trim(),
      authorAvatar: AVATARS[0],
      coverUrl: form.coverUrl.trim(),
      subtitle: form.subtitle.trim(),
      content: form.content.trim(),
      relatedDestinationId: form.relatedDestinationId ? Number(form.relatedDestinationId) : null,
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      itinerary: parseItinerary(form.itineraryText),
      isPublished: form.isPublished,
    };

    try {
      const url = form.id ? `/api/articles/${form.id}` : "/api/articles";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { item?: TravelArticle; error?: string };
      if (!res.ok || !data.item) {
        notify(data.error || "Không thể lưu bài viết.", "error");
        setSaving(false);
        return;
      }

      if (form.id) {
        onChange(items.map((x) => (x.id === data.item!.id ? data.item! : x)));
        notify(`Đã cập nhật bài "${data.item.title}".`);
      } else {
        onChange([data.item, ...items]);
        notify(`Đã xuất bản bài "${data.item.title}".`);
      }
      setModalOpen(false);
    } catch {
      notify("Lỗi kết nối khi lưu bài viết.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (article: TravelArticle) => {
    const res = await fetch(`/api/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !article.isPublished }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: TravelArticle };
      onChange(items.map((x) => (x.id === article.id ? data.item : x)));
      notify(data.item.isPublished ? "Đã xuất bản bài viết." : "Đã chuyển về bản nháp.");
    }
  };

  const handleDelete = async (article: TravelArticle) => {
    if (!window.confirm(`Xóa bài viết "${article.title}"?`)) return;
    const res = await fetch(`/api/articles/${article.id}`, { method: "DELETE" });
    if (res.ok) {
      onChange(items.filter((x) => x.id !== article.id));
      notify("Đã xóa bài viết.");
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-h2">Cẩm Nang &amp; Bài Viết ({items.length})</h2>
          <p className="admin-sub">Viết bài quảng bá điểm đến, cẩm nang ẩm thực và lịch trình gợi ý.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }} />
            <input
              type="text"
              className="form-input"
              placeholder="Tìm bài viết..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "34px", width: "220px" }}
            />
          </div>
          <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 18px", height: "40px", display: "inline-flex", alignItems: "center", gap: "6px" }} onClick={openCreate}>
            <Plus size={16} />
            <span>Viết Bài Mới</span>
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Bài viết</th>
              <th>Chuyên mục &amp; Mùa</th>
              <th>Tác giả</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <img src={a.coverUrl} alt={a.title} style={{ width: "56px", height: "40px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{a.title}</div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>/{a.slug}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{a.category} · {a.readTime}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>{a.seasonTag}</div>
                </td>
                <td style={{ fontSize: "13px" }}>{a.author}</td>
                <td>
                  <span className={`admin-badge ${a.isPublished ? "admin-badge--green" : "admin-badge--muted"}`}>
                    {a.isPublished ? "Đã xuất bản" : "Bản nháp"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                    {a.isPublished && (
                      <Link href={`/bai-viet/${a.slug}`} target="_blank" className="admin-icon-btn" title="Xem bài viết">
                        <ExternalLink size={14} />
                      </Link>
                    )}
                    <button type="button" className="admin-icon-btn" title={a.isPublished ? "Ẩn bài" : "Xuất bản"} onClick={() => void handleTogglePublish(a)}>
                      {a.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button type="button" className="admin-icon-btn" title="Chỉnh sửa" onClick={() => openEdit(a)}>
                      <Edit3 size={14} />
                    </button>
                    <button type="button" className="admin-icon-btn admin-icon-btn--danger" title="Xóa" onClick={() => void handleDelete(a)}>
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
          <div className="modal-card" style={{ width: "min(740px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
              <X size={16} />
            </button>
            <h3 className="admin-h2" style={{ marginBottom: "16px" }}>
              {form.id ? "Chỉnh Sửa Bài Viết" : "Soạn Bài Cẩm Nang Mới"}
            </h3>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Tiêu đề bài viết *</label>
                <input
                  className="form-input"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Slug URL (tự tạo nếu trống)</label>
                  <input
                    className="form-input"
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Chuyên mục</label>
                  <select
                    className="form-input"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    <option value="Cẩm nang">Cẩm nang</option>
                    <option value="Lịch trình">Lịch trình</option>
                    <option value="Ẩm thực">Ẩm thực</option>
                    <option value="Văn hóa">Văn hóa</option>
                  </select>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Nhãn Badge</label>
                  <input
                    className="form-input"
                    value={form.badge}
                    onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Thời gian đọc</label>
                  <input
                    className="form-input"
                    value={form.readTime}
                    onChange={(e) => setForm((f) => ({ ...f, readTime: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Mùa / Thời điểm gợi ý</label>
                  <input
                    className="form-input"
                    value={form.seasonTag}
                    onChange={(e) => setForm((f) => ({ ...f, seasonTag: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tác giả</label>
                  <input
                    className="form-input"
                    value={form.author}
                    onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">URL Ảnh bìa *</label>
                  <input
                    className="form-input"
                    value={form.coverUrl}
                    onChange={(e) => setForm((f) => ({ ...f, coverUrl: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Điểm đến liên kết trong bài</label>
                  <select
                    className="form-input"
                    value={form.relatedDestinationId}
                    onChange={(e) => setForm((f) => ({ ...f, relatedDestinationId: e.target.value }))}
                  >
                    <option value="">-- Không liên kết --</option>
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tóm tắt (Subtitle) *</label>
                <textarea
                  rows={2}
                  className="form-input"
                  value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nội dung bài viết (ngăn cách đoạn bằng 1 dòng trống) *</label>
                <textarea
                  rows={6}
                  className="form-input"
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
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
                  <label className="form-label">Lịch trình (định dạng: Ngày | Tiêu đề | Chi tiết)</label>
                  <textarea
                    rows={3}
                    className="form-input"
                    value={form.itineraryText}
                    onChange={(e) => setForm((f) => ({ ...f, itineraryText: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "16px", fontSize: "13.5px" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                  />
                  <span>Xuất bản công khai ngay</span>
                </label>
              </div>

              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Đang lưu..." : form.id ? "Lưu Bài Viết" : "Xuất Bản Bài Viết"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
