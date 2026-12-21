/**
 * Module 7: static board layers drawn with Skia.
 * Gardens, borders, lit overlays, settled beams, crosses and lanterns.
 */
import { BlurMask, Circle, Group, Oval, Path, Rect, RoundedRect, Skia } from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';
import { Light } from '../../core/lighting';
import { Board, CROSS, LANTERN, Level } from '../../core/types';
import { colors, darkGarden, litGarden } from '../theme';
import { BoardGeometry } from './geometry';

/** Garden borders (thick) and the faint cell grid, as two paths. */
export function useBorderPaths(level: Level, g: BoardGeometry) {
  return useMemo(() => {
    const { size, regions } = level;
    const thick = Skia.PathBuilder.Make();
    const thin = Skia.PathBuilder.Make();
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const x = c * g.cell;
        const y = r * g.cell;
        if (c < size - 1) (regions[r][c] !== regions[r][c + 1] ? thick : thin).moveTo(x + g.cell, y).lineTo(x + g.cell, y + g.cell);
        if (r < size - 1) (regions[r][c] !== regions[r + 1][c] ? thick : thin).moveTo(x, y + g.cell).lineTo(x + g.cell, y + g.cell);
      }
    }
    return { thick: thick.build(), thin: thin.build() };
  }, [level, g]);
}

interface GardensProps {
  level: Level;
  g: BoardGeometry;
  lit?: boolean;
}

/** The coloured gardens. `lit` draws the bright, solved colours (used by the glow-up). */
export const Gardens = memo(function Gardens({ level, g, lit = false }: GardensProps) {
  const { thick, thin } = useBorderPaths(level, g);
  const cells = useMemo(() => {
    const out: { x: number; y: number; color: string; key: number }[] = [];
    for (let i = 0; i < level.size * level.size; i++) {
      const { x, y } = g.origin(i);
      const garden = level.regions[Math.floor(i / level.size)][i % level.size];
      out.push({ x, y, color: lit ? litGarden(garden) : darkGarden(garden), key: i });
    }
    return out;
  }, [level, g, lit]);
  return (
    <Group>
      {cells.map((c) => (
        <Rect key={c.key} x={c.x} y={c.y} width={g.cell + 0.5} height={g.cell + 0.5} color={c.color} />
      ))}
      <Path path={thin} style="stroke" strokeWidth={1} color="rgba(255,255,255,0.08)" />
      <Path path={thick} style="stroke" strokeWidth={3} color={colors.nightDeep} />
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

/** Warm overlays on ruled-out cells, plus the settled beams of every lantern. */
export const LightLayer = memo(function LightLayer({ light, board, g, sweeping }: LightProps) {
  const overlays: { i: number; a: number }[] = [];
  for (const i of light.lit) {
    const a = light.glow.has(i) ? 0.3 : light.rowBeam.has(i) || light.colBeam.has(i) ? 0.22 : 0.12;
    overlays.push({ i, a });
  }
  const lamps = board.flatMap((m, i) => (m === LANTERN && i !== sweeping ? [i] : []));
  return (
    <Group>
      {overlays.map(({ i, a }) => {
        const { x, y } = g.origin(i);
        return <Rect key={i} x={x} y={y} width={g.cell} height={g.cell} color={colors.gold} opacity={a} />;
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
      <Group opacity={0.55}>
        <Rect x={0} y={y - 3} width={g.px} height={6} color={colors.gold}>
          <BlurMask blur={6} style="normal" />
        </Rect>
        <Rect x={x - 3} y={0} width={6} height={g.px} color={colors.gold}>
          <BlurMask blur={6} style="normal" />
        </Rect>
      </Group>
      <Rect x={0} y={y - 1.25} width={g.px} height={2.5} color={colors.goldLight} />
      <Rect x={x - 1.25} y={0} width={2.5} height={g.px} color={colors.goldLight} />
    </Group>
  );
}

/** Crosses and lanterns. */
export const Marks = memo(function Marks({ board, g }: { board: Board; g: BoardGeometry }) {
  const crosses = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const d = g.cell * 0.16;
    board.forEach((m, i) => {
      if (m !== CROSS) return;
      const { x, y } = g.center(i);
      p.moveTo(x - d, y - d).lineTo(x + d, y + d).moveTo(x + d, y - d).lineTo(x - d, y + d);
    });
    return p.build();
  }, [board, g]);
  return (
    <Group>
      <Path path={crosses} style="stroke" strokeWidth={Math.max(2, g.cell * 0.05)} strokeCap="round" color="rgba(255,255,255,0.45)" />
      {board.map((m, i) => (m === LANTERN ? <Lantern key={i} {...g.center(i)} s={g.cell} /> : null))}
    </Group>
  );
});

interface LanternProps {
  x: number;
  y: number;
  /** Cell size; the lantern scales to fit it. */
  s: number;
  dim?: boolean;
}

/** A paper lantern with a warm halo. `dim` draws the burnt-out lantern of a short circuit. */
export function Lantern({ x, y, s, dim = false }: LanternProps) {
  const body = dim ? '#6B6F86' : colors.gold;
  const core = dim ? '#9A9EB5' : colors.cream;
  return (
    <Group>
      {!dim && (
        <Circle cx={x} cy={y} r={s * 0.42} color={colors.gold} opacity={0.6}>
          <BlurMask blur={s * 0.22} style="normal" />
        </Circle>
      )}
      <RoundedRect x={x - s * 0.09} y={y - s * 0.36} width={s * 0.18} height={s * 0.08} r={s * 0.03} color={colors.brass} />
      <RoundedRect x={x - s * 0.22} y={y - s * 0.3} width={s * 0.44} height={s * 0.56} r={s * 0.17} color={body} />
      <Oval x={x - s * 0.1} y={y - s * 0.18} width={s * 0.2} height={s * 0.32} color={core} />
      <RoundedRect x={x - s * 0.12} y={y + s * 0.25} width={s * 0.24} height={s * 0.08} r={s * 0.03} color={colors.brass} />
    </Group>
  );
}
