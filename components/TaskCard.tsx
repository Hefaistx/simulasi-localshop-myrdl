import Link from 'next/link';
import { LocalShopTask } from '../lib/types';
import { calculateItemsTotal, formatItemPreview, formatRupiah } from '../lib/format';
import { getDisplayStatus } from '../lib/statusFlow';
import { DeliveryWindowChip } from './DeliveryWindowChip';
import { PaymentStatusChip } from './PaymentStatusChip';
import { StatusChip } from './StatusChip';

export function TaskCard({
  task,
  showStoreName = true,
  showDeliveryWindow = true,
}: {
  task: LocalShopTask;
  showStoreName?: boolean;
  showDeliveryWindow?: boolean;
}) {
  const href = task.role === 'runner' ? `/jastip/${task.id}` : `/etalase/${task.id}`;

  return (
    <Link
      href={href}
      className="mb-3 block rounded-2xl border border-[#EEF1F5] bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
          <PaymentStatusChip status={task.paymentStatus} />
        </div>
        <StatusChip status={getDisplayStatus(task)} />
      </div>
      {showStoreName && <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>}
      <p className="mt-1 text-xs text-[#6E6E6E]">
        {task.propertyName} · Kamar {task.roomNumber}
      </p>
      {showDeliveryWindow && task.deliveryWindow && (
        <div className="mt-1.5">
          <DeliveryWindowChip start={task.deliveryWindow.start} end={task.deliveryWindow.end} />
        </div>
      )}
      <p className="mt-2 text-xs text-[#6E6E6E]">{formatItemPreview(task.items)}</p>
      <p className="mt-1 text-right text-xs font-semibold text-[#333333]">
        {formatRupiah(calculateItemsTotal(task.items))}
      </p>
    </Link>
  );
}
