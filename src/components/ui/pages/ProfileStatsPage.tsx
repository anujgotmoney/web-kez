import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

const STATS = [
  { label: 'Minutes this week', value: '1,247' },
  { label: 'Tracks played', value: '312' },
  { label: 'Quiz streak', value: '6 days' },
  { label: 'Samples saved', value: '18' },
  { label: 'Playlists built', value: '7' },
  { label: 'Guests hosted', value: '3' },
];

export default function ProfileStatsPage({ goBack }: PageProps) {
  return (
    <PageShell title="Your numbers" subtitle="The journey so far" onBack={goBack}>
      <View style={styles.grid}>
        {STATS.map((s) => (
          <View key={s.label} style={styles.cell}>
            <Text style={styles.value}>{s.value}</Text>
            <Text style={styles.label}>{s.label}</Text>
          </View>
        ))}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: {
    flexBasis: '46%', flexGrow: 1, backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  value: { color: colors.mint, fontSize: 24, fontWeight: '800' },
  label: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
});
