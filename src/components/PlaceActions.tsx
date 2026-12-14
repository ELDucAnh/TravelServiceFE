"use client";
import VisitorReviews from "./VisitorReviews";
import { useState } from "react";
import Link from "next/link";
import { Star, CalendarPlus, Navigation } from "lucide-react";
import type { Destination } from "@/types/krung";
import { useKrung } from "@/context/KrungContext";
import { directions } from "@/lib/places";

export default function PlaceActions({ place: d }: { place: Destination }) {
  const { scores, markRated, closeDetail } = useKrung();
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  return (
    <div className="place-actions">
      <div className="row">
        <Link href={"/hanh-trinh?them=" + d.id} className="primary" onClick={() => closeDetail()}>
          <CalendarPlus size={18} />
          Thêm vào lịch
        </Link>
        {d.point && (
          <a href={directions(d.point)} target="_blank" rel="noreferrer" className="pill">
            <Navigation size={15} />
            Chỉ đường
          </a>
        )}
      </div>
      {d.point && <p className="fine">Mốc bắt đầu tham khảo · {d.point.label}</p>}
      <div className="voting rating-row">
        <div className="rating-left">
          <div className="rating-score-line">
            <span className="rating-score">{d.rating}</span>
            <span className="rating-reviews">
              ({d.reviewsCount} bình chọn · {d.likesCount} lượt lưu)
            </span>
          </div>
          <p className="fine">
            {scores[d.id]
              ? "Bạn đã chấm " + scores[d.id] + " sao · Chọn để đổi"
              : "Bạn chấm mấy sao?"}
          </p>
        </div>
        <div role="group" aria-label="Đánh giá điểm đến" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              disabled={busy}
              aria-label={n + " sao"}
              aria-pressed={scores[d.id] === n}
              onMouseEnter={() => setHover(n)}
              onClick={async () => {
                setBusy(true);
                await markRated(d.id, n);
                setBusy(false);
                setHover(0);
              }}
            >
              <Star size={23} fill={(hover || scores[d.id]) >= n ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
      </div>
      <VisitorReviews key={d.id} id={d.id}/>
    </div>
  );
}
