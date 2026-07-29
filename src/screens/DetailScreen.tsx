import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../components/Artwork';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { artworks, trackById } from '../data/catalog';
import { colors, radius, shadow } from '../theme';
import type { Collection, Track, UserPlaylist } from '../types';

export type DetailData = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  artwork?: Collection['artwork'];
  color: string;
  trackIds: string[];
  owner: string;
  kind: 'album' | 'playlist' | 'liked' | 'downloads';
  userPlaylist?: UserPlaylist;
};

type Props = {
  data: DetailData;
  onBack: () => void;
  onTrackMore: (track: Track) => void;
  onDeletePlaylist?: (playlistId: string) => void;
};

export function DetailScreen({ data, onBack, onTrackMore, onDeletePlaylist }: Props) {
  const { playCollection, downloads, toggleDownload, showToast } = usePlayer();
  const [following, setFollowing] = useState(false);
  const songs = useMemo(() => data.trackIds.map((id) => trackById[id]).filter(Boolean), [data.trackIds]);
  const allDownloaded = songs.length > 0 && songs.every((song) => downloads[song.id]);
  const totalSeconds = songs.reduce((sum, song) => sum + song.duration, 0);
  const minutes = Math.round(totalSeconds / 60);

  const downloadAll = () => {
    if (allDownloaded) {
      songs.forEach((song) => toggleDownload(song.id));
      return;
    }
    songs.filter((song) => !downloads[song.id]).forEach((song) => toggleDownload(song.id));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={[data.color, colors.ink]} locations={[0, 0.42]} style={styles.gradient} pointerEvents="none" />
      <View style={styles.topBar}>
        <Pressable onPress={onBack} style={styles.topButton}><Ionicons name="chevron-back" size={25} color={colors.text} /></Pressable>
        <Text numberOfLines={1} style={styles.topTitle}>{data.kind === 'album' ? 'Album' : 'Playlist'}</Text>
        <Pressable style={styles.topButton}><Ionicons name="ellipsis-horizontal" size={24} color={colors.text} /></Pressable>
      </View>
      <View style={styles.hero}>
        <Artwork source={data.artwork} size={214} radiusValue={data.kind === 'liked' || data.kind === 'downloads' ? 32 : 18} style={styles.heroArt} />
        <Text style={styles.title}>{data.title}</Text>
        <Text style={styles.description}>{data.description}</Text>
        <View style={styles.ownerRow}>
          <View style={styles.ownerAvatar}><Text style={styles.ownerAvatarText}>{data.owner.charAt(0)}</Text></View>
          <Text style={styles.owner}>{data.owner}</Text>
          {data.kind === 'album' && (
            <Pressable onPress={() => { setFollowing((value) => !value); showToast(following ? 'Artist unfollowed' : 'Artist followed'); }} style={[styles.follow, following && styles.following]}>
              <Text style={[styles.followText, following && styles.followTextActive]}>{following ? 'Following' : 'Follow'}</Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.meta}>{data.subtitle} · {songs.length} songs, about {minutes} min</Text>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={() => showToast('Added to your library')} style={styles.iconButton}>
          <Ionicons name={data.kind === 'liked' ? 'heart' : 'add-circle-outline'} size={28} color={data.kind === 'liked' ? colors.mint : colors.textMuted} />
        </Pressable>
        <Pressable onPress={downloadAll} style={styles.iconButton}>
          <Ionicons name={allDownloaded ? 'arrow-down-circle' : 'arrow-down-circle-outline'} size={27} color={allDownloaded ? colors.mint : colors.textMuted} />
        </Pressable>
        {data.userPlaylist && onDeletePlaylist && (
          <Pressable onPress={() => onDeletePlaylist(data.userPlaylist!.id)} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={23} color={colors.textMuted} />
          </Pressable>
        )}
        <View style={styles.actionSpacer} />
        <Pressable onPress={() => playCollection(data.trackIds, true)} style={styles.shuffleButton}>
          <Ionicons name="shuffle" size={21} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => playCollection(data.trackIds)} style={styles.playButton}>
          <Ionicons name="play" size={30} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.trackList}>
        {songs.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            contextIds={data.trackIds}
            index={index}
            hideArtwork={data.kind === 'album'}
            onMore={onTrackMore}
          />
        ))}
        {!songs.length && (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><Ionicons name="musical-notes-outline" size={34} color={colors.mint} /></View>
            <Text style={styles.emptyTitle}>This playlist is waiting for music</Text>
            <Text style={styles.emptyText}>Find a song, tap •••, then choose “Add to playlist”.</Text>
          </View>
        )}
      </View>
      {songs.length > 0 && (
        <View style={styles.footerCard}>
          <View style={styles.footerTop}>
            <Artwork source={data.artwork ?? artworks.neon} size={52} radiusValue={12} />
            <View style={{ flex: 1 }}>
              <Text style={styles.footerEyebrow}>{data.kind === 'album' ? 'ABOUT THIS RELEASE' : 'MADE FOR LISTENING'}</Text>
              <Text style={styles.footerTitle}>{data.title}</Text>
            </View>
          </View>
          <Text style={styles.footerText}>{data.description} Streamed audio in this demo catalog is provided by SoundHelix.</Text>
        </View>
      )}
    </ScrollView>
  );
}

