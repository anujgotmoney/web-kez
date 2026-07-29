import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePlayer } from '../context/PlayerContext';
import { colors } from '../theme';
import { Artwork } from './Artwork';

export function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const { currentTrack, isPlaying, isBuffering, position, duration, togglePlay, next, liked, toggleLike } = usePlayer();
  if (!currentTrack) return null;
  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;
  return (
    <Pressable onPress={onOpen} style={[styles.shell, { borderTopColor: `${currentTrack.accent}55` }]} accessibilityLabel="Open now playing">
      <Artwork source={currentTrack.artwork} size={48} radiusValue={7} />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>{currentTrack.title}</Text>
        <Text numberOfLines={1} style={styles.artist}>{currentTrack.artist}</Text>
      </View>
      <Pressable
        hitSlop={9}
        onPress={(event) => { event.stopPropagation(); toggleLike(currentTrack.id); }}
        style={styles.control}
      >
        <Ionicons name={liked.has(currentTrack.id) ? 'heart' : 'heart-outline'} size={22} color={liked.has(currentTrack.id) ? colors.mint : colors.text} />
      </Pressable>
      <Pressable
        hitSlop={8}
        onPress={(event) => { event.stopPropagation(); togglePlay(); }}
        style={styles.control}
      >
        {isBuffering ? <ActivityIndicator size="small" color={colors.text} /> : (
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={25} color={colors.text} />
        )}
      </Pressable>
      <Pressable
        hitSlop={8}
        onPress={(event) => { event.stopPropagation(); next(); }}
        style={styles.control}
      >
        <Ionicons name="play-skip-forward" size={21} color={colors.text} />
      </Pressable>
      <View style={styles.progressTrack}>
        <View style={[styles.progress, { width: `${progress * 100}%`, backgroundColor: currentTrack.accent }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: {
    height: 62,
    marginHorizontal: 8,
    borderRadius: 12,
    borderTopWidth: 1,
    backgroundColor: colors.surfaceRaised,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    gap: 10,
    overflow: 'hidden',
  },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: 13.5, fontWeight: '700' },
  artist: { color: colors.textMuted, fontSize: 11.5 },
  control: { width: 31, height: 42, justifyContent: 'center', alignItems: 'center' },
  progressTrack: { height: 2, position: 'absolute', left: 8, right: 8, bottom: 0, backgroundColor: 'rgba(255,255,255,0.14)' },
  progress: { height: 2 },
});
