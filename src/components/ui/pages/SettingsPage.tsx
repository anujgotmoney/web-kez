import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, spacing } from '../../../theme';

const TOGGLES = [
  { id: 'bgplay', label: 'Background playback', note: 'Keep music alive when you leave the app', on: true },
  { id: 'dlwifi', label: 'Download on Wi-Fi only', note: 'Samples and saved tracks wait for Wi-Fi', on: true },
  { id: 'haptics', label: 'Haptic pulse', note: 'Tiny thumps on the big moments', on: false },
  { id: 'autonext', label: 'Autoplay similar tracks', note: 'Resonate keeps the room warm after an album ends', on: true },
];

export default function SettingsPage({ goBack }: PageProps) {
  const [state, setState] = React.useState<Record<string, boolean>>(
    Object.fromEntries(TOGGLES.map((t) => [t.id, t.on])),
  );
  return (
    <PageShell title="Settings" subtitle="Tune the machine room" onBack={goBack}>
      {TOGGLES.map((t) => (
        <View key={t.id} style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.label}>{t.label}</Text>
            <Text style={styles.note}>{t.note}</Text>
          </View>
          <Switch
            value={!!state[t.id]}
            onValueChange={(v) => setState({ ...state, [t.id]: v })}
            trackColor={{ false: colors.surface, true: colors.mintDark }}
            thumbColor={state[t.id] ? colors.mint : colors.textFaint}
          />
        </View>
      ))}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line,
  },
  col: { flex: 1, paddingRight: spacing.md },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  note: { color: colors.textMuted, fontSize: 12, marginTop: 3 },
});
