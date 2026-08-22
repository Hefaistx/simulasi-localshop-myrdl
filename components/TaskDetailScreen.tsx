'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '../store/TaskProvider';
import { StatusChip } from './StatusChip';
import { PrimaryButton } from './PrimaryButton';
import { UploadMock } from './UploadMock';
import {
  ACTION_LABELS,
  flowForRole,
  getDisplayStatus,
  isTaskDone,
  requiresPhoto,
} from '../lib/statusFlow';
import { calculateItemsTotal, formatRupiah } from '../lib/format';
import { DeliveryWindowChip } from './DeliveryWindowChip';
import { Role } from '../lib/types';

export function TaskDetailScreen({ role, taskId }: { role: Role; taskId: string }) {
  const { tasks, advanceTask, cancelTask, toggleItemFulfilled } = useTasks();
  const router = useRouter();
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const task = tasks.find(t => t.id === taskId && t.role === role);

  if (!task) {
    return <p className="p-4 text-sm text-[#E66E71]">Task tidak ditemukan.</p>;
  }

  const done = isTaskDone(task);
  const needsPhoto = requiresPhoto(task.status);
  const backHref = role === 'runner' ? '/jastip' : '/etalase';
  const isChecklistStage = role === 'runner' && task.status === 'sedang_disiapkan';
  const canCancel = task.status === flowForRole(role)[0];

  const handleAdvance = () => {
    const result = advanceTask(task.id, proofUrl ?? undefined);
    if (!result.ok) {
      setError(result.error ?? 'Gagal memproses task');
      return;
    }
    setError(null);
    setProofUrl(null);
  };

  const handleCancel = () => {
    const result = cancelTask(task.id, cancelReason);
    if (!result.ok) {
      setCancelError(result.error ?? 'Gagal membatalkan pesanan');
      return;
    }
    setCancelError(null);
    setShowCancelForm(false);
    setCancelReason('');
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
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
          <StatusChip status={getDisplayStatus(task)} />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9AAEBB]">
          Dibeli di
        </p>
        <p className="mt-1 text-sm font-semibold text-[#333333]">{task.storeName}</p>
        {role === 'runner' && task.storeAddress && (
          <p className="mt-0.5 text-xs text-[#6E6E6E]">{task.storeAddress}</p>
        )}
        {role === 'runner' && task.storeMapsUrl && (
          <a
            href={task.storeMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#3EB9EF]"
          >
            🗺️ Buka di Maps
          </a>
        )}

        {task.deliveryWindow && (
          <>
            <div className="my-3 border-t border-[#EEF1F5]" />
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9AAEBB]">
              Periode Pengiriman
            </p>
            <div className="mt-1">
              <DeliveryWindowChip
                start={task.deliveryWindow.start}
                end={task.deliveryWindow.end}
                size="md"
              />
            </div>
          </>
        )}

        <div className="my-3 border-t border-[#EEF1F5]" />

        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9AAEBB]">
          Dikirim ke
        </p>
        <p className="mt-1 text-sm font-semibold text-[#333333]">
          {task.propertyName} · Kamar {task.roomNumber}
        </p>
        <p className="mt-0.5 text-xs text-[#6E6E6E]">{task.guestName}</p>

        <div className="my-3 border-t border-[#EEF1F5]" />

        <div className="mb-1 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9AAEBB]">
            Item Pesanan
          </p>
          {isChecklistStage && (
            <p className="text-[11px] text-[#9AAEBB]">Centang item yang berhasil dibeli</p>
          )}
        </div>
        <table className="w-full text-xs text-[#4C4C4C]">
          <thead>
            <tr className="border-b border-[#EEF1F5]">
              {isChecklistStage && <th className="w-6 pb-1" />}
              <th className="pb-1 text-left font-semibold text-[#6E6E6E]">Item</th>
              <th className="pb-1 text-right font-semibold text-[#6E6E6E]">Jumlah Beli</th>
              <th className="pb-1 text-right font-semibold text-[#6E6E6E]">Harga Satuan</th>
              <th className="pb-1 text-right font-semibold text-[#6E6E6E]">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {task.items.map((item, index) => (
              <tr
                key={index}
                className={`border-b border-[#F6F6F6] last:border-0 ${
                  !item.fulfilled ? 'opacity-50' : ''
                }`}
              >
                {isChecklistStage && (
                  <td className="py-1.5">
                    <input
                      type="checkbox"
                      aria-label={`Dapat ${item.name}`}
                      checked={item.fulfilled}
                      onChange={event =>
                        toggleItemFulfilled(task.id, index, event.target.checked)
                      }
                    />
                  </td>
                )}
                <td className="py-1.5">
                  {item.name}
                  {!item.fulfilled && (
                    <span className="ml-1.5 rounded-full bg-[#FBECEC] px-1.5 py-0.5 text-[10px] font-semibold text-[#E66E71]">
                      Habis
                    </span>
                  )}
                </td>
                <td className="py-1.5 text-right">{item.quantity}x</td>
                <td className="py-1.5 text-right">{formatRupiah(item.unitPrice)}</td>
                <td className="py-1.5 text-right">
                  {item.fulfilled ? formatRupiah(item.quantity * item.unitPrice) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-3 text-right text-sm font-semibold text-[#333333]">
          {formatRupiah(calculateItemsTotal(task.items))}
        </p>
      </div>

      {!done && (
        <>
          {needsPhoto && <UploadMock key={task.status} onUploaded={setProofUrl} />}
          {error && <p className="mb-2 text-xs text-[#E66E71]">{error}</p>}
          <PrimaryButton onClick={handleAdvance} disabled={needsPhoto && !proofUrl}>
            {ACTION_LABELS[task.status]}
          </PrimaryButton>

          {canCancel && !showCancelForm && (
            <button
              type="button"
              onClick={() => setShowCancelForm(true)}
              className="mt-3 w-full text-center text-xs font-semibold text-[#E66E71]"
            >
              Batalkan Pesanan
            </button>
          )}

          {canCancel && showCancelForm && (
            <div className="mt-3 rounded-xl border border-[#EEF1F5] bg-white p-3">
              <label
                htmlFor="cancel-reason"
                className="mb-1 block text-xs font-semibold text-[#333333]"
              >
                Alasan pembatalan
              </label>
              <textarea
                id="cancel-reason"
                value={cancelReason}
                onChange={event => setCancelReason(event.target.value)}
                placeholder="Contoh: toko tutup, semua item habis, dsb."
                className="w-full rounded-lg border border-[#EEF1F5] p-2 text-xs text-[#4C4C4C]"
                rows={3}
              />
              {cancelError && <p className="mt-1 text-xs text-[#E66E71]">{cancelError}</p>}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 rounded-xl bg-[#E66E71] py-2 text-xs font-semibold text-white"
                >
                  Konfirmasi Pembatalan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCancelForm(false);
                    setCancelReason('');
                    setCancelError(null);
                  }}
                  className="flex-1 rounded-xl border border-[#EEF1F5] py-2 text-xs font-semibold text-[#4C4C4C]"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {done && task.orderStatus === 'dibatalkan' && (
        <div className="rounded-xl border border-[#FBECEC] bg-[#FBECEC] p-3">
          <p className="text-sm font-semibold text-[#E66E71]">Pesanan dibatalkan.</p>
          {task.cancelReason && (
            <p className="mt-1 text-xs text-[#4C4C4C]">Alasan: {task.cancelReason}</p>
          )}
        </div>
      )}
      {done && task.orderStatus !== 'dibatalkan' && (
        <p className="text-sm font-semibold text-[#12A774]">Task selesai.</p>
      )}
    </div>
  );
}
