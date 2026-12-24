"use client";
import { PageSkeleton, ViewState } from "@/components/ViewState";
import { TravelPhoto } from "@/components/TravelPhoto";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronUp,
  ChevronDown,
  Plus,
  Copy,
  Printer,
  Trash2,
  Heart,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ConsultationModal from "@/components/ConsultationModal";
import TravelMap from "@/components/TravelMap";
import CustomSelect from "@/components/CustomSelect";
import { useKrung } from "@/context/KrungContext";
import type { Destination } from "@/types/krung";

import { useTrips } from "./useTrips";
import {
  blank,
  conflicts,
  encodeTrip,
  optimize,
  sample,
  tasks,
  type Stop,
  type Plan,
} from "@/lib/trips";
import { distance } from "@/lib/places";
import { downloadTrip, tripDocument } from "@/lib/tripPdf";
import { Link2, Route, FileDown } from "lucide-react";
import "./trips.css";
const money = (n: number) => n.toLocaleString("vi-VN") + " THB";

function PositiveInput({
  value,
  max,
  update,
}: {
  value: number;
  max: number;
  update: (n: number) => void;
}) {
  const [empty, clear] = useState(false);
  return (
    <input
      type="number"
      min="1"
      max={max}
      value={empty ? "" : value}
      onBlur={() => clear(false)}
      onChange={(e) => {
        clear(!e.target.value);
        if (e.target.value) update(Math.max(1, Math.min(max, Math.floor(+e.target.value))));
      }}
    />
  );
}
function dayLabel(start: string, index: number) {
  if (!start) return "Ngày " + (index + 1);
  const date = new Date(start + "T12:00:00");
  date.setDate(date.getDate() + index);
  return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function Requests() {
  const { inquiries, refreshStatus, removeInquiry, openConsultModal } = useKrung();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    setBusy(true);
    setFailed(!(await refreshStatus()));
    setBusy(false);
  }, [refreshStatus]);
  useEffect(() => {
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      clearInterval(timer);
    };
  }, [refresh]);
  return (
    <section className="sheet">
      <div className="spread">
        <h2>Yêu cầu đã gửi</h2>
        <button className="pill" disabled={busy} onClick={refresh}>
          <RefreshCw size={14} />
          {busy ? "Đang cập nhật…" : "Làm mới"}
        </button>
      </div>
      {failed && (
        <p role="alert" className="inline-warning">
          Chưa cập nhật được. Đang hiển thị trạng thái gần nhất.
        </p>
      )}
      {!inquiries.length && (
        <ViewState
          icon="requests"
          title="Chưa có yêu cầu tư vấn"
          action={
            <button className="pill" onClick={() => openConsultModal()}>
              Nhờ tư vấn
            </button>
          }
        >
          Các yêu cầu bạn gửi  sẽ xuất hiện ở đây.
        </ViewState>
      )}
      {inquiries.map((item) => (
        <div className="receipt" key={item.id}>
          <div>
            <strong>{item.title}</strong>
            <p className="fine">
              {new Date(item.createdAt).toLocaleDateString("vi-VN")} ·{" "}
              {item.unavailable ? "Không còn trên hệ thống" : item.status}
              {item.id.startsWith("inq-") ? " (bản lưu cũ)" : ""}
            </p>
          </div>
          <button
            className="pill"
            onClick={() => {
              if (
                window.confirm(
                  "Chỉ bỏ khỏi lịch sử trong lịch sử cá nhân? Yêu cầu đã gửi vẫn được xử lý.",
                )
              )
                removeInquiry(item.id);
            }}
          >
            Bỏ khỏi lịch sử
          </button>
        </div>
      ))}
    </section>
  );
}

