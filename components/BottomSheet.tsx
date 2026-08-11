'use client';

export function BottomSheet({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[375px] rounded-t-3xl bg-white p-5"
        onClick={e => e.stopPropagation()}
      >
        <p className="mb-3 text-sm font-semibold text-[#333333]">{title}</p>
        <div className="flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}
