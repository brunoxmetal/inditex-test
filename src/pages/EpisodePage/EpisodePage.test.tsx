import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';
import { EpisodePage } from '@/pages/EpisodePage/EpisodePage';
import { createEpisode, createEpisodeDetail, createPodcast } from '@/test/fixtures/podcasts';
import { renderWithDataRouter } from '@/test/render';

function renderEpisodePage(data: EpisodeDetail | null) {
  return renderWithDataRouter(
    [
      {
        path: '/podcast/:podcastId/episode/:episodeId',
        element: <EpisodePage />,
        loader: () => data,
      },
    ],
    ['/podcast/1535809341/episode/1001'],
  );
}

describe('EpisodePage', () => {
  it('renders the reusable sidebar, episode title, sanitized description and audio player', async () => {
    const { container } = renderEpisodePage(
      createEpisodeDetail({
        podcast: createPodcast({
          id: '1535809341',
          title: 'The Joe Budden Podcast',
          author: 'The Joe Budden Network',
        }),
        episode: createEpisode({
          id: '1001',
          title: 'Episode One',
          description:
            '<p>Safe <strong>content</strong></p><script>window.evil = true</script><p onclick="alert(1)">Unsafe</p>',
          audioUrl: 'https://example.com/episodes/one.mp3',
        }),
      }),
    );

    expect(await screen.findByRole('main', { name: 'Episode detail' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'The Joe Budden Podcast' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'The Joe Budden Podcast' })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Episode One' })).toBeInTheDocument();
    expect(screen.getByText('content').tagName).toBe('STRONG');
    expect(container.querySelector('script')).not.toBeInTheDocument();
    expect(container.querySelector('[onclick]')).not.toBeInTheDocument();
    const audio = screen.getByLabelText('Play Episode One');
    expect(audio).toHaveAttribute('src', 'https://example.com/episodes/one.mp3');
    expect(audio).toHaveAttribute('controls');
  });

  it('omits the audio player when there is no audio source', async () => {
    renderEpisodePage(
      createEpisodeDetail({
        episode: createEpisode({ audioUrl: '' }),
      }),
    );

    expect(await screen.findByRole('main', { name: 'Episode detail' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Play /)).not.toBeInTheDocument();
  });

  it('renders an empty main region when the episode is unavailable', async () => {
    renderEpisodePage(null);

    expect(await screen.findByRole('main', { name: 'Episode detail' })).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Play /)).not.toBeInTheDocument();
  });
});
