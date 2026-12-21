/** Night-garden palette from the design doc. */
export const colors = {
  night: '#0B1026',
  nightDeep: '#05081A',
  panel: '#121A3D',
  ink: '#EEF0FF',
  muted: '#9AA3D1',
  gold: '#FFD36B',
  goldLight: '#FFF3C4',
  cream: '#FFF8DC',
  brass: '#7A4B12',
  red: '#FF5D6C',
};

/** Eight garden colours: saturated jewel tones that read on a dark board. */
export const gardenColors = ['#FF4F8B', '#F7A531', '#4CC9F0', '#8B7BFF', '#3DDC97', '#FF6B4A', '#FFE14D', '#2EC4B6', '#C77DFF', '#9EF01A'];

/** Mixes `hex` into `base` by `amount` (0..1). Returns #RRGGBB. */
export function mix(hex: string, base: string, amount: number): string {
  const p = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const a = p(hex);
  const b = p(base);
  return '#' + a.map((v, k) => Math.round(b[k] + (v - b[k]) * amount).toString(16).padStart(2, '0')).join('');
}

/** Garden colour in the dark (unsolved) board. */
export const darkGarden = (g: number) => mix(gardenColors[g % gardenColors.length], colors.night, 0.24);
/** Garden colour once the board is lit up. */
export const litGarden = (g: number) => mix(gardenColors[g % gardenColors.length], '#FFFFFF', 0.9);
