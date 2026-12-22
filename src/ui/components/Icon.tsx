/**
 * Vector icons in two styles:
 *  - 'glyph': the plain icon in its tint colour (or `color`), with a soft glow
 *  - 'badge': the icon in white on a glossy gradient circle, for decorative spots
 * Decorative: screen readers skip it (labels live on the parent).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { iconDefs, IconName } from '../icons';

interface Props {
  name: IconName;
  size?: number;
  variant?: 'glyph' | 'badge';
  color?: string;
  style?: StyleProp<ViewStyle>;
}

function Glyph({ name, size, color, glow }: { name: IconName; size: number; color: string; glow?: string }) {
  const def = iconDefs[name];
  const shadow = glow ? { textShadowColor: glow, textShadowRadius: size * 0.35, textShadowOffset: { width: 0, height: 0 } } : undefined;
  return def.set === 'ion' ? (
    <Ionicons name={def.glyph as keyof typeof Ionicons.glyphMap} size={size} color={color} style={shadow} />
  ) : (
    <MaterialCommunityIcons name={def.glyph as keyof typeof MaterialCommunityIcons.glyphMap} size={size} color={color} style={shadow} />
  );
}

export function Icon({ name, size = 28, variant = 'glyph', color, style }: Props) {
  const def = iconDefs[name];
  if (variant === 'glyph') {
    return (
      <View style={style} accessible={false} importantForAccessibility="no-hide-descendants">
        <Glyph name={name} size={size} color={color ?? def.tint} glow={color ?? def.tint} />
      </View>
    );
  }
  const d = size;
  return (
    <View style={[styles.badgeShadow, { width: d, height: d, borderRadius: d / 2, shadowColor: def.badge[1] }, style]} accessible={false} importantForAccessibility="no-hide-descendants">
      <LinearGradient colors={def.badge} style={[styles.badge, { width: d, height: d, borderRadius: d / 2 }]}>
        <View style={[styles.shine, { borderRadius: d / 2, height: d * 0.45, left: d * 0.14, right: d * 0.14, top: d * 0.06 }]} />
        <Glyph name={name} size={d * 0.54} color="#FFFFFF" />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeShadow: { shadowOpacity: 0.7, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  shine: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.35)' },
});