export function collectionToDetail(collection: Collection): DetailData {
  return {
    id: collection.id,
    title: collection.title,
    subtitle: collection.subtitle,
    description: collection.description,
    artwork: collection.artwork,
    color: collection.color,
    trackIds: collection.trackIds,
    owner: collection.owner ?? 'Resonate',
    kind: collection.type === 'album' ? 'album' : 'playlist',
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  content: { paddingBottom: 50 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 600 },
  topBar: { height: 58, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(3,8,6,0.35)' },
  topTitle: { color: colors.text, fontSize: 13, fontWeight: '700', maxWidth: 220 },
  hero: { paddingHorizontal: 22, alignItems: 'center', paddingTop: 9 },
  heroArt: { ...shadow, marginBottom: 22 },
  title: { color: colors.text, fontSize: 27, lineHeight: 32, textAlign: 'center', fontWeight: '900', letterSpacing: -0.8 },
  description: { color: '#C2CDC8', textAlign: 'center', fontSize: 12.5, lineHeight: 18, marginTop: 8, maxWidth: 330 },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 },
  ownerAvatar: { width: 25, height: 25, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  ownerAvatarText: { color: colors.ink, fontSize: 10, fontWeight: '900' },
  owner: { color: colors.text, fontSize: 12.5, fontWeight: '800' },
  follow: { borderColor: 'rgba(255,255,255,0.4)', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 5, marginLeft: 3 },
  following: { backgroundColor: colors.mint, borderColor: colors.mint },
  followText: { color: colors.text, fontSize: 10, fontWeight: '800' },
  followTextActive: { color: colors.ink },
  meta: { color: colors.textMuted, fontSize: 10.5, marginTop: 10 },
  actions: { height: 82, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 4 },
  iconButton: { width: 42, height: 48, alignItems: 'center', justifyContent: 'center' },
  actionSpacer: { flex: 1 },
  shuffleButton: { width: 45, height: 45, alignItems: 'center', justifyContent: 'center' },
  playButton: { width: 57, height: 57, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, paddingLeft: 3, ...shadow },
  trackList: { paddingBottom: 18 },
  empty: { alignItems: 'center', paddingVertical: 55, paddingHorizontal: 45 },
  emptyIcon: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(114,241,184,0.08)', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '900', textAlign: 'center', marginTop: 18 },
  emptyText: { color: colors.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 7 },
  footerCard: { margin: 20, padding: 17, backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.line, borderWidth: 1 },
  footerTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerEyebrow: { color: colors.mint, fontSize: 8.5, letterSpacing: 1.2, fontWeight: '900' },
  footerTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 4 },
  footerText: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, marginTop: 13 },
});
