'use client';
import { useMemo, useState } from 'react';
import { useTasks } from '../store/TaskProvider';
import { flowForRole, STATUS_LABELS } from '../lib/statusFlow';
import { filterTasksByRole, filterTasksByStatus } from '../lib/taskStore';
import { groupJastipTasksByWindowAndStore } from '../lib/taskGrouping';
import { Role, TaskStatus } from '../lib/types';
import { TaskCard } from './TaskCard';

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

  return (
    <div className="p-4">
      <h1 className="mb-3 text-lg font-semibold text-[#333333]">{title}</h1>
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
        ? windowGroups.map(windowGroup => (
            <div key={windowGroup.windowLabel} className="mb-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6E6E6E]">
                {windowGroup.windowLabel}
              </h2>
              {windowGroup.stores.map(storeGroup => (
                <div key={storeGroup.storeName} className="mb-3">
                  <h3 className="mb-1 text-sm font-semibold text-[#333333]">
                    {storeGroup.storeName}
                  </h3>
                  {storeGroup.tasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      showStoreName={false}
                      showDeliveryWindow={false}
                    />
                  ))}
                </div>
              ))}
            </div>
          ))
        : visibleTasks.map(task => <TaskCard key={task.id} task={task} />)}
    </div>
  );
}
