import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { PageShell, Card, CardTitle, PageProps } from './_shell';
import { colors, spacing } from '../../../theme';

const FAQ = [
  { q: 'Why do samples say "available tonight"?', a: 'The Dunes session posts six fresh demo cuts daily; they rotate out at midnight to keep the shelf alive.' },
  { q: 'Is my listening uploaded anywhere?', a: 'No. Playback stays on your device. Guest sessions stream locally.' },
  { q: 'Where did my quiz streak go?', a: 'Streaks reset at midnight if the daily puzzle was skipped. Tomorrow is a new run.' },
];

export default function HelpSupportPage({ goBack }: PageProps) {
  return (
    <PageShell title="Help & support" subtitle="We keep answers short too" onBack={goBack}>
      {FAQ.map((f) => (
        <Card key={f.q}>
          <CardTitle>{f.q}</CardTitle>
          <Text style={styles.a}>{f.a}</Text>
        </Card>
      ))}
      <Pressable style={styles.contact} onPress={goBack} accessibilityRole="button">
        <Text style={styles.contactText}>Contact the studio (demo)</Text>
      </Pressable>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  a: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  contact: {
    borderRadius: 999, borderWidth: 1, borderColor: colors.line,
    alignItems: 'center', paddingVertical: 13, marginTop: spacing.sm,
  },
  contactText: { color: colors.text, fontWeight: '700', fontSize: 14 },
});
