import { describe, expect, it } from 'vitest';
import { INITIAL_TASKS } from './mockData';
import {
  advanceTaskStatus,
  filterTasksByRole,
  filterTasksByStatus,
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
