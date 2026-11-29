import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  relief: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.97 },
  court: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
};

const base = rgb('655447');
const wall = ['937b61', '8d7660', '847464', '988065', '927a67'].map(rgb);
const carved = rgb('a58f73');
const tread = rgb('857966');
const court = rgb('7b795c');
const roof = rgb('995a45');
const lerp = (a, b, t) => a + (b - a) * t;

function pediment(out, F, u, y, width, rise, level, seed, depth = 0.92) {
  const A = F.P(u - width / 2, y, 0);
  const B = F.P(u + width / 2, y, 0);
  const peak = F.P(u + width * 0.025, y + rise, -0.125);
  const C = F.P(u - width / 2, y, -depth);
  const D = F.P(u + width / 2, y, -depth);
  const ridge = F.P(u + width * 0.025, y + rise, -depth - 0.125);
  tri(out, 'sandstone', A, B, peak, wall[seed % 5]);
  tri(out, 'sandstone', D, C, ridge, wall[seed % 5]);
  quad4(out, 'relief', A, peak, ridge, C, carved);
  quad4(out, 'relief', B, D, ridge, peak, carved);
  if (level < 2) return;
  // Successive shallow corbel courses follow the surviving masonry triangle.
  const courses = level === 3 ? 8 : 4;
  for (let i = 1; i <= courses; i++) {
    const t = i / (courses + 2);
    const d = -0.125 * t;
    const half = (1 - t) * width * 0.48;
    const center = u + width * 0.025 * t;
    fbox(
      out,
      'relief',
      F,
      center - half,
      center + half,
      y + t * rise - 0.075,
      y + t * rise + 0.075,
      d - 0.08,
      d + 0.11,
      wall[(i + seed) % 5],
    );
  }
}

function palace(out, p, level, seed) {
  const g = p.grade;
  extrude(out, 'laterite', p.ring, p.foundation, g + 0.46, base, {
    topSlot: 'court',
    topColor: court,
  });
  const ring = outwardRing(p.ring);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const L = F.length;
    const gate = L < 10;
    const bays = gate ? 1 : Math.max(2, Math.round(L / (level === 1 ? 7 : 4.25)));
    const span = L / bays;
    const low = g + (gate ? 0.47 : 1.08);
    const lintel = g + (gate ? 3.95 : 3.13);
    const top = g + (gate ? 4.77 : 4.03);
    const stone = wall[(i + seed) % 5];
    if (!level && !gate) {
      fbox(out, 'sandstone', F, 0, L, g + 0.45, top, -1.09, -0.18, stone);
      if (L > 28) pediment(out, F, 4.1, top, 5.7, 3.52, level, seed, 1.13);
      continue;
    }
    if (!gate) {
      for (const [d, a, b] of [
        [0.08, 0.43, 0.67],
        [0.02, 0.67, 0.91],
        [-0.14, 0.91, 1.08],
      ]) {
        fbox(out, 'laterite', F, 0, L, g + a, g + b, -1.61, d, base);
      }
    }
    fbox(out, 'sandstone', F, 0, L, lintel, top - 0.22, -1.11, -0.19, stone);
    fbox(out, 'relief', F, 0, L, top - 0.22, top, -1.23, -0.07, carved);
    for (let j = 0; j <= bays; j++) {
      const width = gate ? 0.92 : span * 0.27;
      const a = Math.max(0, j * span - width / 2),
        b = Math.min(L, j * span + width / 2);
      fbox(out, 'sandstone', F, a, b, low, lintel, -1.09, -0.18, wall[(j + i + seed) % 5]);
      if (level >= 2) {
        for (const [h, H, d] of [
          [low, low + 0.24, -0.045],
          [lintel - 0.28, lintel, 0.026],
        ]) {
          fbox(out, 'relief', F, a, b, h, H, -1.2, d, stone);
        }
      }
      if (gate || j === bays || level < 2) continue;
      const balusters = level === 3 ? 6 : 4;
      for (let k = 1; k <= balusters; k++) {
        const u = j * span + width / 2 + (k * (span - width)) / (balusters + 1);
        fbox(out, 'relief', F, u - 0.075, u + 0.075, low, lintel, -0.56, -0.39, stone);
        if (level === 3) {
          fbox(out, 'relief', F, u - 0.115, u + 0.115, low + 0.29, low + 0.43, -0.59, -0.36, stone);
          fbox(
            out,
            'relief',
            F,
            u - 0.115,
            u + 0.115,
            lintel - 0.49,
            lintel - 0.35,
            -0.59,
            -0.36,
            stone,
          );
        }
      }
    }
    if (L > 28) {
      for (const u of [4.1, L - 4.1]) pediment(out, F, u, top, 5.7, 3.52, level, seed, 1.13);
    } else if (gate && L > 7.5) {
      pediment(out, F, L / 2, top, Math.min(6.7, L - 0.15), 3.21, level, seed, 1.08);
    }
    if (level < 2 || L < 18) continue;
    // Cross walls divide narrow roofless rooms without filling the court.
    for (let j = 2; j < bays; j += 2) {
      const u = j * span;
      fbox(
        out,
        'sandstone',
        F,
        u - 0.24,
        u + 0.24,
        g + 0.46,
        g + 2.26 + (j % 3) * 0.31,
        -5.52,
        -0.94,
        wall[(i + j) % 5],
      );
    }
  }
}

