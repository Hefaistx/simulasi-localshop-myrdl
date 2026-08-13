import { formatDeliveryWindow } from './format';
import { LocalShopTask } from './types';

export interface WindowGroup {
  windowLabel: string;
  windowStart: string;
  windowEnd: string;
  stores: { storeName: string; tasks: LocalShopTask[] }[];
}

export function groupJastipTasksByWindowAndStore(tasks: LocalShopTask[]): WindowGroup[] {
  const byWindow = new Map<string, LocalShopTask[]>();

  for (const task of tasks) {
    if (!task.deliveryWindow) continue;
    const key = `${task.deliveryWindow.start}-${task.deliveryWindow.end}`;
    const existing = byWindow.get(key) ?? [];
    existing.push(task);
    byWindow.set(key, existing);
  }

  const groups: WindowGroup[] = Array.from(byWindow.values()).map(windowTasks => {
    const { start, end } = windowTasks[0].deliveryWindow!;

    const byStore = new Map<string, LocalShopTask[]>();
    for (const task of windowTasks) {
      const existing = byStore.get(task.storeName) ?? [];
      existing.push(task);
      byStore.set(task.storeName, existing);
    }

    const stores = Array.from(byStore.entries())
      .map(([storeName, storeTasks]) => ({ storeName, tasks: storeTasks }))
      .sort((a, b) => a.storeName.localeCompare(b.storeName));

    return {
      windowLabel: formatDeliveryWindow(start, end),
      windowStart: start,
      windowEnd: end,
      stores,
    };
  });

  return groups.sort((a, b) => a.windowStart.localeCompare(b.windowStart));
}
