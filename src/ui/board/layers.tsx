/**
 * Module 7: board layers drawn with Skia, in a glossy cartoon style.
 * Rounded candy tiles, garden outlines, warm light on ruled-out cells, beams, crosses and lanterns.
 * The lantern is the Fluent Emoji 3D "red paper lantern" (MIT, see src/ui/icons.ts).
 */
import {
  BlurMask,
  Circle,
  ColorMatrix,
  Group,
  Image,
  LinearGradient,
  Path,
  Rect,
  RoundedRect,
  Skia,
  SkImage,
  useImage,
  vec,
} from '@shopify/react-native-skia';
import { memo, useEffect, useMemo } from 'react';
import { useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { Light } from '../../core/lighting';
import { Board, CROSS, LANTERN, Level } from '../../core/types';
import { icons } from '../icons';
import { colors, darkGarden, darkGardenTop, litGarden, litGardenTop } from '../theme';
import { BoardGeometry } from './geometry';

/** The lantern artwork as a Skia image (null for the first frame while it decodes). */
export const useLanternImage = () => useImage(icons.lantern);

/** Garden outlines: a thick line wherever two neighbouring cells belong to different gardens. */
export function useOutlinePath(level: Level, g: BoardGeometry) {
  return useMemo(() => {
    const { size, regions } = level;
    const b = Skia.PathBuilder.Make();
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const x = c * g.cell;
        const y = r * g.cell;
        if (c < size - 1 && regions[r][c] !== regions[r][c + 1]) b.moveTo(x + g.cell, y).lineTo(x + g.cell, y + g.cell);
        if (r < size - 1 && regions[r][c] !== regions[r + 1][c]) b.moveTo(x, y + g.cell).lineTo(x + g.cell, y + g.cell);
      }
    }
    return b.build();
  }, [level, g]);
}

interface GardensProps {
  level: Level;
  g: BoardGeometry;
  lit?: boolean;
}

/** Glossy rounded tiles, one per cell, coloured by garden. `lit` draws the bright solved colours. */
export const Gardens = memo(function Gardens({ level, g, lit = false }: GardensProps) {
  const outline = useOutlinePath(level, g);
  const pad = Math.max(1.5, g.cell * 0.04);
  const radius = g.cell * 0.22;
  const tiles = useMemo(
    () =>
      Array.from({ length: level.size * level.size }, (_, i) => {
        const { x, y } = g.origin(i);
        const garden = level.regions[Math.floor(i / level.size)][i % level.size];
        return {
          i,
          x: x + pad,
          y: y + pad,
          top: lit ? litGardenTop(garden) : darkGardenTop(garden),
          bottom: lit ? litGarden(garden) : darkGarden(garden),
        };
      }),
    [level, g, lit, pad],
  );
  const w = g.cell - pad * 2;
  return (
    <Group>
      {tiles.map((t) => (
        <Group key={t.i}>
          <RoundedRect x={t.x} y={t.y} width={w} height={w} r={radius}>
            <LinearGradient start={vec(0, t.y)} end={vec(0, t.y + w)} colors={[t.top, t.bottom]} />
          </RoundedRect>
          {/* Shine across the top of each tile */}
          <RoundedRect x={t.x + w * 0.12} y={t.y + w * 0.07} width={w * 0.76} height={w * 0.26} r={radius * 0.7} color="#FFFFFF" opacity={lit ? 0.35 : 0.1} />
        </Group>
      ))}
      <Path path={outline} style="stroke" strokeWidth={Math.max(3, g.cell * 0.07)} strokeCap="round" color={colors.nightDeep} />
    </Group>
  );
});

interface LightProps {
  light: Light;
  board: Board;
  g: BoardGeometry;
  /** Lantern whose beams are still sweeping out (drawn by BeamSweep instead). */
  sweeping: number;
}

/** Warm light on ruled-out cells, plus the settled beams of every lantern. */
export const LightLayer = memo(function LightLayer({ light, board, g, sweeping }: LightProps) {
  const pad = Math.max(1.5, g.cell * 0.04);
  const overlays: { i: number; a: number }[] = [];
  for (const i of light.lit) {
    const a = light.glow.has(i) ? 0.34 : light.rowBeam.has(i) || light.colBeam.has(i) ? 0.26 : 0.14;
    overlays.push({ i, a });
  }
  const lamps = board.flatMap((m, i) => (m === LANTERN && i !== sweeping ? [i] : []));
  return (
    <Group>
      {overlays.map(({ i, a }) => {
        const { x, y } = g.origin(i);
        return <RoundedRect key={i} x={x + pad} y={y + pad} width={g.cell - pad * 2} height={g.cell - pad * 2} r={g.cell * 0.22} color={colors.gold} opacity={a} />;
      })}
      {lamps.map((i) => (
        <Beams key={i} g={g} index={i} />
      ))}
    </Group>
  );
});

