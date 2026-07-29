import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { usePlayer } from '../context/PlayerContext';
import { colors, radius } from '../theme';

export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const { settings, updateSetting, downloads, liked, playlists, showToast } = usePlayer();
  const [expanded, setExpanded] = useState<'quality' | 'storage' | null>(null);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={onClose}><Ionicons name="chevron-back" size={25} color={colors.text} /></Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
          <View style={{ flex: 1 }}><Text style={styles.name}>Alex Morgan</Text><Text style={styles.handle}>@alexlistens</Text></View>
          <Pressable style={styles.edit}><Text style={styles.editText}>Edit</Text></Pressable>
        </View>
        <View style={styles.stats}>
          <Stat value={liked.size} label="Liked" />
          <View style={styles.statLine} />
          <Stat value={playlists.length} label="Playlists" />
          <View style={styles.statLine} />
          <Stat value={Object.keys(downloads).length} label="Offline" />
        </View>

        <Section title="ACCOUNT">
          <Row icon="person-outline" title="Account" subtitle="Profile, email and privacy" onPress={() => showToast('Account profile is ready')} />
          <Row icon="notifications-outline" title="Notifications" subtitle="New music and playlist updates" onPress={() => showToast('Notification preferences saved')} />
          <Row icon="shield-checkmark-outline" title="Privacy & social" subtitle="Listening activity is private" onPress={() => showToast('Your listening stays private')} />
        </Section>

        <Section title="PLAYBACK">
          <ToggleRow icon="infinite-outline" title="Autoplay" subtitle="Keep listening when your queue ends" value={settings.autoplay} onChange={(value) => updateSetting('autoplay', value)} />
          <ToggleRow icon="pulse-outline" title="Normalize volume" subtitle="Keep every song at a similar level" value={settings.normalize} onChange={(value) => updateSetting('normalize', value)} />
          <ToggleRow icon="play-skip-forward-outline" title="Gapless playback" subtitle="Remove pauses between songs" value={settings.gapless} onChange={(value) => updateSetting('gapless', value)} />
          <ToggleRow icon="alert-circle-outline" title="Allow explicit content" subtitle="Show songs marked explicit" value={settings.explicit} onChange={(value) => updateSetting('explicit', value)} />
          <Row icon="options-outline" title="Crossfade" subtitle="Off" badge="0 sec" onPress={() => showToast('Crossfade is off')} />
        </Section>

        <Section title="AUDIO QUALITY">
          <ToggleRow icon="sparkles-outline" title="High quality streaming" subtitle="Best sound on Wi-Fi" value={settings.highQuality} onChange={(value) => updateSetting('highQuality', value)} />
          <ToggleRow icon="leaf-outline" title="Data saver" subtitle="Use less mobile data" value={settings.dataSaver} onChange={(value) => updateSetting('dataSaver', value)} />
          <Row
            icon="musical-note-outline"
            title="Audio quality details"
            subtitle={settings.highQuality ? 'Up to 320 kbps' : 'Automatic'}
            onPress={() => setExpanded(expanded === 'quality' ? null : 'quality')}
          />
          {expanded === 'quality' && (
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Smart quality</Text>
              <Text style={styles.infoText}>Resonate adapts streaming quality to your connection. Downloads keep their original demo-stream quality.</Text>
            </View>
          )}
        </Section>

        <Section title="STORAGE">
          <Row icon="download-outline" title="Downloads" subtitle={`${Object.keys(downloads).length} songs saved on this device`} onPress={() => setExpanded(expanded === 'storage' ? null : 'storage')} />
          {expanded === 'storage' && (
            <View style={styles.storageCard}>
              <View style={styles.storageTrack}><View style={[styles.storageFill, { width: `${Math.min(Object.keys(downloads).length * 11 + 5, 88)}%` }]} /></View>
              <View style={styles.storageMeta}><Text style={styles.infoText}>Resonate downloads</Text><Text style={styles.infoText}>Device storage</Text></View>
            </View>
          )}
          <Row icon="trash-outline" title="Clear cache" subtitle="Free temporary streaming data" onPress={() => showToast('Streaming cache cleared')} />
        </Section>

        <Section title="ABOUT">
          <Row icon="information-circle-outline" title="About Resonate" subtitle="Version 1.0.0 · Native Android app" onPress={() => showToast('Made with care for music lovers')} />
          <Row icon="document-text-outline" title="Audio & credits" subtitle="Demo catalog and source information" onPress={() => Linking.openURL('https://www.soundhelix.com/audio-examples').catch(() => showToast('Could not open the link'))} />
          <Row icon="help-circle-outline" title="Help" subtitle="Playback and download tips" onPress={() => showToast('Tip: long-press and menus are available throughout the app')} />
        </Section>

        <Pressable style={styles.signOut} onPress={() => showToast('Demo profile stays signed in')}><Text style={styles.signOutText}>Sign out</Text></Pressable>
        <Text style={styles.footer}>Resonate is an original music player demo. It does not scrape or redistribute commercial catalogs. Audio streams are public examples from SoundHelix.</Text>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text><View style={styles.sectionCard}>{children}</View></View>;
}

