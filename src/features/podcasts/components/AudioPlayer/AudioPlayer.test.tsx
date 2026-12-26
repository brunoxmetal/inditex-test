import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioPlayer } from '@/features/podcasts/components/AudioPlayer/AudioPlayer';

describe('AudioPlayer', () => {
  it('renders a native audio player when a source is available', () => {
    render(<AudioPlayer src="https://example.com/episode.mp3" title="Episode One" />);

    const audio = screen.getByLabelText('Play Episode One');

    expect(audio.tagName).toBe('AUDIO');
    expect(audio).toHaveAttribute('src', 'https://example.com/episode.mp3');
    expect(audio).toHaveAttribute('controls');
  });

  it('renders nothing when the episode has no audio source', () => {
    const { container } = render(<AudioPlayer src="" title="Episode One" />);

    expect(container).toBeEmptyDOMElement();
  });
});
