"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  Copy,
  FolderOpen,
  Images,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { TravelPhoto } from "@/components/TravelPhoto";
import { imageTypes, maxImageBytes, type MediaItem } from "@/lib/media";
import "./media.css";

const endpoint = "/api/admin/media";
type Result = { items: MediaItem[]; canDelete: boolean };
type UploadProps = {
  multiple?: boolean;
  onBusy?: (busy: boolean) => void;
  onDone: (urls: string[]) => void;
};

export function UploadImages({ multiple, onBusy, onDone }: UploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  async function upload(files: File[]) {
    if (!files.length || progress) return;
    onBusy?.(true);
    setErrors([]);
    setNotice("");
    const urls: string[] = [];
    const failures: string[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setProgress(`Đang tải ${i + 1}/${files.length}`);
        if (!file.size || file.size > maxImageBytes) {
          failures.push(
            file.name + " · Chọn tệp có dung lượng từ 1 byte đến 5 MB.",
          );
          continue;
        }
        try {
          const body = new FormData();
          body.set("image", file);
          const response = await fetch(endpoint, { method: "POST", body });
          const result = await response.json();
          if (!response.ok || !result.url)
            failures.push(
              file.name + " · " + (result.error || "Không tải được ảnh."),
            );
          else urls.push(result.url);
        } catch {
          failures.push(file.name + " · Lỗi tải lên. Hãy thử lại.");
        }
      }
      if (urls.length) {
        onDone(urls);
        setNotice(`Đã tải ${urls.length} ảnh.`);
      }
      setErrors(failures);
    } finally {
      setProgress("");
      onBusy?.(false);
    }
  }
  return (
    <div className="media-upload">
      <input
        ref={input}
        hidden
        type="file"
        multiple={multiple}
        accept={imageTypes}
        disabled={!!progress}
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          void upload(files);
        }}
      />
      <button
        type="button"
        className="media-button media-upload-btn"
        disabled={!!progress}
        onClick={() => input.current?.click()}
      >
        <Upload size={15} />
        {progress || "Tải ảnh lên"}
      </button>
      {notice && <small role="status">{notice}</small>}
      {errors.length > 0 && (
        <div role="alert">
          {errors.map((e, i) => (
            <div key={i}>{e}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function Dialog({
  children,
  title,
  onClose,
}: {
  children: ReactNode;
  title: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="media-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === ref.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement)
          e.preventDefault();
      }}
    >
      <div className="media-panel">
        <header className="media-row">
          <h2>{title}</h2>
          <button
            type="button"
            aria-label="Đóng"
            className="media-icon"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function MediaPicker({
  multiple,
  onChoose,
  disabled,
}: {
  multiple?: boolean;
  onChoose: (urls: string[]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="media-button"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <FolderOpen size={16} />
        Chọn từ thư viện
      </button>
      {open && (
        <Dialog title="Chọn từ thư viện" onClose={() => setOpen(false)}>
          <MediaLibrary
            multiple={multiple}
            onChoose={(urls) => {
              onChoose(urls);
              setOpen(false);
            }}
          />
        </Dialog>
      )}
    </>
  );
}

const filters = ["Tất cả", "Đã tải lên", "Liên kết", "Chưa dùng"];
function normalized(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
}
function size(bytes: number) {
  return bytes > 1048576
    ? (bytes / 1048576).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";
}

export default function MediaLibrary({
  multiple,
  onChoose,
}: {
  multiple?: boolean;
  onChoose?: (urls: string[]) => void;
}) {
  const [data, setData] = useState<Result>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(0);
  const [limit, setLimit] = useState(24);
  const [detail, setDetail] = useState<MediaItem>();
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [removing, setRemoving] = useState(false);
  const load = useCallback(async (signal?: AbortSignal) => {
    setError("");
    setBusy(true);
    try {
      const response = await fetch(endpoint, { cache: "no-store", signal });
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      if (!signal?.aborted) setData(result);
    } catch (e) {
      if (!signal?.aborted)
        setError(e instanceof Error ? e.message : "Không tải được thư viện.");
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);
  const items = data?.items ?? [];
  const uploaded = items.filter((i) => i.path);
  const groups = [
    items,
    uploaded,
    items.filter((i) => !i.path),
    uploaded.filter((i) => !i.sources.length),
  ];
  const needle = normalized(query.trim());
  const visible = groups[filter].filter((i) =>
    normalized([i.name, i.url, ...i.sources].join(" ")).includes(needle),
  );
  function select(item: MediaItem) {
    if (!onChoose) {
      setDetail(item);
      setNote("");
      return;
    }
    if (!multiple) {
      onChoose([item.url]);
      return;
    }
    setPicked((prev) =>
      prev.includes(item.url)
        ? prev.filter((u) => u !== item.url)
        : [...prev, item.url],
    );
  }
  async function remove(item: MediaItem) {
    if (
      !item.path ||
      removing ||
      !window.confirm(
        "Xóa vĩnh viễn “" +
          item.name +
          "” khỏi kho ảnh? Liên kết ngoài CMS và biểu mẫu chưa lưu có thể bị ảnh hưởng.",
      )
    )
      return;
    setRemoving(true);
    setNote("");
    try {
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: item.path }),
      });
      if (!res.ok) {
        setNote((await res.json()).error || "Không xóa được ảnh.");
        return;
      }
      setDetail(undefined);
      await load();
    } catch {
      setNote("Không thể xác nhận việc xóa. Hãy làm mới thư viện.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="media-library">
      {!onChoose && (
        <div className="media-row">
          <div>
            <h1>Thư viện ảnh</h1>
            <p>Ảnh công khai · JPEG, PNG, WebP, AVIF · Tối đa 5 MB mỗi tệp</p>
          </div>
          <UploadImages
            multiple
            onDone={() => {
              setFilter(1);
              setLimit(24);
              setQuery("");
              void load();
            }}
          />
        </div>
      )}
      <div className="media-row media-tools">
        <div className="media-filters" role="group" aria-label="Lọc ảnh">
          {filters.map((name, idx) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === idx}
              onClick={() => {
                setFilter(idx);
                setLimit(24);
              }}
            >
              {name} {data && <span>{groups[idx].length}</span>}
            </button>
          ))}
        </div>
        <div className="media-find">
          <label>
            <Search size={16} />
            <input
              type="search"
              placeholder="Tìm tên ảnh, nơi sử dụng…"
              aria-label="Tìm ảnh"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(24);
              }}
            />
          </label>
          <button
            type="button"
            className="media-icon"
            disabled={busy}
            aria-label="Làm mới thư viện"
            onClick={() => void load()}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Đang tải thư viện…</p>}
      {!busy && data && !visible.length && (
        <div className="media-empty">
          <Images size={28} />
          {query
            ? "Không tìm thấy ảnh phù hợp."
            : filter === 1
              ? "Chưa có ảnh tải lên."
              : filter === 3
                ? "Không có ảnh tải lên nào đang để trống."
                : "Chưa có ảnh."}
        </div>
      )}
      <div className="media-grid">
        {visible.slice(0, limit).map((item) => {
          const position = picked.indexOf(item.url);
          return (
            <button
              className="media-tile"
              key={item.url}
              type="button"
              aria-pressed={multiple ? position >= 0 : undefined}
              onClick={() => select(item)}
              title={item.name}
            >
              <span className="media-preview">
                <TravelPhoto
                  sizes="(max-width: 680px) 46vw, 256px"
                  src={item.url}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                {multiple && (
                  <span className="media-mark">
                    {position >= 0 ? position + 1 : ""}
                  </span>
                )}
              </span>
              <strong>{item.name}</strong>
              <small>
                {item.path
                  ? item.bytes
                    ? size(item.bytes)
                    : "WebP"
                  : "Liên kết"}{" "}
                ·{" "}
                {item.sources.length
                  ? item.sources.length + " nơi sử dụng"
                  : "Chưa dùng"}
              </small>
            </button>
          );
        })}
      </div>
      {visible.length > limit && (
        <button
          type="button"
          className="media-button media-more"
          onClick={() => setLimit((n) => n + 24)}
        >
          Xem thêm ({visible.length - limit})
        </button>
      )}
      {multiple && onChoose && (
        <footer className="media-row">
          <span>Đã chọn {picked.length} ảnh</span>
          <button
            type="button"
            disabled={!picked.length}
            className="media-button media-upload-btn"
            onClick={() => onChoose(picked)}
          >
            <Check size={16} />
            Thêm vào album
          </button>
        </footer>
      )}
      {detail && (
        <Dialog
          title="Chi tiết ảnh"
          onClose={() => {
            if (!removing) setDetail(undefined);
          }}
        >
          <div className="media-details">
            <TravelPhoto
              sizes="(max-width: 680px) 94vw, 640px"
              src={detail.url}
              alt={detail.name}
              referrerPolicy="no-referrer"
            />
            <div>
              <h3>{detail.name}</h3>
              {detail.path ? (
                <p>
                  {detail.width && detail.height
                    ? `${detail.width} × ${detail.height} px · `
                    : ""}
                  {detail.bytes ? size(detail.bytes) + " · " : ""}
                  {detail.createdAt &&
                    new Date(detail.createdAt).toLocaleDateString("vi-VN")}
                </p>
              ) : (
                <p>Ảnh liên kết từ nội dung website</p>
              )}
              <input
                aria-label="URL công khai"
                className="form-input"
                readOnly
                value={detail.url}
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                className="media-button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(detail.url);
                    setNote("Đã sao chép liên kết.");
                  } catch {
                    setNote("Chọn đường dẫn phía trên để sao chép.");
                  }
                }}
              >
                <Copy size={14} />
                Sao chép URL
              </button>
              <h4>Nơi sử dụng</h4>
              {detail.sources.length ? (
                <ul>
                  {detail.sources.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p>Chưa gắn vào nội dung đã lưu.</p>
              )}
              {data?.canDelete && detail.path && (
                <button
                  type="button"
                  className="media-button cms-delete"
                  disabled={!!detail.sources.length || removing}
                  onClick={() => void remove(detail)}
                >
                  <Trash2 size={15} />
                  Xóa khỏi kho
                </button>
              )}
              {note && <p role="status">{note}</p>}
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}
