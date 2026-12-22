/**
 * Builds the app icon, Android adaptive icon layers, splash image and favicon
 * from the game's vector lantern (src/ui/lanternSvg.ts).
 *
 *   npx tsx tools/icons/make_app_icons.ts
 *
 * Needs `rsvg-convert` (librsvg) on the PATH.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRng } from '../../src/core/random';
import { lanternSvg } from '../../src/ui/lanternSvg';

const S = 1024;
const assets = join(__dirname, '..', '..', 'assets');
const tmp = mkdtempSync(join(tmpdir(), 'lantern-icons-'));

/** The lantern's inner markup (without the outer <svg> tag), placed in a box. */
function lanternAt(cx: number, cy: number, height: number, dim = false): string {
  const inner = lanternSvg(dim).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const scale = height / 124;
  return `<g transform="translate(${cx - 50 * scale} ${cy - 60 * scale}) scale(${scale})">${inner}</g>`;
}

function stars(count: number, seed: number): string {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const x = rng() * S;
    const y = rng() * S * 0.85;
    const r = 2 + rng() * 4;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFF6DC" opacity="${(0.5 + rng() * 0.5).toFixed(2)}"/>`;
  }).join('');
}

const skyDefs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#3A248E"/><stop offset="0.55" stop-color="#1A1A5C"/><stop offset="1" stop-color="#0B1026"/>
</linearGradient>`;
const glowDefs = `<radialGradient id="glow" cx="50%" cy="50%" r="50%">
  <stop offset="0" stop-color="#FFB84A" stop-opacity="0.85"/><stop offset="0.45" stop-color="#FF8A3D" stop-opacity="0.35"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/>
</radialGradient>`;

const svg = (body: string, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><defs>${skyDefs}${glowDefs}${defs}</defs>${body}</svg>`;

function render(name: string, markup: string, size = S) {
  const file = join(tmp, `${name}.svg`);
  writeFileSync(file, markup);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), file, '-o', join(assets, `${name}.png`)]);
}

const sky = `<rect width="${S}" height="${S}" fill="url(#sky)"/>${stars(46, 4)}`;
const glow = (r: number) => `<circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="url(#glow)"/>`;

// iOS / general icon: sky, glow, big lantern.
render('icon', svg(`${sky}${glow(460)}${lanternAt(S / 2, S / 2 + 20, 700)}`));
// Android adaptive icon: background layer and a foreground inside the safe zone.
render('android-icon-background', svg(sky));
render('android-icon-foreground', svg(`${glow(330)}${lanternAt(S / 2, S / 2 + 10, 500)}`));
// Monochrome (themed icons): a white silhouette of the lantern.
render(
  'android-icon-monochrome',
  svg(`<g filter="url(#white)">${lanternAt(S / 2, S / 2 + 10, 500)}</g>`, `<filter id="white"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`),
);
// Splash: lantern with glow on transparent (the splash background colour comes from app.json).
render('splash-icon', svg(`${glow(470)}${lanternAt(S / 2, S / 2 + 20, 720)}`));
render('favicon', svg(`${sky}${glow(460)}${lanternAt(S / 2, S / 2 + 20, 700)}`), 48);

console.log(`Wrote app icons to ${assets}`);
