"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useContent, useEditor } from "@/context/ContentContext";
import MediaInput from "@/components/admin/MediaInput";
import CustomSelect from "@/components/CustomSelect";
import type { SiteContent } from "@/lib/cms/content";

type Banner = SiteContent["banners"][number];

export default function Banners() {
  const { banners } = useContent();
  const editor = useEditor();
  const [editing, setEditing] = useState<Banner | null>();
  const [photo, setPhoto] = useState("");
  const [thumb,setThumb]=useState("");
  const [thumbBusy,setThumbBusy]=useState(false);
  const [uploading, setUploading] = useState(false);
  const show = (row: Banner | null) => {
    setPhoto(row?.photoUrl ?? "");
    setThumb(row?.thumbUrl??"");
    setEditing(row);
  };
  const close = () => { if (!editor.busy && !uploading && !thumbBusy) setEditing(undefined); };

  return <section className="cms-panel">
    <div className="cms-heading">
      <div>
        <h1 className="section-title">Banner trang chủ</h1>
        <p>{banners.filter((b) => b.published).length} banner đang hiện. Số thứ tự nhỏ hơn sẽ hiện trước.</p>
      </div>
      <div className="cms-actions">
        <a href="/" target="_blank" rel="noreferrer">Xem trang chủ ↗</a>
        <button className="btn-primary" onClick={() => show(null)}><Plus size={16} /> Thêm banner</button>
      </div>
    </div>
    <div className="cms-list">
      {!banners.length && <p className="admin-card">Chưa có banner. Thêm ảnh đầu tiên cho trang chủ.</p>}
      {banners.map((b) => <article key={b.id} className="admin-card cms-banner">
        <div className="cms-photo" role="img" aria-label={b.captionTitle}
          style={{ backgroundImage: "url(" + JSON.stringify(b.photoUrl) + ")", backgroundPosition: b.photoPosition }} />
        <div>
          <div className="cms-actions">
            <span className={b.published ? "cms-status live" : "cms-status"}>{b.published ? "Đang hiện" : "Bản nháp"}</span>
            <small>Thứ tự {b.sortOrder}</small>
          </div>
          <h2 style={{ marginBlock: 8 }}>{b.titleLines.join(" ")}</h2>
          <p>{b.captionTitle}</p>
        </div>
        <div className="cms-actions">
          <button disabled={editor.busy} onClick={() => editor.publish("banners", b)}>{b.published ? "Ẩn" : "Xuất bản"}</button>
          <button onClick={() => show(b)}><Pencil size={14} /> Sửa</button>
          <button className="cms-delete" disabled={editor.busy} onClick={() => editor.remove("banners", b, b.captionTitle)}>
            <Trash2 size={14} /> Xóa
          </button>
        </div>
      </article>)}
    </div>
    {editing !== undefined && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Chỉnh sửa banner">
      <form className="modal-card cms-form" style={{ width: "min(620px, 100%)" }}
        onSubmit={async (event) => {
          event.preventDefault();
          if (uploading||thumbBusy) return;
          const data = new FormData(event.currentTarget);
          const field = (key: string) => String(data.get(key) ?? "").trim();
          if (await editor.save("banners", editing, {
            titleLines: field("title").split(/\n/).map((v) => v.trim()).filter(Boolean),
            sortOrder: Number(field("order")), titleVariant: field("variant"),
            photoUrl: photo, photoPosition: "center " + field("position") + "%",
            captionTitle: field("caption"), captionDesc: field("description"),
            thumbLabel: field("caption"), thumbUrl: thumb.trim(), published: data.has("published"),
          })) setEditing(undefined);
        }}>
        <h2>{editing ? "Chỉnh sửa banner" : "Banner mới"}</h2>
        <label>Tiêu đề (tối đa 4 dòng)<textarea className="form-input" name="title" defaultValue={editing?.titleLines.join("\n")} required /></label>
        <div className="cms-grid">
          <label>Thứ tự<input className="form-input" name="order" type="number" min={0} max={9999} required defaultValue={editing?.sortOrder ?? (banners.at(-1)?.sortOrder ?? -1) + 1} /></label>
          <div>
            <span className="form-label" style={{ display: "block", marginBottom: "6px" }}>Kiểu chữ</span>
            <CustomSelect
              variant="form"
              name="variant"
              ariaLabel="Kiểu chữ banner"
              defaultValue={editing?.titleVariant ?? "1"}
              options={[1, 2, 3].map((n) => ({ value: String(n), label: `Kiểu ${n}` }))}
            />
          </div>
        </div>
        <div><span className="form-label">Ảnh nền</span><MediaInput value={photo} onChange={setPhoto} onBusy={setUploading} /></div>
        <div className="cms-grid">
          <label>Vị trí ảnh theo chiều dọc (%)<input className="form-input" name="position" type="number" min={0} max={100} required defaultValue={editing?.photoPosition.match(/\d+/)?.[0] ?? 50} /></label>
          <div><span className="form-label">Ảnh nhỏ (tùy chọn)</span><MediaInput value={thumb} onChange={setThumb} onBusy={setThumbBusy}/></div>
        </div>
        <label>Chú thích<input className="form-input" name="caption" required maxLength={150} defaultValue={editing?.captionTitle} /></label>
        <label>Mô tả<textarea className="form-input" name="description" maxLength={600} defaultValue={editing?.captionDesc} /></label>
        <label><input name="published" type="checkbox" defaultChecked={editing?.published} /> Hiển thị trên trang chủ</label>
        <div className="cms-actions">
          <button disabled={editor.busy || uploading || thumbBusy || !photo} className="btn-primary">Lưu banner</button>
          <button type="button" disabled={uploading || thumbBusy || editor.busy} onClick={close}>Hủy</button>
        </div>
      </form>
    </div>}
  </section>;
}
