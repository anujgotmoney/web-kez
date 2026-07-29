import Ionicons from '@expo/vector-icons/Ionicons';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../components/Artwork';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { trackById } from '../data/catalog';
import { colors, radius, shadow } from '../theme';
import type { Track } from '../types';

const screenWidth = Dimensions.get('window').width;
const artSize = Math.min(screenWidth - 52, 350);
type PlayerView = 'main' | 'lyrics' | 'queue' | 'devices';

export function PlayerScreen({ onClose, onMore, onSleepTimer }: { onClose: () => void; onMore: (track: Track) => void; onSleepTimer: () => void }) {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    position,
    duration,
    togglePlay,
    next,
    previous,
    seek,
    liked,
    toggleLike,
    downloads,
    downloading,
    toggleDownload,
    shuffle,
    toggleShuffle,
    repeat,
    cycleRepeat,
    queue,
    sleepEndsAt,
    showToast,
  } = usePlayer();
  const [view, setView] = useState<PlayerView>('main');

  useEffect(() => {
    if (!currentTrack) onClose();
  }, [currentTrack, onClose]);

  const queueTracks = useMemo(() => queue.map((id) => trackById[id]).filter(Boolean), [queue]);
  if (!currentTrack) return null;

  const share = () => Share.share({
    title: currentTrack.title,
    message: `I’m listening to “${currentTrack.title}” by ${currentTrack.artist} on Resonate.`,
  }).catch(() => undefined);

  if (view === 'lyrics') {
    const nonEmpty = currentTrack.lyrics.filter(Boolean);
    const activeLine = Math.min(Math.floor((position / Math.max(duration, 1)) * nonEmpty.length), nonEmpty.length - 1);
    return (
      <LinearGradient colors={[currentTrack.color, '#101714', colors.ink]} style={styles.screen}>
        <View style={styles.subHeader}>
          <Pressable style={styles.circleButton} onPress={() => setView('main')}><Ionicons name="chevron-down" size={25} color={colors.text} /></Pressable>
          <View style={styles.subHeaderCopy}><Text style={styles.subEyebrow}>LYRICS</Text><Text style={styles.subTitle}>{currentTrack.title}</Text></View>
          <Pressable style={styles.circleButton} onPress={share}><Ionicons name="share-outline" size={21} color={colors.text} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.lyricsFull} showsVerticalScrollIndicator={false}>
          {currentTrack.lyrics.map((line, index) => {
            const timelineIndex = currentTrack.lyrics.slice(0, index + 1).filter(Boolean).length - 1;
            const isActive = Boolean(line) && timelineIndex === activeLine;
            return line ? (
              <Pressable key={`${line}-${index}`} onPress={() => seek((timelineIndex / nonEmpty.length) * duration)}>
                <Text style={[styles.lyricLine, isActive && styles.lyricActive]}>{line}</Text>
              </Pressable>
            ) : <View key={`space-${index}`} style={{ height: 20 }} />;
          })}
          <View style={styles.lyricsCredit}><Text style={styles.lyricsCreditText}>Demo lyrics · Resonate Studio</Text></View>
        </ScrollView>
        <View style={styles.lyricsPlayer}>
          <Artwork source={currentTrack.artwork} size={46} radiusValue={7} />
          <View style={{ flex: 1 }}><Text numberOfLines={1} style={styles.lyricsPlayerTitle}>{currentTrack.title}</Text><Text style={styles.lyricsPlayerArtist}>{currentTrack.artist}</Text></View>
          <Pressable style={styles.lyricsControl} onPress={togglePlay}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={27} color={colors.ink} />
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  if (view === 'queue') {
    const currentIndex = queue.indexOf(currentTrack.id);
    return (
      <View style={styles.queueScreen}>
        <View style={styles.subHeader}>
          <Pressable style={styles.circleButton} onPress={() => setView('main')}><Ionicons name="chevron-down" size={25} color={colors.text} /></Pressable>
          <View style={styles.subHeaderCopy}><Text style={styles.subEyebrow}>PLAYING FROM</Text><Text style={styles.subTitle}>Current queue</Text></View>
          <Pressable style={styles.circleButton} onPress={() => showToast('Queue saved as a playlist')}><Ionicons name="bookmark-outline" size={20} color={colors.text} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.queueContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.queueLabel}>NOW PLAYING</Text>
          <TrackRow track={currentTrack} contextIds={queue} onMore={onMore} />
          <View style={styles.queueHeading}>
            <Text style={styles.queueLabel}>NEXT IN QUEUE</Text>
            <Pressable onPress={() => showToast('Queue cleared after current song')}><Text style={styles.clearText}>Clear</Text></Pressable>
          </View>
          {queueTracks.slice(currentIndex + 1).concat(queueTracks.slice(0, Math.max(0, currentIndex))).map((track, index) => (
            <TrackRow key={`${track.id}-${index}`} track={track} contextIds={queue} index={index} onMore={onMore} />
          ))}
        </ScrollView>
        <View style={styles.queueMini}>
          <Artwork source={currentTrack.artwork} size={44} radiusValue={7} />
          <Text numberOfLines={1} style={styles.queueMiniTitle}>{currentTrack.title}</Text>
          <Pressable onPress={togglePlay} style={styles.queueMiniControl}><Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color={colors.text} /></Pressable>
          <Pressable onPress={next} style={styles.queueMiniControl}><Ionicons name="play-skip-forward" size={21} color={colors.text} /></Pressable>
        </View>
      </View>
    );
  }

  if (view === 'devices') {
    return (
      <View style={styles.deviceScreen}>
        <View style={styles.subHeader}>
          <Pressable style={styles.circleButton} onPress={() => setView('main')}><Ionicons name="chevron-down" size={25} color={colors.text} /></Pressable>
          <View style={styles.subHeaderCopy}><Text style={styles.subEyebrow}>CONNECT</Text><Text style={styles.subTitle}>Choose a device</Text></View>
          <View style={{ width: 42 }} />
        </View>
        <View style={styles.deviceHero}>
          <LinearGradient colors={[currentTrack.accent, colors.mint]} style={styles.deviceHeroIcon}><Ionicons name="phone-portrait" size={39} color={colors.ink} /></LinearGradient>
          <Text style={styles.deviceHeroTitle}>Listening on this phone</Text>
          <Text style={styles.deviceHeroText}>Audio is playing through your current Android output. You can also use the system media panel to select Bluetooth or cast devices.</Text>
        </View>
        <Text style={styles.availableLabel}>AVAILABLE DEVICES</Text>
        <DeviceRow icon="phone-portrait-outline" name="This phone" detail="Current device" active onPress={() => setView('main')} />
        <DeviceRow icon="bluetooth" name="Bluetooth audio" detail="Open Android Bluetooth settings to connect" onPress={() => showToast('Use Android quick settings to connect Bluetooth')} />
        <DeviceRow icon="tv-outline" name="Living room" detail="No cast device found nearby" disabled onPress={() => undefined} />
        <View style={styles.deviceTip}><Ionicons name="information-circle-outline" size={20} color={colors.mint} /><Text style={styles.deviceTipText}>Resonate keeps lock-screen controls active while music plays in the background.</Text></View>
      </View>
    );
  }

  const progress = Math.max(0, Math.min(position, duration));
  return (
    <LinearGradient colors={[currentTrack.color, '#14231E', colors.ink]} locations={[0, 0.53, 1]} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.mainContent} showsVerticalScrollIndicator={false}>
        <View style={styles.handle} />
        <View style={styles.playerHeader}>
          <Pressable onPress={onClose} style={styles.circleButton}><Ionicons name="chevron-down" size={25} color={colors.text} /></Pressable>
          <View style={styles.playerHeaderCopy}>
            <Text style={styles.subEyebrow}>NOW PLAYING</Text>
            <Text numberOfLines={1} style={styles.playingFrom}>{currentTrack.album}</Text>
          </View>
          <Pressable onPress={() => onMore(currentTrack)} style={styles.circleButton}><Ionicons name="ellipsis-horizontal" size={23} color={colors.text} /></Pressable>
        </View>
        <Artwork source={currentTrack.artwork} size={artSize} radiusValue={22} style={styles.mainArt} />
        <View style={styles.trackInfo}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.trackTitle}>{currentTrack.title}</Text>
            <Text numberOfLines={1} style={styles.trackArtist}>{currentTrack.artist}</Text>
          </View>
          <Pressable onPress={() => toggleLike(currentTrack.id)} hitSlop={10}>
            <Ionicons name={liked.has(currentTrack.id) ? 'heart' : 'heart-outline'} size={27} color={liked.has(currentTrack.id) ? colors.mint : colors.text} />
          </Pressable>
        </View>
        <View style={styles.timeline}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={Math.max(duration, 1)}
            value={progress}
            minimumTrackTintColor={colors.text}
            maximumTrackTintColor="rgba(255,255,255,0.22)"
            thumbTintColor={colors.text}
            onSlidingComplete={seek}
          />
          <View style={styles.timeRow}><Text style={styles.time}>{formatTime(position)}</Text><Text style={styles.time}>-{formatTime(Math.max(0, duration - position))}</Text></View>
        </View>
        <View style={styles.transport}>
          <Pressable style={styles.sideControl} onPress={toggleShuffle}>
            <Ionicons name="shuffle" size={23} color={shuffle ? colors.mint : colors.textMuted} />
            {shuffle && <View style={styles.controlDot} />}
          </Pressable>
          <Pressable style={styles.skipControl} onPress={previous}><Ionicons name="play-skip-back" size={31} color={colors.text} /></Pressable>
          <Pressable style={styles.mainPlay} onPress={togglePlay}>
            {isBuffering ? <ActivityIndicator color={colors.ink} /> : <Ionicons name={isPlaying ? 'pause' : 'play'} size={37} color={colors.ink} />}
          </Pressable>
          <Pressable style={styles.skipControl} onPress={next}><Ionicons name="play-skip-forward" size={31} color={colors.text} /></Pressable>
          <Pressable style={styles.sideControl} onPress={cycleRepeat}>
            <Ionicons name="repeat" size={23} color={repeat !== 'off' ? colors.mint : colors.textMuted} />
            {repeat === 'one' && <Text style={styles.repeatOne}>1</Text>}
            {repeat !== 'off' && <View style={styles.controlDot} />}
          </Pressable>
        </View>
        <View style={styles.utilityRow}>
          <Pressable style={styles.utility} onPress={() => setView('devices')}><Ionicons name="phone-portrait-outline" size={20} color={colors.mint} /><Text style={styles.utilityActive}>This phone</Text></Pressable>
          <View style={styles.utilityActions}>
            <Pressable style={styles.utilityIcon} onPress={() => toggleDownload(currentTrack.id)}>
              {downloading.has(currentTrack.id) ? <ActivityIndicator size="small" color={colors.textMuted} /> : <Ionicons name={downloads[currentTrack.id] ? 'arrow-down-circle' : 'arrow-down-circle-outline'} size={21} color={downloads[currentTrack.id] ? colors.mint : colors.textMuted} />}
            </Pressable>
            <Pressable style={styles.utilityIcon} onPress={share}><Ionicons name="share-outline" size={21} color={colors.textMuted} /></Pressable>
            <Pressable style={styles.utilityIcon} onPress={() => setView('queue')}><Ionicons name="list" size={23} color={colors.textMuted} /></Pressable>
          </View>
        </View>
        <Pressable style={styles.lyricsPreview} onPress={() => setView('lyrics')}>
          <View style={styles.lyricsPreviewHeader}>
            <View><Text style={styles.lyricsEyebrow}>LIVE LYRICS</Text><Text style={styles.lyricsTitle}>Sing along</Text></View>
            <View style={styles.expandButton}><Ionicons name="expand-outline" size={17} color={colors.ink} /></View>
          </View>
          {currentTrack.lyrics.filter(Boolean).slice(0, 3).map((line, index) => (
            <Text key={line} numberOfLines={1} style={[styles.previewLine, index === 0 && styles.previewLineActive]}>{line}</Text>
          ))}
        </Pressable>
        <View style={styles.quickActions}>
          <Pressable style={styles.quickAction} onPress={onSleepTimer}>
            <Ionicons name="moon-outline" size={20} color={sleepEndsAt ? colors.mint : colors.textMuted} />
            <Text style={styles.quickActionText}>{sleepEndsAt ? 'Timer on' : 'Sleep timer'}</Text>
          </Pressable>
          <Pressable style={styles.quickAction} onPress={() => showToast('Radio started from this song')}>
            <Ionicons name="radio-outline" size={20} color={colors.textMuted} />
            <Text style={styles.quickActionText}>Go to radio</Text>
          </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function DeviceRow({ icon, name, detail, active, disabled, onPress }: { icon: keyof typeof Ionicons.glyphMap; name: string; detail: string; active?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.deviceRow, disabled && { opacity: 0.4 }]}>
      <View style={[styles.deviceIcon, active && styles.deviceIconActive]}><Ionicons name={icon} size={24} color={active ? colors.ink : colors.textMuted} /></View>
      <View style={{ flex: 1 }}><Text style={[styles.deviceName, active && { color: colors.mint }]}>{name}</Text><Text style={styles.deviceDetail}>{detail}</Text></View>
      {active && <Ionicons name="checkmark-circle" size={23} color={colors.mint} />}
    </Pressable>
  );
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00';
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  queueScreen: { flex: 1, backgroundColor: colors.ink },
  deviceScreen: { flex: 1, backgroundColor: colors.ink },
  mainContent: { paddingBottom: 42, alignItems: 'center' },
  handle: { width: 37, height: 4, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)', marginTop: 7 },
  playerHeader: { width: '100%', height: 63, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  circleButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(3,8,6,0.18)' },
  playerHeaderCopy: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  subEyebrow: { color: colors.mint, fontSize: 8.5, fontWeight: '900', letterSpacing: 1.5 },
  playingFrom: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 3, maxWidth: 230 },
  mainArt: { marginTop: 6, ...shadow },
  trackInfo: { width: '100%', paddingHorizontal: 27, flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 25 },
  trackTitle: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  trackArtist: { color: colors.textMuted, fontSize: 14, fontWeight: '500', marginTop: 4 },
  timeline: { width: '100%', paddingHorizontal: 16, marginTop: 13 },
  slider: { width: '100%', height: 28 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, marginTop: -4 },
  time: { color: colors.textMuted, fontSize: 10.5, fontVariant: ['tabular-nums'] },
  transport: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 21, marginTop: 4 },
  sideControl: { width: 42, height: 52, alignItems: 'center', justifyContent: 'center' },
  skipControl: { width: 50, height: 58, alignItems: 'center', justifyContent: 'center' },
  mainPlay: { width: 67, height: 67, borderRadius: 34, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center', paddingLeft: 2, ...shadow },
  controlDot: { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.mint },
  repeatOne: { position: 'absolute', color: colors.mint, fontSize: 7.5, fontWeight: '900' },
  utilityRow: { width: '100%', paddingHorizontal: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  utility: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  utilityActive: { color: colors.mint, fontSize: 10.5, fontWeight: '700' },
  utilityActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  utilityIcon: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center' },
  lyricsPreview: { width: screenWidth - 40, backgroundColor: colors.mint, borderRadius: radius.lg, padding: 19, marginTop: 19, overflow: 'hidden' },
  lyricsPreviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  lyricsEyebrow: { color: 'rgba(7,18,15,0.62)', fontSize: 8.5, fontWeight: '900', letterSpacing: 1.4 },
  lyricsTitle: { color: colors.ink, fontSize: 18, fontWeight: '900', marginTop: 2 },
  expandButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center' },
  previewLine: { color: 'rgba(7,18,15,0.48)', fontWeight: '900', fontSize: 19, lineHeight: 28, letterSpacing: -0.4 },
  previewLineActive: { color: colors.ink },
  quickActions: { flexDirection: 'row', width: screenWidth - 40, gap: 10, marginTop: 12 },
  quickAction: { flex: 1, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  quickActionText: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  subHeader: { height: 69, marginTop: 6, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  subHeaderCopy: { flex: 1, alignItems: 'center' },
  subTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 3 },
  lyricsFull: { padding: 25, paddingBottom: 130 },
  lyricLine: { color: 'rgba(255,255,255,0.40)', fontSize: 27, lineHeight: 37, fontWeight: '900', letterSpacing: -0.7, marginVertical: 4 },
  lyricActive: { color: colors.text, fontSize: 29 },
  lyricsCredit: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 35, paddingTop: 15 },
  lyricsCreditText: { color: colors.textFaint, fontSize: 10.5 },
  lyricsPlayer: { position: 'absolute', left: 14, right: 14, bottom: 16, height: 64, borderRadius: 16, backgroundColor: 'rgba(7,18,15,0.95)', borderColor: colors.line, borderWidth: 1, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 10 },
  lyricsPlayerTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  lyricsPlayerArtist: { color: colors.textMuted, fontSize: 10.5, marginTop: 3 },
  lyricsControl: { width: 43, height: 43, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  queueContent: { paddingBottom: 100 },
  queueLabel: { color: colors.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginHorizontal: 20, marginTop: 17, marginBottom: 8 },
  queueHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clearText: { color: colors.mint, fontSize: 11.5, fontWeight: '700', marginRight: 20, marginTop: 12 },
  queueMini: { position: 'absolute', left: 8, right: 8, bottom: 10, height: 62, borderRadius: 14, backgroundColor: colors.surfaceRaised, flexDirection: 'row', alignItems: 'center', padding: 8, gap: 10, borderWidth: 1, borderColor: colors.line },
  queueMiniTitle: { color: colors.text, fontSize: 13, fontWeight: '700', flex: 1 },
  queueMiniControl: { width: 35, height: 42, alignItems: 'center', justifyContent: 'center' },
  deviceHero: { alignItems: 'center', paddingHorizontal: 38, paddingTop: 35, paddingBottom: 35 },
  deviceHeroIcon: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 19 },
  deviceHeroTitle: { color: colors.text, fontSize: 21, fontWeight: '900' },
  deviceHeroText: { color: colors.textMuted, textAlign: 'center', fontSize: 12, lineHeight: 18, marginTop: 8 },
  availableLabel: { color: colors.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginHorizontal: 20, marginBottom: 8 },
  deviceRow: { paddingHorizontal: 20, height: 76, flexDirection: 'row', alignItems: 'center', gap: 13 },
  deviceIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  deviceIconActive: { backgroundColor: colors.mint },
  deviceName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  deviceDetail: { color: colors.textMuted, fontSize: 10.5, marginTop: 4 },
  deviceTip: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, margin: 20, padding: 15, borderRadius: radius.md, backgroundColor: 'rgba(114,241,184,0.07)' },
  deviceTipText: { color: colors.textMuted, fontSize: 11.5, lineHeight: 17, flex: 1 },
});
