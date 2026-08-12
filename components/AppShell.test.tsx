import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from './AppShell';

let mockPathname = '/';
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('AppShell', () => {
  it('shows the bottom nav on the Utilitas root page', () => {
    mockPathname = '/';
    render(
      <AppShell>
        <p>content</p>
      </AppShell>,
    );

    expect(screen.getByText('Utilitas')).toBeInTheDocument();
  });

  it.each(['/jastip', '/etalase', '/riwayat', '/jastip/jastip-1', '/etalase/etalase-1'])(
    'hides the bottom nav on %s',
    path => {
      mockPathname = path;
      render(
        <AppShell>
          <p>content</p>
        </AppShell>,
      );

      expect(screen.queryByText('Utilitas')).not.toBeInTheDocument();
      expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
    },
  );
});
