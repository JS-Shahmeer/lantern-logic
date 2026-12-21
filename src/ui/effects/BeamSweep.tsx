/**
 * Module 8: beams sweeping out from a newly placed lantern (about 220 ms).
 * Once the sweep ends, the settled beams in LightLayer take over.
 */
import { BlurMask, Group, Rect } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { Easing, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { BoardGeometry } from '../board/geometry';
import { colors } from '../theme';

interface Props {
  g: BoardGeometry;
  index: number;
  /** Changes on every placement so the sweep replays. */
  trigger: number;
  reduceEffects?: boolean;
}

export function BeamSweep({ g, index, trigger, reduceEffects = false }: Props) {
  const reduced = useReducedMotion() || reduceEffects;
  const p = useSharedValue(reduced ? 1 : 0);
  const { x: cx, y: cy } = g.center(index);
  const W = g.px;

  useEffect(() => {
    if (reduced) {
      p.value = 1;
      return;
    }
    p.value = 0;
    p.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [trigger, reduced, p]);

  // Horizontal beam grows from the lantern to both edges; vertical the same way.
  const hx = useDerivedValue(() => cx - cx * p.value);
  const hw = useDerivedValue(() => W * p.value);
  const vy = useDerivedValue(() => cy - cy * p.value);
  const vh = useDerivedValue(() => W * p.value);

  return (
    <Group>
      <Group opacity={0.55}>
        <Rect x={hx} y={cy - 3} width={hw} height={6} color={colors.gold}>
          <BlurMask blur={6} style="normal" />
        </Rect>
        <Rect x={cx - 3} y={vy} width={6} height={vh} color={colors.gold}>
          <BlurMask blur={6} style="normal" />
        </Rect>
      </Group>
      <Rect x={hx} y={cy - 1.25} width={hw} height={2.5} color={colors.goldLight} />
      <Rect x={cx - 1.25} y={vy} width={2.5} height={vh} color={colors.goldLight} />
    </Group>
  );
}
