"use client";

import React, { useMemo, useState } from "react";
import { Edit, Eye, EyeOff, Plus, Search, Star, Trash2, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { useContent } from "@/context/ContentContext";
import { formatDuration } from "@/data/flightsData";
import { FlightItem, TRIP_TYPE_META, TripType } from "@/types/flight";

export default function AdminFlightsPage() {
  const { airports: { origins: ORIGIN_AIRPORTS, destinations: DESTINATION_AIRPORTS } } = useContent();
  const { flights, formatMoney, createFlight, updateFlight, deleteFlight } = useComboCms();

  const [query, setQuery] = useState("");
  const [tripFilter, setTripFilter] = useState<"" | TripType>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FlightItem | null>(null);

  // Form states
  const [code, setCode] = useState("");
  const [airline, setAirline] = useState("Vietnam Airlines");
  const [airlineCode, setAirlineCode] = useState("VN");
  const [airlineColor, setAirlineColor] = useState("#0c4a6e");
  const [tripType, setTripType] = useState<TripType>("ROUND_TRIP");
  const [departAirport, setDepartAirport] = useState("SGN");
  const [arriveAirport, setArriveAirport] = useState("BKK");
  const [departTime, setDepartTime] = useState("08:30");
  const [arriveTime, setArriveTime] = useState("10:10");
  const [durationMinutes, setDurationMinutes] = useState(100);
  const [aircraft, setAircraft] = useState("Airbus A321neo");
  const [returnFlightNumber, setReturnFlightNumber] = useState("VN 602");
  const [returnDepartTime, setReturnDepartTime] = useState("15:30");
  const [returnArriveTime, setReturnArriveTime] = useState("17:10");
  const [stops, setStops] = useState(0);
  const [priceEco, setPriceEco] = useState(4500000);
  const [pricePrem, setPricePrem] = useState(6900000);
  const [priceBus, setPriceBus] = useState(12500000);
  const [originalPrice, setOriginalPrice] = useState(5200000);
  const [baggageCarryOn, setBaggageCarryOn] = useState("12kg xách tay");
  const [baggageChecked, setBaggageChecked] = useState("23kg ký gửi");
  const [dates,setDates]=useState("");
  const [seatsLeft, setSeatsLeft] = useState(10);
  const [mealIncluded, setMealIncluded] = useState(true);
  const [refundable, setRefundable] = useState(true);
  const [changeable, setChangeable] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [fareRulesText, setFareRulesText] = useState(
    "Bao gồm hành lý tiêu chuẩn hãng.\nHỗ trợ đổi ngày bay trước 24 tiếng."
  );

  const filtered = useMemo(() => {
    return flights.filter((f) => {
      if (tripFilter && f.tripType !== tripFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${f.code} ${f.airline} ${f.outbound.departAirport} ${f.outbound.arriveAirport} ${f.outbound.departCity} ${f.outbound.arriveCity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [flights, tripFilter, query]);

  const openCreate = () => {
    setEditing(null);
    setDates("");
    setCode("VN603 / VN604");
    setAirline("Vietnam Airlines");
    setAirlineCode("VN");
    setAirlineColor("#0c4a6e");
    setTripType("ROUND_TRIP");
    setDepartAirport("SGN");
    setArriveAirport("BKK");
    setDepartTime("09:00");
    setArriveTime("10:35");
    setDurationMinutes(95);
    setAircraft("Airbus A321neo");
    setReturnFlightNumber("VN 604");
    setReturnDepartTime("16:10");
    setReturnArriveTime("17:45");
    setStops(0);
    setPriceEco(4500000);
    setPricePrem(6800000);
    setPriceBus(11900000);
    setOriginalPrice(5200000);
    setBaggageCarryOn("12kg xách tay");
    setBaggageChecked("23kg ký gửi");
    setSeatsLeft(10);
    setMealIncluded(true);
    setRefundable(true);
    setChangeable(true);
    setFeatured(false);
    setPublished(true);
    setFareRulesText("Bao gồm 23kg ký gửi + 12kg xách tay.\nHỗ trợ đổi ngày bay linh hoạt trước 24h.");
    setModalOpen(true);
  };

  const openEdit = (f: FlightItem) => {
    setEditing(f);
    setDates(f.departureDates.join(", "));
    setCode(f.code);
    setAirline(f.airline);
    setAirlineCode(f.airlineCode);
    setAirlineColor(f.airlineColor);
    setTripType(f.tripType);
    setDepartAirport(f.outbound.departAirport);
    setArriveAirport(f.outbound.arriveAirport);
    setDepartTime(f.outbound.departTime);
    setArriveTime(f.outbound.arriveTime);
    setDurationMinutes(f.outbound.durationMinutes);
    setAircraft(f.outbound.aircraft);
    setReturnFlightNumber(f.inbound?.flightNumber || `${f.airlineCode} 002`);
    setReturnDepartTime(f.inbound?.departTime || "16:00");
    setReturnArriveTime(f.inbound?.arriveTime || "18:00");
    setStops(f.stops);
    setPriceEco(f.cabinPrices.ECONOMY);
    setPricePrem(f.cabinPrices.PREMIUM_ECONOMY);
    setPriceBus(f.cabinPrices.BUSINESS);
    setOriginalPrice(f.originalPrice);
    setBaggageCarryOn(f.baggageCarryOn);
    setBaggageChecked(f.baggageChecked);
    setSeatsLeft(f.schedules?.[0]?.capacity ?? f.seatsLeft);
    setMealIncluded(f.mealIncluded);
    setRefundable(f.refundable);
    setChangeable(f.changeable);
    setFeatured(f.featured);
    setPublished(f.published);
    setFareRulesText(f.fareRules.join("\n"));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const origAp = ORIGIN_AIRPORTS.find((a) => a.code === departAirport) || ORIGIN_AIRPORTS[0];
    const destAp = DESTINATION_AIRPORTS.find((a) => a.code === arriveAirport) || DESTINATION_AIRPORTS[0];
    if(!origAp || !destAp)return;
    const outboundFlightNo = code.split("/")[0]?.trim() || `${airlineCode} 101`;

    const payload: Omit<FlightItem, "id"> = {
      code: code.trim(),
      airline: airline.trim(),
      airlineCode: airlineCode.trim().toUpperCase().slice(0, 3) || "VN",
      airlineColor: airlineColor || "#0c4a6e",
      destinationId: destAp.destinationId || "dest-bangkok",
      tripType,
      outbound: {
        flightNumber: outboundFlightNo,
        aircraft: aircraft.trim() || "Airbus A321",
        departAirport: origAp.code,
        departCity: origAp.city,
        departTime,
        arriveAirport: destAp.code,
        arriveCity: destAp.city,
        arriveTime,
        durationMinutes: Math.max(60, Number(durationMinutes) || 120),
        terminalDepart: "T2",
        terminalArrive: "T1",
      },
      inbound:
        tripType === "ROUND_TRIP"
          ? {
              flightNumber: returnFlightNumber.trim() || `${airlineCode} 102`,
              aircraft: aircraft.trim() || "Airbus A321",
              departAirport: destAp.code,
              departCity: destAp.city,
              departTime: returnDepartTime,
              arriveAirport: origAp.code,
              arriveCity: origAp.city,
              arriveTime: returnArriveTime,
              durationMinutes: Math.max(60, Number(durationMinutes) || 120),
              terminalDepart: "T1",
              terminalArrive: "T2",
            }
          : undefined,
      stops: Number(stops) || 0,
      cabinPrices: {
        ECONOMY: Number(priceEco) || 4000000,
        PREMIUM_ECONOMY: Number(pricePrem) || 6500000,
        BUSINESS: Number(priceBus) || 12000000,
      },
      originalPrice: Number(originalPrice) || Number(priceEco) + 600000,
      baggageCarryOn: baggageCarryOn.trim() || "7kg xách tay",
      baggageChecked: baggageChecked.trim() || "23kg ký gửi",
      mealIncluded,
      refundable,
      changeable,
      fareRules: fareRulesText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      seatsLeft: Math.max(1, Number(seatsLeft) || 8),
      departureDates: dates.split(/[,\s]+/).filter(Boolean),
      featured,
      published,
      rating: editing?.rating || 4.8,
    };

    if (await (editing ? updateFlight(editing.id, payload) : createFlight(payload))) setModalOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>
            Quản Lý Chuyến Bay ({flights.length})
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
            Thêm mới, cập nhật giá vé, giờ bay, hành lý và trạng thái hiển thị của các chặng bay Châu Á.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }}
          onClick={openCreate}
        >
          <Plus size={16} /> Thêm Chuyến Bay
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
            placeholder="Tìm theo mã chuyến, hãng bay, sân bay (SGN, BKK, NRT...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="form-input"
          style={{ width: "auto", minWidth: "160px" }}
          value={tripFilter}
          onChange={(e) => setTripFilter(e.target.value as "" | TripType)}
        >
          <option value="">Tất cả loại vé</option>
          <option value="ROUND_TRIP">Khứ hồi</option>
          <option value="ONE_WAY">Một chiều</option>
        </select>
      </div>

      {/* Flights Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Hãng &amp; Mã chuyến</th>
              <th>Hành trình</th>
              <th>Giờ bay</th>
              <th>Giá Phổ thông</th>
              <th>Hành lý / Ghế</th>
              <th>Hiển thị</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span className="flight-airline-code" style={{ width: "32px", height: "32px", fontSize: "11px", background: f.airlineColor }}>
                      {f.airlineCode}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700 }}>{f.airline}</div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                        {f.code} · {TRIP_TYPE_META[f.tripType].shortLabel}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>
                    {f.outbound.departAirport} {f.tripType === "ROUND_TRIP" ? "⇄" : "→"} {f.outbound.arriveAirport}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {f.outbound.departCity} – {f.outbound.arriveCity} · {f.stops === 0 ? "Bay thẳng" : "1 điểm dừng"}
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>
                    {f.outbound.departTime} – {f.outbound.arriveTime}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                    {formatDuration(f.outbound.durationMinutes)}
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{formatMoney(f.cabinPrices.ECONOMY)}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                    Bus: {formatMoney(f.cabinPrices.BUSINESS)}
                  </div>
                </td>
                <td>
                  <div>{f.baggageChecked}</div>
                  <div style={{ fontSize: "12px", color: "var(--orange)", fontWeight: 600 }}>
                    Còn {f.seatsLeft} ghế
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      type="button"
                      title={f.published ? "Đang mở bán (nhấn để ẩn)" : "Đang ẩn (nhấn để bật)"}
                      onClick={() => updateFlight(f.id, { published: !f.published })}
                      style={{
                        padding: "4px 9px",
                        borderRadius: "999px",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        background: f.published ? "rgba(35,155,102,0.14)" : "rgba(29,26,28,0.08)",
                        color: f.published ? "#197a4f" : "var(--muted)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {f.published ? <Eye size={12} /> : <EyeOff size={12} />}
                      {f.published ? "Hiện" : "Ẩn"}
                    </button>
                    <button
                      type="button"
                      title="Đánh dấu nổi bật trang chủ"
                      onClick={() => updateFlight(f.id, { featured: !f.featured })}
                      style={{ color: f.featured ? "var(--orange)" : "var(--light-muted)" }}
                    >
                      <Star size={16} fill={f.featured ? "currentColor" : "none"} />
                    </button>
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={() => openEdit(f)}
                      style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Edit size={14} /> Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFlight(f.id)}
                      style={{ color: "#c93b47", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Flight Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setModalOpen(false)}>
          <div className="modal-card" style={{ width: "min(680px, 100%)", padding: "26px" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
              <X size={17} />
            </button>
            <h2 className="section-title" style={{ fontSize: "24px", marginBottom: "16px" }}>
              {editing ? `Chỉnh Sửa Chuyến Bay ${editing.code}` : "Thêm Chuyến Bay Châu Á Mới"}
            </h2>

            <form onSubmit={handleSave} style={{ maxHeight: "75vh", overflowY: "auto", paddingRight: "4px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.7fr 0.6fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Hãng hàng không *</label>
                  <input required className="form-input" value={airline} onChange={(e) => setAirline(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mã hãng *</label>
                  <input required className="form-input" value={airlineCode} onChange={(e) => setAirlineCode(e.target.value)} placeholder="VN" />
                </div>
                <div className="form-group">
                  <label className="form-label">Màu</label>
                  <input type="color" className="form-input" style={{ padding: "4px" }} value={airlineColor} onChange={(e) => setAirlineColor(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mã chuyến bay *</label>
                  <input required className="form-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="VN601 / VN600" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 0.7fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Loại vé</label>
                  <select className="form-input" value={tripType} onChange={(e) => setTripType(e.target.value as TripType)}>
                    <option value="ROUND_TRIP">Khứ hồi</option>
                    <option value="ONE_WAY">Một chiều</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sân bay đi</label>
                  <select className="form-input" value={departAirport} onChange={(e) => setDepartAirport(e.target.value)}>
                    {ORIGIN_AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>{a.city} ({a.code})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sân bay đến</label>
                  <select className="form-input" value={arriveAirport} onChange={(e) => setArriveAirport(e.target.value)}>
                    {DESTINATION_AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>{a.city} ({a.code})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Điểm dừng</label>
                  <select className="form-input" value={stops} onChange={(e) => setStops(Number(e.target.value))}>
                    <option value={0}>Bay thẳng</option>
                    <option value={1}>1 điểm dừng</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1.2fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Giờ đi (chiều đi)</label>
                  <input className="form-input" value={departTime} onChange={(e) => setDepartTime(e.target.value)} placeholder="08:30" />
                </div>
                <div className="form-group">
                  <label className="form-label">Giờ đến (chiều đi)</label>
                  <input className="form-input" value={arriveTime} onChange={(e) => setArriveTime(e.target.value)} placeholder="10:15" />
                </div>
                <div className="form-group">
                  <label className="form-label">Thời lượng (phút)</label>
                  <input type="number" className="form-input" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tàu bay</label>
                  <input className="form-input" value={aircraft} onChange={(e) => setAircraft(e.target.value)} />
                </div>
              </div>

              {tripType === "ROUND_TRIP" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                  <div className="form-group">
                    <label className="form-label">Mã chuyến chiều về</label>
                    <input className="form-input" value={returnFlightNumber} onChange={(e) => setReturnFlightNumber(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Giờ đi (chiều về)</label>
                    <input className="form-input" value={returnDepartTime} onChange={(e) => setReturnDepartTime(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Giờ đến (chiều về)</label>
                    <input className="form-input" value={returnArriveTime} onChange={(e) => setReturnArriveTime(e.target.value)} />
                  </div>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Giá Phổ thông (₫)</label>
                  <input type="number" className="form-input" value={priceEco} onChange={(e) => setPriceEco(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá Phổ thông ĐB (₫)</label>
                  <input type="number" className="form-input" value={pricePrem} onChange={(e) => setPricePrem(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá Thương gia (₫)</label>
                  <input type="number" className="form-input" value={priceBus} onChange={(e) => setPriceBus(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Ngày bay (YYYY-MM-DD, cách nhau bằng dấu phẩy)</label>
                  <input required className="form-input" value={dates} onChange={(e)=>setDates(e.target.value)} />
                  <label className="form-label">Sức chứa mỗi lịch bay</label>
                  <input type="number" min={1} className="form-input" value={seatsLeft} onChange={(e) => setSeatsLeft(Number(e.target.value))} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label className="form-label">Hành lý xách tay</label>
                  <input className="form-input" value={baggageCarryOn} onChange={(e) => setBaggageCarryOn(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Hành lý ký gửi</label>
                  <input className="form-input" value={baggageChecked} onChange={(e) => setBaggageChecked(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá gốc gạch ngang (₫)</label>
                  <input type="number" className="form-input" value={originalPrice} onChange={(e) => setOriginalPrice(Number(e.target.value))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Điều kiện vé (mỗi dòng 1 mục)</label>
                <textarea rows={3} className="form-input" value={fareRulesText} onChange={(e) => setFareRulesText(e.target.value)} />
              </div>

              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "13px", marginBottom: "18px" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={mealIncluded} onChange={(e) => setMealIncluded(e.target.checked)} />
                  <span>Có suất ăn</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={refundable} onChange={(e) => setRefundable(e.target.checked)} />
                  <span>Hỗ trợ hoàn vé</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={changeable} onChange={(e) => setChangeable(e.target.checked)} />
                  <span>Cho đổi ngày</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  <span>Nổi bật trang chủ</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
                  <span>Mở bán công khai</span>
                </label>
              </div>

              <button type="submit" className="btn-primary">
                {editing ? "Lưu thay đổi chuyến bay" : "Thêm chuyến bay vào hệ thống"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
