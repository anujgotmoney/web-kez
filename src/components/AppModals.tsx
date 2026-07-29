import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { usePlayer } from '../context/PlayerContext';
import { colors, radius, shadow } from '../theme';
import type { Track, UserPlaylist } from '../types';
import { Artwork } from './Artwork';

export function TrackOptionsModal({
  track,
  onClose,
  onOpenAlbum,
  onCreatePlaylist,
  onSleepTimer,
}: {
  track: Track | null;
  onClose: () => void;
  onOpenAlbum: (track: Track) => void;
  onCreatePlaylist: (trackId?: string) => void;
  onSleepTimer: () => void;
}) {
  const { liked, toggleLike, downloads, downloading, toggleDownload, playlists, addToPlaylist, addToQueue, playTrack, showToast } = usePlayer();
  const [showPlaylists, setShowPlaylists] = useState(false);
  useEffect(() => setShowPlaylists(false), [track]);
  if (!track) return null;
  const closeAfter = (action: () => void) => { action(); onClose(); };
  const share = () => Share.share({ message: `Listen to “${track.title}” by ${track.artist} on Resonate.` }).catch(() => undefined);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.trackHeader}>
            <Artwork source={track.artwork} size={61} radiusValue={11} />
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={styles.trackTitle}>{track.title}</Text><Text numberOfLines={1} style={styles.trackArtist}>{track.artist} · {track.album}</Text></View>
            <Pressable onPress={onClose} style={styles.close}><Ionicons name="close" size={21} color={colors.textMuted} /></Pressable>
          </View>
          <View style={styles.divider} />
          {showPlaylists ? (
            <>
              <View style={styles.subSheetHeader}>
                <Pressable onPress={() => setShowPlaylists(false)}><Ionicons name="chevron-back" size={22} color={colors.text} /></Pressable>
                <Text style={styles.subSheetTitle}>Add to playlist</Text>
                <View style={{ width: 22 }} />
              </View>
              <Pressable style={styles.menuRow} onPress={() => { onClose(); onCreatePlaylist(track.id); }}>
                <View style={[styles.menuIcon, styles.createIcon]}><Ionicons name="add" size={23} color={colors.ink} /></View>
                <View style={styles.menuCopy}><Text style={styles.menuTitle}>New playlist</Text><Text style={styles.menuSubtitle}>Start a new collection</Text></View>
              </Pressable>
              {playlists.map((playlist) => (
                <PlaylistChoice key={playlist.id} playlist={playlist} onPress={() => closeAfter(() => addToPlaylist(playlist.id, track.id))} />
              ))}
            </>
          ) : (
            <>
              <Option icon={liked.has(track.id) ? 'heart' : 'heart-outline'} active={liked.has(track.id)} title={liked.has(track.id) ? 'Remove from Liked songs' : 'Add to Liked songs'} onPress={() => closeAfter(() => toggleLike(track.id))} />
              <Option icon="add-circle-outline" title="Add to playlist" onPress={() => setShowPlaylists(true)} />
              <Option icon="list-outline" title="Add to queue" onPress={() => closeAfter(() => addToQueue(track.id))} />
              <Option
                icon={downloads[track.id] ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
                active={Boolean(downloads[track.id])}
                title={downloading.has(track.id) ? 'Downloading…' : downloads[track.id] ? 'Remove download' : 'Download for offline'}
                onPress={() => closeAfter(() => { toggleDownload(track.id); })}
              />
              <Option icon="radio-outline" title="Start song radio" onPress={() => closeAfter(() => { playTrack(track.id); showToast('Song radio started'); })} />
              <Option icon="disc-outline" title={`View album · ${track.album}`} onPress={() => closeAfter(() => onOpenAlbum(track))} />
              <Option icon="person-outline" title={`View artist · ${track.artist}`} onPress={() => closeAfter(() => onOpenAlbum(track))} />
              <Option icon="moon-outline" title="Set sleep timer" onPress={() => { onClose(); onSleepTimer(); }} />
              <Option icon="share-social-outline" title="Share song" onPress={() => closeAfter(share)} />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Option({ icon, title, active, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <View style={styles.menuIcon}><Ionicons name={icon} size={22} color={active ? colors.mint : colors.textMuted} /></View>
      <Text style={[styles.menuTitle, active && { color: colors.mint }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
    </Pressable>
  );
}

function PlaylistChoice({ playlist, onPress }: { playlist: UserPlaylist; onPress: () => void }) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <View style={styles.playlistIcon}><Ionicons name="musical-notes" size={18} color={colors.mint} /></View>
      <View style={styles.menuCopy}><Text style={styles.menuTitle}>{playlist.name}</Text><Text style={styles.menuSubtitle}>{playlist.trackIds.length} songs</Text></View>
      <Ionicons name="add-circle-outline" size={21} color={colors.textMuted} />
    </Pressable>
  );
}

export function CreatePlaylistModal({ visible, initialTrackId, onClose, onCreated }: { visible: boolean; initialTrackId?: string; onClose: () => void; onCreated?: (playlist: UserPlaylist) => void }) {
  const { createPlaylist, addToPlaylist } = usePlayer();
  const [name, setName] = useState('');
  useEffect(() => { if (visible) setName(''); }, [visible]);
  const submit = () => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const playlist = createPlaylist(cleanName);
    if (initialTrackId) addToPlaylist(playlist.id, initialTrackId);
    onCreated?.(playlist);
    onClose();
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.centerBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.dialog}>
          <View style={styles.dialogIcon}><Ionicons name="musical-notes" size={25} color={colors.mint} /></View>
          <Text style={styles.dialogTitle}>Create a playlist</Text>
          <Text style={styles.dialogText}>Give your next soundtrack a name.</Text>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder="Playlist name"
            placeholderTextColor={colors.textFaint}
            style={styles.nameInput}
            maxLength={45}
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          <View style={styles.dialogActions}>
            <Pressable style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></Pressable>
            <Pressable style={[styles.createButton, !name.trim() && { opacity: 0.45 }]} disabled={!name.trim()} onPress={submit}><Text style={styles.createText}>Create</Text></Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SleepTimerModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { sleepEndsAt, setSleepTimer } = usePlayer();
  const options = [5, 15, 30, 45, 60];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.timerSheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.timerIcon}><Ionicons name="moon" size={25} color={colors.mint} /></View>
          <Text style={styles.dialogTitle}>Sleep timer</Text>
          <Text style={styles.dialogText}>{sleepEndsAt ? 'A timer is currently active.' : 'Choose when the music should stop.'}</Text>
          <View style={styles.timerGrid}>
            {options.map((minutes) => (
              <Pressable key={minutes} style={styles.timerOption} onPress={() => { setSleepTimer(minutes); onClose(); }}>
                <Text style={styles.timerValue}>{minutes}</Text><Text style={styles.timerUnit}>min</Text>
              </Pressable>
            ))}
          </View>
          {sleepEndsAt && <Pressable style={styles.stopTimer} onPress={() => { setSleepTimer(null); onClose(); }}><Text style={styles.stopTimerText}>Turn timer off</Text></Pressable>}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.68)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.inkSoft, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 34 : 20, maxHeight: '88%', borderTopWidth: 1, borderColor: colors.line, ...shadow },
  handle: { width: 38, height: 4, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'center', marginBottom: 10 },
  trackHeader: { paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  trackTitle: { color: colors.text, fontSize: 15.5, fontWeight: '800' },
  trackArtist: { color: colors.textMuted, fontSize: 11.5, marginTop: 5 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: colors.line, marginHorizontal: 18, marginVertical: 5 },
  menuRow: { height: 57, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 11 },
  menuIcon: { width: 31, alignItems: 'center' },
  menuTitle: { color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 },
  menuCopy: { flex: 1 },
  menuSubtitle: { color: colors.textMuted, fontSize: 10.5, marginTop: 3 },
  createIcon: { height: 34, borderRadius: 11, backgroundColor: colors.mint },
  playlistIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  subSheetHeader: { height: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 19 },
  subSheetTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  centerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', backgroundColor: colors.inkSoft, borderRadius: 25, padding: 22, borderWidth: 1, borderColor: colors.line, alignItems: 'center', ...shadow },
  dialogIcon: { width: 52, height: 52, borderRadius: 17, backgroundColor: 'rgba(114,241,184,0.09)', alignItems: 'center', justifyContent: 'center' },
  dialogTitle: { color: colors.text, fontSize: 21, fontWeight: '900', marginTop: 13 },
  dialogText: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 6 },
  nameInput: { width: '100%', height: 49, marginTop: 20, backgroundColor: colors.surface, color: colors.text, borderRadius: 14, paddingHorizontal: 15, borderWidth: 1, borderColor: 'rgba(114,241,184,0.3)', fontSize: 14 },
  dialogActions: { width: '100%', flexDirection: 'row', gap: 9, marginTop: 15 },
  cancelButton: { flex: 1, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  cancelText: { color: colors.text, fontSize: 12.5, fontWeight: '700' },
  createButton: { flex: 1, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  createText: { color: colors.ink, fontSize: 12.5, fontWeight: '900' },
  timerSheet: { backgroundColor: colors.inkSoft, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 35 : 24, alignItems: 'center' },
  timerIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(114,241,184,0.09)', alignItems: 'center', justifyContent: 'center' },
  timerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 20, justifyContent: 'center' },
  timerOption: { width: '30.5%', height: 64, borderRadius: radius.md, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', paddingTop: 16, gap: 3, borderColor: colors.line, borderWidth: 1 },
  timerValue: { color: colors.text, fontSize: 20, fontWeight: '900' },
  timerUnit: { color: colors.textMuted, fontSize: 9.5 },
  stopTimer: { marginTop: 17, paddingVertical: 10, paddingHorizontal: 25 },
  stopTimerText: { color: colors.danger, fontSize: 12, fontWeight: '800' },
});
