"use client";

import dynamic from "next/dynamic";
import { useComboCms } from "@/context/ComboCmsContext";

function Loading() {
  return <div className="toast-pill" role="status">Đang mở biểu mẫu đặt chỗ…</div>;
}

const RegistrationModal = dynamic(() => import("./RegistrationModal"), { loading: Loading });
const FlightBookingModal = dynamic(() => import("./FlightBookingModal"), { loading: Loading });

export default function BookingDialogs() {
  const { regModalCombo, flightModalItem } = useComboCms();
  return (
    <>
      {regModalCombo && <RegistrationModal />}
      {flightModalItem && <FlightBookingModal />}
    </>
  );
}
