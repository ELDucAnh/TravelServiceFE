"use client";

import React from "react";
import Link from "next/link";
import { useComboCms } from "@/context/ComboCmsContext";

export default function NotificationsPage() {
  const { myNotifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useComboCms();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="admin-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "30px" }}>
            Thông Báo ({unreadCount} chưa đọc)
          </h1>
          <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "4px" }}>
            Cập nhật trạng thái đơn đăng ký và ưu đãi combo Châu Á mới nhất.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="see-all-btn clickable"
            onClick={() => markAllNotificationsRead("customer")}
          >
            Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {myNotifications.map((n) => (
          <Link
            key={n.id}
            href={n.href}
            className={`notif-item clickable${!n.read ? " is-unread" : ""}`}
            style={{ padding: "16px 18px" }}
            onClick={() => markNotificationRead(n.id)}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
              <strong style={{ fontSize: "15px" }}>{n.title}</strong>
              <span style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                {new Date(n.createdAt).toLocaleString("vi-VN")}
              </span>
            </div>
            <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px" }}>{n.message}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
