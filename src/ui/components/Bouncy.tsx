/**
 * A pressable that squashes on touch and springs back, with a light haptic tick.
 * The building block for every interactive control.
 */
import * as Haptics from 'expo-haptics';
import { ReactNode } from 'react';
import { AccessibilityState, Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useGame } from '../../state';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  onPress: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  /** How far it squashes, 0..1. */
  squash?: number;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  /** Extra animated style while pressed (e.g. sink into the 3D lip). */
  pressedOffset?: number;
}

export function Bouncy({ onPress, children, style, disabled, squash = 0.06, accessibilityLabel, accessibilityState, pressedOffset = 0 }: Props) {
  const p = useSharedValue(0);
  const haptics = useGame((s) => s.settings.haptics);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - squash * p.value }, { translateY: pressedOffset * p.value }],
  }));
  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        p.value = withSpring(1, { damping: 15, stiffness: 400 });
        if (haptics) Haptics.selectionAsync().catch(() => {});
      }}
      onPressOut={() => {
        p.value = withSpring(0, { damping: 9, stiffness: 260 });
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      style={[style, anim]}
    >
      {children}
    </AnimatedPressable>
  );
}
