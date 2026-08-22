import { describe, expect, it } from 'vitest';
import { INITIAL_TASKS } from './mockData';
import {
  advanceTaskStatus,
  cancelTaskStatus,
  filterTasksByRole,
  filterTasksByStatus,
  setItemFulfilled,
  terminalTasks,
} from './taskStore';

describe('advanceTaskStatus', () => {
  it('advances a task that does not require a photo', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-1');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-1');
      expect(task?.status).toBe('sedang_disiapkan');
    }
  });

  it('blocks advancing a photo-required step without a proof url', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-2');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/foto/i);
    }
  });

  it('advances a photo-required step once a proof url is supplied', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-2', 'mock://foto.jpg');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-2');
      expect(task?.status).toBe('proses_pengiriman');
      expect(task?.proofPhotoUrl).toBe('mock://foto.jpg');
    }
  });

  it('refuses to advance a task that is already terminal', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-4');
    expect(result.ok).toBe(false);
  });

  it('refuses an unknown task id', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'does-not-exist');
    expect(result.ok).toBe(false);
  });

  it('moves orderStatus to diproses on the first advance, and selesai on the terminal one', () => {
    const first = advanceTaskStatus(INITIAL_TASKS, 'jastip-1');
    if (!first.ok) throw new Error('setup failed');
    expect(first.tasks.find(t => t.id === 'jastip-1')?.orderStatus).toBe('diproses');

    const last = advanceTaskStatus(INITIAL_TASKS, 'jastip-3', 'mock://foto.jpg');
    if (!last.ok) throw new Error('setup failed');
    expect(last.tasks.find(t => t.id === 'jastip-3')?.orderStatus).toBe('selesai');
  });

  it('marks payment partially_refunded when some items are unfulfilled on leaving sedang_disiapkan', () => {
    const withUnfulfilled = setItemFulfilled(INITIAL_TASKS, 'jastip-2', 1, false);
    const result = advanceTaskStatus(withUnfulfilled, 'jastip-2', 'mock://foto.jpg');
    if (result.ok) {
      expect(result.tasks.find(t => t.id === 'jastip-2')?.paymentStatus).toBe('partially_refunded');
    } else {
      throw new Error('expected advance to succeed');
    }
  });

  it('marks payment refunded (not partially) when every item is unfulfilled on leaving sedang_disiapkan', () => {
    let tasks = setItemFulfilled(INITIAL_TASKS, 'jastip-2', 0, false);
    tasks = setItemFulfilled(tasks, 'jastip-2', 1, false);
    const result = advanceTaskStatus(tasks, 'jastip-2', 'mock://foto.jpg');
    if (result.ok) {
      expect(result.tasks.find(t => t.id === 'jastip-2')?.paymentStatus).toBe('refunded');
    } else {
      throw new Error('expected advance to succeed');
    }
  });

  it('leaves paymentStatus as paid when every item is fulfilled on leaving sedang_disiapkan', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-2', 'mock://foto.jpg');
    if (result.ok) {
      expect(result.tasks.find(t => t.id === 'jastip-2')?.paymentStatus).toBe('paid');
    } else {
      throw new Error('expected advance to succeed');
    }
  });
});

describe('cancelTaskStatus', () => {
  it('cancels a task awaiting confirmation without touching delivery status', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'jastip-1', 'Toko tutup mendadak');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-1');
      // status pengiriman tetap di tempatnya — pembatalan itu orderStatus,
      // bukan cabang di TaskStatus.
      expect(task?.status).toBe('menunggu_konfirmasi');
      expect(task?.orderStatus).toBe('dibatalkan');
      expect(task?.cancelReason).toBe('Toko tutup mendadak');
    }
  });

  it('marks the order fully refunded and every item unfulfilled', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'jastip-1', 'Toko tutup mendadak');
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-1');
      expect(task?.paymentStatus).toBe('refunded');
      expect(task?.items.every(item => !item.fulfilled)).toBe(true);
    }
  });

  it('rejects an empty/whitespace-only reason', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'jastip-1', '   ');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/alasan/i);
    }
  });

  it('refuses to cancel a task past menunggu_konfirmasi', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'jastip-2', 'Berubah pikiran');
    expect(result.ok).toBe(false);
  });

  it('refuses to cancel a task that is already cancelled', () => {
    const first = cancelTaskStatus(INITIAL_TASKS, 'jastip-1', 'Toko tutup mendadak');
    if (!first.ok) throw new Error('setup failed');
    const second = cancelTaskStatus(first.tasks, 'jastip-1', 'Alasan lain');
    expect(second.ok).toBe(false);
  });

  it('refuses an unknown task id', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'does-not-exist', 'Alasan apapun');
    expect(result.ok).toBe(false);
  });

  it('cancels an hk task awaiting confirmation', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'etalase-1', 'Barang habis');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'etalase-1');
      expect(task?.orderStatus).toBe('dibatalkan');
    }
  });

  it('refuses to cancel an hk task past confirmed', () => {
    const result = cancelTaskStatus(INITIAL_TASKS, 'etalase-2', 'Berubah pikiran');
    expect(result.ok).toBe(false);
  });
});

describe('setItemFulfilled', () => {
  it('toggles a single item without affecting sibling items or other tasks', () => {
    const result = setItemFulfilled(INITIAL_TASKS, 'jastip-1', 0, false);
    const task = result.find(t => t.id === 'jastip-1');
    expect(task?.items[0].fulfilled).toBe(false);
    expect(task?.items[1].fulfilled).toBe(true);

    const otherTask = result.find(t => t.id === 'jastip-2');
    expect(otherTask?.items[0].fulfilled).toBe(true);
  });
});

describe('filters', () => {
  it('filters by role', () => {
    expect(filterTasksByRole(INITIAL_TASKS, 'hk')).toHaveLength(4);
  });

  it('filters by status', () => {
    expect(filterTasksByStatus(INITIAL_TASKS, 'terkirim')).toHaveLength(2);
  });

  it('returns only terminal tasks across both roles', () => {
    const result = terminalTasks(INITIAL_TASKS);
    expect(result.map(t => t.id).sort()).toEqual([
      'etalase-2',
      'etalase-4',
      'jastip-4',
      'jastip-9',
    ]);
  });
});
