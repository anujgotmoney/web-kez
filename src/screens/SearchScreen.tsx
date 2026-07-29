import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Artwork } from '../components/Artwork';
import { SectionHeader } from '../components/SectionHeader';
import { TrackRow } from '../components/TrackRow';
import { collections, genres, tracks } from '../data/catalog';
import { colors, radius } from '../theme';
import type { Collection, Track } from '../types';

export function SearchScreen({
  onOpenCollection,
  onTrackMore,
}: {
  onOpenCollection: (collection: Collection) => void;
  onTrackMore: (track: Track) => void;
}) {
  const [query, setQuery] = useState('');
  const input = useRef<TextInput>(null);
  const normalized = query.trim().toLowerCase();
  const matchingTracks = useMemo(() => tracks.filter((track) =>
    [track.title, track.artist, track.album, track.genre].some((value) => value.toLowerCase().includes(normalized)),
  ), [normalized]);
  const matchingCollections = useMemo(() => collections.filter((collection) =>
    [collection.title, collection.subtitle, collection.owner ?? ''].some((value) => value.toLowerCase().includes(normalized)),
  ), [normalized]);
  const artists = useMemo(() => {
    const unique = new Map<string, Track>();
    matchingTracks.forEach((track) => unique.set(track.artist, track));
    return [...unique.entries()];
  }, [matchingTracks]);

  const selectGenre = (name: string) => {
    const value = name === 'New releases' || name === 'Made for you' ? '' : name;
    setQuery(value);
    if (value) input.current?.focus();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>FIND YOUR NEXT FAVORITE</Text>
          <Text style={styles.title}>Search</Text>
        </View>
        <Pressable style={styles.cameraButton}><Ionicons name="scan-outline" size={22} color={colors.text} /></Pressable>
      </View>
      <View style={[styles.searchBox, normalized.length > 0 && styles.searchActive]}>
        <Ionicons name="search" size={21} color={normalized ? colors.mint : colors.textMuted} />
        <TextInput
          ref={input}
          value={query}
          onChangeText={setQuery}
          placeholder="What do you want to listen to?"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={Keyboard.dismiss}
          accessibilityLabel="Search songs, artists and albums"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10}><Ionicons name="close-circle" size={20} color={colors.textMuted} /></Pressable>
        ) : (
          <Ionicons name="mic-outline" size={20} color={colors.textMuted} />
        )}
      </View>

      {normalized ? (
        <ScrollView contentContainerStyle={styles.resultsContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {matchingTracks.length + matchingCollections.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}><Ionicons name="search" size={38} color={colors.mint} /></View>
              <Text style={styles.emptyTitle}>No results for “{query}”</Text>
              <Text style={styles.emptyText}>Check the spelling, or try a different artist, song, album or genre.</Text>
            </View>
          ) : (
            <>
              {artists.length > 0 && (
                <View style={styles.resultSection}>
                  <SectionHeader title="Artists" />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.artistList}>
                    {artists.map(([artist, track]) => (
                      <Pressable key={artist} style={styles.artistCard} onPress={() => {
                        const album = collections.find((item) => item.owner === artist);
                        if (album) onOpenCollection(album);
                      }}>
                        <Artwork source={track.artwork} size={84} radiusValue={42} />
                        <Text numberOfLines={1} style={styles.artistName}>{artist}</Text>
                        <Text style={styles.artistLabel}>Artist</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
              {matchingTracks.length > 0 && (
                <View style={styles.resultSection}>
                  <SectionHeader title="Songs" />
                  {matchingTracks.slice(0, 10).map((track) => (
                    <TrackRow key={track.id} track={track} contextIds={matchingTracks.map((item) => item.id)} onMore={onTrackMore} />
                  ))}
                </View>
              )}
              {matchingCollections.length > 0 && (
                <View style={styles.resultSection}>
                  <SectionHeader title="Albums & playlists" />
                  {matchingCollections.map((collection) => (
                    <Pressable key={collection.id} style={styles.collectionRow} onPress={() => onOpenCollection(collection)}>
                      <Artwork source={collection.artwork} size={62} radiusValue={10} />
                      <View style={styles.collectionCopy}>
                        <Text style={styles.collectionTitle}>{collection.title}</Text>
                        <Text style={styles.collectionSubtitle}>{collection.type === 'album' ? 'Album' : 'Playlist'} · {collection.owner}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={19} color={colors.textFaint} />
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.browseContent} showsVerticalScrollIndicator={false}>
          <View style={styles.suggestionStrip}>
            <View style={styles.suggestionIcon}><Ionicons name="sparkles" size={18} color={colors.mint} /></View>
            <View style={styles.suggestionCopy}>
              <Text style={styles.suggestionTitle}>Try something new</Text>
              <Text style={styles.suggestionText}>Search “Electronic” or browse a mood below.</Text>
            </View>
            <Ionicons name="arrow-forward" size={19} color={colors.textMuted} />
          </View>
          <Text style={styles.browseTitle}>Browse everything</Text>
          <View style={styles.genreGrid}>
            {genres.map((genre) => (
              <Pressable key={genre.name} onPress={() => selectGenre(genre.name)} style={[styles.genreCard, { backgroundColor: genre.color }]}>
                <Text style={styles.genreName}>{genre.name}</Text>
                <Artwork source={genre.artwork} size={74} radiusValue={10} style={styles.genreArt} />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  header: { paddingHorizontal: 20, paddingTop: 13, paddingBottom: 18, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  eyebrow: { color: colors.mint, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 4 },
  title: { color: colors.text, fontSize: 31, letterSpacing: -1, fontWeight: '900' },
  cameraButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  searchBox: { marginHorizontal: 20, height: 51, backgroundColor: colors.surfaceRaised, borderRadius: 15, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: 'transparent' },
  searchActive: { borderColor: 'rgba(114,241,184,0.4)', backgroundColor: '#14251F' },
  input: { flex: 1, color: colors.text, fontSize: 14.5, height: 51, paddingVertical: 0 },
  browseContent: { paddingBottom: 45 },
  suggestionStrip: { margin: 20, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11, borderRadius: radius.md, backgroundColor: 'rgba(114,241,184,0.07)', borderWidth: 1, borderColor: 'rgba(114,241,184,0.15)' },
  suggestionIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(114,241,184,0.1)' },
  suggestionCopy: { flex: 1 },
  suggestionTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  suggestionText: { color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
  browseTitle: { color: colors.text, fontSize: 21, fontWeight: '900', letterSpacing: -0.4, marginHorizontal: 20, marginTop: 4, marginBottom: 15 },
  genreGrid: { paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  genreCard: { width: '48.2%', height: 104, borderRadius: radius.md, overflow: 'hidden', padding: 14 },
  genreName: { color: colors.white, fontWeight: '900', fontSize: 16, maxWidth: 100, zIndex: 2, textShadowColor: 'rgba(0,0,0,0.28)', textShadowRadius: 8 },
  genreArt: { position: 'absolute', right: -13, bottom: -16, transform: [{ rotate: '22deg' }] },
  resultsContent: { paddingBottom: 48 },
  resultSection: { marginTop: 26 },
  artistList: { paddingHorizontal: 20, gap: 20 },
  artistCard: { width: 90, alignItems: 'center' },
  artistName: { color: colors.text, fontWeight: '700', fontSize: 12.5, marginTop: 8, maxWidth: 90 },
  artistLabel: { color: colors.textFaint, fontSize: 10.5, marginTop: 2 },
  collectionRow: { minHeight: 78, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 13 },
  collectionCopy: { flex: 1 },
  collectionTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  collectionSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5, textTransform: 'capitalize' },
  empty: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 90 },
  emptyIcon: { width: 82, height: 82, borderRadius: 41, backgroundColor: 'rgba(114,241,184,0.08)', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  emptyTitle: { color: colors.text, fontWeight: '900', fontSize: 20, textAlign: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 9 },
});
