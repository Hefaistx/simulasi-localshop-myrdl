'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '../store/TaskProvider';
import { StatusChip } from './StatusChip';
import { PrimaryButton } from './PrimaryButton';
import { UploadMock } from './UploadMock';
import { ACTION_LABELS, isTerminal, requiresPhoto } from '../lib/statusFlow';
import { formatRupiah } from '../lib/format';
import { DeliveryWindowChip } from './DeliveryWindowChip';
import { Role } from '../lib/types';

export function TaskDetailScreen({ role, taskId }: { role: Role; taskId: string }) {
  const { tasks, advanceTask } = useTasks();
  const router = useRouter();
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const task = tasks.find(t => t.id === taskId && t.role === role);

  if (!task) {
    return <p className="p-4 text-sm text-[#E66E71]">Task tidak ditemukan.</p>;
  }

  const done = isTerminal(role, task.status);
  const needsPhoto = requiresPhoto(task.status);
  const backHref = role === 'runner' ? '/jastip' : '/etalase';

  const handleAdvance = () => {
    const result = advanceTask(task.id, proofUrl ?? undefined);
    if (!result.ok) {
      setError(result.error ?? 'Gagal memproses task');
      return;
    }
    setError(null);
    setProofUrl(null);
  };

  return (
    <div className="p-4">
      <button
        type="button"
        onClick={() => router.push(backHref)}
        className="mb-3 text-xs text-[#3EB9EF]"
      >
        ← Kembali
      </button>
      <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
          <StatusChip status={task.status} />
        </div>
        <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>
        <p className="mt-1 text-xs text-[#6E6E6E]">
          {task.propertyName} · Kamar {task.roomNumber} · {task.guestName}
        </p>
        {task.deliveryWindow && (
          <div className="mt-2">
            <DeliveryWindowChip
              start={task.deliveryWindow.start}
              end={task.deliveryWindow.end}
              size="md"
            />
          </div>
        )}
        <ul className="mt-2 text-xs text-[#6E6E6E]">
          {task.items.map((item, index) => (
            <li key={index}>
              {item.quantity}x {item.name}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-semibold text-[#333333]">
          {formatRupiah(task.totalAmount)}
        </p>
      </div>

      {!done && (
        <>
          {needsPhoto && <UploadMock key={task.status} onUploaded={setProofUrl} />}
          {error && <p className="mb-2 text-xs text-[#E66E71]">{error}</p>}
          <PrimaryButton onClick={handleAdvance} disabled={needsPhoto && !proofUrl}>
            {ACTION_LABELS[task.status]}
          </PrimaryButton>
        </>
      )}
      {done && <p className="text-sm font-semibold text-[#12A774]">Task selesai.</p>}
    </div>
  );
}