function Row({ icon, title, subtitle, badge, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; badge?: string; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.rowIcon}><Ionicons name={icon} size={20} color={colors.mint} /></View>
      <View style={{ flex: 1 }}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowSubtitle}>{subtitle}</Text></View>
      {badge && <Text style={styles.badge}>{badge}</Text>}
      <Ionicons name="chevron-forward" size={17} color={colors.textFaint} />
    </Pressable>
  );
}

function ToggleRow({ icon, title, subtitle, value, onChange }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}><Ionicons name={icon} size={20} color={colors.mint} /></View>
      <View style={{ flex: 1 }}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowSubtitle}>{subtitle}</Text></View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: '#34423D', true: colors.mintDark }} thumbColor={value ? colors.text : '#AFBBB6'} />
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  header: { height: 63, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  back: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  content: { paddingBottom: 45 },
  profile: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 13 },
  avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.ink, fontWeight: '900', fontSize: 23 },
  name: { color: colors.text, fontSize: 19, fontWeight: '900' },
  handle: { color: colors.textMuted, fontSize: 11.5, marginTop: 4 },
  edit: { borderRadius: radius.pill, borderColor: colors.line, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 7 },
  editText: { color: colors.text, fontSize: 11, fontWeight: '800' },
  stats: { marginHorizontal: 20, height: 64, borderRadius: radius.md, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', borderColor: colors.line, borderWidth: 1 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.text, fontWeight: '900', fontSize: 17 },
  statLabel: { color: colors.textMuted, fontSize: 9.5, marginTop: 3 },
  statLine: { width: 1, height: 28, backgroundColor: colors.line },
  section: { marginTop: 27 },
  sectionTitle: { color: colors.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginHorizontal: 22, marginBottom: 8 },
  sectionCard: { marginHorizontal: 14, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  row: { minHeight: 69, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 13, borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: 'rgba(114,241,184,0.08)', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { color: colors.text, fontSize: 13.5, fontWeight: '700' },
  rowSubtitle: { color: colors.textMuted, fontSize: 10.5, marginTop: 3 },
  badge: { color: colors.textMuted, fontSize: 10.5 },
  infoCard: { padding: 14, margin: 12, borderRadius: radius.md, backgroundColor: colors.inkSoft },
  infoTitle: { color: colors.mint, fontSize: 12, fontWeight: '800' },
  infoText: { color: colors.textMuted, fontSize: 10.5, lineHeight: 16, marginTop: 4 },
  storageCard: { padding: 14 },
  storageTrack: { height: 7, borderRadius: 4, backgroundColor: '#33423D', overflow: 'hidden' },
  storageFill: { height: 7, backgroundColor: colors.mint, borderRadius: 4 },
  storageMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  signOut: { height: 48, marginHorizontal: 20, marginTop: 30, borderRadius: radius.pill, borderColor: 'rgba(255,107,121,0.35)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  signOutText: { color: colors.danger, fontWeight: '800', fontSize: 13 },
  footer: { color: colors.textFaint, fontSize: 9.5, lineHeight: 15, textAlign: 'center', marginHorizontal: 36, marginTop: 20 },
});
