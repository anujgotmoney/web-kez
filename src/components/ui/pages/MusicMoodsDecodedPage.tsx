import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

const MOODS = [
  { id: 'calm', name: 'Calm', icon: require('../../../../assets/icons/png/cat.png'), blurb: 'Purr-level volume, zero edges.' },
  { id: 'party', name: 'Party', icon: require('../../../../assets/icons/png/donut.png'), blurb: 'Sugar-rush choruses only.' },
  { id: 'focus', name: 'Focus', icon: require('../../../../assets/icons/png/flask.png'), blurb: 'Lab-tested concentration loops.' },
  { id: 'vacay', name: 'Vacay', icon: require('../../../../assets/icons/png/parasol.png'), blurb: 'Beach-chair frequencies.' },
];

export default function MusicMoodsDecodedPage({ goBack, actions }: PageProps) {
  return (
    <PageShell title="Moods, decoded" subtitle="What each Resonate mood actually does" onBack={goBack}>
      {MOODS.map((m) => (
        <Pressable key={m.id} style={styles.row} onPress={() => actions?.openPage(`experiment:${m.id}`)} accessibilityRole="button">
          <Image source={m.icon} style={styles.icon} />
          <View style={styles.col}>
            <Text style={styles.name}>{m.name}</Text>
            <Text style={styles.blurb}>{m.blurb}</Text>
          </View>
        </Pressable>
      ))}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  icon: { width: 64, height: 64, borderRadius: radius.md },
  col: { flex: 1, marginLeft: spacing.md },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  blurb: { color: colors.textMuted, fontSize: 12, marginTop: 3 },
});
