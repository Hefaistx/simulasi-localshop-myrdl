import { formatDeliveryWindow } from '../lib/format';

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
} as const;

export function DeliveryWindowChip({
  start,
  end,
  size = 'sm',
}: {
  start: string;
  end: string;
  size?: keyof typeof SIZE_CLASSES;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#D7F0FA] font-semibold text-[#3EB9EF] ${SIZE_CLASSES[size]}`}
    >
      <span aria-hidden="true">🕒</span>
      {formatDeliveryWindow(start, end)}
    </span>
  );
}
