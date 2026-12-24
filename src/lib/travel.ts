import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { sessionConfig } from "@/lib/supabase/session";
import type { Database, Json } from "@/types/database";
import type { TravelInquiry } from "@/types/krung";
import type { ComboRegistration, AppNotification } from "@/types/combo";
import type { FlightBooking } from "@/types/flight";
import type { ContactInquiry } from "@/types/info";

type Tables = Database["public"]["Tables"];
type Inquiry = Tables["inquiries"]["Row"];
type Booking = Tables["bookings"]["Row"] & {
  history?: ComboRegistration["history"];
};
type Inbox = {
  bookings: Booking[];
  inquiries: Inquiry[];
  notifications: Tables["notifications"]["Row"][];
};
type Personal = {
  favorites: {
    place: number | null;
    combo: string | null;
    flight: string | null;
  }[];
  scores: Record<number, number>;
  recent: string[];
  receipts: Inquiry[];
};

export async function travel<T>(
  op: string,
  value: unknown = {},
  write = false,
): Promise<T> {
  const jar = await cookies();
  let token = jar.get("krung-visitor")?.value;
  if (!token || !/^[a-f0-9-]{36}$/.test(token)) {
    token = crypto.randomUUID();
    if (write)
      jar.set("krung-visitor", token, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: sessionConfig().cookieOptions.secure,
        maxAge: 31536000,
      });
  }
  const client = await createClient();
  const { data, error } = await client.rpc("travel", {
    op,
    token,
    p: value as Json,
  });
  if (error) throw new Error(error.message);
  return data as T;
}

export function receipt(i: Inquiry) {
  return {
    id: i.id,
    title: i.topic,
    type: i.type as TravelInquiry["type"],
    createdAt: i.created_at,
    status: (i.status === "REPLIED"
      ? "Đã phản hồi"
      : i.status === "ARCHIVED"
        ? "Đã lưu trữ"
        : "Mới tiếp nhận") as TravelInquiry["status"],
  };
}

export function inquiry(i: Inquiry): TravelInquiry {
  return {
    ...receipt(i),
    subtitle: i.subtitle ?? "",
    visitorName: i.full_name,
    visitorPhone: i.phone,
    visitorEmail: i.email ?? "",
    note: i.message,
    groupSize: i.group_size ?? 2,
    travelPeriod: i.travel_period ?? "",
  };
}

export function contact(i: Inquiry): ContactInquiry {
  return {
    id: i.id,
    code: "LH-" + i.id.slice(0, 8).toUpperCase(),
    userId: i.user_id,
    fullName: i.full_name,
    email: i.email ?? "",
    phone: i.phone,
    topic: i.topic,
    message: i.message,
    adminReply: i.admin_reply ?? "",
    status:
      i.status === "PENDING"
        ? "MOI"
        : i.status === "IN_PROGRESS"
          ? "DANG_XU_LY"
          : "DA_PHAN_HOI",
    createdAt: i.created_at,
    updatedAt: i.updated_at,
  };
}

export function booking(b: Booking) {
  const status = (
    {
      PENDING: "MOI",
      CONTACTED: "DA_LIEN_HE",
      CANCELLED: "HUY",
      COMPLETED: "HOAN_THANH",
      CONFIRMED: b.ticket_issued ? "DA_XUAT_VE" : "DA_XAC_NHAN",
    } as const
  )[b.status];
  return {
    cancelRequestedAt: b.cancel_requested_at ?? null,
    history: b.history ?? [],
    ...(b.options as object),
    ...(b.product_snapshot as object),
    id: b.id,
    userId: b.user_id,
    code: b.code,
    fullName: b.full_name,
    phone: b.phone,
    email: b.email,
    adults: b.adults,
    children: b.children,
    infants: b.infants,
    estimatedTotal: b.estimated_total,
    note: b.note ?? "",
    adminNote: b.customer_message ?? "",
    status,
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    ...(b.flight_schedule_id && {
      pnr: b.pnr ?? "",
      cabinClass: b.cabin_class,
      returnDate: b.return_date ?? undefined,
    }),
  } as ComboRegistration | FlightBooking;
}

export async function workspace(admin: boolean) {
  const [own, inbox] = await Promise.all([
    travel<Personal>("personal"),
    travel<Inbox>("workspace", { admin }),
  ]);
  const notifications: AppNotification[] = inbox.notifications.map((n) => ({
    id: n.id,
    userId: n.kind === "registration" ? "admin" : n.user_id,
    title: n.title,
    message: n.message,
    kind: n.kind as AppNotification["kind"],
    href: n.href ?? "/",
    createdAt: n.created_at,
    read: !!n.read_at,
  }));
  return {
    registrations: inbox.bookings
      .filter((b) => b.combo_departure_id)
      .map(booking) as ComboRegistration[],
    flightBookings: inbox.bookings
      .filter((b) => b.flight_schedule_id)
      .map(booking) as FlightBooking[],
    contactInquiries: inbox.inquiries.map(contact),
    notifications,
    recent: own.recent,
    scores: own.scores,
    receipts: own.receipts.map(receipt),
    savedComboIds: own.favorites.flatMap((f) => f.combo ?? []),
    savedFlightIds: own.favorites.flatMap((f) => f.flight ?? []),
    likedIds: own.favorites.flatMap((f) => f.place ?? []),
  };
}
export type Workspace = Awaited<ReturnType<typeof workspace>>;
export type { Booking, Inquiry };
