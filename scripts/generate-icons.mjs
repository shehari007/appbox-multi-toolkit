/**
 * Generates every icon in the project from one master SVG.
 *
 *   node scripts/generate-icons.mjs
 *
 * Run it after changing the mark below and everything stays in sync: the desktop
 * app icon, the Windows installer, the PWA icons, the favicon and the README
 * logo, plus the Open Graph card. Before this existed they were hand-copied and
 * had drifted apart.
 *
 * Requires `sharp`, which is a devDependency only used here.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

// ─── The mark ─────────────────────────────────────────────────────────────

/** Fixed versions of the theme tokens the in-app <BrandMark> draws with. */
const INK = '#1e1814';
const PAPER = '#f8f5f1';
const SIGNAL = '#e65719';

/**
 * Three paper tiles and a signal-orange dot in an ink box — the same geometry
 * as `src/components/icons/BrandMark.tsx`, authored on a 32-unit grid and
 * scaled. `inset` shrinks the glyph toward the centre for maskable/Apple icons,
 * where the OS crops to a circle.
 *
 * @param {object} options
 * @param {number} options.size    canvas size in px
 * @param {number} options.radius  corner radius as a fraction (0 = square)
 * @param {number} options.inset   glyph scale (1 = native proportions)
 */
function masterSvg({ size, radius, inset }) {
  const unit = size / 32;
  const r = size * radius;
  // Glyph spans 6.5..25.5 on the 32 grid; scale it around the centre.
  const at = (v) => (16 + (v - 16) * inset) * unit;
  const len = (v) => v * inset * unit;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="${INK}"/>
  <rect x="${at(6.5)}" y="${at(6.5)}" width="${len(8.5)}" height="${len(8.5)}" rx="${len(1.6)}" fill="${PAPER}"/>
  <circle cx="${at(21.25)}" cy="${at(10.75)}" r="${len(4.6)}" fill="${SIGNAL}"/>
  <rect x="${at(6.5)}" y="${at(17)}" width="${len(8.5)}" height="${len(8.5)}" rx="${len(1.6)}" fill="${PAPER}"/>
  <rect x="${at(17)}" y="${at(17)}" width="${len(8.5)}" height="${len(8.5)}" rx="${len(1.6)}" fill="${PAPER}"/>
</svg>`;
}

/** App-icon proportions: the squircle radius platforms expect. */
const standard = (size) => masterSvg({ size, radius: 0.225, inset: 1 });

/** Maskable/Apple: full bleed, smaller mark. The OS applies its own mask and
 *  can crop to a circle, so the glyph sits inside the 80% safe zone. */
const fullBleed = (size) => masterSvg({ size, radius: 0, inset: 0.78 });

// ─── Social card ──────────────────────────────────────────────────────────

/**
 * The 1200×630 Open Graph image every page points at. Text is rendered by
 * librsvg with system fonts, so the stack falls back gracefully on any machine
 * that runs this script.
 */
function ogSvg({ toolCount, offlineCount, version }) {
  const sans = "'Helvetica Neue', Helvetica, Arial, sans-serif";
  const mono = "Menlo, 'DejaVu Sans Mono', monospace";
  const chips = [
    ['#d6531d', 'Calculators'],
    ['#3f7d4a', 'Converters'],
    ['#c98a12', 'Time'],
    ['#2e5bc4', 'Developer'],
    ['#2f3542', 'Text'],
    ['#a8336a', 'Productivity'],
    ['#7442b8', 'Design'],
    ['#2c6e66', 'Finance'],
  ];
  let x = 96;
  const chipRow = chips
    .map(([color, label]) => {
      const width = 48 + label.length * 8.6;
      const out = `<g transform="translate(${x} 470)"><rect width="${width}" height="40" rx="6" fill="#ffffff" stroke="#ddd6cc"/><rect x="14" y="15" width="10" height="10" rx="2" fill="${color}"/><text x="32" y="26" font-family="${sans}" font-size="17" fill="#3a332d">${label}</text></g>`;
      x += width + 10;
      return out;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  <g transform="translate(96 84)">
    <rect width="56" height="56" rx="12.25" fill="${INK}"/>
    <rect x="11.4" y="11.4" width="14.9" height="14.9" rx="2.8" fill="${PAPER}"/>
    <circle cx="37.2" cy="18.8" r="8" fill="${SIGNAL}"/>
    <rect x="11.4" y="29.75" width="14.9" height="14.9" rx="2.8" fill="${PAPER}"/>
    <rect x="29.75" y="29.75" width="14.9" height="14.9" rx="2.8" fill="${PAPER}"/>
  </g>
  <text x="170" y="125" font-family="${sans}" font-size="34" font-weight="700" fill="${INK}">AppBox</text>
  <text x="1104" y="122" text-anchor="end" font-family="${mono}" font-size="20" fill="#8a8076">v${version}</text>
  <text x="92" y="262" font-family="${sans}" font-size="92" font-weight="700" letter-spacing="-3" fill="${INK}">The toolbox for</text>
  <text x="92" y="362" font-family="${sans}" font-size="92" font-weight="700" letter-spacing="-3" fill="${INK}">small jobs<tspan fill="${SIGNAL}">.</tspan></text>
  <text x="96" y="428" font-family="${sans}" font-size="27" fill="#5e554d">${toolCount} free tools · ${offlineCount} work offline · no account, nothing uploaded</text>
  ${chipRow}
  <rect y="606" width="1200" height="24" fill="${INK}"/>
  <text x="1104" y="568" text-anchor="end" font-family="${mono}" font-size="20" fill="#8a8076">appbox.msyb.dev</text>
</svg>`;
}

