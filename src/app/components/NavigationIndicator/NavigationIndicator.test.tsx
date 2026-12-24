import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { NavigationIndicator } from '@/app/components/NavigationIndicator/NavigationIndicator';
import { NavigationLoadingProvider } from '@/app/context/NavigationLoadingProvider';

function TestLayout() {
  return (
    <NavigationLoadingProvider>
      <Link to="/slow">Open slow page</Link>
      <NavigationIndicator />
      <Outlet />
    </NavigationLoadingProvider>
  );
}

function createDeferredLoader() {
  let resolveLoader: (() => void) | undefined;
  const loader = () =>
    new Promise<void>((resolve) => {
      resolveLoader = resolve;
    });

  return {
    loader,
    resolve: () => {
      resolveLoader?.();
    },
  };
}

describe('NavigationIndicator', () => {
  it('shows while a client navigation is pending and hides when it finishes', async () => {
    const user = userEvent.setup();
    const deferredLoader = createDeferredLoader();
    const router = createMemoryRouter(
      [
        {
          element: <TestLayout />,
          children: [
            { index: true, element: <p>Home</p> },
            { path: 'slow', element: <p>Slow page</p>, loader: deferredLoader.loader },
          ],
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Open slow page' }));

    expect(await screen.findByRole('status', { name: 'Loading' })).toBeInTheDocument();

    deferredLoader.resolve();

    expect(await screen.findByText('Slow page')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument();
    });
  });
});
