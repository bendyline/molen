/**
 * Exterior of the Houston Astrodome: 72 white concrete fins over concrete lattice screens, a dark
 * arcade below and a glazed band above them, and the shallow roof of twelve striped sectors inside
 * a plain metal ring. Bays, bands and roof sectors follow public-domain daylight photographs; the
 * plan is the mapped circle. Units are metres; y = 0 is the arcade floor, +Z looks west.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.89 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.2, roughness: 0.7 },
  skylight: { slot: 'roof', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.6 },
  screen: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.45 },
};

const fin = rgb('e2ded3');
const lattice = rgb('aeaaa0');
const slit = rgb('7d7a73');
const base = rgb('b9b1a2');
const cap = rgb('c9c8c2');
const deck = rgb('8d8c88');
const ringMetal = rgb('a6a6a3');
const seam = rgb('8b8c8b');
const domeGrey = rgb('9b9d9c');
const rib = rgb('eef0ec');
// Ribs and the grey between them, mixed for the far view.
const ribbed = rgb('ced0cd');
const black = rgb('25292c');
const glass = rgb('2f3b44');
const slate = rgb('6b7c88');
const sign = rgb('1f4a43');

const FIN_ROWS = 72;
const EDGE = { r: 97.8, y: 24 };
const CREST = 55.3;
const RISE = CREST - EDGE.y;
const SPHERE = (EDGE.r * EDGE.r + RISE * RISE) / (2 * RISE);
const STRIPED = 82;
const domeY = (r) => CREST - SPHERE + Math.sqrt(SPHERE * SPHERE - r * r);

/** Angle 0 looks along +Z (west); angles grow toward +X (south). */
const at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

/** Quad whose visible side looks toward `dir`. */
function face(out, slot, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}

/** One ring of `n` faces between two [radius, height] stations. */
function band(out, slot, n, [r0, y0], [r1, y1], color, up = 0) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const b = (2 * Math.PI * (i + 1)) / n;
    const m = (a + b) / 2;
    face(
      out,
      slot,
      [at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1)],
      up ? [0, up, 0] : [Math.sin(m), 0, Math.cos(m)],
      typeof color === 'function' ? color(m) : color,
    );
  }
}

/** West of the building the band above the fins is clear glass; elsewhere it is slate panelling. */
const upperColor = (a) => (Math.cos(a) > 0.92 ? glass : slate);

function wall(out, d) {
  const n = d.sides;
  band(out, 'foundation', n, [106.5, -5.2], [106.5, 0], base);
  band(out, 'foundation', n, [106.5, 0], [103, 0], base, 1);
  band(out, 'screen', n, [104.4, 0], [104.4, 4.2], black);
  if (d.folded) {
    for (let i = 0; i < FIN_ROWS; i++) {
      const m = (2 * Math.PI * i) / FIN_ROWS;
      const half = Math.PI / FIN_ROWS;
      for (const s of [-1, 1]) {
        // Every bay is folded outward along its middle and rises to a flat gable over the arcade.
        const side = (r, y) => at(m + s * half, r, y);
        const mid = (r, y) => at(m, r, y);
        const dir = at(m + (s * half) / 2, 1, 0);
        face(out, 'concrete', [side(105.5, 2.8), mid(106.3, 3.7), mid(106.3, 19.4), side(105.5, 19.4)], dir, lattice);
        face(out, 'concrete', [side(105.5, 2.8), mid(106.3, 3.7), mid(104.4, 3.7), side(104.4, 2.8)], [0, -1, 0], slit);
        for (let k = 0; k < d.slits; k++) {
          const y = 4.4 + (14.6 * (k + 0.5)) / d.slits;
          const h = (0.3 * 14.6) / d.slits / 2;
          const w = 0.9;
          const p = (t, r, v) => at(m + s * half * t, r + 0.05, v);
          face(
            out,
            'concrete',
            [p(w, 105.58, y - h), p(0.05, 106.26, y - h), p(0.05, 106.26, y + h), p(w, 105.58, y + h)],
            dir,
            slit,
          );
        }
      }
    }
    band(out, 'concrete', n, [106.3, 19.4], [104.9, 19.4], cap, 1);
  } else {
    band(out, 'concrete', n, [105.9, 3.2], [105.9, 19.4], lattice);
  }
  band(out, 'screen', n, [105, 19.4], [105, 23.3], upperColor);
  band(out, 'concrete', n, [105.5, 23.2], [105.5, 23.9], cap);
  band(out, 'roof', n, [105.5, 23.9], [97.4, 23.9], deck, 1);
  if (d.mullions)
    for (let i = 0; i < FIN_ROWS * 4; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / (FIN_ROWS * 4);
      const w = 0.09 / 105;
      face(
        out,
        'concrete',
        [at(a - w, 105.09, 19.45), at(a + w, 105.09, 19.45), at(a + w, 105.09, 23.2), at(a - w, 105.09, 23.2)],
        at(a, 1, 0),
        deck,
      );
    }
}

