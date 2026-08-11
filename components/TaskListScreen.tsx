'use client';
import { useMemo, useState } from 'react';
import { useTasks } from '../store/TaskProvider';
import { flowForRole, STATUS_LABELS } from '../lib/statusFlow';
import { filterTasksByRole, filterTasksByStatus } from '../lib/taskStore';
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
      {visibleTasks.length === 0 && (
        <p className="text-sm text-[#6E6E6E]">Belum ada task di status ini.</p>
      )}
      {visibleTasks.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
