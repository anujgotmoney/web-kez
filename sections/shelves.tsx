import React from 'react';
import { Pressable, StyleSheet, Text, View, FlatList } from 'react-native';
import { colors, radius, spacing } from '../src/theme';
import { tracks, collections, quickPicks } from '../src/data/catalog';
import { SAMPLE_TRACKS, GAMES, sampleAvailabilityNote } from '../src/data/GameData';
import SectionHeader from './SectionHeader';
import SectionShelf from './SectionShelf';
import type { SectionActions, ShelfItem } from './types';

type ShelfProps = { actions: SectionActions };

const byPlaylist = collections.filter((c) => c.type === 'playlist');
const byAlbum = collections.filter((c) => c.type === 'album');
const byMix = collections.filter((c) => c.type === 'mix');

export function TrendingShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = tracks.slice(0, 8).map((track, i) => ({
    kind: 'track', track, badge: i < 3 ? `#${i + 1}` : undefined,
  }));
  return (
    <SectionShelf
      eyebrow="Right now"
      title="Trending this week"
      actionLabel="See charts"
      onAction={() => actions.openPage('top-played')}
      items={items}
      actions={actions}
    />
  );
}

export function PlaylistsShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = byPlaylist.slice(0, 8).map((collection) => ({
    kind: 'collection', collection,
  }));
  return (
    <SectionShelf
      title="Playlists for you"
      actionLabel="Your library"
      onAction={() => actions.openPage('playlists-saved')}
      items={items}
      actions={actions}
    />
  );
}

export function PopularShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = [...tracks].reverse().slice(0, 8).map((track) => ({
    kind: 'track', track,
  }));
  return (
    <SectionShelf
      eyebrow="Community pulse"
      title="Popular with listeners"
      actionLabel="Guest list"
      onAction={() => actions.openPage('guest-listeners')}
      items={items}
      actions={actions}
    />
  );
}

export function DunesSamplesShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = SAMPLE_TRACKS.map((s) => ({
    kind: 'sample', sampleId: s.id, title: s.title,
    subtitle: `${s.stage} · ${s.mood}`, badge: 'TONIGHT',
  }));
  return (
    <View style={styles.samplesSection}>
      <SectionShelf
        eyebrow="Dunes session"
        title="Six fresh samples"
        actionLabel="All samples"
        onAction={() => actions.openPage('downloaded-songs')}
        items={items}
        actions={actions}
        cardWidth={140}
      />
      <Text style={styles.sampleNote}>{sampleAvailabilityNote}</Text>
    </View>
  );
}

export function JukeboxShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = byAlbum.slice(0, 8).map((collection) => ({
    kind: 'collection', collection,
  }));
  return (
    <SectionShelf
      eyebrow="Coin slot ready"
      title="Jukebox classics"
      actionLabel="Browse albums"
      onAction={() => actions.openPage('library-albums')}
      items={items}
      actions={actions}
    />
  );
}

export function DailyQuizShelf({ actions }: ShelfProps) {
  return (
    <View style={styles.sectionPad}>
      <SectionHeader
        eyebrow="Daily puzzle"
        title="Quiz of the day"
        actionLabel="Rules"
        onAction={() => actions.openPage('mini-games')}
      />
      <Pressable style={styles.quizCard} onPress={() => actions.openPage('mini-games')} accessibilityRole="button">
        <View style={styles.quizTextCol}>
          <Text style={styles.quizTitle}>Five questions. One streak to protect.</Text>
          <Text style={styles.quizSubtitle}>New puzzle every midnight · ~2 minutes</Text>
        </View>
        <View style={styles.playChip}><Text style={styles.playChipText}>Play</Text></View>
      </Pressable>
    </View>
  );
}

export function PlayfulGamesShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = GAMES.map((g) => ({
    kind: 'tile', id: `mini-games:${g.id}`, title: g.title,
    subtitle: g.tagline, iconPng: g.icon, color: colors.inkSoft,
  }));
  return (
    <SectionShelf
      eyebrow="Brain buzz"
      title="Mini-games"
      actionLabel="Game hub"
      onAction={() => actions.openPage('mini-games')}
      items={items}
      actions={actions}
      cardWidth={168}
    />
  );
}

export function QuickMixShelf({ actions }: ShelfProps) {
  const items: ShelfItem[] = byMix.slice(0, 6).map((collection) => ({
    kind: 'collection', collection,
  }));
  const picks = quickPicks.slice(0, 4).map((pick, i) => ({
    kind: 'tile' as const,
    id: `quickmix-${i}`,
    title: 'title' in pick ? String(pick.title) : 'Quick mix',
    subtitle: 'subtitle' in pick ? String(pick.subtitle) : 'Made for you',
    color: colors.inkSoft,
  }));
  return (
    <SectionShelf
      title="Your daily mixes"
      items={[...items, ...picks]}
      actions={actions}
    />
  );
}

const styles = StyleSheet.create({
  sectionPad: { marginBottom: spacing.xl },
  samplesSection: { marginBottom: 0 },
  sampleNote: {
    color: colors.textFaint, fontSize: 11,
    marginHorizontal: spacing.screen, marginTop: -spacing.lg,
    marginBottom: spacing.xl,
  },
  quizCard: {
    marginHorizontal: spacing.screen,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quizTextCol: { flex: 1, paddingRight: spacing.md },
  quizTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  quizSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  playChip: {
    backgroundColor: colors.mint, borderRadius: 999,
    paddingHorizontal: 18, paddingVertical: 8,
  },
  playChipText: { color: colors.ink, fontWeight: '800', fontSize: 13 },
});
