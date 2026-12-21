import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  /** Smaller second line, e.g. "Streak: 3 days". */
  detail?: string;
  style?: ViewStyle;
  flex?: boolean;
}

export function Button({ label, onPress, variant = 'secondary', detail, style, flex = false }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => [styles.base, primary && styles.primary, flex && { flex: 1 }, pressed && { opacity: 0.75 }, style]}
    >
      <Text style={[styles.label, primary && styles.primaryLabel]}>{label}</Text>
      {detail ? <Text style={[styles.detail, primary && styles.primaryDetail]}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.gold, shadowColor: colors.gold, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  label: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  primaryLabel: { color: '#2A1A00' },
  detail: { color: colors.muted, fontSize: 13, marginTop: 2 },
  primaryDetail: { color: '#5A3D00' },
});
