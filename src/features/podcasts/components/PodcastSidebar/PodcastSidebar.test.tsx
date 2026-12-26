import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PodcastSidebar } from '@/features/podcasts/components/PodcastSidebar/PodcastSidebar';
import { createPodcastDetail } from '@/test/fixtures/podcasts';
import { renderWithRouter } from '@/test/render';

function renderSidebar(overrides: Parameters<typeof createPodcastDetail>[0] = {}) {
  return renderWithRouter(<PodcastSidebar podcast={createPodcastDetail(overrides)} />);
}

describe('PodcastSidebar', () => {
  it('links image, title and author to the podcast detail and shows the description', () => {
    renderSidebar({
      id: '123',
      title: 'Morning Mix',
      author: 'DJ Ana',
      summary: 'Best morning show',
      imageUrl: 'https://example.com/morning-mix.jpg',
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Morning Mix' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Morning Mix' })).toHaveAttribute(
      'href',
      '/podcast/123',
    );
    expect(screen.getByRole('link', { name: 'DJ Ana' })).toHaveAttribute('href', '/podcast/123');
    expect(screen.getByRole('link', { name: 'Morning Mix cover' })).toHaveAttribute(
      'href',
      '/podcast/123',
    );
    const image = screen.getByRole('img', { name: 'Morning Mix cover' });
    expect(image).toHaveAttribute('src', 'https://example.com/morning-mix.jpg');
    expect(screen.getByText('Description:')).toBeInTheDocument();
    expect(screen.getByText(/Best morning show/)).toBeInTheDocument();
  });

  it('omits the description when the summary is empty and supports a secondary heading', () => {
    renderWithRouter(
      <PodcastSidebar podcast={createPodcastDetail({ summary: '' })} headingLevel="h2" />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Podcast One' })).toBeInTheDocument();
    expect(screen.queryByText('Description:')).not.toBeInTheDocument();
  });
});
