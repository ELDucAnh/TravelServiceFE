"use client";

import { useState } from "react";
import { useContent, useEditor } from "@/context/ContentContext";
import MediaInput from "@/components/admin/MediaInput";
import CustomSelect from "@/components/CustomSelect";
import { directory, type DirectoryKey } from "@/lib/cms/directory";

type Tab = Exclude<DirectoryKey, "airports"> | "origins" | "destinations";
type Row = Record<string, string | string[] | boolean | undefined>;
const tabs: Record<Tab, string> = {
  baggage: "Hành lý",
  visa: "Visa",
  policies: "Chính sách",
  testimonials: "Cảm nhận",
  origins: "Sân bay đi",
  destinations: "Sân bay đến",
};
const airport = {
  code: "Mã IATA",
  airportName: "Tên sân bay",
  city: "Thành phố",
  country: "Quốc gia",
  destinationId: "Điểm đến liên kết",
};
const fields: Record<Tab, Record<string, string>> = {
  baggage: {
    airline: "Hãng hàng không",
    airlineCode: "Mã hãng",
    color: "Màu nhận diện",
    carryOn: "Xách tay",
    checkedEconomy: "Ký gửi phổ thông",
    checkedBusiness: "Ký gửi thương gia",
    checkInOnline: "Check-in trực tuyến",
    counterCloseBefore: "Giờ đóng quầy",
    specialNotes: "Ghi chú",
  },
  visa: {
    country: "Quốc gia",
    cities: "Thành phố",
    slug: "Đường dẫn ngắn",
    visaRequired: "Cần visa",
    visaSummary: "Tóm tắt",
    maxStay: "Thời gian lưu trú",
    processingTime: "Thời gian xét duyệt",
    passportValidity: "Hạn hộ chiếu",
    feeEstimate: "Lệ phí dự kiến",
    documents: "Hồ sơ",
    entryNotes: "Lưu ý nhập cảnh",
  },
  policies: {
    code: "Mã chính sách",
    title: "Tiêu đề",
    summary: "Tóm tắt",
    highlights: "Điểm chính",
    details: "Chi tiết",
  },
  testimonials: {
    name: "Tên khách",
    trip: "Chuyến đi",
    quote: "Cảm nhận",
    avatar: "Ảnh đại diện",
  },
  origins: airport,
  destinations: airport,
};
const listFields = ["documents", "highlights", "details"];
function title(row: Row) {
  return String(
    row.airline ||
      (row.cities && row.country) ||
      row.title ||
      row.name ||
      [row.code, row.airportName].join(" · "),
  );
}

