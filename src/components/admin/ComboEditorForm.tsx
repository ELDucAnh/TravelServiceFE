"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import MediaInput, { GalleryInput } from "./MediaInput";
import CustomSelect from "@/components/CustomSelect";
import { Plus, Trash2 } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import {
  COMBO_TYPE_META,
  ComboDeparture,
  ComboHotel,
  ComboItineraryDay,
  ComboPackage,
  ComboType,
} from "@/types/combo";

interface ComboEditorFormProps {
  initialCombo?: ComboPackage;
}

export default function ComboEditorForm({ initialCombo }: ComboEditorFormProps) {
  const router = useRouter();
  const { destinations, createCombo, updateCombo } = useComboCms();

  const [title, setTitle] = useState(initialCombo?.title || "");
  const [slug, setSlug] = useState(initialCombo?.slug || "");
  const [destinationId, setDestinationId] = useState(
    initialCombo?.destinationId || destinations[0]?.id || "dest-bangkok"
  );
  const [type, setType] = useState<ComboType>(initialCombo?.type || "CA_NHAN");
  const [days, setDays] = useState(initialCombo?.days || 4);
  const [nights, setNights] = useState(initialCombo?.nights || 3);
  const [priceFrom, setPriceFrom] = useState(initialCombo?.priceFrom || 12900000);
  const [originalPrice, setOriginalPrice] = useState(initialCombo?.originalPrice || 14900000);
  const [coverImage, setCoverImage] = useState(initialCombo?.coverImage || HERO_FALLBACK_PHOTO);
  const [gallery, setGallery] = useState(()=>Array.from(new Set(initialCombo?.gallery || [])));
  const [pendingUploads,setPendingUploads]=useState(0);
  const onBusy=(b:boolean)=>setPendingUploads(n=>n+(b?1:-1));
  const [summary, setSummary] = useState(initialCombo?.summary || "");
  const [includesText, setIncludesText] = useState(
    (
      initialCombo?.includes || [
        "Vé máy bay khứ hồi (20kg ký gửi)",
        "Khách sạn 4–5★ kèm buffet sáng",
        "Xe đưa đón sân bay & HDV tiếng Việt",
      ]
    ).join("\n")
  );
  const [excludesText, setExcludesText] = useState(
    (initialCombo?.excludes || ["Chi phí cá nhân ngoài chương trình"]).join("\n")
  );
  const [flightInfo, setFlightInfo] = useState(
    initialCombo?.flightInfo || "Vietnam Airlines / Bay thẳng khứ hồi · 20kg ký gửi"
  );
  const [citiesText, setCitiesText] = useState(
    (initialCombo?.departureCities || ["TP. Hồ Chí Minh", "Hà Nội"]).join(", ")
  );
  const [minPax, setMinPax] = useState(initialCombo?.minPax || 2);
  const [maxPax, setMaxPax] = useState(initialCombo?.maxPax || 16);
  const [featured, setFeatured] = useState(initialCombo?.featured ?? true);
  const [published, setPublished] = useState(initialCombo?.published ?? true);

  const [itinerary, setItinerary] = useState<ComboItineraryDay[]>(
    initialCombo?.itinerary || [
      { day: "Ngày 1", title: "Bay thẳng · Đón sân bay & Check-in", detail: "Nhận phòng khách sạn trung tâm.", meals: "Tối", image: HERO_FALLBACK_PHOTO },
    ]
  );

  const [hotels, setHotels] = useState<ComboHotel[]>(
    initialCombo?.hotels || [
      { name: "Khách sạn 5★ Trung tâm", stars: 5, area: "Trung tâm thành phố", image: HERO_FALLBACK_PHOTO, note: "Bao gồm buffet sáng", mapUrl: "" },
    ]
  );

  const [departures, setDepartures] = useState<ComboDeparture[]>(
    initialCombo?.departures || [
      { id: `dep-${Date.now()}`, startDate: "2027-01-15", seatsLeft: 10, priceAdult: 12900000, priceChild: 10500000 },
    ]
  );

  const autoSlug = (val: string) =>
    val
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingUploads) return;
    const payload: Omit<ComboPackage, "id"> = {
      title: title.trim(),
      slug: (slug.trim() || autoSlug(title)) + (initialCombo ? "" : `-${Date.now().toString().slice(-3)}`),
      destinationId,
      type,
      days: Number(days) || 4,
      nights: Number(nights),
      priceFrom: Number(priceFrom) || 10000000,
      originalPrice: Number(originalPrice) || Number(priceFrom) + 2000000,
      coverImage: coverImage.trim() || HERO_FALLBACK_PHOTO,
      gallery,
      summary: summary.trim(),
      includes: includesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      excludes: excludesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      itinerary,
      hotels,
      flightInfo: flightInfo.trim(),
      departureCities: citiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      minPax: Number(minPax) || 1,
      maxPax: Number(maxPax) || 20,
      rating: initialCombo?.rating || 4.9,
      reviewsCount: initialCombo?.reviewsCount || 24,
      featured,
      published,
      departures,
    };

    if (initialCombo) {
      if (!await updateCombo(initialCombo.id, payload)) return;
    } else {
      if (!await createCombo(payload)) return;
    }
    router.push("/admin/combo");
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
      {/* Group 1: General Info */}
      <div className="admin-card">
        <h2 style={{ fontSize: "17px", fontWeight: 700, marginBottom: "14px" }}>1. Thông Tin Chung</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div className="form-group">
            <label className="form-label">Tên Combo *</label>
            <input
              required
              className="form-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!initialCombo) setSlug(autoSlug(e.target.value));
              }}
              placeholder="Ví dụ: Combo Tokyo – Phú Sĩ 5N4Đ"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Slug URL</label>
            <input className="form-input" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Điểm đến Châu Á</label>
            <CustomSelect
              variant="form"
              ariaLabel="Chọn điểm đến Châu Á"
              value={destinationId}
              onChange={(val) => setDestinationId(val)}
              options={destinations.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.country})`,
              }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hình thức Combo</label>
            <CustomSelect
              variant="form"
              ariaLabel="Chọn hình thức Combo"
              value={type}
              onChange={(val) => setType(val as ComboType)}
              options={(Object.keys(COMBO_TYPE_META) as ComboType[]).map((k) => ({
                value: k,
                label: COMBO_TYPE_META[k].label,
              }))}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
          <div className="form-group">
            <label className="form-label">Số ngày</label>
            <input type="number" min={1} className="form-input" value={days} onChange={(e) => setDays(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Số đêm</label>
            <input type="number" min={0} className="form-input" value={nights} onChange={(e) => setNights(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Giá từ (VNĐ)</label>
            <input type="number" step={100000} className="form-input" value={priceFrom} onChange={(e) => setPriceFrom(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Giá gốc (VNĐ)</label>
            <input type="number" step={100000} className="form-input" value={originalPrice} onChange={(e) => setOriginalPrice(Number(e.target.value))} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Mô tả tóm tắt *</label>
          <textarea required rows={3} className="form-input" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: "20px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Hiển thị công khai (Published)</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>Đánh dấu Nổi bật (Featured)</span>
          </label>
        </div>
      </div>

      <div className="admin-card">
        <h2 style={{fontSize:17,marginBottom:14}}>2. Hình ảnh combo</h2>
        <div className="form-group">
          <span className="form-label">Ảnh bìa chính</span>
          <MediaInput value={coverImage} onChange={setCoverImage} onBusy={onBusy}/>
        </div>
        <div className="form-group">
          <span className="form-label">Album ảnh ({gallery.length})</span>
          <GalleryInput value={gallery} onChange={setGallery} onBusy={onBusy} onCover={setCoverImage}/>
        </div>
      </div>

      {/* Group 3: Dynamic Itinerary */}
      <div className="admin-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700 }}>3. Lịch Trình Từng Ngày</h2>
          <button
            type="button"
            className="see-all-btn"
            onClick={() =>
              setItinerary((prev) => [
                ...prev,
                { day: `Ngày ${prev.length + 1}`, title: "", detail: "", meals: "Sáng, Trưa" },
              ])
            }
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Plus size={14} /> Thêm ngày
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {itinerary.map((step, idx) => (
            <div key={idx} style={{ padding: "14px", borderRadius: "14px", background: "#fdfaf8", border: "1px solid rgba(29,26,28,0.08)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 140px auto", gap: "10px", marginBottom: "8px" }}>
                <input
                  className="form-input"
                  value={step.day}
                  onChange={(e) =>
                    setItinerary((prev) => prev.map((it, i) => (i === idx ? { ...it, day: e.target.value } : it)))
                  }
                />
                <input
                  className="form-input"
                  placeholder="Tiêu đề ngày"
                  value={step.title}
                  onChange={(e) =>
                    setItinerary((prev) => prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)))
                  }
                />
                <input
                  className="form-input"
                  placeholder="Bữa ăn"
                  value={step.meals}
                  onChange={(e) =>
                    setItinerary((prev) => prev.map((it, i) => (i === idx ? { ...it, meals: e.target.value } : it)))
                  }
                />
                <button
                  type="button"
                  onClick={() => setItinerary((prev) => prev.filter((_, i) => i !== idx))}
                  style={{ color: "#c93b47", padding: "0 8px" }}
                  aria-label="Xóa ngày"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                rows={2}
                className="form-input"
                placeholder="Mô tả chi tiết hoạt động trong ngày..."
                value={step.detail}
                onChange={(e) =>
                  setItinerary((prev) => prev.map((it, i) => (i === idx ? { ...it, detail: e.target.value } : it)))
                }
              />
              <div style={{ marginTop: "8px" }}>
                <span className="form-label">Ảnh minh họa {step.day}</span>
                <MediaInput
                  value={step.image || ""}
                  onBusy={onBusy}
                  onChange={(image) =>
                    setItinerary((prev) => prev.map((it, i) => (i === idx ? { ...it, image } : it)))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Group 4: Includes / Excludes / Flight / Hotels */}
      <div className="admin-card">
        <h2 style={{ fontSize: "17px", fontWeight: 700, marginBottom: "14px" }}>4. Bao gồm · Chuyến bay · Khách sạn</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div className="form-group">
            <label className="form-label">Bao gồm (mỗi dòng 1 mục)</label>
            <textarea rows={4} className="form-input" value={includesText} onChange={(e) => setIncludesText(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Không bao gồm (mỗi dòng 1 mục)</label>
            <textarea rows={4} className="form-input" value={excludesText} onChange={(e) => setExcludesText(e.target.value)} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 0.6fr 0.6fr", gap: "12px" }}>
          <div className="form-group">
            <label className="form-label">Thông tin chuyến bay</label>
            <input className="form-input" value={flightInfo} onChange={(e) => setFlightInfo(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Điểm khởi hành (cách nhau dấu phẩy)</label>
            <input className="form-input" value={citiesText} onChange={(e) => setCitiesText(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Min khách</label>
            <input type="number" className="form-input" value={minPax} onChange={(e) => setMinPax(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Max khách</label>
            <input type="number" className="form-input" value={maxPax} onChange={(e) => setMaxPax(Number(e.target.value))} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Khách sạn đi kèm</label>
          {hotels.map((h, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 80px 1fr 1fr", gap: "10px", marginBottom: "8px" }}>
              <input
                className="form-input"
                placeholder="Tên khách sạn"
                value={h.name}
                onChange={(e) => setHotels((prev) => prev.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))}
              />
              <input
                type="number"
                min={3}
                max={5}
                className="form-input"
                value={h.stars}
                onChange={(e) => setHotels((prev) => prev.map((x, idx) => (idx === i ? { ...x, stars: Number(e.target.value) } : x)))}
              />
              <input
                className="form-input"
                placeholder="Khu vực"
                value={h.area}
                onChange={(e) => setHotels((prev) => prev.map((x, idx) => (idx === i ? { ...x, area: e.target.value } : x)))}
              />
              <input
                className="form-input"
                placeholder="Ghi chú hạng phòng"
                value={h.note}
                onChange={(e) => setHotels((prev) => prev.map((x, idx) => (idx === i ? { ...x, note: e.target.value } : x)))}
              />
              <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <span className="form-label">Ảnh khách sạn {i + 1}</span>
                  <MediaInput value={h.image} onBusy={onBusy}
                    onChange={image=>setHotels(prev=>prev.map((x,idx)=>idx===i?{...x,image}:x))}/>
                </div>
                <div>
                  <span className="form-label">Link Google Maps (tuỳ chọn)</span>
                  <input
                    className="form-input"
                    placeholder="https://www.google.com/maps/search/?api=1&query=..."
                    value={h.mapUrl || ""}
                    onChange={(e) => setHotels((prev) => prev.map((x, idx) => (idx === i ? { ...x, mapUrl: e.target.value } : x)))}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Group 5: Departures */}
      <div className="admin-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700 }}>5. Lịch Khởi Hành</h2>
          <button
            type="button"
            className="see-all-btn"
            onClick={() =>
              setDepartures((prev) => [
                ...prev,
                { id: `dep-${Date.now()}`, startDate: "2027-02-10", seatsLeft: 10, priceAdult: priceFrom, priceChild: Math.round(priceFrom * 0.8) },
              ])
            }
          >
            + Thêm ngày khởi hành
          </button>
        </div>

        {departures.map((d, idx) => (
          <div key={d.id} style={{ display: "grid", gridTemplateColumns: "1fr 100px 1fr 1fr auto", gap: "10px", marginBottom: "10px", alignItems: "center" }}>
            <input
              type="date"
              className="form-input"
              value={d.startDate}
              onChange={(e) => setDepartures((prev) => prev.map((x, i) => (i === idx ? { ...x, startDate: e.target.value } : x)))}
            />
            <input
              type="number"
              className="form-input"
              placeholder="Chỗ"
              value={d.capacity ?? d.seatsLeft}
              onChange={(e) => setDepartures((prev) => prev.map((x, i) => (i === idx ? { ...x, capacity: Number(e.target.value) } : x)))}
            />
            <input
              type="number"
              step={100000}
              className="form-input"
              placeholder="Giá người lớn"
              value={d.priceAdult}
              onChange={(e) => setDepartures((prev) => prev.map((x, i) => (i === idx ? { ...x, priceAdult: Number(e.target.value) } : x)))}
            />
            <input
              type="number"
              step={100000}
              className="form-input"
              placeholder="Giá trẻ em"
              value={d.priceChild}
              onChange={(e) => setDepartures((prev) => prev.map((x, i) => (i === idx ? { ...x, priceChild: Number(e.target.value) } : x)))}
            />
            <button
              type="button"
              onClick={() => setDepartures((prev) => prev.filter((_, i) => i !== idx))}
              style={{ color: "#c93b47", padding: "6px" }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "12px" }}>
        {pendingUploads>0 && <span role="status">Đang tải ảnh…</span>}
        <button type="submit" disabled={!!pendingUploads} className="btn-primary" style={{ width: "auto", padding: "0 28px" }}>
          {initialCombo ? "Lưu Cập Nhật Combo" : "Tạo Combo Mới"}
        </button>
        <button type="button" className="see-all-btn" onClick={() => router.push("/admin/combo")}>
          Huỷ bỏ
        </button>
      </div>
    </form>
  );
}