function fins(out, d) {
  const step = FIN_ROWS / d.fins;
  for (let i = 0; i < d.fins; i++) {
    const a = (2 * Math.PI * (i * step + 0.5)) / FIN_ROWS;
    const u = at(a, 1, 0);
    const t = [Math.cos(a), 0, -Math.sin(a)];
    const p = (r, w, y) => [u[0] * r + t[0] * w, y, u[2] * r + t[2] * w];
    const lo = d.fins < 40 ? 1.1 : 0.62;
    const hi = d.fins < 40 ? 0.7 : 0.34;
    const [y0, y1] = [-5.2, 21.4];
    const [r0, r1] = [108.2, 107.2];
    face(out, 'concrete', [p(r0, -lo, y0), p(r0, lo, y0), p(r1, hi, y1), p(r1, -hi, y1)], u, fin);
    if (d.fins < 40) continue;
    for (const s of [-1, 1])
      face(
        out,
        'concrete',
        [p(104.3, s * lo, y0), p(r0, s * lo, y0), p(r1, s * hi, y1), p(104.3, s * hi, y1)],
        t.map((v) => v * s),
        fin,
      );
    face(out, 'concrete', [p(104.3, -hi, y1), p(104.3, hi, y1), p(r1, hi, y1), p(r1, -hi, y1)], [0, 1, 0], fin);
  }
}

function roof(out, d) {
  const n = d.sides;
  band(out, 'roof', n, [EDGE.r, 23.3], [EDGE.r, EDGE.y], seam);
  const stations = Array.from({ length: d.ring + 1 }, (_, i) => {
    const r = EDGE.r + ((STRIPED - EDGE.r) * i) / d.ring;
    return [r, domeY(r)];
  });
  for (let i = 0; i < d.ring; i++) band(out, 'roof', n, stations[i], stations[i + 1], ringMetal, 1);
  for (let i = 0; i < d.courses; i++) {
    const r0 = STRIPED - ((STRIPED - 4) * i) / d.courses;
    const r1 = STRIPED - ((STRIPED - 4) * (i + 1)) / d.courses;
    band(out, 'roof', n, [r0, domeY(r0)], [r1, domeY(r1)], d.stripes ? domeGrey : ribbed, 1);
  }
  for (let i = 0; i < d.seams; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / d.seams;
    const w = 0.13;
    const p = (r, s) => at(a + (s * w) / r, r, domeY(r) + 0.09);
    face(out, 'roof', [p(97.6, -1), p(97.6, 1), p(82.2, 1), p(82.2, -1)], [0, 1, 0], seam);
  }
  const half = Math.PI / 12;
  for (let k = 0; k < 12; k++) {
    const a = (k + 0.5) * 2 * half;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    // u runs from the crest down the middle of the sector, v across it.
    const P = (u, v, lift) => [s * u + c * v, domeY(Math.hypot(u, v)) + lift, c * u - s * v];
    if (!d.stripes) continue;
    const pitch = (2 * STRIPED * Math.sin(half)) / d.stripes;
    const w = pitch * 0.31;
    for (let i = 0; i < d.stripes; i++) {
      const v = (i - (d.stripes - 1) / 2) * pitch;
      const u0 = Math.max(5.2, (Math.abs(v) + w) / Math.tan(half) + 0.6);
      const u1 = Math.sqrt(81.4 ** 2 - (Math.abs(v) + w) ** 2);
      if (u1 - u0 < 2) continue;
      const m = Math.max(1, Math.ceil(((u1 - u0) / 77) * d.steps));
      for (let j = 0; j < m; j++) {
        const a0 = u0 + ((u1 - u0) * j) / m;
        const a1 = u0 + ((u1 - u0) * (j + 1)) / m;
        face(out, 'skylight', [P(a0, v - w, 0.42), P(a0, v + w, 0.42), P(a1, v + w, 0.42), P(a1, v - w, 0.42)], [0, 1, 0], rib);
        if (!d.stripeSides) continue;
        for (const t of [-1, 1])
          face(
            out,
            'skylight',
            [P(a0, v + t * w, -0.1), P(a1, v + t * w, -0.1), P(a1, v + t * w, 0.42), P(a0, v + t * w, 0.42)],
            [c * t, 0, -s * t],
            rib,
          );
      }
      if (d.stripeSides)
        face(
          out,
          'skylight',
          [P(u1, v - w, -0.2), P(u1, v + w, -0.2), P(u1, v + w, 0.42), P(u1, v - w, 0.42)],
          [s, 0, c],
          rib,
        );
    }
  }
  const hub = Math.min(n, 24);
  band(out, 'roof', hub, [4.4, domeY(4.4) - 0.2], [4.4, 55.78], domeGrey);
  band(out, 'roof', hub, [4.4, 55.78], [0.01, 55.78], cap, 1);
}

