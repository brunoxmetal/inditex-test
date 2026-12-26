import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PodcastGrid } from '@/features/podcasts/components/PodcastGrid/PodcastGrid';
import { createPodcast } from '@/test/fixtures/podcasts';
import { renderWithRouter } from '@/test/render';

describe('PodcastGrid', () => {
  it('renders a list item per podcast with links to their details', () => {
    renderWithRouter(
      <PodcastGrid
        podcasts={[
          createPodcast({ id: '1', title: 'One', author: 'Artist A' }),
          createPodcast({ id: '2', title: 'Two', author: 'Artist B' }),
        ]}
      />,
    );

    expect(screen.getByRole('list', { name: 'Podcast list' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: /One/i })).toHaveAttribute('href', '/podcast/1');
    expect(screen.getByRole('link', { name: /Two/i })).toHaveAttribute('href', '/podcast/2');
  });
});
