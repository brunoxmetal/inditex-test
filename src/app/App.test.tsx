import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from '@/app/routes';

function renderApp() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  return render(<RouterProvider router={router} />);
}

describe('App', () => {
  it('renders the brand link to the home route', () => {
    renderApp();

    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
  });

  it('renders the home view with the mock podcast cards', () => {
    renderApp();

    expect(screen.getByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/i })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
  });
});
