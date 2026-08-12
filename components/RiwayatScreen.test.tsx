import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RiwayatScreen } from './RiwayatScreen';
import { TaskProvider } from '../store/TaskProvider';

// RiwayatScreen calls next/navigation's useRouter(), which throws outside
// an actual Next.js App Router tree. Mock it so the component can render in
// the jsdom test environment.
const mockBack = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ back: mockBack }),
}));

describe('RiwayatScreen', () => {
  it('lists only terminal tasks from both roles', () => {
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    expect(screen.getByText('#ORD-0004')).toBeInTheDocument(); // jastip terkirim
    expect(screen.getByText('#ORD-0006')).toBeInTheDocument(); // etalase delivered
    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument(); // still pending
  });

  it('renders a Reset Simulasi button', () => {
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    expect(screen.getByText('Reset Simulasi')).toBeInTheDocument();
  });

  it('shows the store name for each task (no grouping sub-headers in riwayat)', () => {
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    expect(screen.getAllByText('Warung Bu Tini').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Etalase Minimarket').length).toBeGreaterThan(0);
  });

  it('navigates back when "Kembali" is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    await user.click(screen.getByText('← Kembali'));

    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
