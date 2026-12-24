import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from '@/pages/HomePage/HomePage';

describe('HomePage', () => {
  it('renders the mock podcast catalog in the main region', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/i })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
    expect(screen.getByText('Author: The Joe Budden Network')).toBeInTheDocument();
  });
});
