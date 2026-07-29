import type { Track, Collection } from '../src/types';

/** Actions every shelf can fire back up into the app shell. */
export type SectionActions = {
  playTrack: (track: Track, queue?: Track[]) => void;
  openCollection: (collection: Collection) => void;
  openPage: (pageId: string) => void; // ui/pages routes, e.g. 'mini-games'
  playSample: (sampleId: string) => void;
};

export type ShelfItem =
  | { kind: 'track'; track: Track; badge?: string }
  | { kind: 'collection'; collection: Collection; badge?: string }
  | { kind: 'tile'; id: string; title: string; subtitle: string; iconPng?: number; color: string }
  | { kind: 'sample'; sampleId: string; title: string; subtitle: string; badge?: string };
