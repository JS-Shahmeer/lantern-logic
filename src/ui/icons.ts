/**
 * App icons: vector glyphs from Ionicons (MIT) and Material Design Icons (Apache 2.0),
 * via @expo/vector-icons. Each name has a default badge colour for the glossy badge style.
 * The lantern is not a glyph: it is the game's own vector artwork (see lanternSvg.ts).
 */
export type GlyphSet = 'ion' | 'mdi';

export interface IconDef {
  set: GlyphSet;
  glyph: string;
  /** Badge gradient [top, bottom] and the plain-glyph tint. */
  badge: [string, string];
  tint: string;
}

const gold: [string, string] = ['#FFE48A', '#FFA62B'];
const pink: [string, string] = ['#FF9CCB', '#FF3D8F'];
const cyan: [string, string] = ['#8BEBFF', '#1FA8E0'];
const violet: [string, string] = ['#C2ADFF', '#6F4CFF'];
const red: [string, string] = ['#FF8A9A', '#F0284A'];
const green: [string, string] = ['#9BF5C4', '#21C27A'];
const slate: [string, string] = ['#8E97D6', '#4A5399'];

export const iconDefs = {
  heart: { set: 'ion', glyph: 'heart', badge: red, tint: '#FF4D6D' },
  heartEmpty: { set: 'ion', glyph: 'heart-outline', badge: slate, tint: '#FFB3C1' },
  hint: { set: 'ion', glyph: 'bulb', badge: gold, tint: '#FFD36B' },
  undo: { set: 'ion', glyph: 'arrow-undo', badge: cyan, tint: '#8BEBFF' },
  restart: { set: 'ion', glyph: 'refresh', badge: violet, tint: '#C2ADFF' },
  home: { set: 'ion', glyph: 'home', badge: gold, tint: '#FFD36B' },
  settings: { set: 'ion', glyph: 'settings', badge: slate, tint: '#C9CFF2' },
  daily: { set: 'ion', glyph: 'calendar', badge: pink, tint: '#FF9CCB' },
  fire: { set: 'ion', glyph: 'flame', badge: ['#FFC46B', '#FF5A1F'], tint: '#FF8A3D' },
  sparkles: { set: 'ion', glyph: 'sparkles', badge: gold, tint: '#FFE48A' },
  trophy: { set: 'ion', glyph: 'trophy', badge: gold, tint: '#FFD36B' },
  moon: { set: 'ion', glyph: 'moon', badge: violet, tint: '#FFE9A8' },
  star: { set: 'ion', glyph: 'star', badge: gold, tint: '#FFD36B' },
  lock: { set: 'ion', glyph: 'lock-closed', badge: slate, tint: '#AAB2E6' },
  city: { set: 'mdi', glyph: 'city-variant', badge: violet, tint: '#C2ADFF' },
  play: { set: 'ion', glyph: 'play', badge: gold, tint: '#FFFFFF' },
  check: { set: 'ion', glyph: 'checkmark', badge: green, tint: '#9BF5C4' },
  confetti: { set: 'mdi', glyph: 'party-popper', badge: pink, tint: '#FF9CCB' },
  grid: { set: 'ion', glyph: 'apps', badge: cyan, tint: '#8BEBFF' },
  timer: { set: 'ion', glyph: 'timer-outline', badge: slate, tint: '#FFFFFF' },
  back: { set: 'ion', glyph: 'chevron-back', badge: slate, tint: '#FFFFFF' },
  sound: { set: 'ion', glyph: 'volume-high', badge: cyan, tint: '#8BEBFF' },
  haptics: { set: 'ion', glyph: 'phone-portrait', badge: pink, tint: '#FF9CCB' },
  calm: { set: 'ion', glyph: 'leaf', badge: green, tint: '#9BF5C4' },
  touch: { set: 'ion', glyph: 'hand-left', badge: cyan, tint: '#8BEBFF' },
  link: { set: 'ion', glyph: 'heart-circle', badge: pink, tint: '#FF9CCB' },
  tap: { set: 'mdi', glyph: 'gesture-tap', badge: gold, tint: '#FFFFFF' },
  school: { set: 'ion', glyph: 'school', badge: cyan, tint: '#8BEBFF' },
  next: { set: 'ion', glyph: 'arrow-forward', badge: gold, tint: '#FFFFFF' },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof iconDefs;
