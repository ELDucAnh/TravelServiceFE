"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useState } from "react";
import { Edit, Plus, Trash2, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { useContent, useEditor } from "@/context/ContentContext";
import MediaInput from "@/components/admin/MediaInput";

export default function AdminDestinationsPage() {
  const { combos } = useComboCms();
  const { destinations } = useContent();
  type AsiaDestination = (typeof destinations)[number];
  const editor = useEditor();
  const [uploading, setUploading] = useState(false);
  const [published, setPublished] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AsiaDestination | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [country, setCountry] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [heroImage, setHeroImage] = useState(HERO_FALLBACK_PHOTO);
  const [bestSeason, setBestSeason] = useState("Quanh năm");
  const [featured, setFeatured] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setPublished(false);
    setName("");
    setSlug("");
    setCountry("");
    setTagline("");
    setDescription("");
    setHeroImage(HERO_FALLBACK_PHOTO);
    setBestSeason("Quanh năm");
    setFeatured(true);
    setModalOpen(true);
  };

  const openEdit = (d: AsiaDestination) => {
    setEditing(d);
    setPublished(d.published);
    setName(d.name);
    setSlug(d.slug);
    setCountry(d.country);
    setTagline(d.tagline);
    setDescription(d.description);
    setHeroImage(d.heroImage);
    setBestSeason(d.bestSeason);
    setFeatured(d.featured);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    const payload = {
      name: name.trim(),
      slug: (slug.trim() || name).normalize("NFD").toLowerCase().replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      published,
      country: country.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      heroImage: heroImage.trim() || HERO_FALLBACK_PHOTO,
      bestSeason: bestSeason.trim(),
      featured,
    };
    if (await editor.save("destinations", editing, payload)) setModalOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>Điểm Đến Châu Á ({destinations.length})</h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>Quản lý quốc gia &amp; thành phố du lịch nổi bật trong hệ thống.</p>
        </div>
        <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }} onClick={openCreate}>
          <Plus size={16} /> Thêm Điểm Đến
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Điểm đến</th>
              <th>Quốc gia</th>
              <th>Mùa đẹp nhất</th>
              <th>Số combo</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {destinations.map((d) => {
              const count = combos.filter((c) => c.destinationId === d.id).length;
              return (
                <tr key={d.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <TravelPhoto sizes="64px" src={d.heroImage} alt={d.name} style={{ width: "56px", height: "42px", borderRadius: "8px", objectFit: "cover" }} />
                      <div>
                        <div style={{ fontWeight: 700 }}>{d.name}</div>
                        <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{d.tagline}</div>
                      </div>
                    </div>
                  </td>
                  <td>{d.country}</td>
                  <td>{d.bestSeason}</td>
                  <td>{count} combo</td>
                  <td><button disabled={editor.busy} type="button" onClick={() => editor.publish("destinations", d)}
                    style={{ color: d.published ? "#167453" : "#a26a18", fontWeight: 600 }}>
                    {d.published ? "Đang hiện · Ẩn" : "Đang ẩn · Hiện"}
                  </button></td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button type="button" onClick={() => openEdit(d)} style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Edit size={14} /> Sửa
                      </button>
                      <button type="button" disabled={editor.busy || count > 0} title={count ? "Điểm đến đang có combo" : "Xóa"} onClick={() => editor.remove("destinations", d, d.name)} style={{ color: "#c93b47", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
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

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => !uploading && setModalOpen(false)}>
          <div className="modal-card" style={{ width: "min(520px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => !uploading && setModalOpen(false)}>
              <X size={17} />
            </button>
            <h2 className="section-title" style={{ fontSize: "24px", marginBottom: "14px" }}>
              {editing ? `Sửa Điểm Đến: ${editing.name}` : "Thêm Điểm Đến Châu Á"}
            </h2>
            <form onSubmit={handleSave}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Tên thành phố *</label>
                  <input required className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Quốc gia *</label>
                  <input required className="form-input" value={country} onChange={(e) => setCountry(e.target.value)} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Slug URL</label>
                  <input className="form-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="tu-dong-neu-de-trong" />
                </div>
                <div className="form-group">
                  <label className="form-label">Mùa đẹp nhất</label>
                  <input className="form-input" value={bestSeason} onChange={(e) => setBestSeason(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tagline ngắn</label>
                <input className="form-input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Mô tả chi tiết</label>
                <textarea rows={3} className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Ảnh đại diện</label>
                <MediaInput onBusy={setUploading} value={heroImage} onChange={setHeroImage} />
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginBottom: "16px" }}>
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                <span>Hiển thị ở mục Điểm đến nổi bật trang chủ</span>
              </label>
              <label style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
                Hiển thị công khai
              </label>
              <button disabled={uploading || editor.busy} type="submit" className="btn-primary">
                {editing ? "Lưu thay đổi" : "Thêm điểm đến"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
