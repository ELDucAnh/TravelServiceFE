"use client";
import { useState, useEffect } from "react";
import { useKrung } from "@/context/KrungContext";
import { PhotoViewer } from "./PhotoViewer";

type Item = {
  id: string;
  mine: number;
  comment: string;
  score: number;
  hasPhoto: number;
  updated: string;
};

export default function VisitorReviews({ id }: { id: number }) {
  const { scores, showToast, syncScore } = useKrung();
  const score = scores[id];
  const url = "/api/destinations/" + id + "/reviews";
  const [items, setItems] = useState<Item[]>([]);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [revision, reload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const own = items.find((i) => i.mine);
  useEffect(() => {
    const ac = new AbortController();
    setFailed(false);
    fetch(url, { signal: ac.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!ac.signal.aborted) {
          setItems(data.items);
          syncScore(id, data.score);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) setFailed(true);
      });
    return () => ac.abort();
  }, [url, revision, score, id, syncScore]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, { method: "POST", body: data });
      if (!res.ok) {
        setError((await res.json()).error);
        return;
      }
      form.reset();
      reload((n) => n + 1);
      showToast("Đã đăng đánh giá của bạn.");
    } catch {
      setError("Chưa gửi được. Kiểm tra kết nối và thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="visitor-reviews">
      <h3 className="detail-subhead">Chia sẻ từ du khách</h3>
      {failed ? (
        <button className="pill" onClick={() => reload((n) => n + 1)}>
          Tải lại đánh giá
        </button>
      ) : !loaded ? (
        <div className="skeleton skeleton-line" />
      ) : !items.length ? (
        <p className="fine">Chưa có nhận xét. Hãy chia sẻ trải nghiệm của bạn.</p>
      ) : null}
      {score && loaded ? (
        <form key={own?.updated ?? "new"} onSubmit={submit}>
          <textarea
            name="comment"
            aria-label="Nhận xét"
            className="form-input"
            required
            rows={3}
            maxLength={1000}
            defaultValue={own?.comment}
            placeholder="Bạn thích điều gì ở nơi này?"
          />
          <label className="fine">
            Ảnh bạn tự chụp · JPG, PNG hoặc WebP, tối đa 5 MB
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" />
          </label>
          {!!own?.hasPhoto && (
            <label>
              <input type="checkbox" name="remove" /> Bỏ ảnh cũ
            </label>
          )}
          <p className="fine">
            Nhận xét và ảnh sẽ hiển thị công khai. Chỉ đăng ảnh bạn có quyền chia sẻ.
          </p>
          {error && (
            <p role="alert" className="inline-warning">
              {error}
            </p>
          )}
          <button className="pill" disabled={busy}>
            {busy ? "Đang gửi…" : own ? "Cập nhật đánh giá" : "Đăng đánh giá"}
          </button>
        </form>
      ) : (
        <p className="fine">Chọn số sao phía trên để viết nhận xét và đính kèm ảnh.</p>
      )}
      {items.map((i) => (
        <article key={i.id}>
          <strong>
            {i.mine ? "Bạn" : "Du khách"} · {i.mine && score ? score : i.score} ★
          </strong>{" "}
          · {new Date(i.updated).toLocaleDateString("vi-VN")}
          <p>{i.comment}</p>
          {!!i.hasPhoto && (
            <PhotoViewer
              thumbnail
              images={[
                {
                  url: url + "?photo=" + i.id + "&v=" + encodeURIComponent(i.updated),
                  alt: "Ảnh do du khách chia sẻ",
                },
              ]}
            />
          )}
        </article>
      ))}
    </section>
  );
}
