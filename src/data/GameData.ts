import type { Track } from '../types';
import { tracks as catalogTracks, trackById, artworks } from './catalog';

/**
 * Game / sample data for the Resonate hubs.
 *
 * - Sample "Dunes session" tracks are playable demo items that map 1:1 onto
 *   real catalog audio so they work with the real player (and with the
 *   expo-audio stub used by the standalone page build).
 * - The quiz bank powers the Daily Puzzle Quiz and the Mini-Games hub.
 */

export type SampleTrack = {
  id: string;
  title: string;
  stage: string; // e.g. "Sample 1"
  catalogTrackId: string; // audio donor from the real catalog
  mood: string;
};

const catalogId = Object.keys(trackById);

const fallbackId = (index: number): string =>
  catalogId.length > 0 ? catalogId[index % catalogId.length] : '';

export const SAMPLE_TRACKS: SampleTrack[] = [
  { id: 'sample-1', title: 'Signal Bloom', stage: 'Sample 1', catalogTrackId: fallbackId(0), mood: 'uplifting' },
  { id: 'sample-2', title: 'Driftline', stage: 'Sample 2', catalogTrackId: fallbackId(1), mood: 'calm' },
  { id: 'sample-3', title: 'Afterparty Rain', stage: 'Sample 3', catalogTrackId: fallbackId(2), mood: 'dreamy' },
  { id: 'sample-4', title: 'Copper Fields', stage: 'Sample 4', catalogTrackId: fallbackId(3), mood: 'warm' },
  { id: 'sample-5', title: 'Night Currents', stage: 'Sample 5', catalogTrackId: fallbackId(4), mood: 'deep' },
  { id: 'sample-6', title: 'Sunroom Tape', stage: 'Sample 6', catalogTrackId: fallbackId(5), mood: 'lo-fi' },
];

export const sampleAvailabilityNote =
  'Samples available today only. Fresh cuts post at midnight.';

/** Resolve a sample to a playable catalog Track so any player surface works. */
export function trackForSample(sample: SampleTrack): Track | undefined {
  return trackById[sample.catalogTrackId];
}

export const sampleArtwork = artworks?.cosmic ?? artworks?.neon;

export type QuizQuestion = {
  id: string;
  game: 'decode' | 'tempo' | 'burst' | 'recall';
  prompt: string;
  options: string[];
  answerIndex: number;
  fact?: string;
};

const moodNames = ['Euphoric', 'Midnight', 'Sunroom', 'Static', 'Bloom', 'Drift'];

export const QUIZ_BANK: QuizQuestion[] = catalogTracks.slice(0, 8).flatMap((t, i) => [
  {
    id: `decode-${t.id}`,
    game: 'decode',
    prompt: `Which track opens with the line "${(t.lyrics?.[0] ?? '…').split(' ').slice(0, 4).join(' ')}…"?`,
    options: [t.title, moodNames[i % 6] + ' Tapes', moodNames[(i + 2) % 6] + ' Radio'],
    answerIndex: 0,
    fact: `${t.title} — ${t.artist}, ${t.year}.`,
  },
  {
    id: `tempo-${t.id}`,
    game: 'tempo',
    prompt: `Guess the genre of "${t.title}" by ${t.artist}.`,
    options: [t.genre, 'Baltic trance', 'Desert polka'].sort(() => (i % 2 ? -1 : 1)),
    answerIndex: 0,
  },
  {
    id: `burst-${t.id}`,
    game: 'burst',
    prompt: `Quick! How long is "${t.title}"?`,
    options: [
      `${Math.floor(t.duration / 60)}:${String(t.duration % 60).padStart(2, '0')}`,
      '2:10',
      '9:47',
    ],
    answerIndex: 0,
  },
  {
    id: `recall-${t.id}`,
    game: 'recall',
    prompt: `"${t.title}" lives on which album?`,
    options: [t.album, 'Golden Hour Deluxe', 'Quiet Signals'],
    answerIndex: 0,
  },
]);

export const GAMES = [
  {
    id: 'decode' as const,
    title: 'Mood Decoder',
    tagline: 'Match the lyric line to its track.',
    icon: require('../../assets/icons/png/gamepad-puzzle.png'),
    rounds: 5,
  },
  {
    id: 'tempo' as const,
    title: 'Tempo Lab',
    tagline: 'Genre guesswork under pressure.',
    icon: require('../../assets/icons/png/flask.png'),
    rounds: 5,
  },
  {
    id: 'burst' as const,
    title: 'Burst Recall',
    tagline: '60 seconds. How well do you know your library?',
    icon: require('../../assets/icons/png/gamepad.png'),
    rounds: 6,
  },
  {
    id: 'recall' as const,
    title: 'Album Trails',
    tagline: 'Trace every track home to its album.',
    icon: require('../../assets/icons/png/book.png'),
    rounds: 5,
  },
];

export type GameId = (typeof GAMES)[number]['id'];

export function questionsForGame(game: GameId): QuizQuestion[] {
  return QUIZ_BANK.filter((q) => q.game === game);
}
