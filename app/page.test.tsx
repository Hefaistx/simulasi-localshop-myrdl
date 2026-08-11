import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import UtilitasPage from './page';
import { TaskProvider } from '../store/TaskProvider';

describe('Utilitas page', () => {
  it('opens the Local Shop bottom sheet with Tugas Jastip / Tugas Etalase links', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    expect(screen.queryByText('Tugas Jastip')).not.toBeInTheDocument();

    await user.click(screen.getByText('Local Shop'));

    const jastipLink = screen.getByText('Tugas Jastip');
    const etalaseLink = screen.getByText('Tugas Etalase');
    expect(jastipLink.closest('a')).toHaveAttribute('href', '/jastip');
    expect(etalaseLink.closest('a')).toHaveAttribute('href', '/etalase');
  });
});
