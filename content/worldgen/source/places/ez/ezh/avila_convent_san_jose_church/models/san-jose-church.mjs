import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'clay_fired', roughness: 0.94 },
  grille: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  window: { slot: 'window', localRef: 'palette:#cbd1cf', roughness: 0.74 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
};
const C = {
  stone: rgb('a39a88'),
  ashlar: rgb('b5b1a3'),
  light: rgb('c7c0ab'),
  shadow: rgb('827e71'),
  lead: rgb('464947'),
  roof: rgb('a97156'),
  door: rgb('504235'),
  glass: rgb('424d54'),
  bronze: rgb('595344'),
};
const {
  plan,
  points: P,
  axes: { u, v },
} = site;
const left = P[20][0];
const right = P[23][0];
const front = P[20][1];
const center = (left + right) * 0.5;
const back = front - 2.79;
const base = -2.31;
const y0 = -1.045;
const aperture = [center - 2.43, center, center + 2.43];
const F = facade([0, front], [1, 0]);
const U = facade([0, back + 0.12], [1, 0]);

function mix(c, i, amount = 0.064) {
  const weight = 1 + ((Math.imul(i + 27, 0x21913a95) >>> 16) / 32768 - 1) * amount;
  return c.map((v) => v * weight);
}
function field(poly, distance) {
  const ring = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = distance(a);
    const db = distance(b);
    if (da >= 0) ring.push(a);
    if (da * db < 0) {
      const q = da / (da - db);
      ring.push(a.map((t, j) => t + q * (b[j] - t)));
    }
  }
  return ring;
}
function sheet(out, k, frame, a, b, lo, hi, d, color) {
  if (b - a < 0.005 || hi - lo < 0.005) return;
  quad4(out, k, frame.P(a, lo, d), frame.P(b, lo, d), frame.P(b, hi, d), frame.P(a, hi, d), color);
}
function band(out, k, frame, a, b, y, h, d0, d1, color) {
  fbox(out, k, frame, a, b, y, y + h, d0, d1, color, { bottom: true });
}
function cap(out, slot, ring, h, normal, color) {
  if (ring.length < 3) return;
  if (!out.addCap(slot, 'palette:#ffffff', ring, [], h, normal, (p) => p, color)) {
    throw new Error('San José roof cap failed');
  }
}
function slopeFloor(x) {
  return y0 - (x - center) * 0.0365;
}
function masonryBody(out, tier) {
  const main = field(plan, ([, z]) => back - z);
  const ridgeDistance = ([x, z]) => x - (2.34 + z * 0.49);
  const level = (p) => 12.98 - Math.min(6.68, Math.abs(ridgeDistance(p))) * 0.57;
  const slopes = [-90, -6.68, 0, 6.68, 90];
  for (let j = 1; j < slopes.length; j++) {
    const lo = slopes[j - 1];
    const hi = slopes[j];
    const strip = field(
      field(main, (p) => ridgeDistance(p) - lo),
      (p) => hi - ridgeDistance(p),
    );
    const rise = j === 2 ? 0.57 : j === 3 ? -0.57 : 0;
    const normalLength = Math.hypot(rise, 1, rise * 0.49);
    cap(
      out,
      'roof',
      strip,
      level,
      [-rise / normalLength, 1 / normalLength, (rise * 0.49) / normalLength],
      mix(C.roof, j),
    );
  }
  const ring = outwardRing(main);
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j];
    const b = ring[(j + 1) % ring.length];
    const t = [0, 1];
    const fa = ridgeDistance(a);
    const fb = ridgeDistance(b);
    for (const iso of slopes.slice(1, -1))
      if ((fa - iso) * (fb - iso) < 0) t.push((iso - fa) / (fb - fa));
    t.sort((a, b) => a - b);
    const q = (s) => a.map((v, i) => v + s * (b[i] - v));
    for (let k = 1; k < t.length; k++) {
      const p = q(t[k - 1]);
      const r = q(t[k]);
      const A = [p[0], base, p[1]];
      const B = [r[0], base, r[1]];
      quad4(out, 'stone', A, B, [r[0], level(r), r[1]], [p[0], level(p), p[1]], mix(C.stone, j));
      if (tier > 0) {
        beam(out, 'roof', [p[0], level(p), p[1]], [r[0], level(r), r[1]], 0.13, 0.15, C.roof);
      }
    }
    const face = wallFace(a, b);
    if (face.length < 7 || face.normal[0] < 0.67 || tier < 1) continue;
    const windows = face.length > 19 ? 4 : 1;
    for (let i = 0; i < windows; i++) {
      const x = ((i + 1) * face.length) / (windows + 1);
      const y = 2.3 + (j % 2) * 0.62;
      band(out, 'trim', face, x - 0.5, x + 0.5, y - 0.12, 1.47, 0, 0.071, C.ashlar);
      sheet(out, 'window', face, x - 0.299, x + 0.299, y + 0.087, y + 1.12, 0.079, C.glass);
      if (tier > 1)
        band(out, 'trim', face, x - 0.57, x + 0.57, y - 0.17, 0.15, -0.04, 0.21, C.light);
    }
  }
  const westReturn = field(
    field(plan, ([x]) => left - x),
    ([, z]) => z - back,
  );
  extrude(out, 'stone', westReturn, base, 6.79, C.stone, { topSlot: 'roof', topColor: C.roof });
  if (tier > 0) {
    const z1 = -17.5;
    const z2 = 16.06;
    beam(
      out,
      'roof',
      [2.34 + z1 * 0.49, 13.02, z1],
      [2.34 + z2 * 0.49, 13.02, z2],
      0.13,
      0.154,
      C.roof,
    );
  }
  if (tier < 2) return;
  const spacing = tier === 3 ? 0.48 : 1.18;
  const xAt = (z) => 2.34 + z * 0.49;
  for (let z = -14.9, i = 0; z < 13.8; z += spacing, i++) {
    for (const side of [-1, 1]) {
      const bounds = main
        .flatMap((p, j) => {
          const q = main[(j + 1) % main.length];
          if ((p[1] - z) * (q[1] - z) >= 0) return [];
          return [p[0] + ((z - p[1]) * (q[0] - p[0])) / (q[1] - p[1])];
        })
        .sort((a, b) => a - b);
      if (bounds.length < 2 || xAt(z) < bounds[0] || xAt(z) > bounds.at(-1)) continue;
      const x2 =
        xAt(z) +
        side * Math.min(6.59, Math.abs((side < 0 ? bounds[0] : bounds.at(-1)) - xAt(z)) - 0.06);
      if (Math.abs(x2 - xAt(z)) < 0.5) continue;
      beam(
        out,
        'roof',
        [xAt(z), level([xAt(z), z]) + 0.019, z],
        [x2, level([x2, z]) + 0.019, z],
        0.034,
        0.052,
        mix(C.roof, i + side * 57, 0.093),
      );
    }
  }
}
function archedHead(out, frame, x, crown, half, top, d, depth, segments, dress) {
  const points = roundArch(half, segments).map(([a, y]) => [x + a, crown + y]);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    quad4(
      out,
      'trim',
      frame.P(...a, d),
      frame.P(...b, d),
      frame.P(b[0], top, d),
      frame.P(a[0], top, d),
      C.ashlar,
    );
    quad4(
      out,
      'trim',
      frame.P(...a, d),
      frame.P(...a, d - depth),
      frame.P(...b, d - depth),
      frame.P(...b, d),
      C.shadow,
    );
    const outer = ([q, y]) => [
      x + (q - x) * (1 + dress / half),
      crown + (y - crown) * (1 + dress / half),
    ];
    if (dress > 0) {
      quad4(
        out,
        'trim',
        frame.P(...a, d + 0.021),
        frame.P(...b, d + 0.021),
        frame.P(...outer(b), d + 0.021),
        frame.P(...outer(a), d + 0.021),
        mix(C.light, i, 0.049),
      );
    }
  }
}
function pavedStep(out) {
  const inner = front - 3.06;
  const a = [left, slopeFloor(left), front + 0.29];
  const b = [right, slopeFloor(right), front + 0.29];
  quad4(
    out,
    'trim',
    a,
    b,
    [right, slopeFloor(right), inner],
    [left, slopeFloor(left), inner],
    C.shadow,
  );
  quad4(out, 'trim', [left, base, front + 0.29], [right, base, front + 0.29], b, a, C.ashlar);
}
function finial(out, x, y, z, r, tier) {
  lathe(
    out,
    'trim',
    [x, z],
    [
      [y, 0, 0],
      [y + 0.22 * r, 0.66 * r, 0.66 * r],
      [y + r, r, r],
      [y + 1.72 * r, 0.69 * r, 0.69 * r],
      [y + 2 * r, 0, 0],
    ],
    tier > 1 ? 12 : 6,
    C.light,
  );
}
function gable(out, frame, x, w, y, rise, d, thickness, tier) {
  const L = frame.P(x - w, y, d);
  const A = frame.P(x, y + rise, d);
  const R = frame.P(x + w, y, d);
  const Lb = frame.P(x - w, y, d - thickness);
  const Ab = frame.P(x, y + rise, d - thickness);
  const Rb = frame.P(x + w, y, d - thickness);
  const oc = y + rise * 0.37;
  const rim = rise * 0.235;
  if (tier === 0) tri(out, 'trim', L, R, A, C.ashlar);
  else {
    const N = tier === 1 ? 12 : tier === 2 ? 18 : 26;
    const start = Math.PI * 0.5;
    const circle = Array.from({ length: N }, (_, i) => {
      const theta = start + (i * Math.PI * 2) / N;
      return [x + Math.cos(theta) * rim, oc + Math.sin(theta) * rim];
    });
    function edge(q) {
      const dx = q[0] - x;
      const dy = q[1] - oc;
      const t = Math.min(
        ...[
          dy < 0 ? (y - oc) / dy : Infinity,
          dy + (rise * Math.abs(dx)) / w > 0
            ? (y + rise - oc) / (dy + (rise * Math.abs(dx)) / w)
            : Infinity,
        ],
      );
      return [x + dx * t, oc + dy * t];
    }
    for (let i = 0; i < N; i++) {
      const a = circle[i];
      const b = circle[(i + 1) % N];
      const ringA = [x + (a[0] - x) * 1.25, oc + (a[1] - oc) * 1.25];
      const ringB = [x + (b[0] - x) * 1.25, oc + (b[1] - oc) * 1.25];
      const normals = [
        frame.P(...ringA, d),
        frame.P(...ringB, d),
        frame.P(...edge(b), d),
        frame.P(...edge(a), d),
      ];
      quad4(out, 'trim', ...normals.reverse(), C.ashlar);
      quad4(
        out,
        'trim',
        frame.P(...a, d + 0.03),
        frame.P(...ringA, d + 0.03),
        frame.P(...ringB, d + 0.03),
        frame.P(...b, d + 0.03),
        C.light,
      );
      quad4(
        out,
        'trim',
        frame.P(...a, d - 0.22),
        frame.P(...a, d + 0.03),
        frame.P(...b, d + 0.03),
        frame.P(...b, d - 0.22),
        C.shadow,
      );
    }
    fan(
      out,
      'window',
      circle.map((p) => frame.P(...p, d - 0.22)),
      C.glass,
    );
  }
  quad4(out, 'trim', L, A, Ab, Lb, C.shadow);
  quad4(out, 'trim', A, R, Rb, Ab, C.shadow);
  for (const [p, q] of [
    [L, A],
    [A, R],
  ]) {
    beam(
      out,
      'trim',
      p.map((v, i) => (i === 2 ? v + 0.075 : v)),
      q.map((v, i) => (i === 2 ? v + 0.075 : v)),
      0.16,
      0.22,
      C.light,
    );
  }
  band(
    out,
    'trim',
    frame,
    x - w - 0.09,
    x + w + 0.09,
    y - 0.13,
    0.18,
    d - thickness,
    d + 0.15,
    C.light,
  );
}
function frontWall(out, tier) {
  const segments = [4, 8, 12, 18][tier];
  const spring = 1.62;
  const half = 1.08;
  const crown = 2.93;
  const pilasters = [left, ...aperture.flatMap((x) => [x - half, x + half]), right];
  for (let i = 1; i < pilasters.length; i += 2) {
    const a = pilasters[i - 1];
    const b = pilasters[i];
    band(out, 'trim', F, a, b, base, crown - base, -(front - back) - 0.025, 0, C.ashlar);
    if (tier > 0)
      band(out, 'trim', F, a - 0.039, b + 0.039, spring - 0.123, 0.137, -0.16, 0.043, C.light);
  }
  for (const x of aperture) {
    archedHead(out, F, x, spring, half, crown, 0, front - back, segments, tier > 0 ? 0.118 : 0);
  }
  // Deep stone soffits stand in front of the closed timber entry.
  band(out, 'trim', F, left, right, crown, 3.42, -0.51, 0, C.ashlar);
  band(out, 'trim', F, left - 0.07, right + 0.07, 2.93, 0.12, -0.36, 0.113, C.light);
  band(out, 'trim', F, left - 0.14, right + 0.16, 6.35, 0.18, -0.62, 0.181, C.light);
  if (tier > 0) band(out, 'trim', F, left - 0.2, right + 0.2, 6.42, 0.067, -0.4, 0.239, C.light);
  pavedStep(out);
  const door = facade([0, back + 0.182], [1, 0]);
  band(out, 'door', door, center - 0.91, center + 0.91, y0, 2.26, -0.047, 0.06, C.door);
  if (tier > 0) {
    band(out, 'trim', door, center - 1.07, center - 0.86, y0 - 0.01, 2.55, -0.06, 0.126, C.shadow);
    band(out, 'trim', door, center + 0.86, center + 1.07, y0 - 0.01, 2.55, -0.06, 0.126, C.shadow);
    band(out, 'trim', door, center - 1.07, center + 1.07, 1.21, 0.21, -0.06, 0.126, C.shadow);
    for (const x of [left + 1.04, right - 1.01]) {
      band(out, 'trim', F, x - 0.41, x + 0.41, 4.75, 0.93, -0.06, 0.058, C.light);
      sheet(out, 'window', F, x - 0.316, x + 0.316, 4.87, 5.53, 0.062, C.glass);
      if (tier > 1)
        for (let i = -2; i <= 2; i++)
          band(
            out,
            'grille',
            F,
            x + i * 0.109 - 0.014,
            x + i * 0.109 + 0.014,
            4.88,
            0.644,
            0.071,
            0.099,
            C.lead,
          );
    }
  }
  const niche = [center - 0.83, center + 0.83];
  band(out, 'trim', F, niche[0], niche[1], 3.8, 0.215, -0.098, 0.2, C.light);
  for (const s of [-1, 1]) {
    const x = center + s * 0.798;
    band(out, 'trim', F, x - 0.136, x + 0.136, 3.98, 2.06, -0.025, 0.102, C.light);
    band(out, 'trim', F, x - 0.169, x + 0.169, 5.94, 0.115, -0.06, 0.164, C.light);
  }
  const arc = roundArch(0.516, segments);
  fan(
    out,
    'trim',
    [
      ...[
        [center - 0.516, 4.052],
        [center + 0.516, 4.052],
      ],
      ...arc.reverse().map(([x, y]) => [center + x, 5.341 + y]),
    ].map(([x, y]) => F.P(x, y, 0.033)),
    C.shadow,
  );
  const lip = facade([0, front + 0.125], [1, 0]);
  // Triangular niche canopy above carved figures.
  tri(
    out,
    'trim',
    lip.P(center - 1.03, 6.024),
    lip.P(center + 1.03, 6.024),
    lip.P(center, 6.47),
    C.shadow,
  );
  for (const s of [-1, 1])
    beam(out, 'trim', lip.P(center + s * 1.03, 6.024), lip.P(center, 6.47), 0.065, 0.08, C.light);
  const statue = (x, z, low, scale) => {
    const a = (y, r, d) => [low + y * scale, r * scale, d * scale];
    lathe(
      out,
      'trim',
      [x, z],
      [
        a(0, 0.19, 0.116),
        a(0.23, 0.21, 0.138),
        a(0.7, 0.125, 0.11),
        a(0.92, 0.156, 0.107),
        a(1.03, 0.097, 0.079),
        a(1.07, 0.055, 0.053),
        a(1.13, 0.082, 0.068),
        a(1.25, 0.074, 0.071),
        a(1.32, 0, 0),
      ],
      tier > 1 ? 10 : 5,
      C.light,
    );
  };
  statue(center + 0.12, front + 0.115, 4.018, 1.12);
  if (tier > 0) {
    statue(center - 0.295, front + 0.129, 4.023, 0.59);
    band(out, 'trim', F, center - 0.98, center + 0.98, 3.817, 0.15, 0, 0.249, C.ashlar);
  }
  for (const x of [left + 0.455, right - 0.851]) {
    band(out, 'trim', F, x - 0.44, x + 0.44, base, 9.02 - base, -0.47, 0.074, C.ashlar);
    band(out, 'trim', F, x - 0.52, x + 0.52, 8.81, 0.225, -0.47, 0.164, C.light);
    band(out, 'trim', F, x - 0.27, x + 0.27, 9.022, 0.581, -0.408, -0.031, C.ashlar);
    if (tier > 0) finial(out, x, 9.605, front - 0.2, 0.247, tier);
  }
  const upperL = left + 0.54;
  const upperR = right - 0.51;
  const sill = 7.23;
  const ledge = 10.6;
  const top = 10.83;
  for (const [a, b] of [
    [upperL, center - 0.886],
    [center + 0.886, upperR],
  ]) {
    band(out, 'trim', U, a, b, 6.43, top - 6.43, -0.185, 0.081, C.ashlar);
  }
  sheet(out, 'trim', U, center - 0.886, center + 0.886, 6.43, sill, 0.081, C.ashlar);
  sheet(out, 'trim', U, center - 0.886, center + 0.886, 9.14, top, 0.081, C.ashlar);
  sheet(out, 'window', U, center - 0.882, center + 0.882, sill, 9.14, 0.099, C.glass);
  // The roof wall underneath has no cut through to the chapel interior.
  for (const s of [-1, 1])
    band(
      out,
      'trim',
      U,
      center + s * 0.96 - 0.124,
      center + s * 0.96 + 0.124,
      sill - 0.15,
      2.15,
      0.059,
      0.22,
      C.light,
    );
  band(out, 'trim', U, center - 1.11, center + 1.11, 9.14, 0.185, -0.052, 0.22, C.light);
  band(out, 'trim', U, center - 1.03, center + 1.03, sill - 0.17, 0.16, 0.042, 0.245, C.light);
  if (tier > 0) {
    for (const x of [center - 2.11, center + 2.1]) {
      const frame = U;
      const y = 8.08;
      fan(
        out,
        'trim',
        [
          [x - 0.245, y + 0.116],
          [x - 0.208, y - 0.215],
          [x, y - 0.294],
          [x + 0.204, y - 0.204],
          [x + 0.234, y + 0.116],
          [x + 0.174, y + 0.312],
          [x - 0.164, y + 0.312],
        ].map((q) => frame.P(...q, 0.112)),
        C.light,
      );
      band(out, 'trim', frame, x - 0.276, x + 0.276, y + 0.275, 0.074, 0.06, 0.16, C.light);
    }
    for (const dx of [-0.43, 0, 0.43])
      band(
        out,
        'grille',
        U,
        center + dx - 0.017,
        center + dx + 0.017,
        sill,
        1.9,
        0.106,
        0.127,
        C.lead,
      );
    for (let i = 1; i <= 4; i++)
      band(
        out,
        'grille',
        U,
        center - 0.89,
        center + 0.89,
        sill + i * 0.372,
        0.027,
        0.107,
        0.127,
        C.lead,
      );
  }
  band(out, 'trim', U, upperL - 0.05, upperR + 0.05, ledge, 0.2, -0.2, 0.155, C.light);
  gable(out, U, center, 4.116, top, 2.03, 0.102, 0.219, tier);
  const at = back + 0.221;
  band(out, 'trim', U, center - 0.09, center + 0.09, 12.804, 1.32, 0.01, 0.19, C.light);
  beam(
    out,
    'trim',
    [center - 0.346, 13.68, at],
    [center + 0.346, 13.68, at],
    0.122,
    0.122,
    C.light,
  );
  if (tier > 0) {
    for (const s of [-1, 1]) {
      const x = center + s * 4.02;
      band(out, 'trim', U, x - 0.19, x + 0.19, top, 0.39, -0.4, 0.136, C.ashlar);
      finial(out, x, top + 0.376, back + 0.04, 0.23, tier);
    }
  }
}
function gates(out, tier) {
  if (tier === 0) return;
  const lo = left + 0.834;
  const hi = right - 0.823;
  const d = -0.052;
  const bars = tier === 1 ? 25 : 48;
  for (let i = 0; i <= bars; i++) {
    const x = lo + ((hi - lo) * i) / bars;
    const thick = tier === 1 ? 0.024 : 0.017;
    const a = slopeFloor(x) + 0.027;
    const b = 1.69 + (i % 3 === 0 ? 0.06 : 0);
    band(out, 'grille', F, x - thick, x + thick, a, b - a, d - thick, d + thick, C.lead);
    if (tier > 1) {
      tri(
        out,
        'grille',
        F.P(x - 0.036, b - 0.095, d + 0.022),
        F.P(x + 0.036, b - 0.095, d + 0.022),
        F.P(x, b + 0.05, d + 0.022),
        C.lead,
      );
    }
  }
  band(out, 'grille', F, lo, hi, 1.39, 0.055, d - 0.039, d + 0.04, C.lead);
  band(out, 'grille', F, lo, hi, -0.53, 0.055, d - 0.039, d + 0.04, C.lead);
  for (const x of [lo, center - 0.98, center, center + 0.98, hi]) {
    band(
      out,
      'grille',
      F,
      x - 0.041,
      x + 0.041,
      slopeFloor(x),
      1.63 - slopeFloor(x),
      d - 0.043,
      d + 0.043,
      C.lead,
    );
  }
}
function belfry(out, tier) {
  const x = right - 0.135;
  const b = facade([0, front - 0.53], [1, 0]);
  const lo = x - 0.47;
  const hi = x + 0.49;
  const wide = 0.214;
  const y = 7.21;
  const spring = 8.44;
  const top = 8.87;
  band(out, 'trim', b, lo, hi, 5.81, y - 5.81, -0.66, 0.09, C.ashlar);
  band(out, 'trim', b, lo, x - wide, y, top - y, -0.66, 0.09, C.ashlar);
  band(out, 'trim', b, x + wide, hi, y, top - y, -0.66, 0.09, C.ashlar);
  archedHead(out, b, x, spring, wide, top, 0.09, 0.66, [4, 6, 8, 12][tier], tier > 0 ? 0.085 : 0);
  band(out, 'trim', b, lo - 0.065, hi + 0.058, top, 0.14, -0.71, 0.125, C.light);
  lathe(
    out,
    'bell',
    [x, front - 0.76],
    [
      [7.525, 0.223, 0.222],
      [7.61, 0.19, 0.19],
      [7.78, 0.13, 0.13],
      [8.01, 0.106, 0.106],
      [8.08, 0.061, 0.061],
    ],
    tier > 0 ? 12 : 6,
    C.bronze,
  );
  band(out, 'door', b, x - 0.274, x + 0.274, 8.06, 0.065, -0.342, -0.155, C.door);
}
function build(out, tier) {
  const rotated = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  const proxy = {
    addTriangle: (s, ref, ps, n, uv, c) =>
      out.addTriangle(s, ref, ps.map(rotated), rotated(n), uv, c),
    addQuad: (s, ref, ps, n, uv, c) => out.addQuad(s, ref, ps.map(rotated), rotated(n), uv, c),
    addConvexPolygon: (s, ref, ps, n, uv, c) =>
      out.addConvexPolygon(s, ref, ps.map(rotated), rotated(n), uv, c),
    addCap: (s, ref, outer, holes, height, n, uv, c) => {
      const points = outer.concat(...holes);
      let cursor = outer.length;
      const starts = holes.map((ring) => {
        const start = cursor;
        cursor += ring.length;
        return start;
      });
      const triangles = earcut(points.flat(), starts, 2);
      const normal = rotated(n);
      for (let i = 0; i < triangles.length; i += 3) {
        const face = triangles.slice(i, i + 3).map((index) => points[index]);
        const positions = face.map((p) => rotated([p[0], height(p), p[1]]));
        const tex = face.map(uv);
        const sign =
          (face[1][0] - face[0][0]) * (face[2][1] - face[0][1]) -
          (face[1][1] - face[0][1]) * (face[2][0] - face[0][0]);
        if (Math.abs(sign) < 0.0000001) continue;
        if (sign * n[1] > 0) {
          [positions[1], positions[2]] = [positions[2], positions[1]];
          [tex[1], tex[2]] = [tex[2], tex[1]];
        }
        out.addTriangle(s, ref, positions, normal, tex, c);
      }
      return triangles.length > 0;
    },
  };
  masonryBody(proxy, tier);
  frontWall(proxy, tier);
  gates(proxy, tier);
  belfry(proxy, tier);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
