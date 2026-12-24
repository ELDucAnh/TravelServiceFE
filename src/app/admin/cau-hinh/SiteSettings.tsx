"use client";

import { useState } from "react";
import { Plus, ArrowUp, ArrowDown } from "lucide-react";
import { useContent, useEditor } from "@/context/ContentContext";
import CustomSelect from "@/components/CustomSelect";
import { FAQ_CATEGORY_META, type FaqItem } from "@/types/info";

export default function SiteSettings() {
  const { brand, brandVersion, faqs, faqVersion } = useContent();
  const editor = useEditor();
  const [editing, setEditing] = useState<{ item: FaqItem | null; version?: string }>();
  const move = (index: number, step: number) => {
    const next = [...faqs];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    void editor.settings("faqs", faqVersion, next);
  };

  return <section className="cms-panel">
    <h1 className="section-title">Liên hệ &amp; câu hỏi thường gặp</h1>
    {brand ? <form className="cms-form admin-card" key={brandVersion} onSubmit={async (event) => {
      event.preventDefault();
      await editor.settings("brand", brandVersion, Object.fromEntries(new FormData(event.currentTarget)));
    }}>
      <div className="cms-heading">
        <h2>Thông tin thương hiệu</h2>
        <a href="/lien-he" target="_blank" rel="noreferrer">Xem trang liên hệ ↗</a>
      </div>
      <div className="cms-grid">
        <label>Tên hiển thị ở chân trang<input required className="form-input" name="brandName" maxLength={100} defaultValue={brand.brandName} /></label>
        <label>Hotline<input type="tel" required className="form-input" name="contactPhone" maxLength={30} defaultValue={brand.contactPhone} /></label>
        <label>Email<input type="email" required className="form-input" name="contactEmail" defaultValue={brand.contactEmail} /></label>
        <label>Địa chỉ văn phòng<input required className="form-input" name="officeAddress" maxLength={300} defaultValue={brand.officeAddress} /></label>
      </div>
      <label>Giới thiệu ở chân trang<textarea required className="form-input" name="brandTagline" maxLength={500} defaultValue={brand.brandTagline} /></label>
      <div className="cms-actions"><button disabled={editor.busy} className="btn-primary">Lưu thông tin</button></div>
    </form> : <p role="alert">Chưa đọc được cấu hình thương hiệu.</p>}
    <div className="admin-card cms-panel">
      <div className="cms-heading">
        <h2>Câu hỏi thường gặp ({faqs.length})</h2>
        <div className="cms-actions">
          <a href="/hoi-dap" target="_blank" rel="noreferrer">Xem FAQ ↗</a>
          <button className="btn-primary" disabled={!faqVersion || editor.busy}
            onClick={() => setEditing({ item: null, version: faqVersion })}><Plus size={16} /> Thêm câu hỏi</button>
        </div>
      </div>
      {!faqVersion && <p role="alert">Chưa đọc được danh sách FAQ từ Supabase.</p>}
      {faqs.map((faq, i) => <div key={faq.id} className="cms-faq">
        <details>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
        <div className="cms-actions">
          <span className="cms-status">{FAQ_CATEGORY_META[faq.category].label}</span>
          <button disabled={!i || editor.busy} aria-label="Đưa lên" onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
          <button disabled={i === faqs.length - 1 || editor.busy} aria-label="Đưa xuống" onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
          <button disabled={editor.busy} onClick={() => setEditing({ item: faq, version: faqVersion })}>Sửa</button>
          <button className="cms-delete" disabled={editor.busy} onClick={() => {
            if (window.confirm("Xóa câu hỏi “" + faq.question + "”?")) {
              void editor.settings("faqs", faqVersion, faqs.filter((f) => f.id !== faq.id));
            }
          }}>Xóa</button>
        </div>
      </div>)}
    </div>
    {editing && <div role="dialog" aria-label="Câu hỏi thường gặp" aria-modal="true" className="modal-backdrop">
      <form className="modal-card cms-form" style={{ width: "min(560px, 100%)" }}
        onSubmit={async (event) => {
          event.preventDefault();
          const item = { id: editing.item?.id ?? crypto.randomUUID(), ...Object.fromEntries(new FormData(event.currentTarget)) };
          const next = editing.item ? faqs.map((f) => f.id === item.id ? item : f) : [...faqs, item];
          if (await editor.settings("faqs", editing.version, next)) setEditing(undefined);
        }}>
        <h2>{editing.item ? "Sửa câu hỏi" : "Thêm câu hỏi"}</h2>
        <div>
          <span className="form-label" style={{ display: "block", marginBottom: "6px" }}>Chủ đề</span>
          <CustomSelect
            variant="form"
            name="category"
            ariaLabel="Chủ đề câu hỏi"
            defaultValue={editing.item?.category}
            options={Object.entries(FAQ_CATEGORY_META).map(([key, value]) => ({
              value: key,
              label: value.label,
            }))}
          />
        </div>
        <label>Câu hỏi<input className="form-input" name="question" required maxLength={300} defaultValue={editing.item?.question} /></label>
        <label>Trả lời<textarea rows={6} className="form-input" name="answer" required maxLength={5000} defaultValue={editing.item?.answer} /></label>
        <div className="cms-actions">
          <button disabled={editor.busy} className="btn-primary">Lưu và hiển thị</button>
          <button type="button" disabled={editor.busy} onClick={() => setEditing(undefined)}>Hủy</button>
        </div>
      </form>
    </div>}
  </section>;
}
