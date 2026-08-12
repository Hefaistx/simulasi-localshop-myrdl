import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RiwayatScreen } from './RiwayatScreen';
import { TaskProvider } from '../store/TaskProvider';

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

    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
    expect(screen.getByText('Etalase Minimarket')).toBeInTheDocument();
  });
});
