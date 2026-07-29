import type { ImageSourcePropType } from 'react-native';

export type ArtworkKey = 'neon' | 'golden' | 'dark' | 'quiet' | 'cosmic';

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: ImageSourcePropType;
  artworkKey: ArtworkKey;
  color: string;
  accent: string;
  audioUrl: string;
  duration: number;
  explicit?: boolean;
  year: number;
  genre: string;
  lyrics: string[];
};

export type Collection = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  artwork: ImageSourcePropType;
  color: string;
  trackIds: string[];
  type: 'playlist' | 'album' | 'mix';
  owner?: string;
};

export type UserPlaylist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
};

export type TabName = 'home' | 'search' | 'library' | 'profile';
export type RepeatMode = 'off' | 'all' | 'one';
export type LibraryFilter = 'All' | 'Playlists' | 'Albums' | 'Artists' | 'Downloaded';
