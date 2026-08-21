'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_TASKS } from '../lib/mockData';
import { advanceTaskStatus, cancelTaskStatus, setItemFulfilled } from '../lib/taskStore';
import { LocalShopTask, Role } from '../lib/types';

const STORAGE_KEY = 'localshop-tasks-sim';
// Bump whenever LocalShopTask's shape changes, so tasks cached under an older
// shape (missing newly-added fields) get discarded instead of crashing the UI.
const STORAGE_VERSION = 3;

interface TaskContextValue {
  tasks: LocalShopTask[];
  previewRole: Role;
  setPreviewRole: (role: Role) => void;
  advanceTask: (taskId: string, proofPhotoUrl?: string) => { ok: boolean; error?: string };
  cancelTask: (taskId: string, reason: string) => { ok: boolean; error?: string };
  toggleItemFulfilled: (taskId: string, itemIndex: number, fulfilled: boolean) => void;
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
        const parsed = JSON.parse(stored);
        if (parsed.version === STORAGE_VERSION) {
          setTasks(parsed.tasks);
        } else {
          setTasks(INITIAL_TASKS);
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        setTasks(INITIAL_TASKS);
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, tasks }),
    );
  }, [tasks, hydrated]);

  const advanceTask = (taskId: string, proofPhotoUrl?: string) => {
    const result = advanceTaskStatus(tasks, taskId, proofPhotoUrl);
    if (result.ok) {
      setTasks(result.tasks);
      return { ok: true };
    }
    return { ok: false, error: result.error };
  };

  const cancelTask = (taskId: string, reason: string) => {
    const result = cancelTaskStatus(tasks, taskId, reason);
    if (result.ok) {
      setTasks(result.tasks);
      return { ok: true };
    }
    return { ok: false, error: result.error };
  };

  const toggleItemFulfilled = (taskId: string, itemIndex: number, fulfilled: boolean) => {
    setTasks(setItemFulfilled(tasks, taskId, itemIndex, fulfilled));
  };

  const resetSimulation = () => {
    setTasks(INITIAL_TASKS);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      tasks,
      previewRole,
      setPreviewRole,
      advanceTask,
      cancelTask,
      toggleItemFulfilled,
      resetSimulation,
    }),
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
