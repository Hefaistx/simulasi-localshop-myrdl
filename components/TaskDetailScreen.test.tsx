import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskDetailScreen } from './TaskDetailScreen';
import { TaskProvider } from '../store/TaskProvider';

// TaskDetailScreen calls next/navigation's useRouter(), which throws outside
// an actual Next.js App Router tree. Mock it so the component can render in
// the jsdom test environment (the test never triggers navigation).
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('TaskDetailScreen', () => {
  // TaskProvider persists task state to localStorage, which jsdom keeps alive
  // across `it()` blocks within this file — without clearing it, an earlier
  // test advancing/cancelling a task would leak into later tests reusing the
  // same task id.
  beforeEach(() => {
    window.localStorage.clear();
  });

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

  it('shows the delivery window and full item table for a jastip task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Nasi Goreng')).toBeInTheDocument();
    expect(screen.getByText('Es Teh')).toBeInTheDocument();
    expect(screen.getAllByText('2x')).toHaveLength(1);
    expect(screen.getAllByText('1x')).toHaveLength(1);
    // Nasi Goreng: 2x @ Rp 35.000 = Rp 70.000 subtotal.
    expect(screen.getByText('Rp 35.000')).toBeInTheDocument();
    expect(screen.getByText('Rp 70.000')).toBeInTheDocument();
    // Es Teh: 1x @ Rp 15.000 = Rp 15.000 subtotal (unit price and subtotal coincide).
    expect(screen.getAllByText('Rp 15.000')).toHaveLength(2);
    // Grand total (sum of subtotals).
    expect(screen.getByText('Rp 85.000')).toBeInTheDocument();
  });

  it('shows the store address and a Maps link for a jastip task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    expect(screen.getByText('Jl. Kaliurang KM 5 No. 12, Sleman, DIY')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Buka di Maps/i })).toHaveAttribute(
      'href',
      'https://maps.google.com/?q=Warung+Bu+Tini+Kaliurang+Sleman',
    );
  });

  it('shows no delivery window and no store address/Maps link for an hk task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="hk" taskId="etalase-1" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getByText('Air Mineral 600ml')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Buka di Maps/i })).not.toBeInTheDocument();
  });

  it('unchecking an item at sedang_disiapkan marks it "Habis" and excludes it from the total', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-2" />
      </TaskProvider>,
    );

    // jastip-2: Pasta Carbonara 1x @ Rp 55.000 + Air Mineral 1x @ Rp 8.000 = Rp 63.000.
    expect(screen.getByText('Rp 63.000')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Dapat Air Mineral'));

    expect(screen.getByText('Habis')).toBeInTheDocument();
    // Rp 55.000 appears 3x: Pasta Carbonara's unit price cell, its subtotal
    // cell (qty 1, so subtotal equals unit price), and the new grand total.
    expect(screen.getAllByText('Rp 55.000')).toHaveLength(3);
    expect(screen.queryByText('Rp 63.000')).not.toBeInTheDocument();
  });

  it('does not show the checklist checkbox outside sedang_disiapkan', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    expect(screen.queryByLabelText(/Dapat /)).not.toBeInTheDocument();
  });

  it('lets a runner cancel a task awaiting confirmation with a mandatory reason', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Batalkan Pesanan'));
    // Empty reason is rejected.
    await user.click(screen.getByText('Konfirmasi Pembatalan'));
    expect(screen.getByText('Alasan pembatalan wajib diisi')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Alasan pembatalan'), 'Toko tutup mendadak');
    await user.click(screen.getByText('Konfirmasi Pembatalan'));

    expect(screen.getByText('Pesanan dibatalkan.')).toBeInTheDocument();
    expect(screen.getByText('Alasan: Toko tutup mendadak')).toBeInTheDocument();
    expect(screen.queryByText('Konfirmasi Pesanan')).not.toBeInTheDocument();
  });

  it('does not show the cancel action once a jastip task is past menunggu_konfirmasi', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-2" />
      </TaskProvider>,
    );

    expect(screen.queryByText('Batalkan Pesanan')).not.toBeInTheDocument();
  });

  it('shows the cancel action for an hk task awaiting confirmation', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="hk" taskId="etalase-1" />
      </TaskProvider>,
    );

    expect(screen.getByText('Batalkan Pesanan')).toBeInTheDocument();
  });

  it('does not show the cancel action once an hk task is past confirmed', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="hk" taskId="etalase-2" />
      </TaskProvider>,
    );

    expect(screen.queryByText('Batalkan Pesanan')).not.toBeInTheDocument();
  });
});
