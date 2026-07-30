/**
 * Registry of the standalone UI pages. Keys are the page ids used by
 * SectionActions.openPage(...) across shelves and screens.
 */
import AlbumPage from './AlbumPage';
import ArtistPage from './ArtistPage';
import PlaylistPage from './PlaylistPage';
import DownloadedSongsPage from './DownloadedSongsPage';
import LikedSongsPage from './LikedSongsPage';
import TopPlayedPage from './TopPlayedPage';
import GuestListenersPage from './GuestListenersPage';
import MusicLanguagesPage from './MusicLanguagesPage';
import MusicMoodsDecodedPage from './MusicMoodsDecodedPage';
import ExperimentPlaylistPage from './ExperimentPlaylistPage';
import PlaylistsYouSavedPage from './PlaylistsYouSavedPage';
import CreatePlaylistPage from './CreatePlaylistPage';
import TrackRemixCreatorPage from './TrackRemixCreatorPage';
import SharePage from './SharePage';
import LyricsViewPage from './LyricsViewPage';
import NotificationsPage from './NotificationsPage';
import SettingsPage from './SettingsPage';
import HelpSupportPage from './HelpSupportPage';
import AboutAppPage from './AboutAppPage';
import ProfileStatsPage from './ProfileStatsPage';
import ReferralProgramPage from './ReferralProgramPage';
import MiniGamesHubPage from './MiniGamesHubPage';

export const PAGE_REGISTRY = {
  album: AlbumPage,
  artist: ArtistPage,
  playlist: PlaylistPage,
  'downloaded-songs': DownloadedSongsPage,
  'liked-songs': LikedSongsPage,
  'top-played': TopPlayedPage,
  'guest-listeners': GuestListenersPage,
  'music-languages': MusicLanguagesPage,
  'moods-decoded': MusicMoodsDecodedPage,
  experiment: ExperimentPlaylistPage,
  'playlists-saved': PlaylistsYouSavedPage,
  'create-playlist': CreatePlaylistPage,
  'remix-creator': TrackRemixCreatorPage,
  share: SharePage,
  lyrics: LyricsViewPage,
  notifications: NotificationsPage,
  settings: SettingsPage,
  help: HelpSupportPage,
  about: AboutAppPage,
  'profile-stats': ProfileStatsPage,
  referral: ReferralProgramPage,
  'mini-games': MiniGamesHubPage,
} as const;

export type PageId = keyof typeof PAGE_REGISTRY;

export {
  AlbumPage, ArtistPage, PlaylistPage, DownloadedSongsPage, LikedSongsPage,
  TopPlayedPage, GuestListenersPage, MusicLanguagesPage, MusicMoodsDecodedPage,
  ExperimentPlaylistPage, PlaylistsYouSavedPage, CreatePlaylistPage,
  TrackRemixCreatorPage, SharePage, LyricsViewPage, NotificationsPage,
  SettingsPage, HelpSupportPage, AboutAppPage, ProfileStatsPage,
  ReferralProgramPage, MiniGamesHubPage,
};
