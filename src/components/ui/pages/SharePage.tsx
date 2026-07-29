import React from 'react';
import { Pressable, Share, StyleSheet, Text } from 'react-native';
import { tracks } from '../../../data/catalog';
import { PageShell, Card, CardTitle, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

export default function SharePage({ goBack, params }: PageProps) {
  const t = tracks.find((x) => x.id === params?.trackId) ?? tracks[0];
  const text = `Listening to "${t.title}" by ${t.artist} on Resonate`;
  return (
    <PageShell title="Share" subtitle="Spread the frequency" onBack={goBack}>
      <Card>
        <CardTitle>{t.title}</CardTitle>
        <Text style={styles.artist}>{t.artist} · {t.album}</Text>
      </Card>
      <Pressable
        style={styles.shareBtn}
        onPress={() => Share.share({ message: text }).catch(() => {})}
        accessibilityRole="button"
      >
        <Text style={styles.shareBtnText}>Share track</Text>
      </Pressable>
      <Pressable style={styles.copyBtn} onPress={goBack} accessibilityRole="button">
        <Text style={styles.copyBtnText}>Copy link (demo)</Text>
      </Pressable>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  artist: { color: colors.textMuted, fontSize: 13 },
  shareBtn: {
    backgroundColor: colors.mint, borderRadius: 999,
    alignItems: 'center', paddingVertical: 14, marginTop: spacing.sm,
  },
  shareBtnText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  copyBtn: {
    borderRadius: 999, borderWidth: 1, borderColor: colors.line,
    alignItems: 'center', paddingVertical: 13, marginTop: spacing.md,
  },
  copyBtnText: { color: colors.text, fontWeight: '700', fontSize: 14 },
});
