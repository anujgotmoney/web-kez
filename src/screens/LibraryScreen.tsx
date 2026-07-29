import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';
import type { Collection } from '../types';
import { collections, tracks } from '../data/catalog';
import { usePlayer } from '../context/PlayerContext';
import { TrackRow } from '../components/TrackRow';
import { Artwork } from '../components/Artwork';
import { useSectionActions, type PageRoute } from './useSectionActions';
import { PageOverlay } from './PageOverlay';

const FILTERS = ['Playlists', 'Songs', 'Albums', 'Artists'] as const;
type Filter = (typeof FILTERS)[number];

type Props = { onOpenCollection: (collection: Collection) => void };

export function LibraryScreen({ onOpenCollection }: Props) {
  const [filter, setFilter] = React.useState<Filter>('Playlists');
  const [page, setPage] = React.useState<PageRoute | null>(null);
  const actions = useSectionActions(setPage, onOpenCollection);
  const { liked, downloads } = usePlayer();

  const playlists = collections.filter((c) => c.type === 'playlist');
  const albums = collections.filter((c) => c.type === 'album');
  const artists = Array.from(new Set(tracks.map((t) => t.artist)));
  const likedTracks = tracks.filter((t) => liked.has(t.id));
  const downloadedIds = Object.entries(downloads)
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k);
  const downloadedTracks = tracks.filter((t) => downloadedIds.includes(t.id));

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Your Library</Text>

        <Pressable style={styles.tonightCard} onPress={() => setPage({ id: 'downloaded-songs' })} accessibilityRole="button">
          <Image source={require('../../assets/icons/png/floppy.png')} style={styles.tonightIcon} />
          <View style={styles.tonightText}>
            <Text style={styles.tonightTitle}>Available tonight</Text>
            <Text style={styles.tonightSub}>
              {downloadedTracks.length > 0
                ? `${downloadedTracks.length} saved · offline-ready`
                : 'Save tracks and they live here'}
            </Text>
          </View>
          <Ionicons name="download-outline" size={20} color={colors.mint} />
        </Pressable>

        <View style={styles.filters}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, filter === f && styles.filterChipOn]}
              accessibilityRole="button"
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextOn]}>{f}</Text>
            </Pressable>
          ))}
        </View>

        {filter === 'Playlists' ? (
          <View>
            <Pressable style={styles.createRow} onPress={() => setPage({ id: 'create-playlist' })} accessibilityRole="button">
              <View style={styles.createBadge}><Ionicons name="add" size={22} color={colors.ink} /></View>
              <Text style={styles.createText}>Create playlist</Text>
            </Pressable>
            {playlists.length === 0 ? (
              <EmptyBox title="No playlists yet" body="Build one and it shows up here — paint included." />
            ) : (
              playlists.map((c) => (
                <Pressable key={c.id} style={styles.collectionRow} onPress={() => onOpenCollection(c)} accessibilityRole="button">
                  <Artwork source={c.artwork} size="row" />
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle} numberOfLines={1}>{c.title}</Text>
                    <Text style={styles.rowSub} numberOfLines={1}>{c.trackIds.length} tracks</Text>
                  </View>
                </Pressable>
              ))
            )}
            <Pressable style={styles.createRow} onPress={() => setPage({ id: 'liked-songs' })} accessibilityRole="button">
              <View style={[styles.createBadge, { backgroundColor: colors.inkSoft }]}>
                <Ionicons name="heart" size={18} color={colors.mint} />
              </View>
              <Text style={styles.createText}>Liked songs · {likedTracks.length}</Text>
            </Pressable>
          </View>
        ) : null}

        {filter === 'Songs' ? (
          tracks.length === 0 ? (
            <EmptyBox title="No songs" body="Your tracks will list here." />
          ) : (
            tracks.map((t) => (
              <TrackRow key={t.id} track={t} onPress={() => actions.playTrack(t, tracks)} />
            ))
          )
        ) : null}

        {filter === 'Albums' ? (
          albums.length === 0 ? (
            <EmptyBox title="No albums" body="Albums you save land here." />
          ) : (
            albums.map((c) => (
              <Pressable key={c.id} style={styles.collectionRow} onPress={() => onOpenCollection(c)} accessibilityRole="button">
                <Artwork source={c.artwork} size="row" />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{c.title}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>{c.subtitle}</Text>
                </View>
              </Pressable>
            ))
          )
        ) : null}

        {filter === 'Artists' ? (
          artists.length === 0 ? (
            <EmptyBox title="No artists" body="Follow artists to pin them here." />
          ) : (
            artists.map((name) => (
              <Pressable key={name} style={styles.collectionRow} onPress={() => setPage({ id: 'artist', params: { name } })} accessibilityRole="button">
                <View style={styles.artistDot}><Ionicons name="person" size={18} color={colors.mintDark} /></View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{name}</Text>
                  <Text style={styles.rowSub}>{tracks.filter((t) => t.artist === name).length} tracks</Text>
                </View>
              </Pressable>
            ))
          )
        ) : null}

        <View style={{ height: 140 }} />
      </ScrollView>

      {page ? <PageOverlay page={page} actions={actions} onClose={() => setPage(null)} /> : null}
    </View>
  );
}

function EmptyBox({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scroll: { paddingTop: spacing.lg, paddingHorizontal: spacing.screen },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: spacing.md },
  tonightCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
    padding: spacing.md, marginBottom: spacing.md,
  },
  tonightIcon: { width: 44, height: 44, borderRadius: radius.sm },
  tonightText: { flex: 1, marginLeft: spacing.sm },
  tonightTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  tonightSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  filterChip: {
    borderRadius: 999, borderWidth: 1, borderColor: colors.line,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  filterChipOn: { backgroundColor: colors.mint, borderColor: colors.mint },
  filterText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  filterTextOn: { color: colors.ink },
  createRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  createBadge: {
    width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  createText: { color: colors.text, fontSize: 14, fontWeight: '600', marginLeft: spacing.sm },
  collectionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  rowText: { flex: 1, marginLeft: spacing.sm },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  rowSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  artistDot: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.inkSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  empty: { alignItems: 'center', paddingVertical: spacing.xl * 1.5 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  emptyBody: { color: colors.textMuted, fontSize: 12, marginTop: spacing.sm, textAlign: 'center' },
});

export default LibraryScreen;
