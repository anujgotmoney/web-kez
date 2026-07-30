import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';
import { usePlayer } from '../context/PlayerContext';
import { useSectionActions, type PageRoute } from './useSectionActions';
import { PageOverlay } from './PageOverlay';

type Props = {
  onSignOut: () => void;
};

type MenuItem = { id: string; label: string; note?: string; icon: keyof typeof Ionicons.glyphMap };

const JOURNEY: MenuItem[] = [
  { id: 'profile-stats', label: 'Your numbers', note: 'Minutes, streaks, saves', icon: 'stats-chart' },
  { id: 'top-played', label: 'Top played', note: "This week's rotation", icon: 'podium' },
  { id: 'guest-listeners', label: 'Guest listeners', note: 'Listening rooms', icon: 'people' },
];

const SOCIAL: MenuItem[] = [
  { id: 'referral', label: 'Invite & resonate', note: 'You both get extras', icon: 'gift' },
  { id: 'share', label: 'Share the app', icon: 'share-social' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications' },
];

const ACCOUNT: MenuItem[] = [
  { id: 'music-languages', label: 'Music languages', icon: 'language' },
  { id: 'moods-decoded', label: 'Moods, decoded', icon: 'color-wand' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'help', label: 'Help & support', icon: 'help-buoy' },
  { id: 'about', label: 'About Resonate', icon: 'information-circle' },
];

export function ProfileScreen({ onSignOut }: Props) {
  const [page, setPage] = React.useState<PageRoute | null>(null);
  const actions = useSectionActions(setPage);
  const { history, liked, playlists } = usePlayer();

  const groups: { title: string; items: MenuItem[] }[] = [
    { title: 'Your journey', items: JOURNEY },
    { title: 'Social', items: SOCIAL },
    { title: 'Your account', items: ACCOUNT },
  ];

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Image source={require('../../assets/branding/splash-icon.padded.png')} style={styles.avatar} />
          <Text style={styles.name}>Resonate Listener</Text>
          <Text style={styles.handle}>@jaipur-frequencies</Text>
          <View style={styles.chipRow}>
            <View style={styles.chip}><Text style={styles.chipValue}>{history?.length ?? 0}</Text><Text style={styles.chipLabel}>plays</Text></View>
            <View style={styles.chip}><Text style={styles.chipValue}>{liked.size}</Text><Text style={styles.chipLabel}>liked</Text></View>
            <View style={styles.chip}><Text style={styles.chipValue}>{playlists.length}</Text><Text style={styles.chipLabel}>playlists</Text></View>
          </View>
        </View>

        {groups.map((g) => (
          <View key={g.title} style={styles.group}>
            <Text style={styles.groupTitle}>{g.title}</Text>
            {g.items.map((item) => (
              <Pressable key={item.id} style={styles.menuRow} onPress={() => setPage({ id: item.id })} accessibilityRole="button">
                <View style={styles.menuIcon}><Ionicons name={item.icon} size={17} color={colors.mintDark} /></View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.label}</Text>
                  {item.note ? <Text style={styles.rowSub}>{item.note}</Text> : null}
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
              </Pressable>
            ))}
          </View>
        ))}

        <Pressable style={styles.signOut} onPress={onSignOut} accessibilityRole="button">
          <Ionicons name="log-out-outline" size={16} color={colors.danger} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
        <View style={{ height: 140 }} />
      </ScrollView>

      {page ? <PageOverlay page={page} actions={actions} onClose={() => setPage(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scroll: { paddingTop: spacing.lg },
  hero: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: { width: 88, height: 88, borderRadius: 44, marginBottom: spacing.sm },
  name: { color: colors.text, fontSize: 20, fontWeight: '800' },
  handle: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  chipRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  chip: {
    backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 8,
    alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  chipValue: { color: colors.mint, fontSize: 16, fontWeight: '800' },
  chipLabel: { color: colors.textMuted, fontSize: 10 },
  group: { marginHorizontal: spacing.screen, marginBottom: spacing.lg },
  groupTitle: { color: colors.textFaint, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: spacing.sm },
  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.sm, marginBottom: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  menuIcon: {
    width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.inkSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  rowText: { flex: 1, marginLeft: spacing.sm },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  rowSub: { color: colors.textMuted, fontSize: 11, marginTop: 1 },
  signOut: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginHorizontal: spacing.screen, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(255,107,121,0.35)', paddingVertical: 13,
  },
  signOutText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});

export default ProfileScreen;
