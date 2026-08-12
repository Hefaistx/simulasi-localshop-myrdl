export function AccessWarningBanner() {
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-[#FBECEC] px-4 py-3 text-xs font-medium text-[#E66E71]">
      <span aria-hidden>⚠️</span>
      <span>Menu yang tersedia disesuaikan dengan hak akses akun anda</span>
    </div>
  );
}
