"use client"

import QrCode from "./qr-code";

export default function TicketQrCode({
  data,
  voided,
  checkedIn
}: {
  data: string;
  voided: boolean;
  checkedIn: boolean;
}) {
  return (
    <div className="relative inline-block w-[200px] h-[200px]">
      <QrCode data={data} />
      {voided && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <span className="text-red-600 font-bold text-2xl tracking-widest select-none">VOID</span>
        </div>
      )}
      {checkedIn && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <span className="text-green-600 font-bold text-2xl tracking-widest select-none">CHECKED IN</span>
        </div>
      )}
    </div>
  );
}
