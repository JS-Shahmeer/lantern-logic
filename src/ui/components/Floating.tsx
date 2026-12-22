/**
 * Wraps children in a gentle bob-and-sway loop, like a lantern hanging in a breeze.
 * Also used for pulsing highlights (`pulse`). Stops when effects are reduced.
 */
import { ReactNode, useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useGame } from '../../state';

interface Props {
  children: ReactNode;
  /** Vertical travel in px. */
  bob?: number;
  /** Sway in degrees. */
  sway?: number;
  /** Scale pulse amount, e.g. 0.05. */
  pulse?: number;
  duration?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

export function Floating({ children, bob = 8, sway = 4, pulse = 0, duration = 2600, delay = 0, style }: Props) {
  const systemReduce = useReducedMotion();
  const settingReduce = useGame((s) => s.settings.reduceEffects);
  const reduce = systemReduce || settingReduce;
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      t.value = 0;
      return;
    }
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduce, duration, delay, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [
      { translateY: -bob * t.value },
      { rotate: `${sway * (t.value * 2 - 1)}deg` },
      { scale: 1 + pulse * t.value },
    ],
  }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}
