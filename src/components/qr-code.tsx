"use client"

import { useQRCode } from 'next-qrcode';

export default function QrCode({
  data,
  width = 100,
}: {
  data: string;
  width?: number;
}) {
  const { Canvas } = useQRCode();
  return (
    <Canvas
      text={data}
      options={{
        width,
        errorCorrectionLevel: 'M',
        margin: 3,
        color: { dark: '#000000', light: '#ffffff' },
        scale: 4,
      }}
    />
  );
}