/** Full-length row and column beams for one lantern, with a soft glow. */
export function Beams({ g, index }: { g: BoardGeometry; index: number }) {
  const { x, y } = g.center(index);
  return (
    <Group>
      <Group opacity={0.6}>
        <Rect x={0} y={y - 4} width={g.px} height={8} color={colors.orange}>
          <BlurMask blur={8} style="normal" />
        </Rect>
        <Rect x={x - 4} y={0} width={8} height={g.px} color={colors.orange}>
          <BlurMask blur={8} style="normal" />
        </Rect>
      </Group>
      <Rect x={0} y={y - 1.25} width={g.px} height={2.5} color={colors.goldLight} />
      <Rect x={x - 1.25} y={0} width={2.5} height={g.px} color={colors.goldLight} />
    </Group>
  );
}

interface MarksProps {
  board: Board;
  g: BoardGeometry;
  image: SkImage | null;
  /** A lantern that was just placed: it pops in with a bounce. */
  popIndex: number;
  popTrigger: number;
}

/** Crosses and lanterns. */
export const Marks = memo(function Marks({ board, g, image, popIndex, popTrigger }: MarksProps) {
  const crosses = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const d = g.cell * 0.13;
    board.forEach((m, i) => {
      if (m !== CROSS) return;
      const { x, y } = g.center(i);
      p.moveTo(x - d, y - d).lineTo(x + d, y + d).moveTo(x + d, y - d).lineTo(x - d, y + d);
    });
    return p.build();
  }, [board, g]);
  return (
    <Group>
      <Path path={crosses} style="stroke" strokeWidth={Math.max(2.5, g.cell * 0.075)} strokeCap="round" color="rgba(255,255,255,0.55)" />
      {board.map((m, i) => {
        if (m !== LANTERN) return null;
        const c = g.center(i);
        return i === popIndex ? (
          <PopLantern key={`${i}-${popTrigger}`} x={c.x} y={c.y} s={g.cell} image={image} />
        ) : (
          <Lantern key={i} x={c.x} y={c.y} s={g.cell} image={image} />
        );
      })}
    </Group>
  );
});

interface LanternProps {
  x: number;
  y: number;
  /** Cell size; the lantern scales to fit it. */
  s: number;
  image: SkImage | null;
  /** Burnt-out lantern of a short circuit: greyed, no halo. */
  dim?: boolean;
}

const GREY = [0.33, 0.33, 0.33, 0, 0, 0.33, 0.33, 0.33, 0, 0, 0.33, 0.33, 0.33, 0, 0, 0, 0, 0, 1, 0];

/** The paper lantern with a warm halo. */
export function Lantern({ x, y, s, image, dim = false }: LanternProps) {
  const size = s * 0.82;
  return (
    <Group>
      {!dim && (
        <Circle cx={x} cy={y} r={s * 0.46} color={colors.orange} opacity={0.75}>
          <BlurMask blur={s * 0.24} style="normal" />
        </Circle>
      )}
      {image ? (
        <Image image={image} x={x - size / 2} y={y - size / 2} width={size} height={size} fit="contain">
          {dim && <ColorMatrix matrix={GREY} />}
        </Image>
      ) : (
        <RoundedRect x={x - s * 0.2} y={y - s * 0.28} width={s * 0.4} height={s * 0.56} r={s * 0.16} color={dim ? '#6B6F86' : '#FF5A3C'} />
      )}
    </Group>
  );
}

/** A lantern that springs in from small to full size. */
function PopLantern(props: Omit<LanternProps, 'dim'>) {
  const k = useSharedValue(0.35);
  useEffect(() => {
    k.value = withSpring(1, { damping: 7, stiffness: 220 });
  }, [k]);
  const transform = useDerivedValue(() => [{ scale: k.value }]);
  return (
    <Group transform={transform} origin={vec(props.x, props.y)}>
      <Lantern {...props} />
    </Group>
  );
}
