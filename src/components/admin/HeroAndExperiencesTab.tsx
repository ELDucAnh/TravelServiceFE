"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { INTERIOR_THUMBS, SEED_HERO_SLIDES } from "@/data/krungData";
import { ExperienceItem, HeroSlide } from "@/types/krung";

export default function HeroAndExperiencesTab({
  heroSlides,
  experiences,
  onHeroChange,
  onExperiencesChange,
  notify,
}: {
  heroSlides: HeroSlide[];
  experiences: ExperienceItem[];
  onHeroChange: (next: HeroSlide[]) => void;
  onExperiencesChange: (next: ExperienceItem[]) => void;
  notify: (msg: string, kind?: "error") => void;
}) {
  // Hero modal state
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [heroId, setHeroId] = useState<number | null>(null);
  const [heroOrder, setHeroOrder] = useState(0);
  const [heroTitleLines, setHeroTitleLines] = useState("CHÀO MỪNG ĐẾN BANGKOK");
  const [heroVariant, setHeroVariant] = useState<"1" | "2" | "3">("1");
  const [heroPhotoUrl, setHeroPhotoUrl] = useState(SEED_HERO_SLIDES[0].photoUrl);
  const [heroPhotoPos, setHeroPhotoPos] = useState("center 55%");
  const [heroCaptionTitle, setHeroCaptionTitle] = useState("");
  const [heroCaptionDesc, setHeroCaptionDesc] = useState("");
  const [heroThumbUrl, setHeroThumbUrl] = useState("");
  const [heroIsActive, setHeroIsActive] = useState(true);

  // Experience modal state
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expId, setExpId] = useState<number | null>(null);
  const [expTitle, setExpTitle] = useState("");
  const [expArea, setExpArea] = useState("Ven sông Bangkok");
  const [expTiming, setExpTiming] = useState("16:30 – 18:30");
  const [expTag, setExpTag] = useState("Trải nghiệm bản địa");
  const [expImage, setExpImage] = useState(INTERIOR_THUMBS[0].url);
  const [expDesc, setExpDesc] = useState("");
  const [expOrder, setExpOrder] = useState(0);
  const [expPublished, setExpPublished] = useState(true);

  const openHeroEdit = (s?: HeroSlide) => {
    if (s) {
      setHeroId(s.id);
      setHeroOrder(s.slideOrder);
      setHeroTitleLines(s.titleLines.join("\n"));
      setHeroVariant(s.titleVariant);
      setHeroPhotoUrl(s.photoUrl);
      setHeroPhotoPos(s.photoPosition);
      setHeroCaptionTitle(s.captionTitle);
      setHeroCaptionDesc(s.captionDesc);
      setHeroThumbUrl(s.thumbUrl);
      setHeroIsActive(s.isActive);
    } else {
      setHeroId(null);
      setHeroOrder(heroSlides.length);
      setHeroTitleLines("KHÁM PHÁ BANGKOK");
      setHeroVariant("1");
      setHeroPhotoUrl(SEED_HERO_SLIDES[0].photoUrl);
      setHeroPhotoPos("center 55%");
      setHeroCaptionTitle("Góc Phố Mới");
      setHeroCaptionDesc("Mô tả ngắn hiển thị cạnh thumbnail tròn trên Hero.");
      setHeroThumbUrl("");
      setHeroIsActive(true);
    }
    setHeroModalOpen(true);
  };

  const handleHeroSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = heroTitleLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0 || !heroPhotoUrl.trim() || !heroCaptionTitle.trim()) {
      notify("Vui lòng nhập tiêu đề lớn, URL ảnh nền và tiêu đề phụ.", "error");
      return;
    }

    const payload = {
      slideOrder: Number(heroOrder) || 0,
      titleLines: lines,
      titleVariant: heroVariant,
      photoUrl: heroPhotoUrl.trim(),
      photoPosition: heroPhotoPos.trim() || "center 55%",
      captionTitle: heroCaptionTitle.trim(),
      captionDesc: heroCaptionDesc.trim(),
      thumbUrl: heroThumbUrl.trim() || heroPhotoUrl.trim(),
      thumbLabel: heroCaptionTitle.trim(),
      isActive: heroIsActive,
    };

    const url = heroId ? `/api/hero/${heroId}` : "/api/hero";
    const method = heroId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { item?: HeroSlide; error?: string };
    if (!res.ok || !data.item) {
      notify(data.error || "Không thể lưu banner Hero.", "error");
      return;
    }

    if (heroId) {
      onHeroChange(heroSlides.map((x) => (x.id === heroId ? data.item! : x)));
      notify("Đã cập nhật banner Hero.");
    } else {
      onHeroChange([...heroSlides, data.item]);
      notify("Đã thêm banner Hero mới.");
    }
    setHeroModalOpen(false);
  };

  const handleHeroDelete = async (s: HeroSlide) => {
    if (heroSlides.length <= 1) {
      notify("Cần giữ lại ít nhất 1 banner Hero.", "error");
      return;
    }
    if (!window.confirm(`Xóa banner "${s.captionTitle}"?`)) return;
    const res = await fetch(`/api/hero/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      onHeroChange(heroSlides.filter((x) => x.id !== s.id));
      notify("Đã xóa banner Hero.");
    }
  };

  const openExpEdit = (exp?: ExperienceItem) => {
    if (exp) {
      setExpId(exp.id);
      setExpTitle(exp.title);
      setExpArea(exp.area);
      setExpTiming(exp.timing);
      setExpTag(exp.tagLabel);
      setExpImage(exp.imageUrl);
      setExpDesc(exp.description);
      setExpOrder(exp.sortOrder);
      setExpPublished(exp.isPublished);
    } else {
      setExpId(null);
      setExpTitle("");
      setExpArea("Bangkok");
      setExpTiming("Linh hoạt trong ngày");
      setExpTag("Trải nghiệm bản địa");
      setExpImage(INTERIOR_THUMBS[0].url);
      setExpDesc("");
      setExpOrder(experiences.length);
      setExpPublished(true);
    }
    setExpModalOpen(true);
  };

  const handleExpSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expArea.trim() || !expImage.trim() || !expDesc.trim()) {
      notify("Vui lòng nhập đầy đủ tiêu đề, khu vực, ảnh và mô tả.", "error");
      return;
    }

    const payload = {
      title: expTitle.trim(),
      area: expArea.trim(),
      timing: expTiming.trim(),
      tagLabel: expTag.trim(),
      imageUrl: expImage.trim(),
      description: expDesc.trim(),
      sortOrder: Number(expOrder) || 0,
      isPublished: expPublished,
    };

    const url = expId ? `/api/experiences/${expId}` : "/api/experiences";
    const method = expId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { item?: ExperienceItem; error?: string };
    if (!res.ok || !data.item) {
      notify(data.error || "Không thể lưu trải nghiệm.", "error");
      return;
    }

    if (expId) {
      onExperiencesChange(experiences.map((x) => (x.id === expId ? data.item! : x)));
      notify("Đã cập nhật trải nghiệm.");
    } else {
      onExperiencesChange([...experiences, data.item]);
      notify("Đã thêm trải nghiệm mới.");
    }
    setExpModalOpen(false);
  };

  const handleExpDelete = async (exp: ExperienceItem) => {
    if (!window.confirm(`Xóa trải nghiệm "${exp.title}"?`)) return;
    const res = await fetch(`/api/experiences/${exp.id}`, { method: "DELETE" });
    if (res.ok) {
      onExperiencesChange(experiences.filter((x) => x.id !== exp.id));
      notify("Đã xóa trải nghiệm.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* Hero Slides */}
      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Banner Hero Trang Chủ ({heroSlides.length})</h2>
            <p className="admin-sub">Thay đổi tiêu đề lớn, ảnh nền và mô tả ở khu vực đầu trang.</p>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: "auto", padding: "0 18px", height: "40px", display: "inline-flex", alignItems: "center", gap: "6px" }}
            onClick={() => openHeroEdit()}
          >
            <Plus size={16} />
            <span>Thêm Slide Hero</span>
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thứ tự</th>
                <th>Ảnh &amp; Tiêu đề</th>
                <th>Caption bên phải</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {heroSlides.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700 }}>#{s.slideOrder + 1}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <img src={s.photoUrl} alt={s.captionTitle} style={{ width: "68px", height: "42px", borderRadius: "8px", objectFit: "cover" }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.titleLines.join(" / ")}</div>
                        <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Kiểu chữ #{s.titleVariant}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.captionTitle}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)", maxWidth: "300px" }}>{s.captionDesc}</div>
                  </td>
                  <td>
                    <span className={`admin-badge ${s.isActive ? "admin-badge--green" : "admin-badge--muted"}`}>
                      {s.isActive ? "Đang bật" : "Tạm ẩn"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                      <button type="button" className="admin-icon-btn" onClick={() => openHeroEdit(s)}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => void handleHeroDelete(s)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cultural Experiences */}
      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Trải Nghiệm Văn Hóa ({experiences.length})</h2>
            <p className="admin-sub">Quản lý các thẻ trải nghiệm văn hóa, ẩm thực và khoảnh khắc Bangkok.</p>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: "auto", padding: "0 18px", height: "40px", display: "inline-flex", alignItems: "center", gap: "6px" }}
            onClick={() => openExpEdit()}
          >
            <Plus size={16} />
            <span>Thêm Trải Nghiệm</span>
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Trải nghiệm</th>
                <th>Khu vực &amp; Thời gian</th>
                <th>Nhãn nổi bật</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {experiences.map((exp) => (
                <tr key={exp.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <img src={exp.imageUrl} alt={exp.title} style={{ width: "52px", height: "40px", borderRadius: "8px", objectFit: "cover" }} />
                      <div style={{ fontWeight: 600 }}>{exp.title}</div>
                    </div>
                  </td>
                  <td>
                    <div>{exp.area}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{exp.timing}</div>
                  </td>
                  <td style={{ fontSize: "13px", color: "var(--orange)", fontWeight: 600 }}>{exp.tagLabel}</td>
                  <td>
                    <span className={`admin-badge ${exp.isPublished ? "admin-badge--green" : "admin-badge--muted"}`}>
                      {exp.isPublished ? "Hiển thị" : "Đang ẩn"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                      <button type="button" className="admin-icon-btn" onClick={() => openExpEdit(exp)}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="admin-icon-btn admin-icon-btn--danger" onClick={() => void handleExpDelete(exp)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hero Modal */}
      {heroModalOpen && (
        <div className="modal-backdrop" onClick={() => setHeroModalOpen(false)}>
          <div className="modal-card" style={{ width: "min(600px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setHeroModalOpen(false)}>
              <X size={16} />
            </button>
            <h3 className="admin-h2" style={{ marginBottom: "14px" }}>
              {heroId ? "Chỉnh Sửa Banner Hero" : "Thêm Banner Hero Mới"}
            </h3>
            <form onSubmit={handleHeroSave}>
              <div className="form-group">
                <label className="form-label">Tiêu đề lớn (mỗi dòng 1 câu ngắn) *</label>
                <textarea
                  rows={2}
                  className="form-input"
                  value={heroTitleLines}
                  onChange={(e) => setHeroTitleLines(e.target.value)}
                  required
                />
              </div>
              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Thứ tự hiển thị</label>
                  <input type="number" className="form-input" value={heroOrder} onChange={(e) => setHeroOrder(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Kiểu vị trí chữ</label>
                  <select className="form-input" value={heroVariant} onChange={(e) => setHeroVariant(e.target.value as "1" | "2" | "3")}>
                    <option value="1">Kiểu 1 (1 dòng lớn)</option>
                    <option value="2">Kiểu 2 (Vừa)</option>
                    <option value="3">Kiểu 3 (Nhiều dòng đậm)</option>
                  </select>
                </div>
              </div>
              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Tiêu đề phụ (Caption) *</label>
                  <input className="form-input" value={heroCaptionTitle} onChange={(e) => setHeroCaptionTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Vị trí ảnh nền CSS</label>
                  <input className="form-input" value={heroPhotoPos} onChange={(e) => setHeroPhotoPos(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mô tả phụ</label>
                <textarea rows={2} className="form-input" value={heroCaptionDesc} onChange={(e) => setHeroCaptionDesc(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">URL Ảnh nền lớn *</label>
                <input className="form-input" value={heroPhotoUrl} onChange={(e) => setHeroPhotoUrl(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">URL Ảnh thumbnail tròn (bỏ trống để dùng ảnh nền)</label>
                <input className="form-input" value={heroThumbUrl} onChange={(e) => setHeroThumbUrl(e.target.value)} />
              </div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "16px", fontSize: "13.5px" }}>
                <input type="checkbox" checked={heroIsActive} onChange={(e) => setHeroIsActive(e.target.checked)} />
                <span>Bật hiển thị trên trang chủ</span>
              </label>
              <button type="submit" className="btn-primary">Lưu Banner Hero</button>
            </form>
          </div>
        </div>
      )}

      {/* Experience Modal */}
      {expModalOpen && (
        <div className="modal-backdrop" onClick={() => setExpModalOpen(false)}>
          <div className="modal-card" style={{ width: "min(600px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setExpModalOpen(false)}>
              <X size={16} />
            </button>
            <h3 className="admin-h2" style={{ marginBottom: "14px" }}>
              {expId ? "Chỉnh Sửa Trải Nghiệm" : "Thêm Trải Nghiệm Mới"}
            </h3>
            <form onSubmit={handleExpSave}>
              <div className="form-group">
                <label className="form-label">Tên trải nghiệm *</label>
                <input className="form-input" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} required />
              </div>
              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Khu vực *</label>
                  <input className="form-input" value={expArea} onChange={(e) => setExpArea(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Khung giờ gợi ý</label>
                  <input className="form-input" value={expTiming} onChange={(e) => setExpTiming(e.target.value)} />
                </div>
              </div>
              <div className="admin-grid-2">
                <div className="form-group">
                  <label className="form-label">Nhãn nổi bật</label>
                  <input className="form-input" value={expTag} onChange={(e) => setExpTag(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Thứ tự</label>
                  <input type="number" className="form-input" value={expOrder} onChange={(e) => setExpOrder(Number(e.target.value))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">URL Ảnh *</label>
                <input className="form-input" value={expImage} onChange={(e) => setExpImage(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mô tả ngắn *</label>
                <textarea rows={3} className="form-input" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} required />
              </div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "16px", fontSize: "13.5px" }}>
                <input type="checkbox" checked={expPublished} onChange={(e) => setExpPublished(e.target.checked)} />
                <span>Hiển thị công khai</span>
              </label>
              <button type="submit" className="btn-primary">Lưu Trải Nghiệm</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
