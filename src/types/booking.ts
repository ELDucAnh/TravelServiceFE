export interface BookingProgress {
  cancelRequestedAt: string | null;
  history: {
    at: string;
    event: "STATUS" | "ISSUED" | "CANCEL_REQUEST" | "CANCEL_DECLINED";
    status: "PENDING" | "CONTACTED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  }[];
}
