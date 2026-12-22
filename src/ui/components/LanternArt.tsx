/**
 * The game's vector paper lantern with a warm halo, as a standalone view
 * (home screen, rules, win card). On the board it is drawn inside the board's own canvas.
 */
import { BlurMask, Canvas, Circle, Group, ImageSVG, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { LANTERN_VIEWBOX, lanternSvg } from '../lanternSvg';
import { colors } from '../theme';

/** Parsed lantern artwork, shared across the app. */
const cache: { lit?: ReturnType<typeof Skia.SVG.MakeFromString>; dim?: ReturnType<typeof Skia.SVG.MakeFromString> } = {};
export function getLanternSvg(dim = false) {
  const key = dim ? 'dim' : 'lit';
  if (cache[key] === undefined) cache[key] = Skia.SVG.MakeFromString(lanternSvg(dim));
  return cache[key] ?? null;
}

interface Props {
  /** Width in px; height follows the artwork's proportions plus room for the halo. */
  size: number;
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LanternArt({ size, glow = true, style }: Props) {
  const svg = useMemo(() => getLanternSvg(false), []);
  const w = size;
  const h = (size * LANTERN_VIEWBOX.height) / LANTERN_VIEWBOX.width;
  const pad = glow ? size * 0.35 : 0;
  return (
    <Canvas style={[{ width: w + pad * 2, height: h + pad * 2 }, style]} accessible={false}>
      <Group>
        {glow && (
          <Circle cx={pad + w / 2} cy={pad + h * 0.48} r={w * 0.62} color={colors.orange} opacity={0.55}>
            <BlurMask blur={w * 0.3} style="normal" />
          </Circle>
        )}
        <ImageSVG svg={svg} x={pad} y={pad} width={w} height={h} />
      </Group>
    </Canvas>
  );
}
