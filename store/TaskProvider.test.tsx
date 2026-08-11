// store/TaskProvider.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, beforeEach } from 'vitest';
import { TaskProvider, useTasks } from './TaskProvider';

function TestConsumer() {
  const { tasks, advanceTask } = useTasks();
  const task = tasks.find(t => t.id === 'jastip-1');

  return (
    <div>
      <p>status: {task?.status}</p>
      <button onClick={() => advanceTask('jastip-1')}>advance</button>
    </div>
  );
}

describe('TaskProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('advances a task status through context and re-renders consumers', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TestConsumer />
      </TaskProvider>,
    );

    expect(screen.getByText('status: menunggu_konfirmasi')).toBeInTheDocument();

    await user.click(screen.getByText('advance'));

    expect(screen.getByText('status: sedang_disiapkan')).toBeInTheDocument();
  });

  it('persists task state to localStorage', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TestConsumer />
      </TaskProvider>,
    );

    await user.click(screen.getByText('advance'));

    const stored = JSON.parse(window.localStorage.getItem('localshop-tasks-sim') ?? '[]');
    const task = stored.find((t: { id: string }) => t.id === 'jastip-1');
    expect(task.status).toBe('sedang_disiapkan');
  });
});
