import Link from 'next/link';
import { LocalShopTask } from '../lib/types';
import { StatusChip } from './StatusChip';

function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function TaskCard({ task }: { task: LocalShopTask }) {
  const href = task.role === 'runner' ? `/jastip/${task.id}` : `/etalase/${task.id}`;

  return (
    <Link
      href={href}
      className="mb-3 block rounded-2xl border border-[#EEF1F5] bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
        <StatusChip status={task.status} />
      </div>
      <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>
      <p className="mt-1 text-xs text-[#6E6E6E]">
        {task.propertyName} · Kamar {task.roomNumber}
      </p>
      <div className="mt-3 flex items-center justify-between text-xs text-[#6E6E6E]">
        <span>{task.itemCount} item</span>
        <span className="font-semibold text-[#333333]">{formatRupiah(task.totalAmount)}</span>
      </div>
    </Link>
  );
}
