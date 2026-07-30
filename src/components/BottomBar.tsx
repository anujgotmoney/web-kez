import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import type { TabName } from '../types';

type Props = { tab: TabName; onChange: (tab: TabName) => void };

const items: { tab: TabName; label: string; icon: keyof typeof Ionicons.glyphMap; active: keyof typeof Ionicons.glyphMap }[] = [
  { tab: 'home', label: 'Home', icon: 'home-outline', active: 'home' },
  { tab: 'search', label: 'Search', icon: 'search-outline', active: 'search' },
  { tab: 'library', label: 'Your Library', icon: 'albums-outline', active: 'albums' },
  { tab: 'profile', label: 'Profile', icon: 'person-circle-outline', active: 'person-circle' },
];

export function BottomBar({ tab, onChange }: Props) {
  return (
    <View style={styles.bar}>
      {items.map((item) => {
        const selected = item.tab === tab;
        return (
          <Pressable
            key={item.tab}
            style={styles.item}
            onPress={() => onChange(item.tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Ionicons name={selected ? item.active : item.icon} size={22} color={selected ? colors.text : colors.textFaint} />
            <Text style={[styles.label, selected && styles.selected]}>{item.label}</Text>
            {selected && <View style={styles.dot} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 72,
    backgroundColor: 'rgba(7,18,15,0.98)',
    borderTopColor: colors.line,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { color: colors.textFaint, fontSize: 10.5, fontWeight: '600' },
  selected: { color: colors.text },
  dot: { width: 4, height: 4, backgroundColor: colors.mint, borderRadius: 4, marginTop: 1 },
});
