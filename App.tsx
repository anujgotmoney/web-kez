import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomBar } from './src/components/BottomBar';
import { CreatePlaylistModal, SleepTimerModal, TrackOptionsModal } from './src/components/AppModals';
import { MiniPlayer } from './src/components/MiniPlayer';
import { PlayerProvider, usePlayer } from './src/context/PlayerContext';
import { collections, trackById } from './src/data/catalog';
import { collectionToDetail, DetailData, DetailScreen } from './src/screens/DetailScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { PlayerScreen } from './src/screens/PlayerScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { colors, radius, shadow } from './src/theme';
import type { Collection, TabName, Track, UserPlaylist } from './src/types';

type DetailRoute =
  | { type: 'collection'; id: string }
  | { type: 'liked' }
  | { type: 'downloads' }
  | { type: 'playlist'; id: string };

export default function App() {
  return (
    <SafeAreaProvider>
      <PlayerProvider>
        <ExpoStatusBar style="light" />
        <ResonateApp />
      </PlayerProvider>
    </SafeAreaProvider>
  );
}

function ResonateApp() {
  const { liked, downloads, playlists, deletePlaylist } = usePlayer();
  const [tab, setTab] = useState<TabName>('home');
  const [detailRoute, setDetailRoute] = useState<DetailRoute | null>(null);
  const [playerVisible, setPlayerVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [trackOptions, setTrackOptions] = useState<Track | null>(null);
  const [createPlaylistVisible, setCreatePlaylistVisible] = useState(false);
  const [playlistInitialTrack, setPlaylistInitialTrack] = useState<string | undefined>();
  const [sleepVisible, setSleepVisible] = useState(false);
  const [welcomed, setWelcomed] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('@resonate/welcomed')
      .then((value) => setWelcomed(value === 'true'))
      .catch(() => setWelcomed(false));
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (detailRoute) {
        setDetailRoute(null);
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [detailRoute]);

  const openCollection = useCallback((collection: Collection) => setDetailRoute({ type: 'collection', id: collection.id }), []);

  const detail = useMemo<DetailData | null>(() => {
    if (!detailRoute) return null;
    if (detailRoute.type === 'collection') {
      const collection = collections.find((item) => item.id === detailRoute.id);
      return collection ? collectionToDetail(collection) : null;
    }
    if (detailRoute.type === 'liked') {
      return {
        id: 'liked',
        title: 'Liked songs',
        subtitle: 'Playlist · You',
        description: 'Every song that made you reach for the heart button, all in one place.',
        artwork: require('./assets/covers/neon-tides.jpg'),
        color: '#4A36A8',
        trackIds: [...liked],
        owner: 'Alex Morgan',
        kind: 'liked',
      };
    }
    if (detailRoute.type === 'downloads') {
      return {
        id: 'downloads',
        title: 'Your downloads',
        subtitle: 'Offline collection · You',
        description: 'Songs saved on this Android phone and ready without a connection.',
        artwork: require('./assets/covers/quiet-mornings.jpg'),
        color: '#245F4B',
        trackIds: Object.keys(downloads),
        owner: 'Alex Morgan',
        kind: 'downloads',
      };
    }
    const playlist = playlists.find((item) => item.id === detailRoute.id);
    if (!playlist) return null;
    const first = playlist.trackIds[0] ? trackById[playlist.trackIds[0]] : undefined;
    return {
      id: playlist.id,
      title: playlist.name,
      subtitle: 'Playlist · You',
      description: 'A personal playlist made by you. Keep adding songs whenever inspiration hits.',
      artwork: first?.artwork,
      color: first?.color ?? '#264A3D',
      trackIds: playlist.trackIds,
      owner: 'Alex Morgan',
      kind: 'playlist',
      userPlaylist: playlist,
    };
  }, [detailRoute, downloads, liked, playlists]);

  const openAlbumForTrack = (track: Track) => {
    const album = collections.find((collection) => collection.type === 'album' && (collection.title === track.album || collection.owner === track.artist));
    if (album) openCollection(album);
  };

  const launchCreatePlaylist = (trackId?: string) => {
    setPlaylistInitialTrack(trackId);
    setCreatePlaylistVisible(true);
  };

  const confirmDelete = (playlistId: string) => {
    Alert.alert('Delete playlist?', 'This removes the playlist from your library. Downloaded songs will stay on your phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deletePlaylist(playlistId); setDetailRoute(null); } },
    ]);
  };

  if (welcomed === null) {
    return <SafeAreaView style={styles.appSafe}><View style={styles.loading}><View style={styles.loadingMark} /><Text style={styles.loadingName}>resonate</Text></View></SafeAreaView>;
  }
  if (!welcomed) {
    return <SafeAreaView style={styles.appSafe}><WelcomeScreen onDone={() => setWelcomed(true)} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.appSafe}>
      <View style={styles.app}>
        <View style={styles.main}>
          {detail ? (
            <DetailScreen data={detail} onBack={() => setDetailRoute(null)} onTrackMore={setTrackOptions} onDeletePlaylist={confirmDelete} />
          ) : tab === 'home' ? (
            <HomeScreen onOpenCollection={openCollection} onOpenSettings={() => setSettingsVisible(true)} />
          ) : tab === 'search' ? (
            <SearchScreen onOpenCollection={openCollection} onTrackMore={setTrackOptions} />
          ) : (
            <LibraryScreen
              onOpenCollection={openCollection}
              onOpenLiked={() => setDetailRoute({ type: 'liked' })}
              onOpenDownloads={() => setDetailRoute({ type: 'downloads' })}
              onOpenPlaylist={(playlist: UserPlaylist) => setDetailRoute({ type: 'playlist', id: playlist.id })}
              onCreatePlaylist={() => launchCreatePlaylist()}
              onOpenSettings={() => setSettingsVisible(true)}
            />
          )}
        </View>
        <MiniPlayer onOpen={() => setPlayerVisible(true)} />
        <BottomBar tab={tab} onChange={(nextTab) => { setTab(nextTab); setDetailRoute(null); }} />
        <GlobalToast />
      </View>

      <Modal visible={playerVisible} animationType="slide" onRequestClose={() => setPlayerVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <PlayerScreen onClose={() => setPlayerVisible(false)} onMore={setTrackOptions} onSleepTimer={() => setSleepVisible(true)} />
          <GlobalToast raised />
        </SafeAreaView>
      </Modal>

      <Modal visible={settingsVisible} animationType="slide" onRequestClose={() => setSettingsVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <SettingsScreen onClose={() => setSettingsVisible(false)} />
          <GlobalToast />
        </SafeAreaView>
      </Modal>

      <TrackOptionsModal
        track={trackOptions}
        onClose={() => setTrackOptions(null)}
        onOpenAlbum={openAlbumForTrack}
        onCreatePlaylist={launchCreatePlaylist}
        onSleepTimer={() => setSleepVisible(true)}
      />
      <CreatePlaylistModal
        visible={createPlaylistVisible}
        initialTrackId={playlistInitialTrack}
        onClose={() => setCreatePlaylistVisible(false)}
        onCreated={(playlist) => setDetailRoute({ type: 'playlist', id: playlist.id })}
      />
      <SleepTimerModal visible={sleepVisible} onClose={() => setSleepVisible(false)} />
    </SafeAreaView>
  );
}

function GlobalToast({ raised = false }: { raised?: boolean }) {
  const { toast } = usePlayer();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[styles.toast, raised && styles.toastRaised]}>
      <View style={styles.toastDot} />
      <Text numberOfLines={2} style={styles.toastText}>{toast}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  appSafe: { flex: 1, backgroundColor: colors.ink },
  modalSafe: { flex: 1, backgroundColor: colors.ink },
  app: { flex: 1, backgroundColor: colors.ink },
  main: { flex: 1 },
  loading: { flex: 1, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  loadingMark: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.mint },
  loadingName: { color: colors.text, fontSize: 21, fontWeight: '900', letterSpacing: -0.6 },
  toast: { position: 'absolute', bottom: 146, left: 27, right: 27, minHeight: 48, borderRadius: radius.pill, backgroundColor: '#E9FFF5', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 17, gap: 9, ...shadow },
  toastRaised: { bottom: 30 },
  toastDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.mintDark },
  toastText: { color: colors.ink, fontSize: 12, lineHeight: 16, fontWeight: '800', flexShrink: 1 },
});
