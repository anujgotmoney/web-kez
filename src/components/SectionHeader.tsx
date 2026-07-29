import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function SectionHeader({ title, subtitle, onPress }: { title: string; subtitle?: string; onPress?: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        <Text style={styles.title}>{title}</Text>
      </View>
      {onPress && (
        <Pressable onPress={onPress} hitSlop={10} style={styles.action}>
          <Text style={styles.actionText}>See all</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 14 },
  copy: { flex: 1 },
  subtitle: { color: colors.mint, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '800', marginBottom: 5 },
  title: { color: colors.text, fontWeight: '800', fontSize: 23, letterSpacing: -0.5 },
  action: { flexDirection: 'row', alignItems: 'center', paddingBottom: 2 },
  actionText: { color: colors.textMuted, fontSize: 12.5, fontWeight: '600' },
});
