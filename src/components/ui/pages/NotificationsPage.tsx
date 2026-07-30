import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

const NOTES = [
  { id: 'n1', title: 'Six new samples in the Dunes session', time: 'Tonight', unread: true },
  { id: 'n2', title: 'Your daily puzzle streak is at risk', time: '3h ago', unread: true },
  { id: 'n3', title: 'The Experiment rewrote itself overnight', time: 'This morning', unread: false },
  { id: 'n4', title: 'Welcome to Resonate 1.0', time: 'Yesterday', unread: false },
];

export default function NotificationsPage({ goBack }: PageProps) {
  return (
    <PageShell title="Notifications" subtitle="Signal, not noise" onBack={goBack}>
      {NOTES.map((n) => (
        <View key={n.id} style={styles.row}>
          <View style={[styles.dot, !n.unread && styles.dotRead]} />
          <View style={styles.col}>
            <Text style={styles.title}>{n.title}</Text>
            <Text style={styles.time}>{n.time}</Text>
          </View>
        </View>
      ))}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.mint, marginRight: spacing.md },
  dotRead: { backgroundColor: colors.textFaint },
  col: { flex: 1 },
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  time: { color: colors.textFaint, fontSize: 11, marginTop: 2 },
});
