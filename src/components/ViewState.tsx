import type { ReactNode } from "react";
import { Compass, Heart, MapPinned, SearchX, CalendarDays, Mail, CircleAlert } from "lucide-react";

const icons = {
  explore: Compass,
  favorites: Heart,
  map: MapPinned,
  search: SearchX,
  plan: CalendarDays,
  requests: Mail,
  error: CircleAlert,
};

export function ViewState({
  icon,
  title,
  children,
  action,
}: {
  icon: keyof typeof icons;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const Icon = icons[icon];
  return (
    <div className="view-state" role={icon === "error" ? "alert" : "status"}>
      <span className="state-icon">
        <Icon size={24} aria-hidden />
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <main className="dat-cho-main page-skeleton" role="status" aria-label="Đang tải nội dung">
      <div className="skeleton skeleton-heading" />
      <div className="planner">
        <div className="skeleton skeleton-panel" />
        <div className="sheet">
          <div className="skeleton skeleton-heading" />
          {[0, 1, 2].map((i) => (
            <div className="skeleton skeleton-line" key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
