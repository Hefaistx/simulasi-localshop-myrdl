// components/TaskListScreen.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskListScreen } from './TaskListScreen';
import { TaskProvider } from '../store/TaskProvider';
import { isoDateFromToday } from '../lib/format';

describe('TaskListScreen', () => {
  // TaskProvider persists task state to localStorage, which jsdom keeps alive
  // across `it()` blocks within this file.
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows only the first-status jastip tasks for today by default, with tab counts', async () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0002')).not.toBeInTheDocument();
    // jastip-1 and jastip-6 are today's menunggu_konfirmasi tasks; jastip-5 is tomorrow's.
    expect(screen.getByText('Menunggu Konfirmasi (2)')).toBeInTheDocument();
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
    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
  });

  it('shows each window section as its own visually distinct block', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    const windowHeading = screen.getByText('06:00 – 09:00 WIB');
    const windowBlock = windowHeading.closest('div.rounded-xl');
    expect(windowBlock).not.toBeNull();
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

  it('collapses one store without affecting the window header', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Warung Bu Tini'));

    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument();
    // The window header itself stays visible/open — only the store collapsed.
    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
  });

  it('shows a Hari Ini / Besok / Lusa date filter defaulting to Hari Ini', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    const today = screen.getByRole('button', { name: 'Hari Ini' });
    expect(today).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Besok' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lusa' })).toBeInTheDocument();
    expect(today).toHaveClass('bg-[#3EB9EF]');
  });

  it('switching to Besok narrows tab counts to tomorrow\'s deliveries', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Besok' }));

    // jastip-5 (#ORD-0007) is tomorrow's only menunggu_konfirmasi task.
    expect(screen.getByText('Menunggu Konfirmasi (1)')).toBeInTheDocument();
    expect(screen.getByText('#ORD-0007')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument();
    expect(screen.getByText('Sedang Disiapkan (0)')).toBeInTheDocument();
  });

  it('keeps the selected date filter active when switching status tabs', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Besok' }));
    await user.click(screen.getByText('Proses Pengiriman (1)'));

    // jastip-7 (#ORD-0009) is tomorrow's proses_pengiriman task; jastip-3 (#ORD-0003) is today's.
    expect(screen.getByText('#ORD-0009')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0003')).not.toBeInTheDocument();
  });

  it('does not show the date filter or group by window for hk tasks', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="hk" title="Tugas Etalase" />
      </TaskProvider>,
    );

    expect(screen.queryByRole('button', { name: 'Hari Ini' })).not.toBeInTheDocument();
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
              items: [{ name: 'Item', quantity: 1, unitPrice: 10000, fulfilled: true }],
              status: 'menunggu_konfirmasi',
              proofPhotoUrl: null,
              createdAt: '2026-08-11T08:00:00.000Z',
              deliveryWindow: null,
              deliveryDate: isoDateFromToday(0),
              paymentStatus: 'paid',
              cancelReason: null,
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

      // Tab count is non-zero (the task exists in this status, today)...
      expect(screen.getByText('Menunggu Konfirmasi (1)')).toBeInTheDocument();
      // ...but the grouping helper silently drops the null-window task, so the
      // empty-state message must still show instead of a blank area.
      expect(screen.getByText('Belum ada task di status ini.')).toBeInTheDocument();
      expect(screen.queryByText('#ORD-9999')).not.toBeInTheDocument();
    });
  });
});
