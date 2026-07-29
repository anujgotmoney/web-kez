import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { artworks } from '../data/catalog';
import { colors, radius, shadow } from '../theme';
import { Artwork } from '../components/Artwork';

const width = Dimensions.get('window').width;

export function WelcomeScreen({ onDone }: { onDone: () => void }) {
  const finish = () => {
    AsyncStorage.setItem('@resonate/welcomed', 'true').catch(() => undefined);
    onDone();
  };
  return (
    <LinearGradient colors={['#19382D', colors.ink, '#050B09']} style={styles.screen}>
      <View style={styles.brand}>
        <View style={styles.logo}><Ionicons name="pulse" size={22} color={colors.ink} /></View>
        <Text style={styles.brandName}>resonate</Text>
      </View>
      <View style={styles.artStage}>
        <Artwork source={artworks.neon} size={width * 0.52} radiusValue={24} style={[styles.album, styles.albumMain]} />
        <Artwork source={artworks.golden} size={width * 0.36} radiusValue={20} style={[styles.album, styles.albumLeft]} />
        <Artwork source={artworks.dark} size={width * 0.34} radiusValue={18} style={[styles.album, styles.albumRight]} />
        <View style={styles.play}><Ionicons name="play" size={25} color={colors.ink} /></View>
      </View>
      <View style={styles.copy}>
        <View style={styles.eyebrowRow}><View style={styles.eyebrowLine} /><Text style={styles.eyebrow}>YOUR MUSIC, YOUR MOMENT</Text><View style={styles.eyebrowLine} /></View>
        <Text style={styles.title}>Every mood deserves a soundtrack.</Text>
        <Text style={styles.subtitle}>Stream, save, discover and build playlists — with no premium tier and no distractions.</Text>
        <View style={styles.features}>
          <Feature icon="radio-outline" label="Curated discovery" />
          <Feature icon="cloud-download-outline" label="Offline listening" />
          <Feature icon="sparkles-outline" label="Always free" />
        </View>
      </View>
      <Pressable style={styles.button} onPress={finish}>
        <Text style={styles.buttonText}>Start listening</Text>
        <Ionicons name="arrow-forward" size={20} color={colors.ink} />
      </Pressable>
      <Text style={styles.terms}>By continuing, you agree to use the included legal demo catalog.</Text>
    </LinearGradient>
  );
}

function Feature({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return <View style={styles.feature}><View style={styles.featureIcon}><Ionicons name={icon} size={16} color={colors.mint} /></View><Text style={styles.featureLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 25, paddingBottom: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start' },
  logo: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  brandName: { color: colors.text, fontSize: 19, fontWeight: '900', letterSpacing: -0.5 },
  artStage: { height: width * 0.7, width: '100%', marginTop: 15, alignItems: 'center', justifyContent: 'center' },
  album: { position: 'absolute', ...shadow },
  albumMain: { zIndex: 3, transform: [{ rotate: '-2deg' }] },
  albumLeft: { left: 1, top: width * 0.22, transform: [{ rotate: '-13deg' }] },
  albumRight: { right: 3, top: width * 0.08, transform: [{ rotate: '12deg' }] },
  play: { zIndex: 5, position: 'absolute', bottom: width * 0.08, width: 54, height: 54, borderRadius: 27, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: colors.ink },
  copy: { alignItems: 'center' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  eyebrowLine: { width: 22, height: 1, backgroundColor: colors.mint },
  eyebrow: { color: colors.mint, fontSize: 8.5, letterSpacing: 1.4, fontWeight: '900' },
  title: { color: colors.text, fontSize: 29, lineHeight: 33, textAlign: 'center', fontWeight: '900', letterSpacing: -1, marginTop: 12, maxWidth: 340 },
  subtitle: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, textAlign: 'center', marginTop: 9, maxWidth: 320 },
  features: { flexDirection: 'row', gap: 14, marginTop: 17 },
  feature: { alignItems: 'center', gap: 5 },
  featureIcon: { width: 31, height: 31, borderRadius: 10, backgroundColor: 'rgba(114,241,184,0.09)', alignItems: 'center', justifyContent: 'center' },
  featureLabel: { color: colors.textMuted, fontSize: 8.5, fontWeight: '600' },
  button: { width: '100%', height: 54, borderRadius: radius.pill, backgroundColor: colors.mint, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, marginTop: 'auto', ...shadow },
  buttonText: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  terms: { color: colors.textFaint, fontSize: 8.5, marginTop: 11, textAlign: 'center' },
});
