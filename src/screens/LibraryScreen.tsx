import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../components/Artwork';
import { usePlayer } from '../context/PlayerContext';
import { collections, trackById, tracks } from '../data/catalog';
import { colors, radius } from '../theme';
import type { Collection, LibraryFilter, UserPlaylist } from '../types';

const filters: LibraryFilter[] = ['All', 'Playlists', 'Albums', 'Artists', 'Downloaded'];

type Props = {
  onOpenCollection: (collection: Collection) => void;
  onOpenLiked: () => void;
  onOpenDownloads: () => void;
  onOpenPlaylist: (playlist: UserPlaylist) => void;
  onCreatePlaylist: () => void;
  onOpenSettings: () => void;
};

export function LibraryScreen({ onOpenCollection, onOpenLiked, onOpenDownloads, onOpenPlaylist, onCreatePlaylist, onOpenSettings }: Props) {
  const { liked, downloads, playlists } = usePlayer();
  const [filter, setFilter] = useState<LibraryFilter>('All');
  const [sortRecent, setSortRecent] = useState(true);
  const albums = collections.filter((item) => item.type === 'album');
  const artists = useMemo(() => {
    const map = new Map<string, typeof tracks[number]>();
    tracks.forEach((track) => map.set(track.artist, track));
    return [...map.entries()];
  }, []);
  const show = (type: LibraryFilter) => filter === 'All' || filter === type;
  const sortedPlaylists = [...playlists].sort((a, b) => sortRecent ? b.createdAt - a.createdAt : a.name.localeCompare(b.name));

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable style={styles.avatar} onPress={onOpenSettings}><Text style={styles.avatarText}>A</Text></Pressable>
        <Text style={styles.title}>Your Library</Text>
        <Pressable style={styles.headerIcon} onPress={onCreatePlaylist}><Ionicons name="add" size={28} color={colors.text} /></Pressable>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.filterActive]}>
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={styles.sortRow}>
        <Pressable style={styles.sortButton} onPress={() => setSortRecent((value) => !value)}>
          <Ionicons name="swap-vertical" size={16} color={colors.textMuted} />
          <Text style={styles.sortText}>{sortRecent ? 'Recently added' : 'Alphabetical'}</Text>
        </Pressable>
        <Ionicons name="grid-outline" size={18} color={colors.textMuted} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {show('Playlists') && (
          <>
            <LibraryRow
              title="Liked songs"
              subtitle={`${liked.size} songs`}
              onPress={onOpenLiked}
              leading={
                <LinearGradient colors={['#5436D7', '#70F3B5']} style={styles.specialArt}>
                  <Ionicons name="heart" size={27} color={colors.white} />
                </LinearGradient>
              }
              pinned
            />
            <LibraryRow
              title="Your downloads"
              subtitle={`${Object.keys(downloads).length} songs · Offline`}
              onPress={onOpenDownloads}
              leading={
                <View style={[styles.specialArt, styles.downloadArt]}>
                  <Ionicons name="arrow-down" size={27} color={colors.ink} />
                </View>
              }
              pinned={Object.keys(downloads).length > 0}
            />
            {sortedPlaylists.map((playlist) => {
              const first = playlist.trackIds[0] ? trackById[playlist.trackIds[0]] : undefined;
              return (
                <LibraryRow
                  key={playlist.id}
                  title={playlist.name}
                  subtitle={`Playlist · You · ${playlist.trackIds.length} songs`}
                  onPress={() => onOpenPlaylist(playlist)}
                  leading={<Artwork source={first?.artwork} size={68} radiusValue={11} icon="musical-notes" />}
                />
              );
            })}
            {!playlists.length && (
              <Pressable style={styles.createCard} onPress={onCreatePlaylist}>
                <View style={styles.createIcon}><Ionicons name="add" size={26} color={colors.mint} /></View>
                <View style={{ flex: 1 }}><Text style={styles.createTitle}>Create your first playlist</Text><Text style={styles.createText}>Collect songs for every moment.</Text></View>
              </Pressable>
            )}
          </>
        )}
        {show('Albums') && albums.map((album) => (
          <LibraryRow
            key={album.id}
            title={album.title}
            subtitle={`Album · ${album.owner}`}
            onPress={() => onOpenCollection(album)}
            leading={<Artwork source={album.artwork} size={68} radiusValue={11} />}
          />
        ))}
        {show('Artists') && artists.map(([artist, track]) => {
          const album = albums.find((item) => item.owner === artist);
          return (
            <LibraryRow
              key={artist}
              title={artist}
              subtitle="Artist"
              onPress={() => album && onOpenCollection(album)}
              leading={<Artwork source={track.artwork} size={68} radiusValue={34} />}
            />
          );
        })}
        {filter === 'Downloaded' && Object.keys(downloads).length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><Ionicons name="cloud-download-outline" size={37} color={colors.mint} /></View>
            <Text style={styles.emptyTitle}>Your offline music lives here</Text>
            <Text style={styles.emptyText}>Tap the download icon on any song to listen without a connection.</Text>
          </View>
        )}
        {filter === 'Downloaded' && Object.keys(downloads).length > 0 && tracks.filter((track) => downloads[track.id]).map((track) => (
          <LibraryRow
            key={track.id}
            title={track.title}
            subtitle={`Downloaded · ${track.artist}`}
            onPress={() => onOpenDownloads()}
            leading={<Artwork source={track.artwork} size={68} radiusValue={11} />}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function LibraryRow({
  title,
  subtitle,
  leading,
  onPress,
  pinned,
}: {
  title: string;
  subtitle: string;
  leading: React.ReactNode;
  onPress: () => void;
  pinned?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {leading}
      <View style={styles.rowCopy}>
        <Text numberOfLines={1} style={styles.rowTitle}>{title}</Text>
        <View style={styles.rowMeta}>
          {pinned && <Ionicons name="pin" size={12} color={colors.mint} />}
          <Text numberOfLines={1} style={styles.rowSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 17, gap: 12 },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  avatarText: { color: colors.ink, fontWeight: '900' },
  title: { color: colors.text, fontWeight: '900', fontSize: 25, letterSpacing: -0.7, flex: 1 },
  headerIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  filters: { paddingHorizontal: 20, gap: 8, paddingBottom: 14 },
  filter: { borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  filterActive: { backgroundColor: colors.mint, borderColor: colors.mint },
  filterText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: colors.ink },
  sortRow: { paddingHorizontal: 20, paddingVertical: 9, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6 },
  sortText: { color: colors.textMuted, fontSize: 11.5, fontWeight: '600' },
  content: { paddingBottom: 42, paddingTop: 3 },
  row: { paddingHorizontal: 20, minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 13 },
  pressed: { opacity: 0.68 },
  specialArt: { width: 68, height: 68, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  downloadArt: { backgroundColor: colors.mint },
  rowCopy: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 15.5, fontWeight: '700' },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  rowSubtitle: { color: colors.textMuted, fontSize: 11.5, flexShrink: 1 },
  createCard: { marginHorizontal: 20, marginVertical: 8, borderRadius: radius.md, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  createIcon: { width: 48, height: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(114,241,184,0.09)' },
  createTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  createText: { color: colors.textMuted, fontSize: 11.5, marginTop: 3 },
  empty: { alignItems: 'center', paddingHorizontal: 44, paddingTop: 70 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(114,241,184,0.08)' },
  emptyTitle: { color: colors.text, fontSize: 19, fontWeight: '900', textAlign: 'center', marginTop: 20 },
  emptyText: { color: colors.textMuted, fontSize: 12.5, lineHeight: 19, textAlign: 'center', marginTop: 8 },
});
