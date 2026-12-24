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
  });
});