function nandin(out, p, level) {
  const g = p.grade;
  extrude(out, 'laterite', p.ring, p.foundation, g + (level ? 0.58 : 1.3), base, {
    topSlot: 'paving',
    topColor: tread,
  });
  if (!level) return;
  const ring = outwardRing(p.ring);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const n = Math.max(2, Math.ceil(F.length / 3.6));
    for (let j = 0; j < n; j++) {
      const u0 = (j * F.length) / n;
      const u1 = ((j + 1) * F.length) / n;
      const top = g + 1.06 + ((j + i * 2) % 5) * 0.2;
      const gap = j === Math.floor(n / 2) && i % 2 === 0 ? Math.min(0.87, (u1 - u0) * 0.42) : 0;
      fbox(out, 'sandstone', F, u0 + gap, u1, g + 0.55, top, -0.94, 0, wall[(i + j) % 5]);
      if (level >= 2) {
        fbox(out, 'relief', F, u0 + gap + 0.08, u1 - 0.17, top, top + 0.13, -0.89, -0.07, carved);
      }
    }
  }
}

function shrine(out, p, level) {
  const F = facade(p.face, p.axis);
  const g = p.grade;
  const w = p.frontWidth / 2;
  extrude(out, 'laterite', p.ring, p.foundation, g + 0.39, base, {
    topSlot: 'paving',
    topColor: tread,
  });
  fbox(out, 'laterite', F, -w + 0.09, w - 0.09, g - 0.19, g + 0.38, 0, 0.68, base);
  const bays = [-p.frontWidth / 3, 0, p.frontWidth / 3];
  const halfOpening = p.frontWidth * 0.108;
  const lintel = g + 3.25;
  let a = -w;
  for (const [i, u] of bays.entries()) {
    fbox(out, 'sandstone', F, a, u - halfOpening, g + 0.38, lintel, -2.21, -0.03, wall[i]);
    for (const s of level ? [-1, 1] : []) {
      const v = u + s * (halfOpening + 0.17);
      fbox(out, 'relief', F, v - 0.13, v + 0.13, g + 0.46, lintel + 0.045, -0.07, 0.09, carved);
      if (level >= 2) {
        for (const y of [g + 0.61, g + 0.79, lintel - 0.3, lintel - 0.11]) {
          fbox(out, 'relief', F, v - 0.2, v + 0.2, y, y + 0.087, -0.08, 0.18, wall[(i + 2) % 5]);
        }
      }
    }
    fbox(
      out,
      'relief',
      F,
      u - halfOpening - 0.23,
      u + halfOpening + 0.23,
      lintel,
      lintel + 0.56,
      -0.32,
      0.15,
      wall[(i + 2) % 5],
    );
    a = u + halfOpening;
  }
  fbox(out, 'sandstone', F, a, w, g + 0.38, lintel, -2.21, -0.03, wall[2]);
  fbox(out, 'sandstone', F, -w, w, lintel, g + 4.7, -4.42, -0.17, wall[1]);
  for (const [a, b, step] of [
    [0, 2, 0.34],
    [1, 4, 0.59],
    [3, 6, 0.75],
    [5, 7, 0.47],
  ]) {
    fbox(
      out,
      'sandstone',
      F,
      -w + (a * 2 * w) / 7,
      -w + (b * 2 * w) / 7 + 0.015,
      g + 4.7,
      g + 4.7 + step,
      -4.49,
      -0.32 - a * 0.066,
      wall[a % 5],
    );
  }
  const ring = outwardRing(p.ring);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const [x, , z] = F.P(F.length / 2, 0);
    if (x > p.face[0] - 0.5 && Math.abs(z - p.face[1]) < w + 0.2) continue;
    const h = g + 3.05 + (i % 4) * 0.33;
    if (level) {
      fbox(out, 'sandstone', F, 0, F.length, g + 0.39, h, -0.97, 0, wall[i % 5]);
      fbox(out, 'relief', F, 0, F.length, h, h + 0.25, -1.06, 0.09, wall[(i + 2) % 5]);
    } else {
      quad4(
        out,
        'sandstone',
        F.P(0, g + 0.39),
        F.P(F.length, g + 0.39),
        F.P(F.length, h),
        F.P(0, h),
        wall[i % 5],
      );
    }
  }
  const [ax, , az] = F.P(0, 0, -12.7);
  const [bx, , bz] = F.P(0, 0, -18.7);
  gableRoof(out, 'roof', [ax, az], [bx, bz], 5.9, g + 4.08, g + 5.83, roof, {
    overhang: 0.17,
    endSlot: 'sandstone',
    endColor: base,
  });
  for (const [u, d, width, height] of level
    ? [
        [-0.32, -4.67, 1.15, 0.62],
        [1.27, -5.57, 0.84, 0.48],
        [-1.83, -6.62, 1.2, 0.61],
      ]
    : []) {
    fbox(
      out,
      'sandstone',
      F,
      u - width / 2,
      u + width / 2,
      g + 4.45,
      g + 4.45 + height,
      d - 0.75,
      d + 0.46,
      wall[2],
    );
  }
}

