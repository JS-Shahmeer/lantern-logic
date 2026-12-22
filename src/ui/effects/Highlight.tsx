/**
 * Tutorial spotlight: dims every cell except the ones the player should touch,
 * and draws a blinking, glowing ring around those.
 */
import { BlurMask, Group, RoundedRect } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { Easing, useDerivedValue, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { BoardGeometry } from '../board/geometry';
import { colors } from '../theme';

interface Props {
  g: BoardGeometry;
  cells: number[];
}

/** Dark veil over every cell that is not highlighted. Drawn under the marks. */
export function Spotlight({ g, cells }: Props) {
  const total = g.size * g.size;
  const others = Array.from({ length: total }, (_, i) => i).filter((i) => !cells.includes(i));
  return (
    <Group>
      {others.map((i) => {
        const { x, y } = g.origin(i);
        return <RoundedRect key={i} x={x} y={y} width={g.cell} height={g.cell} r={g.cell * 0.18} color="#05081A" opacity={0.55} />;
      })}
    </Group>
  );
}

/** Pulsing gold ring and glow on each highlighted cell. Drawn on top of everything. */
export function BlinkRing({ g, cells }: Props) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 650, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t]);
  const glowOpacity = useDerivedValue(() => 0.35 + 0.55 * t.value);
  const ringOpacity = useDerivedValue(() => 0.55 + 0.45 * t.value);
  const fillOpacity = useDerivedValue(() => 0.08 + 0.22 * t.value);
  const pad = g.cell * 0.04;
  return (
    <Group>
      {cells.map((i) => {
        const { x, y } = g.origin(i);
        const s = g.cell - pad * 2;
        return (
          <Group key={i}>
            <RoundedRect x={x + pad} y={y + pad} width={s} height={s} r={g.cell * 0.22} color={colors.goldLight} opacity={fillOpacity} />
            <Group opacity={glowOpacity}>
              <RoundedRect x={x + pad} y={y + pad} width={s} height={s} r={g.cell * 0.22} style="stroke" strokeWidth={g.cell * 0.14} color={colors.gold}>
                <BlurMask blur={g.cell * 0.12} style="normal" />
              </RoundedRect>
            </Group>
            <Group opacity={ringOpacity}>
              <RoundedRect x={x + pad * 2} y={y + pad * 2} width={s - pad * 2} height={s - pad * 2} r={g.cell * 0.2} style="stroke" strokeWidth={Math.max(3, g.cell * 0.06)} color="#FFFFFF" />
            </Group>
          </Group>
        );
      })}
    </Group>
  );
}
