'use client';
import { useState } from 'react';

export function UploadMock({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [uploaded, setUploaded] = useState(false);

  const handleUpload = () => {
    setUploaded(true);
    onUploaded('mock://bukti-foto.jpg');
  };

  if (uploaded) {
    return <p className="mb-3 text-xs text-[#12A774]">Foto bukti terlampir (mock).</p>;
  }

  return (
    <button
      type="button"
      onClick={handleUpload}
      className="mb-3 w-full rounded-xl border border-dashed border-[#9AAEBB] py-3 text-xs text-[#6E6E6E]"
    >
      Tap untuk simulasikan upload foto
    </button>
  );
}
