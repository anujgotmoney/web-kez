import React from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { Artwork } from '../../Artwork';
import type { Track } from '../../../types';
import type { SectionActions } from '../../../../sections';

export type PageProps = {
  goBack: () => void;
  params?: Record<string, string>;
  actions?: SectionActions;
};

export function PageShell({ title, subtitle, onBack, children }: {
  title: string; subtitle?: string; onBack: () => void; children: React.ReactNode;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

export function TrackListRow({ track, onPress }: { track: Track; onPress?: () => void }) {
  return (
    <Pressable style={styles.trackRow} onPress={onPress} accessibilityRole="button">
      <Artwork source={track.artwork} size="row" />
      <View style={styles.trackMeta}>
        <Text style={styles.trackTitle} numberOfLines={1}>{track.title}</Text>
        <Text style={styles.trackArtist} numberOfLines={1}>{track.artist}</Text>
      </View>
      <Text style={styles.trackDuration}>
        {Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}
      </Text>
    </Pressable>
  );
}

export function EmptyState({ icon, title, body, cta, onCta }: {
  icon?: number; title: string; body: string; cta?: string; onCta?: () => void;
}) {
  return (
    <View style={styles.empty}>
      {icon ? <Image source={icon as ImageSourcePropType} style={styles.emptyIcon} /> : null}
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {cta ? (
        <Pressable style={styles.cta} onPress={onCta} accessibilityRole="button">
          <Text style={styles.ctaText}>{cta}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.cardTitle}>{children}</Text>;
}

export const pageStyles = styles;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.screen, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm,
  },
  backArrow: { color: colors.text, fontSize: 24, marginTop: -2 },
  headerText: { flex: 1 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  content: { paddingHorizontal: spacing.screen, paddingBottom: 120 },
  trackRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  trackMeta: { flex: 1, marginLeft: spacing.sm },
  trackTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  trackArtist: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  trackDuration: { color: colors.textFaint, fontSize: 12, marginLeft: spacing.sm },
  empty: { alignItems: 'center', paddingVertical: spacing.xl * 2, paddingHorizontal: spacing.lg },
  emptyIcon: { width: 96, height: 96, borderRadius: radius.md, marginBottom: spacing.lg },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  emptyBody: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: spacing.sm, lineHeight: 19 },
  cta: { marginTop: spacing.lg, backgroundColor: colors.mint, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 10 },
  ctaText: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
    padding: spacing.md, marginBottom: spacing.md,
  },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm },
});

export default PageShell;
