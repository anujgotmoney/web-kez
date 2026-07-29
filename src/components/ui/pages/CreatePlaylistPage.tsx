import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

export default function CreatePlaylistPage({ goBack }: PageProps) {
  const [name, setName] = React.useState('');
  return (
    <PageShell title="New playlist" subtitle="Give it a name worth painting" onBack={goBack}>
      <TextInput
        style={styles.input}
        placeholder="e.g. Jaipur Nights"
        placeholderTextColor={colors.textFaint}
        value={name}
        onChangeText={setName}
      />
      <View style={styles.hints}>
        {['Rainy-day lo-fi', 'Gym proving grounds', 'Sunday sunroom'].map((h) => (
          <Pressable key={h} style={styles.hintChip} onPress={() => setName(h)}>
            <Text style={styles.hintText}>{h}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        style={[styles.create, name.trim() === '' && { opacity: 0.4 }]}
        disabled={name.trim() === ''}
        onPress={goBack}
        accessibilityRole="button"
      >
        <Text style={styles.createText}>{name.trim() === '' ? 'Name it first' : `Create "${name.trim()}"`}</Text>
      </Pressable>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
    color: colors.text, fontSize: 16, padding: spacing.md,
  },
  hints: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  hintChip: { borderRadius: 999, backgroundColor: colors.inkSoft, paddingHorizontal: 12, paddingVertical: 7 },
  hintText: { color: colors.mintDark, fontSize: 12, fontWeight: '600' },
  create: {
    marginTop: spacing.xl, backgroundColor: colors.mint, borderRadius: 999,
    alignItems: 'center', paddingVertical: 14,
  },
  createText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
});
