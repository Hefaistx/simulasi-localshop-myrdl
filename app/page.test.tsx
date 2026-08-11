import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import UtilitasPage from './page';
import { TaskProvider } from '../store/TaskProvider';

describe('Utilitas page', () => {
  it('opens the Local Shop bottom sheet with only the Tugas Jastip link for the runner preview role', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    expect(screen.queryByText('Tugas Jastip')).not.toBeInTheDocument();

    await user.click(screen.getByText('Local Shop'));

    const jastipLink = screen.getByText('Tugas Jastip');
    expect(jastipLink.closest('a')).toHaveAttribute('href', '/jastip');
    expect(screen.queryByText('Tugas Etalase')).not.toBeInTheDocument();
  });

  it('shows only the Tugas Etalase link when the preview role is switched to hk', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    await user.click(screen.getByText('HK (Etalase)'));
    await user.click(screen.getByText('Local Shop'));

    const etalaseLink = screen.getByText('Tugas Etalase');
    expect(etalaseLink.closest('a')).toHaveAttribute('href', '/etalase');
    expect(screen.queryByText('Tugas Jastip')).not.toBeInTheDocument();
  });
});
