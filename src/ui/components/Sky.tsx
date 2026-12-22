/**
 * Animated night-sky background: indigo-to-night gradient, twinkling stars,
 * an occasional shooting star and a softly floating moon. Drawn behind every screen.
 */
import { BlurMask, Canvas, Circle, Group, LinearGradient as SkGradient, Rect, vec } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../../core/random';
import { useGame } from '../../state';
import { colors } from '../theme';
import { Icon } from './Icon';

const STARS = 46;
const CYCLE_MS = 6000;

export function Sky({ moon = true }: { moon?: boolean }) {
  const { width, height } = useWindowDimensions();
  const systemReduce = useReducedMotion();
  const settingReduce = useGame((s) => s.settings.reduceEffects);
  const reduce = systemReduce || settingReduce;
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    t.value = withRepeat(withTiming(1, { duration: CYCLE_MS, easing: Easing.linear }), -1, false);
  }, [reduce, t]);

  const stars = useMemo(() => {
    const rng = createRng(7);
    return Array.from({ length: STARS }, () => ({
      x: rng() * width,
      y: rng() * height * 0.75,
      r: 0.6 + rng() * 1.6,
      phase: rng(),
      speed: 1 + Math.floor(rng() * 3),
    }));
  }, [width, height]);

  const moonStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.sin(t.value * Math.PI * 2) * 6 }, { rotate: `${Math.sin(t.value * Math.PI * 2) * 4}deg` }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        <Rect x={0} y={0} width={width} height={height}>
          <SkGradient start={vec(0, 0)} end={vec(0, height)} colors={[colors.skyTop, colors.skyMid, colors.skyBottom]} positions={[0, 0.45, 1]} />
        </Rect>
        {/* Soft festival glow near the bottom */}
        <Circle cx={width * 0.5} cy={height * 1.05} r={width * 0.8} color={colors.orange} opacity={0.12}>
          <BlurMask blur={80} style="normal" />
        </Circle>
        {stars.map((s, k) => (
          <Star key={k} star={s} t={t} />
        ))}
        {!reduce && <ShootingStar t={t} width={width} height={height} />}
      </Canvas>
      {moon && (
        <Animated.View style={[styles.moon, moonStyle]}>
          <Icon name="moon" size={58} />
        </Animated.View>
      )}
    </View>
  );
}

interface StarProps {
  star: { x: number; y: number; r: number; phase: number; speed: number };
  t: SharedValue<number>;
}

function Star({ star, t }: StarProps) {
  const opacity = useDerivedValue(() => 0.35 + 0.65 * Math.abs(Math.sin((t.value * star.speed + star.phase) * Math.PI)));
  return (
    <Group opacity={opacity}>
      <Circle cx={star.x} cy={star.y} r={star.r * 2.6} color={colors.goldLight} opacity={0.35}>
        <BlurMask blur={star.r * 2} style="normal" />
      </Circle>
      <Circle cx={star.x} cy={star.y} r={star.r} color="#FFFFFF" />
    </Group>
  );
}

/** One shooting star per cycle, crossing the top of the sky during the first fifth of it. */
function ShootingStar({ t, width, height }: { t: SharedValue<number>; width: number; height: number }) {
  const k = useDerivedValue(() => Math.min(1, t.value / 0.2));
  const x = useDerivedValue(() => width * (0.15 + 0.7 * k.value));
  const y = useDerivedValue(() => height * (0.06 + 0.12 * k.value));
  const opacity = useDerivedValue(() => (t.value < 0.2 ? Math.sin(k.value * Math.PI) : 0));
  return (
    <Group opacity={opacity}>
      <Circle cx={x} cy={y} r={7} color={colors.goldLight}>
        <BlurMask blur={8} style="normal" />
      </Circle>
      <Circle cx={x} cy={y} r={2.2} color="#FFFFFF" />
    </Group>
  );
}

const styles = StyleSheet.create({
  moon: { position: 'absolute', top: 54, right: 18, opacity: 0.95 },
});
