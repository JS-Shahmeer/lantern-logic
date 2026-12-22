/**
 * The game's lantern: an original 2D vector paper lantern (chōchin), drawn as SVG.
 * The same artwork is used on the board and home screen (via Skia's SVG renderer)
 * and for the app icon and splash (tools/icons/make_app_icons.ts).
 *
 * viewBox is 0 0 100 124: the lantern body is centred at (50, 60).
 */

interface LanternColors {
  light: string; // centre of the glowing body
  mid: string;
  edge: string;
  rim: string; // darkest edge of the body
  rib: string;
  cap: string;
  capLight: string;
  tassel: string;
}

const LIT: LanternColors = {
  light: '#FFF6C8',
  mid: '#FFB43A',
  edge: '#FF5A3C',
  rim: '#D7263D',
  rib: '#B5174A',
  cap: '#3B2A6B',
  capLight: '#6A55B8',
  tassel: '#FFC94A',
};

const DIM: LanternColors = {
  light: '#C9CCDA',
  mid: '#8E92A8',
  edge: '#666A80',
  rim: '#4C4F63',
  rib: '#3E4154',
  cap: '#2A2C3A',
  capLight: '#4A4D60',
  tassel: '#7D8094',
};

export const LANTERN_VIEWBOX = { width: 100, height: 124 };

/** SVG markup for the lantern. `dim` draws the burnt-out lantern of a short circuit. */
export function lanternSvg(dim = false): string {
  const c = dim ? DIM : LIT;
  const ribs = [30, 44, 58, 72, 86]
    .map((y) => {
      const bow = 5 - Math.abs(y - 58) * 0.08;
      const inset = Math.abs(y - 58) * 0.36 + 3;
      return `<path d="M${12 + inset} ${y} Q50 ${y + bow} ${88 - inset} ${y}" fill="none" stroke="${c.rib}" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 124" width="100" height="124">
  <defs>
    <radialGradient id="body" cx="42%" cy="40%" r="62%">
      <stop offset="0" stop-color="${c.light}"/>
      <stop offset="0.38" stop-color="${c.mid}"/>
      <stop offset="0.78" stop-color="${c.edge}"/>
      <stop offset="1" stop-color="${c.rim}"/>
    </radialGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.capLight}"/>
      <stop offset="1" stop-color="${c.cap}"/>
    </linearGradient>
  </defs>
  <path d="M44 6 Q50 -1 56 6" fill="none" stroke="${c.cap}" stroke-width="3" stroke-linecap="round"/>
  <rect x="33" y="6" width="34" height="13" rx="5" fill="url(#cap)"/>
  <path d="M50 16 C83 16 89 34 89 58 C89 82 83 101 50 101 C17 101 11 82 11 58 C11 34 17 16 50 16 Z" fill="url(#body)"/>
  ${ribs}
  <path d="M50 17 L50 100" stroke="${c.rib}" stroke-width="1.6" opacity="0.25"/>
  <ellipse cx="33" cy="40" rx="8" ry="15" transform="rotate(-18 33 40)" fill="#FFFFFF" opacity="${dim ? 0.18 : 0.55}"/>
  <ellipse cx="66" cy="82" rx="4" ry="7" transform="rotate(-25 66 82)" fill="#FFFFFF" opacity="${dim ? 0.08 : 0.22}"/>
  <rect x="35" y="97" width="30" height="11" rx="4.5" fill="url(#cap)"/>
  <path d="M50 108 L50 115" stroke="${c.tassel}" stroke-width="3" stroke-linecap="round"/>
  <path d="M44 114 Q50 112 56 114 L54 123 Q50 124 46 123 Z" fill="${c.tassel}"/>
</svg>`;
}
