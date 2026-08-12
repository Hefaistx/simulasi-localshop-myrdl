// components/TaskListScreen.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('11:00 – 13:00 WIB')).toBeInTheDocument();
    // Store name appears once as a sub-header, not once per card underneath it.
    expect(screen.getAllByText('Warung Bu Tini')).toHaveLength(1);
    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.getByText('#ORD-0007')).toBeInTheDocument();
  });

  it('shows a Riwayat link in the header', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    expect(screen.getByRole('link', { name: /Riwayat/i })).toHaveAttribute('href', '/riwayat');
  });

  it('collapses every window except the nearest one by default', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    // 06:00–09:00 is the nearest window and starts open.
    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    // 11:00–13:00 is collapsed by default, so its store and card don't render.
    expect(screen.getByText('11:00 – 13:00 WIB')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0008')).not.toBeInTheDocument();
    expect(screen.queryByText('Campagna')).not.toBeInTheDocument();
  });

  it('expands a collapsed window when its header is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('11:00 – 13:00 WIB'));

    expect(screen.getByText('#ORD-0008')).toBeInTheDocument();
    expect(screen.getByText('Campagna')).toBeInTheDocument();
  });

  it('collapses one store without affecting sibling stores or the window header', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Warung Bu Tini'));

    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument();
    expect(screen.queryByText('#ORD-0007')).not.toBeInTheDocument();
    // The window header itself stays visible/open — only the store collapsed.
    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
  });

  it('does not group hk tasks by window', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="hk" title="Tugas Etalase" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getAllByText('Etalase Minimarket').length).toBeGreaterThan(0);
  });

  describe('runner tasks with a null delivery window', () => {
    afterEach(() => {
      vi.doUnmock('../store/TaskProvider');
      vi.resetModules();
    });

    it('shows the empty-state message instead of a blank area when grouping drops the task', async () => {
      vi.resetModules();
      vi.doMock('../store/TaskProvider', () => ({
        useTasks: () => ({
          tasks: [
            {
              id: 'runner-null-window',
              role: 'runner',
              orderCode: '#ORD-9999',
              storeName: 'Toko Tanpa Jendela',
              propertyName: "D'Paragon Test",
              roomNumber: '101',
              guestName: 'Test Guest',
              items: [{ name: 'Item', quantity: 1 }],
              totalAmount: 10000,
              status: 'menunggu_konfirmasi',
              proofPhotoUrl: null,
              createdAt: '2026-08-11T08:00:00.000Z',
              deliveryWindow: null,
            },
          ],
          previewRole: 'runner',
          setPreviewRole: () => {},
          advanceTask: () => ({ ok: true }),
          resetSimulation: () => {},
        }),
        TaskProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
      }));

      const { TaskListScreen: MockedTaskListScreen } = await import('./TaskListScreen');
      const { TaskProvider: MockedTaskProvider } = await import('../store/TaskProvider');

      render(
        <MockedTaskProvider>
          <MockedTaskListScreen role="runner" title="Tugas Jastip" />
        </MockedTaskProvider>,
      );

      // Tab count is non-zero (the task exists in this status)...
      expect(screen.getByText('Menunggu Konfirmasi (1)')).toBeInTheDocument();
      // ...but the grouping helper silently drops the null-window task, so the
      // empty-state message must still show instead of a blank area.
      expect(screen.getByText('Belum ada task di status ini.')).toBeInTheDocument();
      expect(screen.queryByText('#ORD-9999')).not.toBeInTheDocument();
    });
  });
});
