/**
 * Glossy candy button: gradient body, a darker 3D lip underneath, a shine across the top,
 * an optional Fluent icon, and a bouncy press that sinks into the lip.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { IconName } from '../icons';
import { buttonPalettes, ButtonColor, fonts } from '../theme';
import { Bouncy } from './Bouncy';
import { Icon } from './Icon';

interface Props {
  label: string;
  onPress: () => void;
  color?: ButtonColor;
  icon?: IconName;
  /** Smaller second line, e.g. "Streak: 3 days". */
  detail?: string;
  size?: 'large' | 'medium' | 'small';
  flex?: boolean;
  style?: ViewStyle;
  disabled?: boolean;
}

const LIP = 5;

export function Button({ label, onPress, color = 'night', icon, detail, size = 'medium', flex = false, style, disabled }: Props) {
  const [top, bottom, edge, ink] = buttonPalettes[color];
  const h = size === 'large' ? 72 : size === 'medium' ? 56 : 48;
  const fontSize = size === 'large' ? 24 : size === 'medium' ? 19 : 16;
  const iconSize = size === 'large' ? 40 : size === 'medium' ? 30 : 24;
  return (
    <Bouncy
      onPress={onPress}
      disabled={disabled}
      pressedOffset={LIP - 1}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={[flex && { flex: 1 }, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={[styles.lip, { backgroundColor: edge, borderRadius: h / 2.6, paddingBottom: LIP }]}>
        <LinearGradient colors={[top, bottom]} style={[styles.body, { minHeight: h, borderRadius: h / 2.6 }]}>
          <View style={[styles.shine, { borderRadius: h / 3 }]} />
          <View style={styles.row}>
            {icon && <Icon name={icon} size={iconSize * 0.8} color={ink} />}
            <View style={{ alignItems: icon ? 'flex-start' : 'center', flexShrink: 1 }}>
              <Text style={[styles.label, { color: ink, fontSize }]} numberOfLines={1}>
                {label}
              </Text>
              {detail ? (
                <Text style={[styles.detail, { color: ink }]} numberOfLines={1}>
                  {detail}
                </Text>
              ) : null}
            </View>
          </View>
        </LinearGradient>
      </View>
    </Bouncy>
  );
}

const styles = StyleSheet.create({
  lip: {
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  body: { justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 8, overflow: 'hidden' },
  shine: {
    position: 'absolute',
    top: 3,
    left: 10,
    right: 10,
    height: '42%',
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  label: {
    fontFamily: fonts.title,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  detail: { fontFamily: fonts.body, fontSize: 13, opacity: 0.85, marginTop: -1 },
});
