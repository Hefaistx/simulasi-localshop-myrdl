// components/TaskListScreen.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TaskListScreen } from './TaskListScreen';
import { TaskProvider } from '../store/TaskProvider';

describe('TaskListScreen', () => {
  it('shows only the first-status jastip tasks by default, with tab counts', async () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0002')).not.toBeInTheDocument();
    expect(screen.getByText('Menunggu Konfirmasi (3)')).toBeInTheDocument();
  });

  it('switches the visible tasks when a different status tab is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Sedang Disiapkan (1)'));

    expect(screen.getByText('#ORD-0002')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument();
  });

  it('groups jastip tasks into window sections with a store sub-header per store', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    // Window label appears as the section header, plus once per card underneath
    // (TaskCard renders its own delivery-window line regardless of grouping),
    // so assert presence rather than uniqueness here.
    expect(screen.getAllByText('06:00 – 09:00 WIB').length).toBeGreaterThan(0);
    expect(screen.getAllByText('11:00 – 13:00 WIB').length).toBeGreaterThan(0);
    // Store name appears once as a sub-header, not once per card underneath it.
    expect(screen.getAllByText('Warung Bu Tini')).toHaveLength(1);
    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.getByText('#ORD-0007')).toBeInTheDocument();
  });

  it('does not group hk tasks by window', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="hk" title="Tugas Etalase" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getByText('Etalase Minimarket')).toBeInTheDocument();
  });
});
