import { DisplayStatus, STATUS_LABELS } from '../lib/statusFlow';
import { STATUS_COLORS } from '../lib/colors';

export function StatusChip({ status }: { status: DisplayStatus }) {
  const color = STATUS_COLORS[status];
  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
      style={{ color: color.text, backgroundColor: color.bg }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
