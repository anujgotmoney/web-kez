import React from 'react';
import { Pressable, Share, StyleSheet, Text } from 'react-native';
import { PageShell, Card, CardTitle, PageProps } from './_shell';
import { colors, spacing } from '../../../theme';

export default function ReferralProgramPage({ goBack }: PageProps) {
  const code = 'RESO-JAIPUR-26';
  return (
    <PageShell title="Invite & resonate" subtitle="Bring a friend, both get a week of extras" onBack={goBack}>
      <Card>
        <CardTitle>Your invite code</CardTitle>
        <Text selectable style={styles.code}>{code}</Text>
        <Text style={styles.note}>Friends enter this when they join. You both unlock guest rooms and extra daily games for a week.</Text>
      </Card>
      <Pressable
        style={styles.btn}
        onPress={() => Share.share({ message: `Join me on Resonate — use code ${code}` }).catch(() => {})}
        accessibilityRole="button"
      >
        <Text style={styles.btnText}>Share invite</Text>
      </Pressable>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  code: { color: colors.mint, fontSize: 22, fontWeight: '800', letterSpacing: 2, marginBottom: spacing.sm },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  btn: { backgroundColor: colors.mint, borderRadius: 999, alignItems: 'center', paddingVertical: 14 },
  btnText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
});
