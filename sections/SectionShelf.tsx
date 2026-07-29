import React from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius, spacing } from '../src/theme';
import { Artwork } from '../src/components/Artwork';
import SectionHeader from './SectionHeader';
import type { SectionActions, ShelfItem } from './types';

type Props = {
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  items: ShelfItem[];
  actions: SectionActions;
  /** Pixel width of each card. */
  cardWidth?: number;
};

/**
 * Generic horizontal shelf used by every Home feed section that scrolls
 * sideways: tracks, collections, icon tiles and sample cards.
 */
export function SectionShelf({
  eyebrow,
  title,
  actionLabel,
  onAction,
  items,
  actions,
  cardWidth = 148,
}: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader eyebrow={eyebrow} title={title} actionLabel={actionLabel} onAction={onAction} />
      <FlatList<ShelfItem>
        horizontal
        showsHorizontalScrollIndicator={false}
        data={items}
        keyExtractor={(item, index) => {
          switch (item.kind) {
            case 'track': return `t-${item.track.id}`;
            case 'collection': return `c-${item.collection.id}`;
            case 'tile': return `tile-${item.id}`;
            case 'sample': return `s-${item.sampleId}`;
            default: return `i-${index}`;
          }
        }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ShelfCard item={item} actions={actions} width={cardWidth} />
        )}
      />
    </View>
  );
}

function ShelfCard({ item, actions, width }: { item: ShelfItem; actions: SectionActions; width: number }) {
  if (item.kind === 'tile') {
    return (
      <Pressable
        style={[styles.tileCard, { width, backgroundColor: item.color }]}
        onPress={() => actions.openPage(item.id)}
        accessibilityRole="button"
      >
        {item.iconPng ? (
          <Image source={item.iconPng} style={styles.tileIcon} resizeMode="cover" />
        ) : null}
        <Text style={styles.tileTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.tileSubtitle} numberOfLines={2}>{item.subtitle}</Text>
      </Pressable>
    );
  }

  if (item.kind === 'sample') {
    return (
      <Pressable
        style={[styles.card, { width }]}
        onPress={() => actions.playSample(item.sampleId)}
        accessibilityRole="button"
      >
        <View style={styles.sampleArt}>
          <Image source={require('../assets/icons/png/tv.png')} style={styles.sampleIcon} resizeMode="cover" />
          {item.badge ? (
            <View style={styles.badge}><Text style={styles.badgeText}>{item.badge}</Text></View>
          ) : null}
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
      </Pressable>
    );
  }

  const isTrack = item.kind === 'track';
  const title = isTrack ? item.track.title : item.collection.title;
  const subtitle = isTrack ? item.track.artist : item.collection.subtitle;
  const artwork = isTrack ? item.track.artwork : item.collection.artwork;

  return (
    <Pressable
      style={[styles.card, { width }]}
      onPress={() =>
        isTrack ? actions.playTrack(item.track) : actions.openCollection(item.collection)
      }
      accessibilityRole="button"
    >
      <View>
        <Artwork source={artwork} size="shelf" />
        {item.badge ? (
          <View style={styles.badge}><Text style={styles.badgeText}>{item.badge}</Text></View>
        ) : null}
      </View>
      <Text style={styles.cardTitle} numberOfLines={1}>{title}</Text>
      <Text style={styles.cardSubtitle} numberOfLines={1}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.xl },
  listContent: { paddingHorizontal: spacing.screen - spacing.sm },
  card: { marginHorizontal: spacing.sm / 1.25 },
  cardTitle: {
    color: colors.text, fontSize: 13, fontWeight: '600', marginTop: spacing.sm,
  },
  cardSubtitle: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  tileCard: {
    marginHorizontal: spacing.sm / 1.25,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 150,
    justifyContent: 'flex-end',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  tileIcon: { position: 'absolute', top: 10, right: 10, width: 44, height: 44, borderRadius: radius.sm, opacity: 0.95 },
  tileTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  tileSubtitle: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  sampleArt: { borderRadius: radius.md, overflow: 'hidden' },
  sampleIcon: { width: '100%', aspectRatio: 1 },
  badge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: 'rgba(3,8,6,0.75)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm,
  },
  badgeText: { color: colors.mint, fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
});

export default SectionShelf;
