/**
 * Module 8: short circuit. A burnt-out lantern flickers on a red cell for about 650 ms.
 * The board shake is driven by `useShake` and applied in Board.tsx.
 */
import { Group, RoundedRect, SkImage } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BoardGeometry } from '../board/geometry';
import { Lantern } from '../board/layers';
import { colors } from '../theme';

interface Props {
  g: BoardGeometry;
  index: number;
  trigger: number;
  image: SkImage | null;
}

export function ShortCircuit({ g, index, trigger, image }: Props) {
  const flash = useSharedValue(0);
  useEffect(() => {
    flash.value = 1;
    flash.value = withTiming(0, { duration: 650, easing: Easing.in(Easing.quad) });
  }, [trigger, flash]);

  const { x, y } = g.origin(index);
  const c = g.center(index);
  const cellOpacity = useDerivedValue(() => flash.value * 0.85);
  // Fizzle: the dead lantern flickers on and off while it fades.
  const lampOpacity = useDerivedValue(() => flash.value * (Math.sin(flash.value * 40) > 0 ? 1 : 0.25));

  return (
    <Group>
      <RoundedRect x={x + 2} y={y + 2} width={g.cell - 4} height={g.cell - 4} r={g.cell * 0.22} color={colors.red} opacity={cellOpacity} />
      <Group opacity={lampOpacity}>
        <Lantern x={c.x} y={c.y} s={g.cell} image={image} dim />
      </Group>
    </Group>
  );
}

/** Horizontal shake offset for the whole board, replayed whenever `trigger` changes. */
export function useShake(trigger: number, active: boolean, reduceEffects = false) {
  const reduced = useReducedMotion() || reduceEffects;
  const dx = useSharedValue(0);
  useEffect(() => {
    if (!active || reduced) return;
    const t = { duration: 55 };
    dx.value = withSequence(withTiming(-7, t), withTiming(7, t), withTiming(-5, t), withTiming(5, t), withTiming(0, t));
  }, [trigger, active, reduced, dx]);
  return useDerivedValue(() => [{ translateX: dx.value }]);
}
