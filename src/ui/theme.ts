/**
 * Visual theme: an anime night festival. Deep indigo sky, glowing paper lanterns,
 * candy-bright gardens and glossy, rounded controls.
 */
export const colors = {
  night: '#0B1026',
  nightDeep: '#05081A',
  skyTop: '#2B1B6E',
  skyMid: '#141A4A',
  skyBottom: '#0B1026',
  panel: '#1A2150',
  panelEdge: 'rgba(255,255,255,0.12)',
  ink: '#FFFFFF',
  muted: '#B7BEEA',
  gold: '#FFD36B',
  goldLight: '#FFF3C4',
  orange: '#FF9F43',
  pink: '#FF6FB5',
  cyan: '#4CD7F6',
  violet: '#9B7BFF',
  cream: '#FFF8DC',
  brass: '#7A4B12',
  red: '#FF5D6C',
};

/** Fonts (loaded in src/app/_layout.tsx). Fredoka for titles and buttons, M PLUS Rounded 1c for text. */
export const fonts = {
  title: 'Fredoka_700Bold',
  titleSemi: 'Fredoka_600SemiBold',
  body: 'MPLUSRounded1c_500Medium',
  bodyBold: 'MPLUSRounded1c_800ExtraBold',
};

/** Glossy button colour sets: [top, bottom, edge (the 3D bottom lip), label]. */
export const buttonPalettes = {
  gold: ['#FFE48A', '#FFB52E', '#C77A00', '#4A2A00'],
  pink: ['#FF9CCB', '#FF4F9E', '#B8236A', '#FFFFFF'],
  cyan: ['#8BEBFF', '#22B8E6', '#0B7FA6', '#FFFFFF'],
  violet: ['#C2ADFF', '#7C5CFF', '#4C2FC2', '#FFFFFF'],
  night: ['#3A4486', '#232B66', '#11173F', '#FFFFFF'],
} as const;
export type ButtonColor = keyof typeof buttonPalettes;

/** Candy-bright garden colours that read on a dark board. */
export const gardenColors = ['#FF5C9A', '#FFA62B', '#3FD0F5', '#9C82FF', '#3EE59A', '#FF7452', '#FFE04A', '#2ED3C1', '#D17BFF', '#A6F23A'];

/** Mixes `hex` into `base` by `amount` (0..1). Returns #RRGGBB. */
export function mix(hex: string, base: string, amount: number): string {
  const p = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const a = p(hex);
  const b = p(base);
  return '#' + a.map((v, k) => Math.round(b[k] + (v - b[k]) * amount).toString(16).padStart(2, '0')).join('');
}

const garden = (g: number) => gardenColors[g % gardenColors.length];
/** Garden tile in the dark (unsolved) board. */
export const darkGarden = (g: number) => mix(garden(g), colors.night, 0.34);
/** Lighter top of a dark tile, for the glossy look. */
export const darkGardenTop = (g: number) => mix(garden(g), colors.night, 0.5);
/** Garden colour once the board is lit up. */
export const litGarden = (g: number) => mix(garden(g), '#FFFFFF', 0.92);
export const litGardenTop = (g: number) => mix(garden(g), '#FFFFFF', 0.7);
