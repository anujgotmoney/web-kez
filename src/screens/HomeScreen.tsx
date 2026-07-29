import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../components/Artwork';
import { SectionHeader } from '../components/SectionHeader';
import { usePlayer } from '../context/PlayerContext';
import { collections, quickPicks, trackById, tracks } from '../data/catalog';
import { colors, radius, shadow } from '../theme';
import type { Collection } from '../types';

const screenWidth = Dimensions.get('window').width;
const cardWidth = Math.min(158, screenWidth * 0.4);

export function HomeScreen({
  onOpenCollection,
  onOpenSettings,
}: {
  onOpenCollection: (collection: Collection) => void;
  onOpenSettings: () => void;
}) {
  const { playCollection, history, playTrack } = usePlayer();
  const recentlyPlayed = history.length ? history.slice(0, 6).map((id) => trackById[id]).filter(Boolean) : tracks.slice(0, 6);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).toUpperCase();
  const madeForYou = collections.filter((item) => item.type !== 'album').slice(0, 4);
  const albums = collections.filter((item) => item.type === 'album');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['rgba(34,96,72,0.48)', 'rgba(7,18,15,0)']}
        style={styles.ambient}
        pointerEvents="none"
      />
      <View style={styles.header}>
        <Pressable style={styles.avatar} onPress={onOpenSettings} accessibilityLabel="Open profile and settings">
          <Text style={styles.avatarText}>A</Text>
          <View style={styles.online} />
        </Pressable>
        <View style={styles.greetingCopy}>
          <Text style={styles.eyebrow}>{today}</Text>
          <Text style={styles.greeting}>{greeting}</Text>
        </View>
        <Pressable style={styles.headerButton} onPress={() => undefined}>
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
          <View style={styles.notificationDot} />
        </Pressable>
        <Pressable style={styles.headerButton} onPress={onOpenSettings}>
          <Ionicons name="settings-outline" size={22} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.quickGrid}>
        {quickPicks.map((collection) => (
          <Pressable
            key={collection.id}
            onPress={() => onOpenCollection(collection)}
            style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          >
            <Artwork source={collection.artwork} size={54} radiusValue={9} />
            <Text style={styles.quickTitle} numberOfLines={2}>{collection.title}</Text>
            <Pressable
              hitSlop={8}
              style={styles.quickPlay}
              onPress={(event) => { event.stopPropagation(); playCollection(collection.trackIds); }}
            >
              <Ionicons name="play" size={14} color={colors.ink} />
            </Pressable>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.hero} onPress={() => onOpenCollection(collections[0])}>
        <ImageBackground source={collections[0].artwork} style={styles.heroImage} imageStyle={styles.heroImageStyle}>
          <LinearGradient colors={['rgba(4,10,8,0.10)', 'rgba(4,10,8,0.92)']} style={styles.heroShade}>
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" size={13} color={colors.mint} />
              <Text style={styles.heroBadgeText}>YOUR DAILY SOUNDTRACK</Text>
            </View>
            <Text style={styles.heroTitle}>A little energy for your day.</Text>
            <Text style={styles.heroSubtitle}>Electronic glow, warm indie and late-night R&B — mixed for you.</Text>
            <View style={styles.heroActions}>
              <Pressable style={styles.heroPlay} onPress={(event) => { event.stopPropagation(); playCollection(collections[0].trackIds); }}>
                <Ionicons name="play" size={21} color={colors.ink} />
                <Text style={styles.heroPlayText}>Play mix</Text>
              </Pressable>
              <Pressable style={styles.heroMore}><Ionicons name="ellipsis-horizontal" size={21} color={colors.text} /></Pressable>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Pressable>

      <View style={styles.section}>
        <SectionHeader title="Made for you" subtitle="Picked around your taste" onPress={() => onOpenCollection(collections[0])} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
          {madeForYou.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} onPress={() => onOpenCollection(collection)} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Jump back in" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
          {recentlyPlayed.map((track) => (
            <Pressable key={track.id} style={styles.trackCard} onPress={() => playTrack(track.id, recentlyPlayed.map((item) => item.id))}>
              <Artwork source={track.artwork} size={cardWidth} radiusValue={radius.md} />
              <Text style={styles.cardTitle} numberOfLines={1}>{track.title}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>{track.artist}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeader title="New releases for you" subtitle="Fresh this week" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
          {albums.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} onPress={() => onOpenCollection(collection)} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.discoveryBanner}>
        <View style={styles.discoveryIcon}><Ionicons name="radio" size={27} color={colors.mint} /></View>
        <View style={styles.discoveryCopy}>
          <Text style={styles.discoveryEyebrow}>DISCOVERY RADIO</Text>
          <Text style={styles.discoveryTitle}>Let the music choose.</Text>
          <Text style={styles.discoveryText}>A never-ending station shaped by what you love.</Text>
        </View>
        <Pressable style={styles.roundPlay} onPress={() => playCollection(tracks.map((track) => track.id), true)}>
          <Ionicons name="play" size={22} color={colors.ink} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

function CollectionCard({ collection, onPress }: { collection: Collection; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.collectionCard, pressed && styles.pressed]} onPress={onPress}>
      <View>
        <Artwork source={collection.artwork} size={cardWidth} radiusValue={radius.md} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.55)']} style={styles.cardShade} />
        {collection.type === 'mix' && (
          <View style={styles.mixLabel}><Text style={styles.mixText}>FOR YOU</Text></View>
        )}
      </View>
      <Text style={styles.cardTitle} numberOfLines={1}>{collection.title}</Text>
      <Text style={styles.cardSubtitle} numberOfLines={2}>{collection.subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  content: { paddingBottom: 44 },
  ambient: { position: 'absolute', left: 0, top: 0, right: 0, height: 330 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 22, gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  online: { position: 'absolute', right: 0, bottom: 1, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.mintDark, borderColor: colors.ink, borderWidth: 2 },
  greetingCopy: { flex: 1 },
  eyebrow: { color: colors.textMuted, fontSize: 9.5, letterSpacing: 1.35, fontWeight: '700' },
  greeting: { color: colors.text, fontSize: 22, letterSpacing: -0.5, fontWeight: '800', marginTop: 2 },
  headerButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  notificationDot: { position: 'absolute', right: 8, top: 6, width: 6, height: 6, borderRadius: 3, backgroundColor: colors.mint },
  quickGrid: { paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  quickCard: { width: (screenWidth - 50) / 2, height: 58, flexDirection: 'row', alignItems: 'center', borderRadius: 10, paddingLeft: 2, paddingRight: 7, gap: 9, backgroundColor: 'rgba(255,255,255,0.075)', overflow: 'hidden' },
  quickTitle: { color: colors.text, fontWeight: '700', fontSize: 12.5, flex: 1, lineHeight: 16 },
  quickPlay: { width: 25, height: 25, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74, transform: [{ scale: 0.99 }] },
  hero: { marginHorizontal: 20, height: 300, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  heroImage: { flex: 1 },
  heroImageStyle: { borderRadius: radius.lg },
  heroShade: { flex: 1, padding: 20, justifyContent: 'flex-end' },
  heroBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(7,18,15,0.72)', borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 6, marginBottom: 9 },
  heroBadgeText: { color: colors.mint, fontSize: 9.5, letterSpacing: 1.1, fontWeight: '900' },
  heroTitle: { color: colors.text, fontSize: 27, lineHeight: 30, fontWeight: '900', letterSpacing: -0.9, maxWidth: 280 },
  heroSubtitle: { color: '#D2DBD7', fontSize: 12.5, lineHeight: 18, marginTop: 7, maxWidth: 300 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 15 },
  heroPlay: { height: 43, paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.mint, flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroPlayText: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  heroMore: { width: 43, height: 43, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center' },
  section: { marginTop: 34 },
  horizontalList: { paddingHorizontal: 20, gap: 14 },
  collectionCard: { width: cardWidth },
  trackCard: { width: cardWidth },
  cardShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 55, borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md },
  mixLabel: { position: 'absolute', bottom: 9, left: 9, borderRadius: 5, backgroundColor: colors.mint, paddingHorizontal: 7, paddingVertical: 4 },
  mixText: { color: colors.ink, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 10 },
  cardSubtitle: { color: colors.textMuted, fontSize: 11.5, lineHeight: 15, marginTop: 3 },
  discoveryBanner: { marginHorizontal: 20, marginTop: 38, padding: 18, borderRadius: radius.lg, borderColor: 'rgba(114,241,184,0.18)', borderWidth: 1, backgroundColor: '#132720', flexDirection: 'row', alignItems: 'center', gap: 13 },
  discoveryIcon: { width: 49, height: 49, borderRadius: 16, backgroundColor: 'rgba(114,241,184,0.11)', alignItems: 'center', justifyContent: 'center' },
  discoveryCopy: { flex: 1 },
  discoveryEyebrow: { color: colors.mint, fontSize: 8.5, fontWeight: '900', letterSpacing: 1.3 },
  discoveryTitle: { color: colors.text, fontSize: 15.5, fontWeight: '800', marginTop: 3 },
  discoveryText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 14, marginTop: 3 },
  roundPlay: { width: 43, height: 43, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
});
