export function podcastDetailPath(podcastId: string): string {
  return `/podcast/${podcastId}`;
}

export function episodeDetailPath(podcastId: string, episodeId: string): string {
  return `/podcast/${podcastId}/episode/${episodeId}`;
}
