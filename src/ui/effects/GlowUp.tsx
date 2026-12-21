/**
 * Module 8: the glow-up. When the level is solved, the bright garden colours spread out in a
 * circle from the last lantern (about 1.4 s), then fireflies rise off the board.
 */
import { BlurMask, Circle, Group, Skia } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import {
  Easing,
  SharedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { createRng } from '../../core/random';
import { Level } from '../../core/types';
import { BoardGeometry } from '../board/geometry';
import { Gardens } from '../board/layers';
import { colors } from '../theme';

export const GLOW_UP_MS = 1400;
const FIREFLIES = 22;

interface Props {
  level: Level;
  g: BoardGeometry;
  /** The lantern that finished the level: the ripple starts here. */
  from: number;
  reduceEffects?: boolean;
}

export function GlowUp({ level, g, from, reduceEffects = false }: Props) {
  const reduced = useReducedMotion() || reduceEffects;
  const ripple = useSharedValue(reduced ? 1 : 0);
  const flies = useSharedValue(0);
  const { x: cx, y: cy } = g.center(from);
  // Far enough to reach the farthest corner.
  const maxR = Math.hypot(Math.max(cx, g.px - cx), Math.max(cy, g.px - cy)) + g.cell;

  useEffect(() => {
    if (reduced) {
      ripple.value = 1;
      return;
    }
    ripple.value = withDelay(150, withTiming(1, { duration: GLOW_UP_MS, easing: Easing.out(Easing.quad) }));
    flies.value = withDelay(500, withTiming(1, { duration: 2600, easing: Easing.out(Easing.quad) }));
  }, [reduced, ripple, flies]);

  const clip = useDerivedValue(() => {
    return Skia.PathBuilder.Make().addCircle(cx, cy, Math.max(0.01, ripple.value * maxR)).build();
  });

  const seeds = useMemo(() => {
    const rng = createRng(level.size * 977 + from);
    return Array.from({ length: FIREFLIES }, () => ({
      x: rng() * g.px,
      y: g.px * (0.2 + rng() * 0.8),
      rise: g.px * (0.15 + rng() * 0.35),
      drift: (rng() - 0.5) * g.cell * 1.5,
      delay: rng() * 0.35,
    }));
  }, [level, from, g]);

  return (
    <Group>
      <Group clip={clip}>
        <Gardens level={level} g={g} lit />
      </Group>
      {!reduced && seeds.map((s, k) => <Firefly key={k} seed={s} t={flies} r={Math.max(2.5, g.cell * 0.06)} />)}
    </Group>
  );
}

interface FireflyProps {
  seed: { x: number; y: number; rise: number; drift: number; delay: number };
  t: SharedValue<number>;
  r: number;
}

function Firefly({ seed, t, r }: FireflyProps) {
  // Local progress 0..1 after this firefly's delay.
  const local = useDerivedValue(() => Math.min(1, Math.max(0, (t.value - seed.delay) / (1 - seed.delay))));
  const cx = useDerivedValue(() => seed.x + seed.drift * Math.sin(local.value * Math.PI * 2));
  const cy = useDerivedValue(() => seed.y - seed.rise * local.value);
  const opacity = useDerivedValue(() => Math.sin(local.value * Math.PI));
  return (
    <Group opacity={opacity}>
      <Circle cx={cx} cy={cy} r={r * 2.4} color={colors.gold}>
        <BlurMask blur={r * 2} style="normal" />
      </Circle>
      <Circle cx={cx} cy={cy} r={r} color={colors.cream} />
    </Group>
  );
}
