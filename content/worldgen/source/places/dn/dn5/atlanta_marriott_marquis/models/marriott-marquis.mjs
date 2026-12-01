/** Portman's concrete guest tower widens into a deep parabolic skirt above the podium. */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.1 },
};

const stone = rgb('a6a598');
const pale = rgb('c5c5b9');
const edge = rgb('bbbbb0');
const gray = rgb('aeb1a7');
const roof = rgb('9a9d94');
const dark = rgb('516464');
const windows = ['627476', '667678', '637173', '596a6d'].map(rgb);

const levels = {
  skyline: { floors: 9, broad: 6, side: 3, plaza: 2, lines: false },
  district: { floors: 20, broad: 13, side: 6, plaza: 7, lines: false },
  street: { floors: 42, broad: 18, side: 9, plaza: 12, lines: true },
  closeup: { floors: 52, broad: 28, side: 14, plaza: 16, lines: true },
};

const top = 168.9;
const start = 15.7;

function section(face, u, y, nudge = 0) {
  const low = Math.max(0, (89 - y) / (89 - start));
  const flare = low * low;
  const a = 30.7 + 13.1 * flare;
  const b = 16.9 + 16.8 * flare;
  const t = 2 * u - 1;
  const arch = 1 - t * t;
  const belly = (1.8 + 4.8 * flare) * arch;
  if (face === 0) return [a * t + 0.4 * flare, y, b + belly + nudge];
  if (face === 1) return [a + 0.4 * flare + nudge, y, -b * t];
  if (face === 2) return [-a * t + 0.4 * flare, y, -b - belly * 0.86 - nudge];
  return [-a + 0.4 * flare - nudge, y, b * t];
}

function shaft(out, options) {
  const crown = 165.33;
  for (let face = 0; face < 4; face++) {
    const columns = face % 2 === 0 ? options.broad : options.side;
    const P = (u, y, nudge) => section(face, u, y, nudge);
    const patch = (slot, u0, u1, y0, y1, color, nudge = 0) =>
      quad4(
        out,
        slot,
        P(u0, y0, nudge),
        P(u1, y0, nudge),
        P(u1, y1, nudge),
        P(u0, y1, nudge),
        color,
      );
    for (let row = 0; row < options.floors; row++) {
      const y0 = start + ((crown - start) * row) / options.floors;
      const y1 = start + ((crown - start) * (row + 1)) / options.floors;
      const span = y1 - y0;
      for (let col = 0; col < columns; col++) {
        const left = col / columns;
        const right = (col + 1) / columns;
        const split = left + (right - left) * 0.33;
        const horizontal = options.lines ? y0 + span * 0.23 : y0;
        patch('concrete', left, split, y0, y1, col % 3 ? pale : edge);
        patch(
          'glass',
          split,
          right,
          horizontal,
          y1,
          windows[(col + face + Math.floor(row / 5)) % windows.length],
        );
        if (options.lines) patch('concrete', split, right, y0, horizontal, gray);
      }
    }
    for (let col = 0; col < columns; col++) {
      patch('concrete', col / columns, (col + 1) / columns, crown, top, edge);
    }
  }
  const ring = [];
  for (let face = 0; face < 4; face++) {
    for (let i = 0; i < 8; i++) ring.push(section(face, i / 8, top));
  }
  for (let i = 0; i < ring.length; i++)
    tri(out, 'trim', [0, top, 0], ring[i], ring[(i + 1) % ring.length], roof);
  if (options.lines) {
    abox(out, 'trim', [-8.73, 166.01, -7.0], [10.88, 168.84, 8.64], edge);
    abox(out, 'trim', [11.03, 166.11, -7.5], [16.38, 168.83, -1.23], roof);
  }
}

function podium(out, options) {
  abox(out, 'stone', [-58.27, 0, -42.66], [53.61, 0.65, 45.14], stone);
  abox(out, 'concrete', [-55.8, 0.61, -40.09], [51.9, 14.05, 42.83], gray);
  abox(out, 'concrete', [-56.34, 13.5, -40.65], [52.38, 16.29, 43.39], pale);
  abox(out, 'concrete', [-43.25, 0.63, 42.6], [35.85, 8.36, 48.5], edge);
  abox(out, 'glass', [-34.67, 1.2, 48.42], [29.45, 7.37, 48.62], dark);
  for (const [F, width] of [
    [facade([-55.8, 42.85], [1, 0]), 107.7],
    [facade([51.9, 42.83], [0, -1]), 82.92],
    [facade([51.9, -40.09], [-1, 0]), 107.7],
    [facade([-55.8, -40.09], [0, 1]), 82.92],
  ]) {
    const gap = width / options.plaza;
    for (let i = 0; i < options.plaza; i++) {
      const u = (i + 0.5) * gap;
      fbox(
        out,
        'glass',
        F,
        u - 0.37 * gap,
        u + 0.37 * gap,
        8.87,
        12.96,
        0.015,
        0.21,
        windows[i % windows.length],
      );
    }
  }
  abox(out, 'concrete', [20.4, 9.35, 41.52], [31.8, 10.45, 65.59], gray);
  abox(out, 'glass', [20.61, 10.44, 42.46], [31.62, 14.15, 65.45], dark);
  abox(out, 'concrete', [20.4, 14.07, 42.1], [31.81, 14.75, 65.65], pale);
}

function build(out, options) {
  podium(out, options);
  shaft(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
