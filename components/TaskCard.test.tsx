// components/TaskCard.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskCard } from './TaskCard';
import { INITIAL_TASKS } from '../lib/mockData';

describe('TaskCard', () => {
  it('renders order code, store, and formatted total for a jastip task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} />);

    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
    expect(screen.getByText('Rp 85.000')).toBeInTheDocument();
  });

  it('links to /jastip/:id for runner tasks and /etalase/:id for hk tasks', () => {
    const jastip = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    const { rerender } = render(<TaskCard task={jastip} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/jastip/jastip-1');

    const etalase = INITIAL_TASKS.find(t => t.id === 'etalase-1')!;
    rerender(<TaskCard task={etalase} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/etalase/etalase-1');
  });

  it('shows the delivery window and item preview for a jastip task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} />);

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('2x Nasi Goreng, 1x Es Teh')).toBeInTheDocument();
  });

  it('shows no delivery window for an hk task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'etalase-1')!;
    render(<TaskCard task={task} />);

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
  });

  it('hides the store name when showStoreName is false', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} showStoreName={false} />);

    expect(screen.queryByText('Warung Bu Tini')).not.toBeInTheDocument();
  });

  it('hides the delivery window when showDeliveryWindow is false', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} showDeliveryWindow={false} />);

    expect(screen.queryByText('06:00 – 09:00 WIB')).not.toBeInTheDocument();
  });

  it('shows a "Lunas" payment status badge for a paid task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} />);

    expect(screen.getByText(/Lunas/)).toBeInTheDocument();
  });
});
