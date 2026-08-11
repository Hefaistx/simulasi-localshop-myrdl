'use client';
import { useMemo } from 'react';
import { useTasks } from '../store/TaskProvider';
import { terminalTasks } from '../lib/taskStore';
import { TaskCard } from './TaskCard';

export function RiwayatScreen() {
  const { tasks, resetSimulation } = useTasks();
  const done = useMemo(() => terminalTasks(tasks), [tasks]);

  return (
    <div className="p-4">
      <h1 className="mb-3 text-lg font-semibold text-[#333333]">Riwayat</h1>
      {done.length === 0 && (
        <p className="text-sm text-[#6E6E6E]">Belum ada task yang selesai.</p>
      )}
      {done.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
      <button
        type="button"
        onClick={resetSimulation}
        className="mt-4 w-full rounded-xl border border-[#E66E71] py-3 text-sm font-semibold text-[#E66E71]"
      >
        Reset Simulasi
      </button>
    </div>
  );
}