export default function Directory() {
  const content = useContent();
  const editor = useEditor();
  const [tab, setTab] = useState<Tab>("baggage");
  const [draft, setDraft] = useState<{
    index: number;
    row: Row;
    version: string;
  }>();
  const [avatar, setAvatar] = useState("");
  const [upload, setUpload] = useState(false);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const isAirport = tab === "origins" || tab === "destinations";
  const key: DirectoryKey = isAirport ? "airports" : tab;
  const version = content.settingVersions[key];
  const rows = (isAirport
    ? content.airports[tab]
    : content[tab]) as unknown as Row[];
  const busy = editor.busy || upload;
  const stale = draft && draft.version !== version;

  function edit(index: number) {
    const row = rows[index] ?? {};
    setMessage("");
    setAvatar(String(row.avatar ?? ""));
    setDraft({ index, row, version });
  }
  async function save(next: Row[]) {
    if (busy || stale || !version) return;
    const value = isAirport ? { ...content.airports, [tab]: next } : next;
    const parsed = directory[key].safeParse(value);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = String(issue.path.at(-1));
      setMessage(
        issue.code === "custom" && issue.path.length <= 1
          ? issue.message
          : "Kiểm tra lại " +
              (fields[tab][field] ?? "nội dung") +
              " và độ dài các trường.",
      );
      return;
    }
    setMessage("");
    if (await editor.settings(key, version, parsed.data)) {
      setDraft(undefined);
      setQuery("");
    }
  }
  function move(index: number, delta: number) {
    const next = rows.slice();
    next.splice(index + delta, 0, ...next.splice(index, 1));
    void save(next);
  }
  return (
    <section className="cms-panel">
      <div className="cms-heading">
        <h1 className="section-title">Danh mục nội dung</h1>
        <a
          href={
            isAirport
              ? "/combo"
              : tab === "testimonials"
                ? "/"
                : "/thong-tin"
          }
          target="_blank"
          rel="noreferrer"
        >
          Xem trang khách ↗
        </a>
      </div>
      <div className="cms-actions">
        {(Object.keys(tabs) as Tab[]).map((t) => (
          <button
            key={t}
            className={t === tab ? "cms-status live" : "cms-status"}
            aria-pressed={tab === t}
            disabled={busy || !!draft}
            onClick={() => {
              setTab(t);
              setQuery("");
              setMessage("");
            }}
          >
            {tabs[t]}
          </button>
        ))}
      </div>
      {!version && (
        <p role="alert">
          Chưa tải được danh mục. Kiểm tra dữ liệu mẫu và tải lại trang.
        </p>
      )}
      {message && <p role="alert">{message}</p>}
      {draft ? (
        <form
          className="admin-card cms-form"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const row: Row = { ...draft.row };
            if (!isAirport && tab !== "testimonials" && !row.id)
              row.id = crypto.randomUUID();
            for (const name of Object.keys(fields[tab])) {
              const value = String(data.get(name) ?? "").trim();
              if (name === "destinationId" && !value) {
                delete row[name];
                continue;
              }
              row[name] =
                name === "avatar"
                  ? avatar
                  : name === "visaRequired"
                    ? data.has(name)
                    : listFields.includes(name)
                      ? value
                          .split("\n")
                          .map((v) => v.trim())
                          .filter(Boolean)
                      : ["airlineCode", "code"].includes(name)
                        ? value.toUpperCase()
                        : value;
            }
            const next = rows.slice();
            next[draft.index] = row;
            void save(next);
          }}
        >
          <h2>
            {draft.index < rows.length ? "Chỉnh sửa" : "Thêm mới"} · {tabs[tab]}
          </h2>
          <div className="cms-grid">
            {Object.entries(fields[tab]).map(([name, label]) => {
              const value = draft.row[name];
              if (name === "avatar")
                return (
                  <div key={name}>
                    {label}
                    <MediaInput
                      value={avatar}
                      onChange={setAvatar}
                      onBusy={setUpload}
                    />
                  </div>
                );
              if (name === "visaRequired")
                return (
                  <label key={name}>
                    <input
                      name={name}
                      type="checkbox"
                      defaultChecked={!!value}
                    />{" "}
                    {label}
                  </label>
                );
              if (name === "destinationId")
                return (
                  <div key={name}>
                    <span style={{ display: "block", marginBottom: "6px" }}>{label}</span>
                    <CustomSelect
                      variant="form"
                      name={name}
                      ariaLabel={label}
                      defaultValue={String(value ?? "")}
                      options={[
                        { value: "", label: "Không liên kết" },
                        ...content.destinations.map((d) => ({ value: d.id, label: d.name })),
                      ]}
                    />
                  </div>
                );
              const multi = listFields.includes(name);
              return (
                <label key={name}>
                  {label}
                  {multi ? " (mỗi dòng một mục)" : ""}
                  {multi ||
                  [
                    "specialNotes",
                    "entryNotes",
                    "quote",
                    "summary",
                    "visaSummary",
                  ].includes(name) ? (
                    <textarea
                      className="form-input"
                      name={name}
                      required={name !== "specialNotes"}
                      defaultValue={
                        Array.isArray(value)
                          ? value.join("\n")
                          : String(value ?? "")
                      }
                    />
                  ) : (
                    <input
                      className="form-input"
                      name={name}
                      required
                      type={name === "color" ? "color" : "text"}
                      defaultValue={String(
                        value ?? (name === "color" ? "#0c4a6e" : ""),
                      )}
                      pattern={
                        name === "slug"
                          ? "[a-z0-9]+(-[a-z0-9]+)*"
                          : name === "code" && isAirport
                            ? "[A-Za-z]{3}"
                            : undefined
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
          {stale && (
            <p role="alert">
              Danh mục đã thay đổi. Hãy sao chép nội dung rồi hủy để mở lại.
            </p>
          )}
          <div className="cms-actions">
            <button className="btn-primary" disabled={busy || stale}>
              Lưu thay đổi
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setDraft(undefined);
                setMessage("");
              }}
            >
              Hủy
            </button>
          </div>
        </form>
      ) : (
        <div className="admin-card cms-form">
          <div className="cms-heading">
            <h2>
              {tabs[tab]} ({rows.length})
            </h2>
            <div className="cms-actions">
              <button
                className="btn-primary"
                disabled={busy || !version}
                onClick={() => edit(rows.length)}
              >
                Thêm mới
              </button>
            </div>
          </div>
          <input
            type="search"
            className="form-input"
            placeholder="Tìm trong danh mục"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <p>
            Thay đổi được hiển thị ngay sau khi lưu. Dùng mũi tên để đổi thứ tự.
          </p>
          {rows.map(
            (row, i) =>
              Object.values(row)
                .join(" ")
                .toLowerCase()
                .includes(query.trim().toLowerCase()) && (
                <div className="cms-faq" key={i}>
                  <div>
                    <strong>{title(row)}</strong>
                    <p>
                      {row.airlineCode || row.cities || row.code || row.trip}
                    </p>
                  </div>
                  <div className="cms-actions">
                    <button
                      aria-label={"Đưa lên " + title(row)}
                      disabled={busy || !i || !!query}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      aria-label={"Đưa xuống " + title(row)}
                      disabled={busy || i === rows.length - 1 || !!query}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                    <button disabled={busy} onClick={() => edit(i)}>
                      Sửa
                    </button>
                    <button
                      className="cms-delete"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Xóa “" + title(row) + "” khỏi danh mục?",
                          )
                        )
                          void save(rows.filter((_, j) => i !== j));
                      }}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ),
          )}
          {!rows.length && <p>Chưa có nội dung.</p>}
        </div>
      )}
    </section>
  );
}
