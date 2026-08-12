import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UtilitasPage from './page';
import { TaskProvider } from '../store/TaskProvider';

const pushMock = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe('Utilitas page', () => {
  beforeEach(() => {
    pushMock.mockClear();
  });

  it('navigates straight to /jastip when Local Shop is tapped in the runner preview role', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Local Shop'));

    expect(pushMock).toHaveBeenCalledWith('/jastip');
  });

  it('navigates straight to /etalase when the preview role is switched to hk', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    await user.click(screen.getByText('HK (Etalase)'));
    await user.click(screen.getByText('Local Shop'));

    expect(pushMock).toHaveBeenCalledWith('/etalase');
  });
});
