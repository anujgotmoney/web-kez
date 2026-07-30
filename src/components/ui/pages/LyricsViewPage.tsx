import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { tracks } from '../../../data/catalog';
import { PageShell, PageProps } from './_shell';
import { colors, spacing } from '../../../theme';

export default function LyricsViewPage({ goBack, params }: PageProps) {
  const t = tracks.find((x) => x.id === params?.trackId) ?? tracks[0];
  return (
    <PageShell title={t.title} subtitle={`${t.artist} · sing along`} onBack={goBack}>
      {(t.lyrics?.length ?? 0) > 0 ? (
        t.lyrics.map((line, i) => (
          <Text key={i} style={[styles.line, i === 0 && styles.lineFirst]}>{line}</Text>
        ))
      ) : (
        <Text style={styles.line}>Instrumental — hum your own.</Text>
      )}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.textMuted, fontSize: 17, lineHeight: 30, textAlign: 'center', marginVertical: spacing.xs },
  lineFirst: { color: colors.text, fontWeight: '700' },
});
