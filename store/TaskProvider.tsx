'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_TASKS } from '../lib/mockData';
import { advanceTaskStatus } from '../lib/taskStore';
import { LocalShopTask, Role } from '../lib/types';

const STORAGE_KEY = 'localshop-tasks-sim';

interface TaskContextValue {
  tasks: LocalShopTask[];
  previewRole: Role;
  setPreviewRole: (role: Role) => void;
  advanceTask: (taskId: string, proofPhotoUrl?: string) => { ok: boolean; error?: string };
  resetSimulation: () => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<LocalShopTask[]>(INITIAL_TASKS);
  const [previewRole, setPreviewRole] = useState<Role>('runner');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setTasks(JSON.parse(stored));
      } catch {
        setTasks(INITIAL_TASKS);
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hydrated]);

  const advanceTask = (taskId: string, proofPhotoUrl?: string) => {
    const result = advanceTaskStatus(tasks, taskId, proofPhotoUrl);
    if (result.ok) {
      setTasks(result.tasks);
      return { ok: true };
    }
    return { ok: false, error: result.error };
  };

  const resetSimulation = () => {
    setTasks(INITIAL_TASKS);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({ tasks, previewRole, setPreviewRole, advanceTask, resetSimulation }),
    [tasks, previewRole],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}
