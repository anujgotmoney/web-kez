import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { PageShell, Card, CardTitle, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

const LANGS = ['English', 'Hindi', 'Punjabi', 'Spanish', 'Japanese', 'Korean', 'French', 'Arabic'];

export default function MusicLanguagesPage({ goBack }: PageProps) {
  const [picked, setPicked] = React.useState<string[]>(['English']);
  return (
    <PageShell title="Music languages" subtitle="Tune discovery to your ears" onBack={goBack}>
      <Card>
        <CardTitle>Languages you listen in</CardTitle>
        <View style={styles.grid}>
          {LANGS.map((l) => {
            const on = picked.includes(l);
            return (
              <Pressable
                key={l}
                onPress={() => setPicked(on ? picked.filter((x) => x !== l) : [...picked, l])}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="button"
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{l}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderRadius: 999, borderWidth: 1, borderColor: colors.line,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  chipOn: { backgroundColor: colors.mint, borderColor: colors.mint },
  chipText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  chipTextOn: { color: colors.ink },
});
