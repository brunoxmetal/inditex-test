import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PodcastCard } from '@/features/podcasts/components/PodcastCard/PodcastCard';
import { createPodcast } from '@/test/fixtures/podcasts';

describe('PodcastCard', () => {
  it('links to the podcast detail and shows image, title and author', () => {
    const podcast = createPodcast({
      id: '123',
      title: 'Morning Mix',
      author: 'DJ Ana',
      imageUrl: 'https://example.com/morning-mix.jpg',
    });

    render(
      <MemoryRouter>
        <PodcastCard podcast={podcast} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /Morning Mix/i })).toHaveAttribute(
      'href',
      '/podcast/123',
    );
    expect(screen.getByRole('img', { name: 'Morning Mix cover' })).toHaveAttribute(
      'src',
      'https://example.com/morning-mix.jpg',
    );
    expect(screen.getByText('Author: DJ Ana')).toBeInTheDocument();
  });
});
