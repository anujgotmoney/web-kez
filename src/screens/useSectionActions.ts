import { useMemo } from 'react';
import type { Collection, Track } from '../types';
import { usePlayer } from '../context/PlayerContext';
import { trackForSample, SAMPLE_TRACKS } from '../data/GameData';
import type { SectionActions } from '../../sections';

export type PageRoute = { id: string; params?: Record<string, string> };

/** Map shelf/speaking-page ids onto registry ids when they differ. */
const PAGE_ALIASES: Record<string, string> = {
  'library-albums': 'album',
};

/** Parse "page-id:param" style routes from shelves into id + params. */
export function parsePageRoute(raw: string): PageRoute {
  const [head, tail] = raw.split(':');
  const id = PAGE_ALIASES[head] ?? head;
  if (!tail) return { id };
  if (id === 'mini-games') return { id, params: { game: tail } };
  if (id === 'experiment') return { id, params: { mood: tail } };
  return { id, params: { value: tail } };
}

export function useSectionActions(
  onOpenPage: (route: PageRoute) => void,
  onOpenCollection?: (collection: Collection) => void,
): SectionActions {
  const { playTrack } = usePlayer();
  return useMemo(() => ({
    playTrack: (track: Track, queueTracks?: Track[]) => {
      playTrack(track.id, (queueTracks?.length ? queueTracks : undefined)?.map((t) => t.id));
    },
    openCollection: (collection: Collection) => onOpenCollection?.(collection),
    openPage: (pageId: string) => onOpenPage(parsePageRoute(pageId)),
    playSample: (sampleId: string) => {
      const sample = SAMPLE_TRACKS.find((s) => s.id === sampleId);
      const donor = sample ? trackForSample(sample) : undefined;
      if (donor) playTrack(donor.id);
    },
  }), [playTrack, onOpenPage, onOpenCollection]);
}
