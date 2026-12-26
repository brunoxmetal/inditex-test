import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import { PodcastDetailPage } from '@/pages/PodcastDetailPage/PodcastDetailPage';
import { createEpisode, createPodcastDetail } from '@/test/fixtures/podcasts';
import { renderWithDataRouter } from '@/test/render';

function renderDetailPage(detail: PodcastDetail | null) {
  return renderWithDataRouter(
    [
      {
        path: '/podcast/:podcastId',
        element: <PodcastDetailPage />,
        loader: () => detail,
      },
    ],
    ['/podcast/1535809341'],
  );
}

describe('PodcastDetailPage', () => {
  it('renders the sidebar, episode count and episode list', async () => {
    renderDetailPage(
      createPodcastDetail({
        id: '1535809341',
        title: 'The Joe Budden Podcast',
        author: 'The Joe Budden Network',
        summary: 'A long-running show',
        episodes: [
          createEpisode({ id: '1001', title: 'Episode One' }),
          createEpisode({ id: '1002', title: 'Episode Two' }),
        ],
      }),
    );

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'The Joe Budden Podcast' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Episodes: 2' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Episode One' })).toHaveAttribute(
      'href',
      '/podcast/1535809341/episode/1001',
    );
    expect(screen.getAllByText('1/1/2026')).toHaveLength(2);
    expect(screen.getAllByText('1:02:05')).toHaveLength(2);
  });

  it('renders an empty main region when the detail is unavailable', async () => {
    renderDetailPage(null);

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
