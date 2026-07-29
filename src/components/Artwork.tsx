import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, ImageSourcePropType, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

type Props = {
  source?: ImageSourcePropType;
  size: number;
  radiusValue?: number;
  style?: StyleProp<ImageStyle>;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function Artwork({ source, size, radiusValue = radius.sm, style, icon = 'musical-notes' }: Props) {
  if (!source) {
    return (
      <View style={[styles.placeholder, { width: size, height: size, borderRadius: radiusValue }, style]}>
        <Ionicons name={icon} size={size * 0.34} color={colors.mint} />
      </View>
    );
  }
  return (
    <Image
      source={source}
      resizeMode="cover"
      style={[{ width: size, height: size, borderRadius: radiusValue }, style]}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
});
