import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import { colors, radius, spacing } from '../../../theme';

export default function AboutAppPage({ goBack }: PageProps) {
  return (
    <PageShell title="About Resonate" subtitle="Version 1.0.0" onBack={goBack}>
      <View style={styles.logoWrap}>
        <Image source={require('../../../../assets/branding/splash-icon.padded.png')} style={styles.logo} />
      </View>
      <Text style={styles.body}>
        Resonate is a pocket music studio for discovering a legal demo catalog — streaming,
        saving, rearranging, and playing games with the sounds you love. Built with React
        Native and Expo.
      </Text>
      <Text style={styles.legal}>Demo catalog only. All tracks are original compositions cleared for this app.</Text>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  logoWrap: { alignItems: 'center', marginVertical: spacing.lg },
  logo: { width: 120, height: 120, borderRadius: radius.lg },
  body: { color: colors.text, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  legal: { color: colors.textFaint, fontSize: 11, textAlign: 'center', marginTop: spacing.lg },
});
