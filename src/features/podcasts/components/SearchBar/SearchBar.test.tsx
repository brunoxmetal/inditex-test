import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from '@/features/podcasts/components/SearchBar/SearchBar';

describe('SearchBar', () => {
  it('reports typed values and displays the result count', () => {
    const onChange = vi.fn();
    render(<SearchBar value="" onChange={onChange} resultCount={1} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter podcasts' }), {
      target: { value: 'joe' },
    });

    expect(onChange).toHaveBeenCalledWith('joe');
    expect(screen.getByText('1 podcast')).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
  });

  it('uses the plural label for multiple results', () => {
    render(<SearchBar value="" onChange={vi.fn()} resultCount={100} />);

    expect(screen.getByText('100 podcasts')).toBeInTheDocument();
  });
});
