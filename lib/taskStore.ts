import { flowForRole, getNextStatus, isTerminal, requiresPhoto } from './statusFlow';
import { calculateItemsTotal } from './format';
import { LocalShopTask, OrderStatus, Role, TaskStatus } from './types';

export type AdvanceResult =
  | { ok: true; tasks: LocalShopTask[] }
  | { ok: false; error: string };

export function advanceTaskStatus(
  tasks: LocalShopTask[],
  taskId: string,
  proofPhotoUrl?: string,
): AdvanceResult {
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    return { ok: false, error: 'Task tidak ditemukan' };
  }

  const next = getNextStatus(task.role, task.status);
  if (!next) {
    return { ok: false, error: 'Task sudah selesai' };
  }

  if (requiresPhoto(task.status) && !proofPhotoUrl) {
    return {
      ok: false,
      error: 'Butuh foto bukti sebelum lanjut ke status berikutnya',
    };
  }

  // Checklist "mengunci" begitu runner selesai belanja (meninggalkan
  // sedang_disiapkan) — di titik itulah refund (kalau ada item yang habis)
  // dihitung sekali, dari total item yang fulfilled vs total pesanan asli.
  let paymentStatus = task.paymentStatus;
  if (task.status === 'sedang_disiapkan') {
    const fulfilledTotal = calculateItemsTotal(task.items);
    const originalTotal = task.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    if (fulfilledTotal === 0) {
      paymentStatus = 'refunded';
    } else if (fulfilledTotal < originalTotal) {
      paymentStatus = 'partially_refunded';
    }
  }

  const orderStatus: OrderStatus = isTerminal(task.role, next) ? 'selesai' : 'diproses';

  return {
    ok: true,
    tasks: tasks.map(t =>
      t.id === taskId
        ? {
            ...t,
            status: next,
            proofPhotoUrl: proofPhotoUrl ?? t.proofPhotoUrl,
            paymentStatus,
            orderStatus,
          }
        : t,
    ),
  };
}

export function cancelTaskStatus(
  tasks: LocalShopTask[],
  taskId: string,
  reason: string,
): AdvanceResult {
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    return { ok: false, error: 'Task tidak ditemukan' };
  }

  if (task.orderStatus === 'dibatalkan') {
    return { ok: false, error: 'Pesanan sudah dibatalkan' };
  }

  if (task.status !== flowForRole(task.role)[0]) {
    return { ok: false, error: 'Pesanan hanya bisa dibatalkan sebelum dikonfirmasi' };
  }

  if (!reason.trim()) {
    return { ok: false, error: 'Alasan pembatalan wajib diisi' };
  }

  return {
    ok: true,
    tasks: tasks.map(t =>
      t.id === taskId
        ? {
            ...t,
            orderStatus: 'dibatalkan',
            // Dibatalkan sebelum belanja apa pun — nggak ada item yang
            // fulfilled, jadi refund-nya penuh lewat mekanisme yang sama
            // dengan checklist partial, bukan jalur terpisah.
            paymentStatus: 'refunded',
            cancelReason: reason.trim(),
            items: t.items.map(item => ({ ...item, fulfilled: false })),
          }
        : t,
    ),
  };
}

export function setItemFulfilled(
  tasks: LocalShopTask[],
  taskId: string,
  itemIndex: number,
  fulfilled: boolean,
): LocalShopTask[] {
  return tasks.map(t =>
    t.id === taskId
      ? {
          ...t,
          items: t.items.map((item, index) =>
            index === itemIndex ? { ...item, fulfilled } : item,
          ),
        }
      : t,
  );
}

export function filterTasksByRole(tasks: LocalShopTask[], role: Role): LocalShopTask[] {
  return tasks.filter(task => task.role === role);
}

export function filterTasksByStatus(
  tasks: LocalShopTask[],
  status: TaskStatus,
): LocalShopTask[] {
  return tasks.filter(task => task.status === status);
}

export function terminalTasks(tasks: LocalShopTask[]): LocalShopTask[] {
  return tasks.filter(
    task => task.orderStatus === 'selesai' || task.orderStatus === 'dibatalkan',
  );
}
