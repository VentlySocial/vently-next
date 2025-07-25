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
    <div className="relative inline-block w-[100px] h-[100px]">
      <QrCode data={data} />
      {voided && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <span className="text-red-800 font-bold text-2xl tracking-widest select-none text-center">VOID</span>
        </div>
      )}
      {checkedIn && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <span className="text-green-800 font-bold text-xl tracking-widest select-none text-center">CHECKED IN</span>
        </div>
      )}
    </div>
  );
}
