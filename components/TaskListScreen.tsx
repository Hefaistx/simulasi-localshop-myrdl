'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useTasks } from '../store/TaskProvider';
import { flowForRole, STATUS_LABELS } from '../lib/statusFlow';
import { filterTasksByRole, filterTasksByStatus } from '../lib/taskStore';
import { groupJastipTasksByWindowAndStore } from '../lib/taskGrouping';
import { Role, TaskStatus } from '../lib/types';
import { TaskCard } from './TaskCard';

function defaultOpenWindows(windowLabels: string[]): Record<string, boolean> {
  const defaults: Record<string, boolean> = {};
  windowLabels.forEach((label, index) => {
    defaults[label] = index === 0;
  });
  return defaults;
}

export function TaskListScreen({ role, title }: { role: Role; title: string }) {
  const { tasks } = useTasks();
  const statuses = flowForRole(role);
  const [activeStatus, setActiveStatus] = useState<TaskStatus>(statuses[0]);

  const roleTasks = useMemo(() => filterTasksByRole(tasks, role), [tasks, role]);
  const visibleTasks = useMemo(
    () => filterTasksByStatus(roleTasks, activeStatus),
    [roleTasks, activeStatus],
  );
  const windowGroups = useMemo(
    () => (role === 'runner' ? groupJastipTasksByWindowAndStore(visibleTasks) : []),
    [role, visibleTasks],
  );

  const [openWindows, setOpenWindows] = useState<Record<string, boolean>>(() =>
    defaultOpenWindows(windowGroups.map(group => group.windowLabel)),
  );
  const [openStores, setOpenStores] = useState<Record<string, boolean>>({});

  // Reset collapse state to its default (nearest window open) every time the
  // status tab changes, so switching tabs doesn't carry over a confusing
  // half-collapsed state from a previous tab.
  useEffect(() => {
    setOpenWindows(defaultOpenWindows(windowGroups.map(group => group.windowLabel)));
    setOpenStores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStatus, role]);

  const toggleWindow = (label: string) => {
    setOpenWindows(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const toggleStore = (key: string) => {
    setOpenStores(prev => ({ ...prev, [key]: !(prev[key] ?? true) }));
  };

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-[#333333]">{title}</h1>
        <Link href="/riwayat" className="flex items-center gap-1 text-xs font-semibold text-[#3EB9EF]">
          🕓 Riwayat
        </Link>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {statuses.map(status => {
          const count = filterTasksByStatus(roleTasks, status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setActiveStatus(status)}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${
                activeStatus === status ? 'bg-[#3EB9EF] text-white' : 'bg-white text-[#4C4C4C]'
              }`}
            >
              {STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>
      {(role === 'runner' ? windowGroups.length === 0 : visibleTasks.length === 0) && (
        <p className="text-sm text-[#6E6E6E]">Belum ada task di status ini.</p>
      )}
      {role === 'runner'
        ? windowGroups.map(windowGroup => {
            const isWindowOpen = openWindows[windowGroup.windowLabel] ?? false;
            return (
              <div key={windowGroup.windowLabel} className="mb-4">
                <button
                  type="button"
                  onClick={() => toggleWindow(windowGroup.windowLabel)}
                  className="mb-2 flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#6E6E6E]"
                >
                  <span>{windowGroup.windowLabel}</span>
                  <span aria-hidden="true">{isWindowOpen ? '▾' : '▸'}</span>
                </button>
                {isWindowOpen &&
                  windowGroup.stores.map(storeGroup => {
                    const storeKey = `${windowGroup.windowLabel}::${storeGroup.storeName}`;
                    const isStoreOpen = openStores[storeKey] ?? true;
                    return (
                      <div key={storeGroup.storeName} className="mb-3">
                        <button
                          type="button"
                          onClick={() => toggleStore(storeKey)}
                          className="mb-1 flex w-full items-center justify-between text-sm font-semibold text-[#333333]"
                        >
                          <span>{storeGroup.storeName}</span>
                          <span aria-hidden="true" className="text-xs text-[#9AAEBB]">
                            {isStoreOpen ? '▾' : '▸'}
                          </span>
                        </button>
                        {isStoreOpen &&
                          storeGroup.tasks.map(task => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              showStoreName={false}
                              showDeliveryWindow={false}
                            />
                          ))}
                      </div>
                    );
                  })}
              </div>
            );
          })
        : visibleTasks.map(task => <TaskCard key={task.id} task={task} />)}
    </div>
  );
}
