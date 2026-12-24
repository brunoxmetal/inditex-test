import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PodcastGrid } from '@/features/podcasts/components/PodcastGrid/PodcastGrid';
import { createPodcast } from '@/test/fixtures/podcasts';

describe('PodcastGrid', () => {
  it('renders a list item per podcast with links to their details', () => {
    render(
      <MemoryRouter>
        <PodcastGrid
          podcasts={[
            createPodcast({ id: '1', title: 'One', author: 'Artist A' }),
            createPodcast({ id: '2', title: 'Two', author: 'Artist B' }),
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('list', { name: 'Podcast list' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: /One/i })).toHaveAttribute('href', '/podcast/1');
    expect(screen.getByRole('link', { name: /Two/i })).toHaveAttribute('href', '/podcast/2');
  });
});