// ─── ICO container ────────────────────────────────────────────────────────

/**
 * Pack PNG buffers into an .ico.
 *
 * PNG-compressed entries are what Vista and later expect, and are what keeps a
 * 256px icon from bloating the file. electron-builder hands this straight to
 * NSIS, which also reads them.
 */
function buildIco(images) {
  const HEADER = 6;
  const ENTRY = 16;

  const header = Buffer.alloc(HEADER);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);

  let offset = HEADER + ENTRY * images.length;
  const entries = [];

  for (const { size, data } of images) {
    const entry = Buffer.alloc(ENTRY);
    // 0 encodes 256 — the field is a single byte.
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette size
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

async function pngSet(svgFor, sizes) {
  return Promise.all(
    sizes.map(async (size) => ({
      size,
      data: await sharp(Buffer.from(svgFor(size))).resize(size, size).png().toBuffer(),
    })),
  );
}

// ─── Outputs ──────────────────────────────────────────────────────────────

const write = async (file, buffer) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, buffer);
  console.log(`  ${file.padEnd(34)} ${(buffer.length / 1024).toFixed(1)} KB`);
};

const png = async (file, svgFor, size) => {
  const buffer = await sharp(Buffer.from(svgFor(size))).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
  await write(file, buffer);
};

console.log('\nDesktop (electron-builder reads build/):');
// 1024 is what electron-builder wants to generate a full macOS .icns from.
await png('build/icon.png', standard, 1024);

// Windows taskbar and Explorer pick different sizes out of the same file; a
// purpose-built multi-size ico stays sharp at 16px where a downscaled 1024
// would turn to mush.
const winSizes = [16, 24, 32, 48, 64, 128, 256];
await write('build/icon.ico', buildIco(await pngSet(standard, winSizes)));
await write('build/installerIcon.ico', buildIco(await pngSet(standard, winSizes)));
await write('build/uninstallerIcon.ico', buildIco(await pngSet(standard, winSizes)));

console.log('\nWeb and PWA (public/):');
await png('public/icon-192.png', standard, 192);
await png('public/icon-512.png', standard, 512);
await png('public/icon-maskable-512.png', fullBleed, 512);
// iOS ignores transparency and applies its own corner mask.
await png('public/apple-icon.png', fullBleed, 180);
await png('public/logo.png', standard, 512);
await write('public/favicon.ico', buildIco(await pngSet(standard, [16, 32, 48])));

console.log('\nBrowser tab (src/app/):');
// Next serves this directly as the SVG favicon; keep it byte-identical in shape
// to the rasters so the tab and the taskbar agree.
await write('src/app/icon.svg', Buffer.from(standard(512)));

console.log('\nSocial card (public/):');
{
  // Counted from the registry source so the card can't drift from the app.
  const registry = readFileSync('src/lib/tools.ts', 'utf8');
  const toolsBlock = registry.slice(registry.indexOf('export const TOOLS'));
  const toolCount = (toolsBlock.match(/^\s{4}slug: '/gm) ?? []).length;
  const offlineCount = (toolsBlock.match(/^\s{4}offline: true,/gm) ?? []).length;
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const svg = ogSvg({ toolCount, offlineCount, version });
  await write('public/og.png', await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer());
}

console.log('\nDone. All icons regenerated from the same master.\n');
