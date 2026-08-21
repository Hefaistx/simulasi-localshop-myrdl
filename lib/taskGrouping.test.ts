import { describe, expect, it } from 'vitest';
import { groupJastipTasksByWindowAndStore } from './taskGrouping';
import { LocalShopTask } from './types';

function makeTask(overrides: Partial<LocalShopTask>): LocalShopTask {
  return {
    id: 'test-task',
    role: 'runner',
    orderCode: '#ORD-TEST',
    storeName: 'Toko A',
    propertyName: 'Properti A',
    roomNumber: '101',
    guestName: 'Tamu A',
    items: [{ name: 'Item A', quantity: 1, unitPrice: 10000, fulfilled: true }],
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-12T00:00:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
    deliveryDate: '2026-08-12',
    storeAddress: null,
    storeMapsUrl: null,
    paymentStatus: 'paid',
    orderStatus: 'dikonfirmasi',
    cancelReason: null,
    ...overrides,
  };
}

describe('groupJastipTasksByWindowAndStore', () => {
  it('groups tasks into one section per window, sorted by window start ascending', () => {
    const tasks = [
      makeTask({ id: 't1', deliveryWindow: { start: '11:00', end: '13:00' } }),
      makeTask({ id: 't2', deliveryWindow: { start: '06:00', end: '09:00' } }),
    ];

    const groups = groupJastipTasksByWindowAndStore(tasks);

    expect(groups.map(g => g.windowLabel)).toEqual(['06:00 – 09:00 WIB', '11:00 – 13:00 WIB']);
    expect(groups.map(g => [g.windowStart, g.windowEnd])).toEqual([
      ['06:00', '09:00'],
      ['11:00', '13:00'],
    ]);
  });

  it('sub-groups tasks within a window by store name, sorted alphabetically', () => {
    const tasks = [
      makeTask({ id: 't1', storeName: 'Warung Bu Tini' }),
      makeTask({ id: 't2', storeName: 'Campagna' }),
      makeTask({ id: 't3', storeName: 'Warung Bu Tini' }),
    ];

    const groups = groupJastipTasksByWindowAndStore(tasks);

    expect(groups).toHaveLength(1);
    expect(groups[0].stores.map(s => s.storeName)).toEqual(['Campagna', 'Warung Bu Tini']);
    expect(groups[0].stores[1].tasks.map(t => t.id)).toEqual(['t1', 't3']);
  });

  it('ignores tasks with a null delivery window', () => {
    const tasks = [makeTask({ id: 't1', deliveryWindow: null })];

    expect(groupJastipTasksByWindowAndStore(tasks)).toEqual([]);
  });

  it('returns an empty array for no tasks', () => {
    expect(groupJastipTasksByWindowAndStore([])).toEqual([]);
  });
});
