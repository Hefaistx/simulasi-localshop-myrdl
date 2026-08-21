import { PAYMENT_STATUS_LABELS } from '../lib/statusFlow';
import { PAYMENT_STATUS_COLORS } from '../lib/colors';
import { PaymentStatus } from '../lib/types';

const ICONS: Record<PaymentStatus, string> = {
  paid: '✓',
  pending: '⏳',
  expired: '⚠',
  refunded: '↩',
  partially_refunded: '↩',
};

export function PaymentStatusChip({ status }: { status: PaymentStatus }) {
  const color = PAYMENT_STATUS_COLORS[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{ color: color.text, backgroundColor: color.bg }}
    >
      {ICONS[status]} {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}
