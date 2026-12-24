"use client";

import React, { useMemo, useState } from "react";
import { Edit, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { useContent, useEditor } from "@/context/ContentContext";
import MediaInput from "@/components/admin/MediaInput";
import CustomSelect from "@/components/CustomSelect";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { INFO_CATEGORY_META, InfoArticle, InfoCategory } from "@/types/info";

export default function AdminInfoArticlesPage() {
  const { articles: infoArticles } = useContent();
  const editor = useEditor();
  const [uploading, setUploading] = useState(false);
  type Row = (typeof infoArticles)[number];

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"" | InfoCategory>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<InfoCategory>("CAM_NANG");
  const [excerpt, setExcerpt] = useState("");
  const [contentText, setContentText] = useState("");
  const [coverImage, setCoverImage] = useState(HERO_FALLBACK_PHOTO);
  const [author, setAuthor] = useState("Ban Biên Tập Krung Travel");
  const [readMinutes, setReadMinutes] = useState(4);
  const [tagsText, setTagsText] = useState("Kinh nghiệm bay, Châu Á");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(false);

  const filtered = useMemo(() => {
    return infoArticles.filter((a) => {
      if (catFilter && a.category !== catFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${a.title} ${a.excerpt} ${a.author} ${a.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [infoArticles, catFilter, query]);

  const makeSlug = (val: string) =>
    val
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCategory("CAM_NANG");
    setExcerpt("");
    setContentText("");
    setCoverImage(HERO_FALLBACK_PHOTO);
    setAuthor("Ban Biên Tập Krung Travel");
    setReadMinutes(4);
    setTagsText("Châu Á, Kinh nghiệm bay");
    setFeatured(false);
    setPublished(false);
    setModalOpen(true);
  };

  const openEdit = (a: Row) => {
    setEditing(a);
    setTitle(a.title);
    setCategory(a.category);
    setExcerpt(a.excerpt);
    setContentText(a.content.join("\n\n"));
    setCoverImage(a.coverImage);
    setAuthor(a.author);
    setReadMinutes(a.readMinutes);
    setTagsText(a.tags.join(", "));
    setFeatured(a.featured);
    setPublished(a.published);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    const paragraphs = contentText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const payload: Omit<InfoArticle, "id" | "updatedAt"> = {
      slug: editing?.slug || `${makeSlug(title).slice(0, 170).replace(/-$/, "") || "bai-viet"}-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      category,
      excerpt: excerpt.trim(),
      content: paragraphs.length > 0 ? paragraphs : [excerpt.trim()],
      coverImage: coverImage.trim() || HERO_FALLBACK_PHOTO,
      author: author.trim() || "Ban Biên Tập Krung Travel",
      readMinutes: Math.max(1, Number(readMinutes) || 4),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      featured,
      published,
    };

    if (await editor.save("articles", editing, payload)) setModalOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>
            Cẩm Nang &amp; Bài Viết Thông Tin ({infoArticles.length})
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
            Quản lý bài viết hướng dẫn hành lý, thủ tục sân bay, Visa Châu Á và kinh nghiệm du lịch hiển thị trên /thong-tin.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }}
          onClick={openCreate}
        >
          <Plus size={16} /> Viết Cẩm Nang Mới
        </button>
      </div>

      {/* Filter & Search */}
      <div className="admin-card" style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
          />
          <input
            className="form-input"
            style={{ paddingLeft: "36px" }}
            placeholder="Tìm theo tiêu đề, tác giả hoặc thẻ tag..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ minWidth: "200px" }}>
          <CustomSelect
            variant="form"
            ariaLabel="Lọc theo danh mục bài viết"
            value={catFilter}
            onChange={(val) => setCatFilter(val as "" | InfoCategory)}
            options={[
              { value: "", label: "Tất cả danh mục" },
              ...(Object.keys(INFO_CATEGORY_META) as InfoCategory[]).map((cat) => ({
                value: cat,
                label: INFO_CATEGORY_META[cat].label,
              })),
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Bài viết</th>
              <th>Danh mục</th>
              <th>Tác giả / Cập nhật</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => {
              const cat = INFO_CATEGORY_META[a.category];
              return (
                <tr key={a.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <img
                        src={a.coverImage || HERO_FALLBACK_PHOTO}
                        alt={a.title}
                        style={{ width: "64px", height: "46px", borderRadius: "10px", objectFit: "cover", flexShrink: 0 }}
                      />
                      <div style={{ maxWidth: "420px" }}>
                        <div style={{ fontWeight: 700, lineHeight: 1.35 }}>{a.title}</div>
                        {a.published && <a href={"/bai-viet/" + a.slug} target="_blank" rel="noreferrer" style={{ color: "var(--orange)", fontSize: 12 }}>Xem bài ↗</a>}
                        <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "2px" }}>
                          {a.readMinutes} phút đọc · {a.tags.slice(0, 3).map((t) => `#${t}`).join(" ")}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: "11.5px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: cat.bg, color: cat.color, whiteSpace: "nowrap" }}>
                      {cat.shortLabel}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.author}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{a.updatedAt}</div>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={editor.busy} onClick={() => editor.publish("articles", a)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        background: a.published ? "rgba(35,155,102,0.14)" : "rgba(29,26,28,0.08)",
                        color: a.published ? "#197a4f" : "var(--muted)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {a.published ? <Eye size={12} /> : <EyeOff size={12} />}
                      {a.published ? "Công khai" : "Bản nháp"}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <Edit size={14} /> Sửa
                      </button>
                      <button
                        type="button"
                        disabled={editor.busy} onClick={() => editor.remove("articles", a, a.title)}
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

      {/* Editor Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => !uploading && setModalOpen(false)}>
          <div className="modal-card" style={{ width: "min(640px, 100%)", padding: "26px" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => !uploading && setModalOpen(false)}>
              <X size={17} />
            </button>
            <h2 className="section-title" style={{ fontSize: "24px", marginBottom: "14px" }}>
              {editing ? "Chỉnh Sửa Bài Cẩm Nang" : "Viết bài mới"}
            </h2>

            <form onSubmit={handleSave} style={{ maxHeight: "75vh", overflowY: "auto", paddingRight: "4px" }}>
              <div className="form-group">
                <label className="form-label">Tiêu đề bài viết *</label>
                <input required className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 0.6fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Danh mục</label>
                  <CustomSelect
                    variant="form"
                    ariaLabel="Danh mục bài viết"
                    value={category}
                    onChange={(val) => setCategory(val as InfoCategory)}
                    options={(Object.keys(INFO_CATEGORY_META) as InfoCategory[]).map((cat) => ({
                      value: cat,
                      label: INFO_CATEGORY_META[cat].label,
                    }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tác giả</label>
                  <input className="form-input" value={author} onChange={(e) => setAuthor(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phút đọc</label>
                  <input type="number" min={1} className="form-input" value={readMinutes} onChange={(e) => setReadMinutes(Number(e.target.value))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tóm tắt ngắn (Excerpt) *</label>
                <textarea required rows={2} className="form-input" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Nội dung bài viết (mỗi đoạn 1 dòng) *</label>
                <textarea required rows={6} className="form-input" value={contentText} onChange={(e) => setContentText(e.target.value)} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Ảnh bìa</label>
                  <MediaInput onBusy={setUploading} value={coverImage} onChange={setCoverImage} />
                </div>
                <div className="form-group">
                  <label className="form-label">Thẻ tags (cách nhau dấu phẩy)</label>
                  <input className="form-input" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
                </div>
              </div>

              <div style={{ display: "flex", gap: "16px", fontSize: "13px", marginBottom: "16px" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
                  <span>Xuất bản công khai trên /thong-tin</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  <span>Bài viết nổi bật</span>
                </label>
              </div>

              <button disabled={uploading || editor.busy} type="submit" className="btn-primary">
                {editor.busy ? "Đang lưu…" : !published ? "Lưu bản nháp" : editing ? "Lưu thay đổi" : "Xuất bản bài viết"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
