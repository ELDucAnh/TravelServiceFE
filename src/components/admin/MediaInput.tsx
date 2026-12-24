"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, X, Plus } from "lucide-react";
import { TravelPhoto } from "@/components/TravelPhoto";
import { imageUrl } from "@/lib/media";
import { MediaPicker, UploadImages } from "./MediaLibrary";

type Props<T> = {
  value: T;
  onChange: (value: T) => void;
  onBusy: (busy: boolean) => void;
};

export default function MediaInput({ value, onChange, onBusy }: Props<string>) {
  const [busy, setBusy] = useState(false);
  const valid = !value.trim() || imageUrl(value.trim());
  return (
    <div className="media-field">
      <div className="media-row">
        {value && valid && (
          <TravelPhoto
            src={value}
            alt="Ảnh xem trước"
            referrerPolicy="no-referrer"
          />
        )}
        <input
          className="form-input"
          aria-label="Đường dẫn ảnh"
          value={value}
          disabled={busy}
          placeholder="https://…"
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!valid}
          ref={(el) => {
            el?.setCustomValidity(
              valid ? "" : "Nhập URL HTTPS hoặc chọn ảnh từ thư viện.",
            );
          }}
        />
      </div>
      <div className="media-actions">
        <UploadImages
          onBusy={(b) => {
            setBusy(b);
            onBusy(b);
          }}
          onDone={(urls) => onChange(urls[0])}
        />
        <MediaPicker disabled={busy} onChoose={(urls) => onChange(urls[0])} />
      </div>
      <small>Ảnh công khai · tối đa 5 MB</small>
    </div>
  );
}

export function GalleryInput({
  value,
  onChange,
  onBusy,
  onCover,
}: Props<string[]> & { onCover: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState("");
  const [error, setError] = useState("");
  function append(urls: string[]) {
    const unique = Array.from(new Set([...value, ...urls]));
    if (unique.length > 100) {
      setError(
        "Tối đa 100 ảnh mỗi album. Ảnh đã tải lên vẫn có trong thư viện.",
      );
      return;
    }
    setError("");
    onChange(unique);
  }
  function move(i: number, j: number) {
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  return (
    <div className="media-field">
      <div className="media-actions">
        <UploadImages
          multiple
          onBusy={(b) => {
            setBusy(b);
            onBusy(b);
          }}
          onDone={append}
        />
        <MediaPicker disabled={busy} multiple onChoose={append} />
      </div>
      <small>
        Chọn nhiều ảnh cùng lúc. Gỡ khỏi album vẫn giữ tệp trong thư viện.
      </small>
      <div className="media-album">
        {value.map((url, i) => (
          <div key={url}>
            <TravelPhoto
              src={url}
              alt={`Ảnh ${i + 1}`}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="media-actions">
              <button
                type="button"
                disabled={busy || !i}
                onClick={() => move(i, i - 1)}
                aria-label={`Dời ảnh ${i + 1} sang trái`}
              >
                <ArrowLeft size={15} />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onCover(url)}
              >
                Làm bìa
              </button>
              <button
                type="button"
                disabled={busy || i === value.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label={`Dời ảnh ${i + 1} sang phải`}
              >
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                disabled={busy}
                className="cms-delete"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                aria-label={`Gỡ ảnh ${i + 1}`}
              >
                <X size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <details>
        <summary>Thêm bằng URL</summary>
        <textarea
          className="form-input"
          rows={3}
          value={links}
          placeholder="Mỗi dòng một URL"
          onChange={(e) => setLinks(e.target.value)}
        />
        <button
          className="media-button"
          disabled={busy || !links.trim()}
          type="button"
          onClick={() => {
            const urls = links
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);
            if (!urls.every(imageUrl)) {
              setError(
                "Kiểm tra lại đường dẫn ảnh. Dùng URL HTTPS hoặc đường dẫn nội bộ.",
              );
              return;
            }
            append(urls);
            setLinks("");
          }}
        >
          <Plus size={14} />
          Thêm liên kết
        </button>
      </details>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
