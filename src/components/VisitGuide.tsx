import { visits } from "@/data/visits";
import type { Destination } from "@/types/krung";
import { Clock, Ticket, ExternalLink, Bus, Utensils, MapPin } from "lucide-react";

export default function VisitGuide({ place }: { place: Destination }) {
  const visit = visits[place.slug];
  const target = (visit?.stop.split(" · ")[0] ?? place.name) + ", Bangkok, Thailand";
  const maps = "https://www.google.com/maps/";
  const find = (q: string) => maps + "search/?api=1&query=" + encodeURIComponent(q);
  const route = maps + "dir/?api=1&travelmode=transit&destination=" + encodeURIComponent(target);
  return (
    <section className="visit-guide">
      <h3 className="detail-subhead">{visit?.stop ?? "Thông tin tham quan"}</h3>
      <p>
        <Clock />
        <span>{visit?.hours ?? "Chưa cập nhật giờ mở cửa"}</span>
      </p>
      <p>
        <Ticket />
        {visit?.fare ?? "Chưa cập nhật giá vé"}
      </p>
      {visit && (
        <small>
          Giờ địa phương và vé tại điểm này có thể thay đổi.{" "}
          <a href={visit.source} target="_blank" rel="noreferrer">
            Xem nguồn <ExternalLink />
          </a>
        </small>
      )}
      <h3 className="detail-subhead">Cách di chuyển</h3>
      {visit?.transit}
      <p>
        <Bus />
        <a href={route} target="_blank" rel="noreferrer">
          Tra tuyến xe buýt, BTS và MRT từ vị trí của bạn ↗
        </a>
      </p>
      {visit && (
        <>
          <h3 className="detail-subhead">Dự trù chi phí</h3>
          <small>Ngân sách gợi ý cho một người, chưa gồm di chuyển.</small>
          {visit.budget.map(([name, min, max]) => (
            <div key={name} className="spread">
              <span>{name}</span>
              <strong>{max ? min + " – " + max + " THB" : "Miễn phí"}</strong>
            </div>
          ))}
          <p className="visit-note">{visit.note}</p>
        </>
      )}
      <h3 className="detail-subhead">Ăn uống & tham quan gần đây</h3>
      <p>
        <Utensils />
        <a
          href={find(visit ? visit.food + ", Thailand" : "restaurants near " + target)}
          target="_blank"
          rel="noreferrer"
        >
          {visit?.food ?? "Quán ăn quanh đây"} ↗
        </a>
      </p>
      <p>
        <MapPin />
        <a
          href={find(visit ? visit.sight + ", Thailand" : "attractions near " + target)}
          target="_blank"
          rel="noreferrer"
        >
          {visit?.sight ?? "Điểm tham quan quanh đây"} ↗
        </a>
      </p>
    </section>
  );
}
