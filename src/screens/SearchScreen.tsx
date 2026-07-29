import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';
import type { Collection, Track } from '../types';
import { collections, tracks, genres } from '../data/catalog';
import { TrackRow } from '../components/TrackRow';
import { Artwork } from '../components/Artwork';
import { useSectionActions, type PageRoute } from './useSectionActions';
import { PageOverlay } from './PageOverlay';

const LENSES = ['Stations', 'Songs', 'Albums', 'Remix', 'Daily mix', 'Likes', 'Local files'] as const;
type Lens = (typeof LENSES)[number];

type Props = {
  onOpenCollection: (collection: Collection) => void;
  onTrackMore?: (track: Track) => void;
};

export function SearchScreen({ onOpenCollection }: Props) {
  const [query, setQuery] = React.useState('');
  const [lens, setLens] = React.useState<Lens>('Songs');
  const [page, setPage] = React.useState<PageRoute | null>(null);
  const actions = useSectionActions(setPage, onOpenCollection);

  const q = query.trim().toLowerCase();
  const songHits = q
    ? tracks.filter((t) => [t.title, t.artist, t.album, t.genre].some((f) => f.toLowerCase().includes(q)))
    : tracks;
  const albumHits = q
    ? collections.filter((c) => c.type === 'album' && c.title.toLowerCase().includes(q))
    : collections.filter((c) => c.type === 'album');
  const mixHits = q
    ? collections.filter((c) => c.type === 'mix' && c.title.toLowerCase().includes(q))
    : collections.filter((c) => c.type === 'mix');

  return (
    <View style={styles.root}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Tracks, moods, stations…"
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentStyle={styles.lensRow}>
          <View style={styles.lensRow}>
            {LENSES.map((l) => (
              <Pressable
                key={l}
                onPress={() => {
                  setLens(l);
                  if (l === 'Remix') setPage({ id: 'remix-creator' });
                  if (l === 'Likes') setPage({ id: 'liked-songs' });
                  if (l === 'Local files') setPage({ id: 'downloaded-songs' });
                }}
                style={[styles.lensChip, lens === l && styles.lensChipOn]}
                accessibilityRole="button"
              >
                <Text style={[styles.lensText, lens === l && styles.lensTextOn]}>{l}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {lens === 'Stations' || lens === 'Daily mix' ? (
          <View>
            <Text style={styles.groupTitle}>{lens === 'Stations' ? 'Mood stations' : 'Daily mixes'}</Text>
            {(lens === 'Stations' ? genres.map((g) => ({ id: `g-${g}`, title: `${g} radio`, subtitle: 'Endless station' })) : mixHits.map((c) => ({ id: c.id, title: c.title, subtitle: c.subtitle })))
              .slice(0, 8)
              .map((s) => (
                <Pressable key={s.id} style={styles.stationRow} onPress={() => actions.openPage('moods-decoded')} accessibilityRole="button">
                  <View style={styles.stationBadge}><Ionicons name="radio" size={16} color={colors.mint} /></View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{s.title}</Text>
                    <Text style={styles.rowSub}>{s.subtitle}</Text>
                  </View>
                </Pressable>
              ))}
          </View>
        ) : null}

        {lens === 'Songs' ? (
          <View>
            <Text style={styles.groupTitle}>{q ? `Results for "${query}"` : 'Everything, A–Z'}</Text>
            {songHits.slice(0, 40).map((t) => (
              <TrackRow key={t.id} track={t} onPress={() => actions.playTrack(t, songHits)} />
            ))}
            {songHits.length === 0 ? (
              <Text style={styles.emptyText}>Nothing matches — try a mood instead.</Text>
            ) : null}
          </View>
        ) : null}

        {lens === 'Albums' ? (
          <View>
            <Text style={styles.groupTitle}>Albums</Text>
            {albumHits.map((c) => (
              <Pressable key={c.id} style={styles.collectionRow} onPress={() => onOpenCollection(c)} accessibilityRole="button">
                <Artwork source={c.artwork} size="row" />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{c.title}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>{c.subtitle}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={{ height: 140 }} />
      </ScrollView>

      {page ? <PageOverlay page={page} actions={actions} onClose={() => setPage(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scroll: { paddingTop: spacing.lg, paddingHorizontal: spacing.screen },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: spacing.md },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
    paddingHorizontal: spacing.md, marginBottom: spacing.md,
  },
  input: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 12, marginLeft: spacing.sm },
  lensRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  lensChip: { borderRadius: 999, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 13, paddingVertical: 7 },
  lensChipOn: { backgroundColor: colors.mint, borderColor: colors.mint },
  lensText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  lensTextOn: { color: colors.ink },
  groupTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginVertical: spacing.sm },
  emptyText: { color: colors.textMuted, fontSize: 13, marginTop: spacing.lg, textAlign: 'center' },
  collectionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  rowText: { flex: 1, marginLeft: spacing.sm },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  rowSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  stationRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  stationBadge: {
    width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.inkSoft,
    alignItems: 'center', justifyContent: 'center',
  },
});

export default SearchScreen;
