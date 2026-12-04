/** The basilica's grey arcades, terracotta stair and central rose and bell tower. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import grade from './site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.9, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87, metallic: 0 },
  step: { slot: 'foundation', graph: 'clay_fired', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.12 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.8, metallic: 0 },
};

const stone = rgb('91968f');
const pale = rgb('a9aca1');
const edge = rgb('b0b0a5');
const cap = rgb('9fa398');
const ochre = rgb('b9aa82');
const backRoof = rgb('ada17a');
const stair = rgb('a16c57');
const sand = rgb('a49d8d');
const dark = rgb('4b5551');
const wood = rgb('776252');
const rose = ['68786d', '728275', '778174', '677171', '867c6b'].map(rgb);
const detail = {
  skyline: { windows: 3, roseSides: 16, stonework: false, stairs: 5 },
  district: { windows: 5, roseSides: 24, stonework: false, stairs: 8 },
  street: { windows: 8, roseSides: 36, stonework: true, stairs: 12 },
  closeup: { windows: 10, roseSides: 48, stonework: true, stairs: 14 },
};
const front = facade([-15, 33.6], [1, 0]);

function roseWindow(out, options) {
  const u = 15.05,
    y = 18.5,
    r = 3.1;
  const Z = 1.85;
  const points = (radius, d) =>
    Array.from({ length: options.roseSides }, (_, i) => {
      const angle = (2 * Math.PI * i) / options.roseSides;
      return front.P(u + radius * Math.cos(angle), y + radius * Math.sin(angle), d);
    });
  const middle = front.P(u, y, Z + 0.047);
  const pane = points(r - 0.24, Z);
  const ring = points(r + 0.24, Z + 0.145);
  const inset = points(r - 0.23, Z + 0.147);
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    quad4(out, 'granite', inset[i], ring[i], ring[next], inset[next], edge);
    tri(out, 'glass', middle, pane[i], pane[next], rose[Math.floor(i / 3) % rose.length]);
  }
  if (options.stonework) {
    for (let i = 0; i < 12; i++) {
      const index = Math.floor((i * pane.length) / 12);
      beam(out, 'granite', middle, pane[index], 0.14, 0.13, pale);
    }
    const crown = points(0.78, Z + 0.085);
    fan(out, 'glass', crown, rose[4]);
  }
}

function aisles(out, options) {
  abox(out, 'granite', [-8.6, 1.34, -26.5], [8.6, 17.0, 33.0], stone);
  abox(out, 'granite', [-14.3, 1.34, -25.45], [-8.59, 10.55, 31.7], stone);
  abox(out, 'granite', [8.59, 1.34, -25.45], [14.3, 10.55, 31.7], stone);
  gableRoof(out, 'tiles', [0, -27.0], [0, 32.0], 17.6, 16.95, 22.6, ochre, {
    overhang: 0.8,
    endSlot: 'granite',
    endColor: cap,
  });
  for (const sign of [-1, 1]) {
    const x = sign * 11.5;
    gableRoof(out, 'tiles', [x, -25.5], [x, 31.8], 6, 10.56, 13.15, backRoof, {
      overhang: 0.36,
      endSlot: 'granite',
      endColor: cap,
    });
    const F = sign > 0 ? facade([14.3, 31.6], [0, -1]) : facade([-14.3, -25.3], [0, 1]);
    for (let i = 0; i < options.windows; i++) {
      const u = ((i + 0.5) * 56.8) / options.windows;
      opening(out, F, u, 3.7, 1.78, 4.95, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'granite',
        frame: pale,
        glass: dark,
        frameWidth: options.roseSides === 16 ? 0 : 0.14,
        frameDepth: 0.11,
        mullions: options.stonework ? 1 : 0,
      });
    }
    if (options.stonework) {
      for (let i = 1; i < options.windows; i++) {
        const u = (56.68 * i) / options.windows;
        fbox(out, 'granite', F, u - 0.26, u + 0.26, 1.34, 10.43, 0.012, 0.57, cap);
      }
    }
    const clerestory = sign > 0 ? facade([8.63, 26.8], [0, -1]) : facade([-8.63, -23.0], [0, 1]);
    for (let i = 0; i < options.windows; i++) {
      const u = ((i + 0.5) * 50) / options.windows;
      opening(out, clerestory, u, 13.2, 1.29, 2.8, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'granite',
        frame: stone,
        glass: rose[i % rose.length],
        frameWidth: options.roseSides === 16 ? 0 : 0.06,
        frameDepth: 0.08,
      });
    }
  }
}

function apse(out, options) {
  const n = Math.max(6, Math.floor(options.roseSides / 4));
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i * Math.PI) / n;
    return [-8.56 * Math.cos(t), -26.34 - 7.66 * Math.sin(t)];
  });
  const on = ([x, z], h) => [x, h, z];
  for (let i = 0; i < n; i++) {
    const a = points[i + 1],
      b = points[i];
    quad4(out, 'granite', on(a, 1.34), on(b, 1.34), on(b, 12.3), on(a, 12.3), stone);
    tri(out, 'tiles', on(a, 12.3), on(b, 12.3), [0, 17.1, -26.05], i % 3 === 0 ? ochre : backRoof);
  }
}

function frontispiece(out, options) {
  abox(out, 'granite', [-14.5, 1.32, 30.1], [14.5, 12.8, 33.6], stone);
  abox(out, 'granite', [-6.23, 1.32, 31.0], [6.23, 29.05, 35.4], stone);
  abox(out, 'granite', [-6.45, 28.95, 30.85], [6.45, 29.58, 35.54], pale);
  gableRoof(out, 'tiles', [0, 30.65], [0, 35.6], 13.2, 29.59, 33.56, ochre, {
    overhang: 0.26,
    endSlot: 'granite',
    endColor: pale,
  });
  abox(out, 'trim', [-0.061, 33.35, 33.31], [0.061, 36.6, 33.46], edge);
  abox(out, 'trim', [-0.95, 35.2, 33.31], [0.95, 35.34, 33.46], edge);
  for (const x of [-12.3, -7.2, 7.2, 12.3]) {
    abox(out, 'granite', [x - 0.34, 1.32, 33.58], [x + 0.34, 12.38, 34.27], pale);
    abox(out, 'granite', [x - 0.51, 12.35, 33.5], [x + 0.51, 12.72, 34.32], edge);
  }
  for (const [i, u] of [5.04, 15.05, 24.95].entries()) {
    const center = i === 1;
    const depth = center ? 1.817 : 0.055;
    opening(out, front, u, 1.34, center ? 4.8 : 3.73, center ? 7.48 : 6.37, {
      head: 'round',
      glassSlot: 'door',
      frameSlot: 'granite',
      frame: pale,
      glass: wood,
      frameWidth: options.roseSides === 16 ? 0 : 0.26,
      frameDepth: depth + 0.19,
      d: depth,
      sill: false,
      mullions: options.stonework ? 1 : 0,
    });
  }
  roseWindow(out, options);
  for (const u of [12.8, 15.05, 17.3])
    opening(out, front, u, 23.2, 1.19, 4.33, {
      head: 'round',
      glassSlot: 'glass',
      frameSlot: 'granite',
      frame: cap,
      glass: dark,
      frameWidth: options.roseSides === 16 ? 0 : 0.11,
      frameDepth: 1.98,
      d: 1.825,
    });
}

function foundation(out, options) {
  abox(out, 'paving', [-16.8, 0, -33.03], [16.9, 1.34, 35.45], sand);
  const contour = options.roseSides === 16
    ? grade.foundation.filter(([x, , z]) => (x === -16.8 || x === 16.9) && (z === -33.03 || z === 35.45))
    : grade.foundation;
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i], b = contour[(i + 1) % contour.length];
    quad4(out, 'paving', a, [a[0], .05, a[2]], [b[0], .05, b[2]], b, sand);
  }
}

function entranceSteps(out, count) {
  const toe = grade.lowestTread;
  const end = toe[0][2];
  const start = 35.4;
  const station = (i) => start + ((end - start) * i) / count;
  const rise = (i, point) => 1.33 + ((point[1] - 1.33) * i) / (count - 1);
  for (let i = 0; i < count; i++) {
    const near = station(i), far = station(i + 1);
    for (const [side, a] of toe.slice(0, -1).entries()) {
      const b = toe[side + 1];
      const ya = rise(i, a), yb = rise(i, b);
      const lowerA = i + 1 < count ? rise(i + 1, a) : grade.lowerLanding[side][1] - .5;
      const lowerB = i + 1 < count ? rise(i + 1, b) : grade.lowerLanding[side + 1][1] - .5;
      quad4(out, 'step', [a[0], ya, near], [a[0], ya, far], [b[0], yb, far], [b[0], yb, near], stair);
      quad4(out, 'step', [a[0], lowerA, far], [b[0], lowerB, far], [b[0], yb, far], [a[0], ya, far], stair);
    }
    for (const index of [0, toe.length - 1]) {
      const p = toe[index];
      const y = rise(i, p);
      const v = [[p[0], p[1] - .6, near], [p[0], p[1] - .6, far], [p[0], y, far], [p[0], y, near]];
      quad4(out, 'paving', ...(index === 0 ? v : v.reverse()), sand);
    }
  }
  for (let i = 0; i < toe.length - 1; i++) {
    const a = toe[i], b = toe[i + 1], l = grade.lowerLanding[i], r = grade.lowerLanding[i + 1];
    quad4(out, 'paving', [a[0], a[1] - .12, end], l, r, [b[0], b[1] - .12, end], sand);
  }
}

function build(out, options) {
  foundation(out, options);
  entranceSteps(out, options.stairs);
  frontispiece(out, options);
  aisles(out, options);
  apse(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
