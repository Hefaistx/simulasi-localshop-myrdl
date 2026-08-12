import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskDetailScreen } from './TaskDetailScreen';
import { TaskProvider } from '../store/TaskProvider';

// TaskDetailScreen calls next/navigation's useRouter(), which throws outside
// an actual Next.js App Router tree. Mock it so the component can render in
// the jsdom test environment (the test never triggers navigation).
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('TaskDetailScreen', () => {
  it('advances a jastip task through the full lifecycle to "Task selesai."', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    // menunggu_konfirmasi -> sedang_disiapkan (no photo needed)
    await user.click(screen.getByText('Konfirmasi Pesanan'));

    // sedang_disiapkan -> proses_pengiriman (photo required, button disabled until uploaded)
    expect(screen.getByText('Upload Foto Belanja')).toBeDisabled();
    await user.click(screen.getByText('Tap untuk simulasikan upload foto'));
    expect(screen.getByText('Upload Foto Belanja')).toBeEnabled();
    await user.click(screen.getByText('Upload Foto Belanja'));

    // proses_pengiriman -> terkirim (photo required)
    await user.click(screen.getByText('Tap untuk simulasikan upload foto'));
    await user.click(screen.getByText('Upload Bukti Kirim'));

    expect(screen.getByText('Task selesai.')).toBeInTheDocument();
  });

  it('shows a not-found message for an unknown task id', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="does-not-exist" />
      </TaskProvider>,
    );

    expect(screen.getByText('Task tidak ditemukan.')).toBeInTheDocument();
  });

  it('shows the delivery window and full item list for a jastip task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('2x Nasi Goreng')).toBeInTheDocument();
    expect(screen.getByText('1x Es Teh')).toBeInTheDocument();
  });

  it('shows no delivery window for an hk task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="hk" taskId="etalase-1" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getByText('2x Air Mineral 600ml')).toBeInTheDocument();
  });
});