export default function Itinerary() {
  const { destinations, likedIds, toggleLike, openConsultModal, showToast, inquiries } = useKrung();
  const target = Number(useSearchParams().get("them"));
  const {
    trips,
    index,
    select,
    plan,
    setPlan,
    ready,
    warning,
    add,
    remove,
    incoming,
    invalid,
    dismiss,
  } = useTrips();
  const [link, setLink] = useState("");
  const [undo, setUndo] = useState<{ before: Stop[]; after: Stop[] }>();
  const [exporting, setExporting] = useState(false);
  const [active, setActive] = useState(0);
  const [requests, setRequests] = useState(false);
  const [all, setAll] = useState(false);

  const [drag, setDrag] = useState<number | null>(null);
  function create(next: Plan | undefined) {
    if (!next) {
      showToast("Chưa đủ địa điểm cho mẫu này.", "error");
      return;
    }
    add(next);
    setActive(0);
    showToast("Đã tạo chuyến riêng.");
  }
  async function share() {
    try {
      const url = location.origin + location.pathname + "#trip=" + encodeTrip(plan);
      try {
        await navigator.clipboard.writeText(url);
        showToast("Đã sao chép liên kết lịch trình.");
      } catch {
        setLink(url);
      }
    } catch {
      showToast("Lịch quá dài để chia sẻ. Hãy tải PDF.", "error");
    }
  }
  useEffect(() => setLink(""), [plan]);
  const byId = (id: number) => destinations.find((d) => d.id === id);
  const today = plan.days[active];
  const suggestion = byId(target);
  const saved = destinations.filter((d) => likedIds.includes(d.id));
  const choices = destinations
    .filter((d) => all || !saved.length || likedIds.includes(d.id) || d.id === target)
    .sort((a, b) => Number(b.id === target) - Number(a.id === target));
  const ordered = today.map((s) => byId(s.id)).filter((d): d is Destination => !!d);
  const stops = plan.days.flat();
  const issues = conflicts(plan, (id) => byId(id)?.visit);
  const total = plan.extra + stops.reduce((sum, s) => sum + s.cost, 0) * plan.people;
  const period = plan.start
    ? dayLabel(plan.start, 0) +
      (plan.days.length > 1 ? " – " + dayLabel(plan.start, plan.days.length - 1) : "")
    : plan.days.length + " ngày · Linh hoạt";
  const summary = stops.length
    ? plan.days
        .map(
          (day, i) =>
            dayLabel(plan.start, i) +
            "\n" +
            day
              .map(
                (s, k) =>
                  k +
                  1 +
                  ". " +
                  (s.time || "Linh hoạt") +
                  " · " +
                  (byId(s.id)?.name ?? "Điểm không còn hiển thị") +
                  " · " +
                  money(s.cost) +
                  "/người",
              )
              .join("\n"),
        )
        .join("\n\n") +
      "\nDự chi cho " +
      plan.people +
      " người: " +
      money(total)
    : saved.map((d, i) => i + 1 + ". " + d.name + " · " + d.area).join("\n");
  function arrange() {
    const points = today.map((s) => byId(s.id)?.point);
    if (points.some((p) => !p)) {
      showToast("Thiếu tọa độ để sắp tuyến.", "info");
      return;
    }
    const coords = new Map(today.map((s, i) => [s.id, points[i]!]));
    const next = optimize(today, (a, b) => distance(coords.get(a.id)!, coords.get(b.id)!));
    if (next.every((s, i) => s.id === today[i].id && s.time === today[i].time)) {
      showToast("Chưa tìm được tuyến ngắn hơn.", "info");
      return;
    }
    setUndo({ before: today, after: next });
    changeDay(next);
    showToast("Đã xếp tuyến. Hãy kiểm tra lại giờ ghé.");
  }
  async function exportPdf() {
    setExporting(true);
    try {
      await downloadTrip(
        tripDocument(
          plan,
          period,
          plan.days.map((_, i) => dayLabel(plan.start, i)),
          (id) => byId(id)?.name ?? "Điểm không còn hiển thị",
          issues,
          tasks,
        ),
      );
    } catch {
      showToast("Tải PDF thất bại. Hãy dùng nút In.", "error");
    } finally {
      setExporting(false);
    }
  }
  function changeDay(day: Stop[]) {
    setPlan({ ...plan, days: plan.days.map((x, i) => (i === active ? day : x)) });
  }
  function patch(index: number, update: Partial<Stop>) {
    changeDay(today.map((s, i) => (i === index ? { ...s, ...update } : s)));
  }
  function reorder(from: number, to: number) {
    const next = [...today];
    next.splice(to, 0, ...next.splice(from, 1));
    changeDay(next);
  }
  function move(index: number, day: number) {
    if (plan.days[day].some((s) => s.id === today[index].id)) {
      showToast("Ngày này đã có điểm đến trên.", "info");
      return;
    }
    setPlan({
      ...plan,
      days: plan.days.map((list, i) =>
        i === active
          ? list.filter((_, k) => k !== index)
          : i === day
            ? [...list, today[index]]
            : list,
      ),
    });
    setActive(day);
  }
  if (!ready && !warning) return <PageSkeleton />;
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main className="itinerary dat-cho-main">
        <div className="detail-breadcrumb">
          <Link href="/" className="crumb-link">
            Trang chủ
          </Link>{" "}
          › <span className="crumb-current">Hành Trình Đã Lưu</span>
        </div>
        <div className="dat-cho-hero-card">
          <div>
            <span className="eyebrow">Lập Kế Hoạch Khám Phá Bangkok</span>
            <h1 className="section-title">Hành Trình Yêu Thích Của Bạn</h1>
            <p className="section-sub">
              Gom các địa điểm muốn ghé tại Bangkok, sắp xếp theo ngày và chia sẻ lịch trình cùng
              bạn bè.
            </p>
            <p className={warning ? "inline-warning" : "fine"} role="status">
              {warning || "Lịch trình và điểm yêu thích được lưu trực tuyến. Khách cần giữ cookie để xem lại."}
            </p>
          </div>
          <div className="dat-cho-account-box">
            <div className="row" style={{ marginBottom: 16 }}>
              <button
                className={"filter-pill" + (!requests ? " is-active" : "")}
                onClick={() => setRequests(false)}
              >
                Lịch trình
              </button>
              <button
                className={"filter-pill" + (requests ? " is-active" : "")}
                onClick={() => setRequests(true)}
              >
                Yêu cầu đã gửi ({inquiries.length})
              </button>
            </div>
            <div className="dat-cho-mini-stats">
              <div>
                <strong>{saved.length}</strong>Đã lưu
              </div>
              <div>
                <strong>{plan.days.length}</strong>Ngày đi
              </div>
              <div>
                <strong>{stops.length}</strong>Điểm dừng
              </div>
            </div>
          </div>
        </div>
        {requests ? (
          <Requests />
        ) : (
          <>
            <section className="sheet trip-library">
              {invalid && (
                <p className="inline-warning" role="alert">
                  Liên kết lịch trình không hợp lệ. <button onClick={dismiss}>Đóng</button>
                </p>
              )}
              {incoming && (
                <div className="trip-invite">
                  <h2>{incoming.name || "Bangkok"} · Lịch được chia sẻ</h2>
                  <p>
                    {incoming.start && dayLabel(incoming.start, 0) + " · "}
                    {incoming.days.length} ngày · {incoming.people} người
                  </p>
                  {incoming.days.map((day, i) => (
                    <p key={i} className="fine">
                      Ngày {i + 1} ·{" "}
                      {day.map((s) => byId(s.id)?.name || "Điểm không còn hiển thị").join(" → ") ||
                        "Tự do"}
                    </p>
                  ))}
                  <div className="row">
                    <button
                      className="primary"
                      onClick={() => {
                        create(incoming);
                        dismiss();
                      }}
                    >
                      Lưu bản sao
                    </button>
                    <button className="pill" onClick={dismiss}>
                      Bỏ qua
                    </button>
                  </div>
                </div>
              )}
              <div className="row trip-fields">
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "220px" }}>
                  <span className="fine" style={{ fontWeight: 600 }}>Chuyến của tôi ({trips.length})</span>
                  <CustomSelect
                    variant="form"
                    ariaLabel="Chọn chuyến đi"
                    value={String(index)}
                    onChange={(val) => {
                      select(Number(val));
                      setActive(0);
                    }}
                    options={trips.map((p, i) => ({
                      value: String(i),
                      label: `${i + 1}. ${p.name || "Bangkok"} · ${p.days.length} ngày`,
                    }))}
                  />
                </div>
                <label>
                  Tên chuyến đi
                  <input
                    maxLength={60}
                    value={plan.name}
                    placeholder="Bangkok"
                    onChange={(e) => setPlan({ ...plan, name: e.target.value })}
                  />
                </label>
                <button
                  className="pill"
                  onClick={() => create({ ...blank(), name: "Bangkok " + (trips.length + 1) })}
                >
                  <Plus size={15} />
                  Chuyến mới
                </button>
                <button
                  className="pill"
                  aria-label="Xóa chuyến"
                  onClick={() => {
                    if (
                      confirm(
                        "Xóa toàn bộ chuyến " + (plan.name || "Bangkok") + " trong lịch sử cá nhân?",
                      )
                    ) {
                      remove();
                      setActive(0);
                    }
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="row trip-samples">
                <span>Tạo từ lịch mẫu</span>
                {([3, 4, 5] as const).map((n) => (
                  <button key={n} className="pill" onClick={() => create(sample(n, destinations))}>
                    {n}N{n - 1}Đ
                  </button>
                ))}
                <span className="fine">Giờ và chi phí mẫu có thể chỉnh sửa.</span>
              </div>
            </section>
            <div className="planner">
              <div className="schedule">
                <section className="sheet">
                  <div className="row trip-fields">
                    <label>
                      Ngày bắt đầu
                      <input
                        type="date"
                        value={plan.start}
                        onChange={(e) => setPlan({ ...plan, start: e.target.value })}
                      />
                    </label>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "140px" }}>
                      <span className="fine" style={{ fontWeight: 600 }}>Nhóm</span>
                      <CustomSelect
                        variant="form"
                        ariaLabel="Số người trong nhóm"
                        value={String(plan.people)}
                        onChange={(val) => setPlan({ ...plan, people: Number(val) })}
                        options={Array.from({ length: 20 }, (_, i) => ({
                          value: String(i + 1),
                          label: `${i + 1} người`,
                        }))}
                      />
                    </div>
                  </div>
                  <div className="row days">
                    {plan.days.map((_, i) => (
                      <button
                        key={i}
                        className="pill"
                        aria-pressed={active === i}
                        onClick={() => setActive(i)}
                      >
                        {dayLabel(plan.start, i)}
                        {issues[i].some((x) => x.length > 0) && (
                          <span className="trip-flag" aria-label="Có cảnh báo">
                            !
                          </span>
                        )}
                      </button>
                    ))}
                    <button
                      className="pill"
                      onClick={() => {
                        setPlan({ ...plan, days: [...plan.days, []] });
                        setActive(plan.days.length);
                      }}
                    >
                      <Plus size={15} />
                      Thêm ngày
                    </button>
                  </div>
                  {suggestion && !today.some((s) => s.id === target) && (
                    <div className="choice suggested">
                      <TravelPhoto src={suggestion.photo700} alt="" />
                      <div>
                        <strong>{suggestion.name}</strong>
                        <div>
                          <button
                            onClick={() =>
                              changeDay([...today, { id: target, time: "", cost: 0, minutes: 90 }])
                            }
                          >
                            + Thêm vào {dayLabel(plan.start, active)}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  {plan.days.length > 1 && (
                    <button
                      className="fine remove-day"
                      onClick={() => {
                        if (
                          today.length &&
                          !window.confirm("Xóa ngày này và những điểm đã xếp trong ngày?")
                        )
                          return;
                        setPlan({ ...plan, days: plan.days.filter((_, i) => i !== active) });
                        setActive(Math.max(0, active - 1));
                      }}
                    >
                      Xóa ngày đang chọn
                    </button>
                  )}
                  {!today.length && !suggestion && (
                    <ViewState
                      icon="plan"
                      title="Ngày này chưa có điểm dừng"
                      action={
                        <a href="#choices" className="pill">
                          Chọn điểm đến
                        </a>
                      }
                    >
                      Chọn nơi bạn muốn ghé trước, sau đó thêm giờ và chi phí dự kiến.
                    </ViewState>
                  )}
                  {today.length >= 3 && (
                    <div className="row trip-samples">
                      <button className="pill" onClick={arrange}>
                        <Route size={15} />
                        Sắp tuyến tự động
                      </button>
                      {undo?.after === today && (
                        <button className="pill" onClick={() => changeDay(undo.before)}>
                          Hoàn tác
                        </button>
                      )}
                      <p className="fine">
                        Giữ điểm đầu, xếp theo khoảng cách đường chim bay và gán lại giờ ghé theo
                        thứ tự.
                      </p>
                    </div>
                  )}
                  {today.map((stop, i) => {
                    const place = byId(stop.id);
                    const venue = place && place.visit;
                    return (
                      <article
                        className="stop"
                        key={stop.id}
                        draggable
                        onDragStart={() => setDrag(i)}
                        onDragEnd={() => setDrag(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (drag !== null) reorder(drag, i);
                          setDrag(null);
                        }}
                      >
                        <div className="spread">
                          <strong>
                            {i + 1}.{" "}
                            {place ? (
                              <Link href={"/diem-den/" + place.slug}>{place.name}</Link>
                            ) : (
                              "Điểm không còn hiển thị"
                            )}
                          </strong>
                          <div className="order">
                            <button
                              aria-label="Di chuyển lên"
                              disabled={!i}
                              onClick={() => reorder(i, i - 1)}
                            >
                              <ChevronUp />
                            </button>
                            <button
                              aria-label="Di chuyển xuống"
                              disabled={i === today.length - 1}
                              onClick={() => reorder(i, i + 1)}
                            >
                              <ChevronDown />
                            </button>
                            <button
                              aria-label="Bỏ điểm dừng"
                              onClick={() => changeDay(today.filter((_, k) => i !== k))}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </div>
                        {place && (
                          <p className="fine">
                            {place.bestTime} · {place.durationSuggest}
                            {venue && (
                              <>
                                <br />
                                {venue.stop} · {venue.hours}
                              </>
                            )}
                          </p>
                        )}
                        <div className="row trip-fields">
                          <label>
                            Giờ ghé
                            <input
                              type="time"
                              value={stop.time}
                              onChange={(e) => patch(i, { time: e.target.value })}
                            />
                          </label>
                          <label>
                            Thời lượng (phút)
                            <PositiveInput
                              value={stop.minutes}
                              max={1440}
                              update={(minutes) => patch(i, { minutes })}
                            />
                          </label>
                          <label>
                            THB / người
                            <input
                              type="number"
                              min="0"
                              max="9999999"
                              placeholder="0"
                              value={stop.cost || ""}
                              onChange={(e) =>
                                patch(i, {
                                  cost: Math.floor(
                                    Math.min(9999999, Math.max(0, Number(e.target.value))),
                                  ),
                                })
                              }
                            />
                          </label>
                          {plan.days.length > 1 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "120px" }}>
                              <span className="fine" style={{ fontWeight: 600 }}>Xếp vào</span>
                              <CustomSelect
                                variant="form"
                                ariaLabel="Chuyển sang ngày"
                                value={String(active)}
                                onChange={(val) => move(i, Number(val))}
                                options={plan.days.map((_, k) => ({
                                  value: String(k),
                                  label: `Ngày ${k + 1}`,
                                }))}
                              />
                            </div>
                          )}
                        </div>
                        {issues[active][i].map((issue) => (
                          <p className="inline-warning" key={issue}>
                            {issue}
                          </p>
                        ))}
                      </article>
                    );
                  })}
                  {today.some(
                    (s, i) => s.time && today.slice(0, i).some((other) => other.time >= s.time),
                  ) && <p role="alert">Giờ ghé chưa theo thứ tự. Dùng mũi tên để sắp xếp.</p>}
                  {today.length > 0 && (
                    <p className="fine">
                      Giờ Bangkok · Chưa tính thời gian di chuyển.{" "}
                      {plan.start ? "" : "Chọn ngày bắt đầu để kiểm tra ngày nghỉ."} Giờ mở cửa áp
                      dụng cho điểm đại diện.
                    </p>
                  )}
                  <div className="spread budget">
                    <div>Dự chi cả chuyến · {plan.people} người</div>
                    <strong>{money(total)}</strong>
                  </div>
                  <div className="trip-costs">
                    <p className="fine">
                      ≈ {(total * plan.rate).toLocaleString("vi-VN")} VND · Riêng ngày {active + 1}{" "}
                      có {money(today.reduce((a, s) => a + s.cost * plan.people, 0))} tiền tham quan
                      và hoạt động
                    </p>
                    {plan.limit > 0 && (
                      <>
                        <progress
                          aria-label="Mức sử dụng ngân sách"
                          value={Math.min(total, plan.limit)}
                          max={plan.limit}
                        />
                        <p role="status" className={total > plan.limit ? "inline-warning" : "fine"}>
                          {total > plan.limit ? "Vượt " : "Còn "}
                          {money(Math.abs(plan.limit - total))}
                        </p>
                      </>
                    )}
                    <div className="row trip-fields">
                      {(["limit", "extra"] as const).map((k) => (
                        <label key={k}>
                          {k === "limit" ? "Ngân sách nhóm" : "Chi phí khác của nhóm"} (THB)
                          <input
                            type="number"
                            min="0"
                            max="999999999"
                            placeholder={k === "limit" ? "Chưa đặt" : "0"}
                            value={plan[k] || ""}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                [k]: Math.max(0, Math.min(999999999, Math.floor(+e.target.value))),
                              })
                            }
                          />
                        </label>
                      ))}
                      <label>
                        VND / 1 THB
                        <PositiveInput
                          key={index}
                          value={plan.rate}
                          max={100000}
                          update={(rate) => setPlan({ ...plan, rate })}
                        />
                      </label>
                    </div>
                    <p className="fine">
                      Tỷ giá mẫu 750 VND/THB. Nhập tỷ giá bạn đổi thực tế. Chi phí khác gồm khách
                      sạn, vé máy bay hoặc khoản chung.
                    </p>
                  </div>
                  <div className="row tools">
                    <button className="pill" disabled={!stops.length} onClick={share}>
                      <Link2 size={15} />
                      Chia sẻ
                    </button>
                    <button
                      className="pill"
                      disabled={!stops.length || exporting}
                      onClick={exportPdf}
                    >
                      <FileDown size={15} />
                      {exporting ? "Đang tạo…" : "Tải PDF"}
                    </button>
                    <button
                      className="pill"
                      disabled={!summary}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            "Bangkok · " + period + "\n" + summary,
                          );
                          showToast("Đã sao chép lịch trình.");
                        } catch {
                          showToast("Không thể sao chép. Hãy chọn In lịch.", "error");
                        }
                      }}
                    >
                      <Copy size={15} />
                      Sao chép
                    </button>
                    <button
                      className="pill"
                      disabled={!stops.length}
                      onClick={() => window.print()}
                    >
                      <Printer size={15} />
                      In
                    </button>
                    <button
                      className="primary"
                      onClick={() =>
                        openConsultModal("Tư vấn hành trình Bangkok", {
                          type: "itinerary",
                          period,
                          people: plan.people,
                          plan: summary,
                        })
                      }
                    >
                      <MessageCircle size={16} />
                      Gửi tư vấn
                    </button>
                  </div>
                  <p className="fine">
                    Ai có liên kết đều xem được bản sao lịch và ngân sách tại thời điểm chia sẻ.
                  </p>
                  {link && (
                    <label className="fine">
                      Sao chép liên kết này
                      <input
                        className="trip-link"
                        readOnly
                        value={link}
                        onFocus={(e) => e.target.select()}
                      />
                    </label>
                  )}
                </section>
                <section className="sheet trip-tasks">
                  <div className="spread">
                    <h2>Trước khi khởi hành</h2>
                    <strong>
                      {plan.checked.length} / {tasks.length}
                    </strong>
                  </div>
                  {tasks.map((task, i) => (
                    <label key={task}>
                      <input
                        type="checkbox"
                        checked={plan.checked.includes(i)}
                        onChange={(e) =>
                          setPlan({
                            ...plan,
                            checked: e.target.checked
                              ? [...plan.checked, i]
                              : plan.checked.filter((k) => k !== i),
                          })
                        }
                      />
                      <span>{task}</span>
                    </label>
                  ))}
                </section>
                {ordered.length > 0 && (
                  <TravelMap
                    key={active}
                    route
                    day={dayLabel(plan.start, active)}
                    places={ordered}
                  />
                )}
              </div>
              <aside className="sheet" id="choices">
                <div className="spread">
                  <h2>Thêm điểm đến</h2>
                  {saved.length > 0 && (
                    <button className="fine" onClick={() => setAll(!all)}>
                      {all ? "Đã lưu (" + saved.length + ")" : "Xem tất cả"}
                    </button>
                  )}
                </div>
                <p className="fine">
                  {dayLabel(plan.start, active)} · {today.length} điểm dừng
                </p>
                {!choices.length && <ViewState icon="explore" title="Chưa có điểm đến" />}
                {choices.map((d) => {
                  const added = today.some((s) => s.id === d.id);
                  const liked = likedIds.includes(d.id);
                  return (
                    <div className="choice" key={d.id}>
                      <TravelPhoto src={d.photo700} alt="" loading="lazy" />
                      <div>
                        <Link href={"/diem-den/" + d.slug}>{d.name}</Link>
                        <div className="row">
                          <button
                            disabled={added}
                            onClick={() => {
                              changeDay([...today, { id: d.id, time: "", cost: 0, minutes: 90 }]);
                              showToast("Đã thêm vào " + dayLabel(plan.start, active));
                            }}
                          >
                            {added ? "Đã thêm ✓" : "+ Thêm vào lịch"}
                          </button>
                          <button
                            aria-label={liked ? "Bỏ lưu" : "Lưu"}
                            aria-pressed={liked}
                            onClick={() => toggleLike(d.id)}
                          >
                            <Heart size={16} fill={liked ? "currentColor" : "none"} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <Link className="pill" href="/ban-do">
                  Khám phá bản đồ ↗
                </Link>
              </aside>
            </div>
            <div className="paper">
              {period} · {plan.people} người{"\n\n"}
              {summary}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
      <ConsultationModal />
    </>
  );
}
