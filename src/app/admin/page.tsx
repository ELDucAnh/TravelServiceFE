"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Heart,
  Inbox,
  Mail,
  Package,
  Plane,
  Plus,
  RefreshCw,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { useKrung } from "@/context/KrungContext";
import { useWorkspace } from "@/context/Workspace";
import { vietnamDay } from "@/lib/booking";
import {
  dashboardReport,
  displayDate,
  favoritePlaces,
  type Period,
} from "@/lib/dashboard";
import { REGISTRATION_STATUS_META } from "@/types/combo";
import { FLIGHT_BOOKING_STATUS_META } from "@/types/flight";
import "./dashboard.css";

const periods = { day: "Ngày", week: "Tuần", month: "Tháng" } as const;
const percent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 1,
});
type Report = ReturnType<typeof dashboardReport>;

export default function AdminDashboardPage() {
  const {
    registrations,
    flightBookings,
    contactInquiries,
    users,
    publishedCombos,
    publishedFlights,
    infoArticles,
    destinations,
    formatMoney,
  } = useComboCms();
  const { destinations: places, refreshContent } = useKrung();
  const { refresh } = useWorkspace();
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState<Period>("week");
  const [selected, setSelected] = useState("");
  const today = vietnamDay();
  const anchor = selected || today;
  const report = useMemo(
    () => dashboardReport(registrations, flightBookings, period, anchor),
    [registrations, flightBookings, period, anchor],
  );
  const {
    range,
    combos,
    flights,
    topCombos,
    total,
    value,
    confirmed,
    cancelled,
  } = report;
  const rate = (n: number) => (total ? percent.format(n / total) : "—");
  const pending = [
    {
      label: "Đăng ký combo",
      icon: Package,
      href: "/admin/dang-ky",
      count: registrations.filter((r) => r.status === "MOI").length,
    },
    {
      label: "Đơn chuyến bay",
      icon: Plane,
      href: "/admin/don-chuyen-bay",
      count: flightBookings.filter((r) => r.status === "MOI").length,
    },
    {
      label: "Liên hệ mới",
      icon: Mail,
      href: "/admin/lien-he",
      count: contactInquiries.filter((r) => r.status === "MOI").length,
    },
  ];
  const isCurrent = range.last >= today;
  async function reload() {
    setLoading(true);
    try {
      await Promise.all([refresh(), refreshContent()]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kt-dashboard">
      <header className="db-row">
        <h1>Tổng quan quản trị</h1>
        <div className="db-actions">
          <button
            type="button"
            className="db-refresh"
            disabled={loading}
            onClick={reload}
          >
            <RefreshCw size={15} />
            {loading ? "Đang tải…" : "Làm mới số liệu"}
          </button>
          <Link href="/admin/combo/moi" className="db-create">
            <Plus size={17} />
            Tạo combo
          </Link>
        </div>
      </header>

      <div className="db-row db-toolbar">
        <div role="group" aria-label="Kỳ thống kê" className="db-period">
          {(Object.keys(periods) as Period[]).map((key) => (
            <button
              key={key}
              aria-pressed={key === period}
              onClick={() => {
                setPeriod(key);
                setSelected("");
              }}
            >
              {periods[key]}
            </button>
          ))}
        </div>
        <div className="db-dates">
          {!isCurrent && (
            <button onClick={() => setSelected("")}>
              {periods[period]} này
            </button>
          )}
          <button
            aria-label="Kỳ trước"
            onClick={() => setSelected(range.previous)}
          >
            <ChevronLeft size={17} />
          </button>
          <strong aria-live="polite">
            <CalendarDays size={15} />
            {range.label}
          </strong>
          <button
            aria-label="Kỳ sau"
            disabled={isCurrent}
            onClick={() => setSelected(range.next)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="db-metrics">
        <Metric
          icon={Inbox}
          label="Tổng đơn"
          value={String(total)}
          hint={`${combos.length} combo · ${flights.length} chuyến bay`}
        />
        <Metric
          icon={Wallet}
          label="Giá trị đơn đã xác nhận"
          value={formatMoney(value)}
          hint="Ước tính theo giá lúc đặt"
          tone="blue"
        />
        <Metric
          icon={CircleCheck}
          label="Tỷ lệ xác nhận"
          value={rate(confirmed)}
          hint={`${confirmed} đơn đã xác nhận`}
          tone="green"
        />
        <Metric
          icon={CircleX}
          label="Tỷ lệ hủy"
          value={rate(cancelled)}
          hint={`${cancelled} đơn đã hủy`}
          tone="red"
        />
      </div>

      <div className="db-overview">
        <section className="admin-card db-chart">
          <div className="db-row">
            <h2>Đơn theo {period === "day" ? "giờ" : "ngày"}</h2>
            <div className="db-legend">
              <span>Combo</span>
              <span>Chuyến bay</span>
            </div>
          </div>
          {total ? (
            <OrderChart key={period + range.first} bins={range.bins} />
          ) : (
            <div className="db-empty">
              <CalendarDays size={25} />
              Chưa có đơn trong kỳ này.
            </div>
          )}
          <p>Tính theo ngày tạo đơn (giờ Việt Nam) và trạng thái hiện tại.</p>
        </section>
        <section className="admin-card db-pending">
          <h2>Chờ tiếp nhận</h2>
          <p>Đơn và liên hệ mới từ mọi thời điểm</p>
          {pending.map(({ label, href, icon: Icon, count }) => (
            <Link key={href} href={href}>
              <Icon size={17} />
              {label}
              <b>{count}</b>
              <ChevronRight size={16} />
            </Link>
          ))}
        </section>
      </div>

      <div className="db-rankings">
        <Ranking
          title="Combo được đăng ký nhiều nhất"
          icon={Package}
          description="Số đơn tạo trong kỳ, gồm cả đơn đã hủy"
          rows={topCombos}
          unit="đơn"
          empty="Chưa có đăng ký combo trong kỳ này."
        />
        <Ranking
          title="Địa điểm được yêu thích"
          icon={Heart}
          description="Lượt lưu hiện tại của khách tại các địa điểm công khai"
          rows={favoritePlaces(places)}
          unit="lượt lưu"
          empty="Chưa có địa điểm nào được lưu."
        />
      </div>

      <RecentOrders report={report} />
      <nav className="admin-card db-catalog" aria-label="Danh mục hiện tại">
        <Link href="/admin/combo">
          {publishedCombos.length} combo công khai
        </Link>
        <Link href="/admin/chuyen-bay">
          {publishedFlights.length} chuyến có lịch
        </Link>
        <Link href="/admin/diem-den">{destinations.length} điểm đến</Link>
        <Link href="/admin/thong-tin">{infoArticles.length} bài viết</Link>
        <Link href="/admin/khach-hang">
          {users.filter((u) => u.role === "CUSTOMER").length} khách hàng
        </Link>
      </nav>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  hint,
  tone = "orange",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  tone?: string;
}) {
  return (
    <section className="admin-card db-metric" data-tone={tone}>
      <h2>
        <Icon size={16} />
        {label}
      </h2>
      <strong>{value}</strong>
      <p>{hint}</p>
    </section>
  );
}

function OrderChart({ bins }: { bins: Report["range"]["bins"] }) {
  const [focus, setFocus] = useState<number | null>(null);
  const max = Math.max(...bins.map((b) => b.combos + b.flights));
  const step = Math.ceil(max / 4);
  const lines = Math.ceil(max / step);
  const ceiling = step * lines;
  const active = focus === null ? null : bins[focus];
  return (
    <div className="db-chart-area">
      <div className="db-detail" aria-live="polite">
        {active
          ? `${active.detail} · ${active.combos} combo · ${active.flights} chuyến bay`
          : "Chọn một cột để xem chi tiết"}
      </div>
      <div className="db-plot" onMouseLeave={() => setFocus(null)}>
        {Array.from({ length: lines + 1 }, (_, i) => (
          <div
            key={i}
            className="db-tick"
            style={{ bottom: (100 * i) / lines + "%" }}
          >
            <span>{i * step}</span>
          </div>
        ))}
        {bins.map((b, i) => (
          <button
            key={b.label}
            aria-label={`${b.detail}, ${b.combos} combo, ${b.flights} chuyến bay`}
            data-active={focus === i}
            onMouseEnter={() => setFocus(i)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(null)}
            onClick={() => setFocus(i)}
          >
            <span
              className="db-bar"
              style={{ height: (100 * (b.combos + b.flights)) / ceiling + "%" }}
            >
              <span style={{ flex: b.flights }} />
              <span style={{ flex: b.combos }} />
            </span>
            {(bins.length === 7 || i % (bins.length === 24 ? 3 : 5) === 0) && (
              <span className="db-label">{b.label}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function Ranking({
  title,
  description,
  rows,
  unit,
  empty,
  icon: Icon,
}: {
  title: string;
  description: string;
  unit: string;
  empty: string;
  icon: LucideIcon;
  rows: { id: string | number; name: string; count: number }[];
}) {
  return (
    <section className="admin-card db-ranking">
      <h2>
        <Icon size={17} />
        {title}
      </h2>
      <p>{description}</p>
      {rows.length === 0 ? (
        <div className="db-empty">{empty}</div>
      ) : (
        <ol>
          {rows.map((item, index) => (
            <li key={item.id}>
              <span>{index + 1}</span>
              <div>
                {item.name}
                <i
                  style={{ width: (100 * item.count) / rows[0].count + "%" }}
                />
              </div>
              <b>
                {item.count} {unit}
              </b>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function RecentOrders({ report }: { report: Report }) {
  const { formatMoney } = useComboCms();
  const [type, setType] = useState<"combos" | "flights">("combos");
  const rows = report[type].slice(0, 6);
  const isCombo = type === "combos";
  return (
    <section className="admin-table-wrap">
      <div className="db-row db-table-header">
        <h2>Đơn mới nhất trong kỳ</h2>
        <div className="db-period" role="group" aria-label="Loại đơn">
          <button onClick={() => setType("combos")} aria-pressed={isCombo}>
            Combo ({report.combos.length})
          </button>
          <button onClick={() => setType("flights")} aria-pressed={!isCombo}>
            Chuyến bay ({report.flights.length})
          </button>
        </div>
      </div>
      {!rows.length ? (
        <div className="db-empty">
          Chưa có đơn {isCombo ? "combo" : "chuyến bay"} trong kỳ này.
        </div>
      ) : (
        <div className="db-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>{isCombo ? "Combo" : "Chuyến bay"}</th>
                <th>Khởi hành</th>
                <th>Ước tính</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => {
                const combo = "comboId" in order;
                const meta = combo
                  ? REGISTRATION_STATUS_META[order.status]
                  : FLIGHT_BOOKING_STATUS_META[order.status];
                return (
                  <tr key={order.id}>
                    <td>
                      {combo ? (
                        <Link href={`/admin/dang-ky/${order.code}`}>
                          {order.code}
                        </Link>
                      ) : (
                        order.code
                      )}
                    </td>
                    <td>
                      {order.fullName}
                      <p>{order.phone}</p>
                    </td>
                    <td>
                      {combo ? (
                        formatComboTitle(order.comboTitle)
                      ) : (
                        <>
                          {order.routeLabel}
                          <p>
                            {order.airline} · {order.flightCode}
                          </p>
                        </>
                      )}
                    </td>
                    <td>
                      {displayDate(
                        combo ? order.departureDate : order.departDate,
                      )}
                    </td>
                    <td>{formatMoney(order.estimatedTotal)}</td>
                    <td>
                      <span
                        className="cms-status"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        {order.cancelRequestedAt?"Chờ duyệt hủy":meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Link
        className="db-all"
        href={isCombo ? "/admin/dang-ky" : "/admin/don-chuyen-bay"}
      >
        Quản lý tất cả đơn {isCombo ? "combo" : "chuyến bay"}{" "}
        <ArrowRight size={15} />
      </Link>
    </section>
  );
}