function stairs(out, flight, level) {
  const F = wallFace(flight.path[0], flight.path.at(-1));
  const n = Math.min(flight.steps, [2, 7, 23, flight.steps][level]);
  const [low, high] = flight.heights;
  const half = flight.width / 2;
  for (let i = 0; i < n; i++) {
    const h = lerp(low, high, (i + 1) / n);
    const previous = lerp(low, high, i / n);
    const a = (i * F.length) / n;
    const b = ((i + 1) * F.length) / n;
    // Only expose the step riser and tread. Retaining cheeks close the sides.
    quad4(
      out,
      'paving',
      F.P(a, h, -half),
      F.P(a, h, half),
      F.P(b, h, half),
      F.P(b, h, -half),
      tread,
    );
    quad4(
      out,
      'laterite',
      F.P(a, previous - 0.11, -half),
      F.P(a, previous - 0.11, half),
      F.P(a, h, half),
      F.P(a, h, -half),
      base,
    );
    for (const side of level ? [-1, 1] : []) {
      const d = side * half;
      const cheek = [
        F.P(a, Math.min(low, previous - 0.27) - 0.42, d),
        F.P(b, Math.min(low, previous - 0.27) - 0.42, d),
        F.P(b, h, d),
        F.P(a, h, d),
      ];
      if (side < 0) cheek.reverse();
      quad4(out, 'laterite', ...cheek, base);
    }
  }
}

function trace(out, a, b, width, wallHeight) {
  const F = wallFace(a, b);
  const left = -width / 2,
    right = width / 2;
  const A = F.P(0, a[2] + wallHeight, left),
    B = F.P(0, a[2] + wallHeight, right);
  const C = F.P(F.length, b[2] + wallHeight, right),
    D = F.P(F.length, b[2] + wallHeight, left);
  quad4(out, 'laterite', A, B, C, D, base);
  const toe = 0.94;
  quad4(out, 'laterite', B, F.P(0, a[2] - toe, right), F.P(F.length, b[2] - toe, right), C, base);
  quad4(out, 'laterite', D, F.P(F.length, b[2] - toe, left), F.P(0, a[2] - toe, left), A, base);
}

function pave(out, a, b, level) {
  const at = ([x, z], h) => [x, h, z];
  const A = at(a.left, a.height),
    B = at(a.right, a.height);
  const C = at(b.right, b.height),
    D = at(b.left, b.height);
  tri(out, 'paving', A, B, C, tread);
  tri(out, 'paving', A, C, D, tread);
  if (!level) return;
  quad4(out, 'laterite', B, at(a.right, a.height - 1.2), at(b.right, b.height - 1.2), C, base);
  quad4(out, 'laterite', D, at(b.left, b.height - 1.2), at(a.left, a.height - 1.2), A, base);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const [i, p] of site.structures.entries()) {
    if (p.type === 'palace') palace(mesh, p, level, i * 3);
    else if (p.type === 'ruin') nandin(mesh, p, level);
    else shrine(mesh, p, level);
  }
  for (const flight of site.stairs) stairs(mesh, flight, level);
  for (const [i, path] of site.paths.entries()) {
    for (let j = 1; j < path.samples.length; j++) {
      const a = path.samples[j - 1],
        b = path.samples[j];
      pave(mesh, path.ribbon[j - 1], path.ribbon[j], level);
      if (i !== 0 || level < 2 || j % 2 !== 0) continue;
      const F = wallFace(a, b);
      for (const side of [-1, 1]) {
        const d = side * (path.width / 2 + 0.38);
        const h = (a[2] + b[2]) / 2;
        const u = F.length * 0.5;
        fbox(
          mesh,
          'sandstone',
          F,
          u - 0.19,
          u + 0.19,
          h - 0.22,
          h + 0.76,
          d - 0.19,
          d + 0.19,
          wall[j % 5],
        );
        if (level >= 2) {
          pediment(mesh, F, u, h + 0.76, 0.37, 0.19, 0, j, 0.4);
        }
      }
    }
  }
  if (level) {
    for (const [i, a] of site.entranceWall.entries()) {
      trace(mesh, a, site.entranceWall[(i + 1) % site.entranceWall.length], 0.88, 0.96);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
