// components/StatusChip.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusChip } from './StatusChip';

describe('StatusChip', () => {
  it('renders the Indonesian label for the given status', () => {
    render(<StatusChip status="menunggu_konfirmasi" />);
    expect(screen.getByText('Menunggu Konfirmasi')).toBeInTheDocument();
  });

  it('renders "Terkirim" for both terkirim and delivered', () => {
    const { rerender } = render(<StatusChip status="terkirim" />);
    expect(screen.getByText('Terkirim')).toBeInTheDocument();

    rerender(<StatusChip status="delivered" />);
    expect(screen.getByText('Terkirim')).toBeInTheDocument();
  });
});