/** Terraces at the west, south and north entrances, and the black ticket portal on the west. */
function entrances(out, d) {
  const n = d.fins < 40 ? 2 : 6;
  for (const middle of [0, Math.PI / 2, -Math.PI / 2]) {
    const reach = (12.6 * Math.PI) / 180;
    for (let i = 0; i < n; i++) {
      const a = middle - reach + (2 * reach * i) / n;
      const b = middle - reach + (2 * reach * (i + 1)) / n;
      face(out, 'foundation', [at(a, 105, 0.32), at(b, 105, 0.32), at(b, 115.6, 0.32), at(a, 115.6, 0.32)], [0, 1, 0], base);
      face(out, 'foundation', [at(a, 115.6, -5.2), at(b, 115.6, -5.2), at(b, 115.6, 0.32), at(a, 115.6, 0.32)], at((a + b) / 2, 1, 0), base);
    }
    for (const s of [-1, 1]) {
      const e = middle + s * reach;
      face(
        out,
        'foundation',
        [at(e, 106, -5.2), at(e, 115.6, -5.2), at(e, 115.6, 0.32), at(e, 106, 0.32)],
        [Math.cos(e) * s, 0, -Math.sin(e) * s],
        base,
      );
    }
  }
  if (d.fins < 40) return;
  box(out, 'foundation', [-15, -5.2, 112], [15, 0.26, 125.4], base);
  for (const x of [-12, 12]) box(out, 'concrete', [x - 1.1, -0.5, 119.6], [x + 1.1, 3.15, 123.6], black);
  box(out, 'concrete', [-13.1, 3.1, 113.4], [13.1, 4.3, 123.7], black);
  box(out, 'concrete', [-10.9, -0.5, 114], [10.9, 3.12, 115.4], cap);
  box(out, 'concrete', [-5.6, 4.25, 121.4], [5.6, 6.5, 122], sign);
  for (let i = 0; i < d.gates; i++) {
    const x = -9.5 + (19 * i) / (d.gates - 1);
    box(out, 'screen', [x - 0.55, 0.28, 115.35], [x + 0.55, 2.5, 115.46], glass);
  }
  for (const s of [-1, 1]) {
    const lo = [s > 0 ? 109.6 : -114.6, -0.5, -4.6];
    const hi = [s > 0 ? 114.6 : -109.6, 3.4, 4.6];
    box(out, 'concrete', lo, hi, black);
    box(out, 'concrete', [lo[0] - 0.5, 3.35, lo[2] - 0.5], [hi[0] + 0.5, 3.8, hi[2] + 0.5], cap);
  }
}

function build(out, d) {
  wall(out, d);
  fins(out, d);
  roof(out, d);
  entrances(out, d);
}

export const buildSkyline = (out) =>
  build(out, { sides: 36, fins: 24, ring: 1, courses: 2, seams: 0, stripes: 0 });
export const buildDistrict = (out) =>
  build(out, { sides: 48, fins: 72, ring: 1, courses: 4, seams: 0, stripes: 7, steps: 4, gates: 2 });
export const buildStreet = (out) =>
  build(out, {
    sides: 72,
    folded: true,
    slits: 6,
    fins: 72,
    ring: 2,
    courses: 7,
    seams: 72,
    stripes: 15,
    steps: 7,
    gates: 6,
  });
export const buildCloseup = (out) =>
  build(out, {
    sides: 144,
    folded: true,
    slits: 14,
    mullions: true,
    fins: 72,
    ring: 3,
    courses: 9,
    seams: 144,
    stripes: 15,
    stripeSides: true,
    steps: 9,
    gates: 9,
  });
