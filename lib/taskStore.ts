import { getNextStatus, requiresPhoto } from './statusFlow';
import { LocalShopTask, Role, TaskStatus } from './types';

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

  return {
    ok: true,
    tasks: tasks.map(t =>
      t.id === taskId
        ? { ...t, status: next, proofPhotoUrl: proofPhotoUrl ?? t.proofPhotoUrl }
        : t,
    ),
  };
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
  return tasks.filter(task => task.status === 'terkirim' || task.status === 'delivered');
}
