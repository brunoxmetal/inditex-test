import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EpisodeList } from '@/features/podcasts/components/EpisodeList/EpisodeList';
import { createEpisode } from '@/test/fixtures/podcasts';
import { renderWithRouter } from '@/test/render';

describe('EpisodeList', () => {
  it('renders episode links with formatted publication dates and durations', () => {
    renderWithRouter(
      <EpisodeList
        podcastId="1535809341"
        episodes={[
          createEpisode({
            id: '1001',
            title: 'Episode One',
            publishedAt: '2026-01-05T23:30:00Z',
            durationMs: 3_725_000,
          }),
          createEpisode({
            id: '1002',
            title: 'Episode Two',
            publishedAt: '2026-12-31T00:00:00Z',
            durationMs: 59_000,
          }),
        ]}
      />,
    );

    expect(screen.getByRole('table', { name: 'Episodes' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Date' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Duration' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Episode One' })).toHaveAttribute(
      'href',
      '/podcast/1535809341/episode/1001',
    );
    expect(screen.getByRole('link', { name: 'Episode Two' })).toHaveAttribute(
      'href',
      '/podcast/1535809341/episode/1002',
    );
    expect(screen.getByText('5/1/2026')).toBeInTheDocument();
    expect(screen.getByText('1:02:05')).toBeInTheDocument();
    expect(screen.getByText('31/12/2026')).toBeInTheDocument();
    expect(screen.getByText('0:59')).toBeInTheDocument();
  });
});
