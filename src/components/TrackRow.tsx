import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePlayer } from '../context/PlayerContext';
import { colors } from '../theme';
import type { Track } from '../types';
import { Artwork } from './Artwork';

type Props = {
  track: Track;
  contextIds?: string[];
  index?: number;
  compact?: boolean;
  hideArtwork?: boolean;
  onMore?: (track: Track) => void;
};

export function TrackRow({ track, contextIds, index, compact = false, hideArtwork = false, onMore }: Props) {
  const { currentTrack, isPlaying, playTrack, liked, downloads, downloading } = usePlayer();
  const active = currentTrack?.id === track.id;
  return (
    <Pressable
      onPress={() => playTrack(track.id, contextIds)}
      android_ripple={{ color: 'rgba(255,255,255,0.06)' }}
      style={({ pressed }) => [styles.row, compact && styles.rowCompact, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Play ${track.title} by ${track.artist}`}
    >
      {typeof index === 'number' && (
        <View style={styles.indexBox}>
          {active && isPlaying ? (
            <View style={styles.eq}>
              <View style={[styles.bar, { height: 10 }]} />
              <View style={[styles.bar, { height: 16 }]} />
              <View style={[styles.bar, { height: 7 }]} />
            </View>
          ) : (
            <Text style={[styles.index, active && styles.activeText]}>{index + 1}</Text>
          )}
        </View>
      )}
      {!hideArtwork && <Artwork source={track.artwork} size={compact ? 46 : 54} radiusValue={8} />}
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, active && styles.activeText]}>{track.title}</Text>
        <View style={styles.metaLine}>
          {track.explicit && <Text style={styles.explicit}>E</Text>}
          {downloads[track.id] && <Ionicons name="arrow-down-circle" size={14} color={colors.mint} />}
          {liked.has(track.id) && <Ionicons name="heart" size={13} color={colors.mint} />}
          <Text numberOfLines={1} style={styles.meta}>{track.artist} · {track.album}</Text>
        </View>
      </View>
      {downloading.has(track.id) ? (
        <ActivityIndicator size="small" color={colors.mint} style={styles.more} />
      ) : (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onMore?.(track);
          }}
          hitSlop={12}
          style={styles.more}
          accessibilityLabel={`More options for ${track.title}`}
        >
          <Ionicons name="ellipsis-horizontal" size={21} color={colors.textMuted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  rowCompact: { minHeight: 62 },
  pressed: { opacity: 0.72 },
  indexBox: { width: 22, alignItems: 'center' },
  index: { color: colors.textMuted, fontSize: 14 },
  eq: { height: 18, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  bar: { width: 2.5, backgroundColor: colors.mint, borderRadius: 2 },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 15.5, fontWeight: '600', letterSpacing: 0.1 },
  activeText: { color: colors.mint },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  meta: { color: colors.textMuted, fontSize: 12.5, flexShrink: 1 },
  explicit: {
    color: colors.ink,
    backgroundColor: colors.textMuted,
    fontSize: 9,
    fontWeight: '900',
    borderRadius: 2,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  more: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
});
