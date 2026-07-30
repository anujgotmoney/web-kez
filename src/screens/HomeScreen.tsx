import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';
import type { Collection } from '../types';
import { usePlayer } from '../context/PlayerContext';
import {
  TrendingShelf,
  PlaylistsShelf,
  PopularShelf,
  DunesSamplesShelf,
  JukeboxShelf,
  DailyQuizShelf,
  PlayfulGamesShelf,
  QuickMixShelf,
} from '../../sections';
import { useSectionActions, type PageRoute } from './useSectionActions';
import { PageOverlay } from './PageOverlay';

type Props = {
  onOpenCollection: (collection: Collection) => void;
  onOpenSettings: () => void;
};

export function HomeScreen({ onOpenCollection, onOpenSettings }: Props) {
  const [page, setPage] = React.useState<PageRoute | null>(null);
  const { currentTrack } = usePlayer();
  const actions = useSectionActions(setPage, onOpenCollection);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Image
            source={require('../../assets/branding/splash-icon.padded.png')}
            style={styles.logo}
          />
          <View style={styles.headerText}>
            <Text style={styles.greeting}>Good evening</Text>
            <Text style={styles.sub}>
              {currentTrack ? `Still vibing to ${currentTrack.title}` : 'Your feed is freshly tuned'}
            </Text>
          </View>
          <Pressable onPress={onOpenSettings} hitSlop={10} accessibilityRole="button" accessibilityLabel="Settings">
            <Ionicons name="settings-outline" size={22} color={colors.textMuted} />
          </Pressable>
        </View>

        <Pressable style={styles.hud} onPress={() => setPage({ id: 'mini-games' })} accessibilityRole="button">
          <View style={styles.hudBadge}><Ionicons name="extension-puzzle" size={16} color={colors.ink} /></View>
          <View style={styles.hudText}>
            <Text style={styles.hudTitle}>Brain buzz · 6-day streak</Text>
            <Text style={styles.hudSub}>Today's puzzle is live — protect the streak</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.mintDark} />
        </Pressable>

        <DailyQuizShelf actions={actions} />
        <TrendingShelf actions={actions} />
        <PlayfulGamesShelf actions={actions} />
        <PlaylistsShelf actions={actions} />
        <DunesSamplesShelf actions={actions} />
        <PopularShelf actions={actions} />
        <JukeboxShelf actions={actions} />
        <QuickMixShelf actions={actions} />
        <View style={{ height: 140 }} />
      </ScrollView>

      {page ? <PageOverlay page={page} actions={actions} onClose={() => setPage(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scroll: { paddingTop: spacing.lg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.screen, marginBottom: spacing.lg,
  },
  logo: { width: 42, height: 42, borderRadius: radius.sm },
  headerText: { flex: 1, marginLeft: spacing.sm },
  greeting: { color: colors.text, fontSize: 20, fontWeight: '800' },
  sub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  hud: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.screen, marginBottom: spacing.xl,
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
    padding: spacing.md,
  },
  hudBadge: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.mint,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm,
  },
  hudText: { flex: 1 },
  hudTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  hudSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
});

export default HomeScreen;
