/**
 * The Rizal Memorial Library and Museum in Cebu City: a cream U-shaped house of three floors around
 * a small court, with five green arched windows, a balustraded terrace over the library door, two
 * stairs that rise from the door toward the wings, and a seated Rizal with two children.
 * Sizes in metres; y = 0 is the paving at the library door. The front was fitted to open
 * photographs, see reference-rights/open-review.md. The plan follows map-frame.json.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  tile: { slot: 'foundation', graph: 'tile_ceramic', roughness: 0.75 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  pane: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Green glass, louvres and door leaves',
    roughness: 0.42,
    metallic: 0.05,
  },
};
const cream = rgb('e6d8bf');
const trim = rgb('f0e9da');
const plinth = rgb('d6cbb6');
const groove = rgb('b3a68f');
const shade = rgb('c9bca4');
const roofing = rgb('b5b0a4');
const green = rgb('1f4a30');
const louvre = rgb('8f9b9a');
const dark = rgb('2a2826');
const mullion = rgb('c3cbbf');
const frame = rgb('e2e4de');
const statue = rgb('e6e6e2');
const plaque = rgb('4a3a30');
const urn = rgb('2f2e2d');
const leaf = rgb('4f6b3a');
const red = rgb('9a5244');
const paving = rgb('b79c8b');
const letters = rgb('2b2926');
const shutter = rgb('58705f');
const steel = rgb('b9bcbc');
const doorway = rgb('d3cfc3');

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/** Emits a closed body whose faces run one way round, turned so that they look outward. */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  for (const p of faces) face(out, slot, volume > 0 ? p : p.toReversed(), color);
}

function triangles(ring) {
  const flat = earcut(ring.flat());
  return Array.from({ length: flat.length / 3 }, (_, i) => {
    const [a, b, c] = flat.slice(3 * i, 3 * i + 3);
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    return turn < 0 ? [a, c, b] : [a, b, c];
  });
}
const area = (ring) =>
  ring.reduce((sum, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return sum + a * d - b * c;
  }, 0);

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  for (const [a, b, c] of triangles(ring))
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
  body(out, slot, faces, color);
}
const upright = (x, z, y) => [x, y, z];

/** A plan outline that runs with its outside on the left, so that offsets grow outward. */
const outline = (ring) => (area(ring) < 0 ? ring : ring.toReversed());

function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const normal = (s, t) => {
      const [x, z] = [t[0] - s[0], t[1] - s[1]];
      const l = Math.hypot(x, z);
      return [-z / l, x / l];
    };
    const [n, m] = [normal(a, p), normal(p, b)];
    const k = d / (1 + n[0] * m[0] + n[1] * m[1]);
    return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k];
  });
}

const slab = (out, slot, ring, y0, y1, color) =>
  extrude(out, slot, ring, upright, y0, y1, color);

/** Walls with a raised edge around a sunken roof. */
function parapet(out, ring, y0, top, roof, width, color) {
  const inside = offset(ring, -width);
  const lift = (r, y) => r.map(([x, z]) => [x, y, z]);
  const rows = [lift(ring, y0), lift(ring, top), lift(inside, top), lift(inside, roof)];
  const flat = triangles(ring);
  for (const [a, b, c] of flat)
    face(out, 'wall', [rows[0][a], rows[0][b], rows[0][c]], color);
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      face(
        out,
        j === 1 ? 'wall' : 'trim',
        [rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]],
        j === 1 ? color : trim,
      );
    }
  for (const [a, b, c] of triangles(inside))
    face(out, 'roof', [rows[3][c], rows[3][b], rows[3][a]], roofing);
}

function block(out, slot, lo, hi, color) {
  slab(
    out,
    slot,
    [
      [lo[0], lo[2]],
      [hi[0], lo[2]],
      [hi[0], hi[2]],
      [lo[0], hi[2]],
    ],
    lo[1],
    hi[1],
    color,
  );
}

/** Oval rings [x, y, z, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, rings, sides, color, shift = 0) {
  const rows = rings.map(([x, y, z, a, b = a]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + shift)) / sides;
      return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
    }),
  );
  const faces = [];
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
    }
  for (let i = 2; i < sides; i++) {
    faces.push([rows[0][0], rows[0][i], rows[0][i - 1]]);
    faces.push([rows.at(-1)[0], rows.at(-1)[i - 1], rows.at(-1)[i]]);
  }
  body(out, slot, faces, color);
}

/** A square bar between two points. */
function bar(out, slot, a, b, size, color) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((v, k) => v + i * s[k] + j * t[k]));
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...[0, 1, 2, 3].map((i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]),
    ],
    color,
  );
}
/** A wall from one plan point to the next, outside on the left: `at(u, y, distance)`. */
function wallAt([x0, z0], [x1, z1]) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [ex, ez] = [(x1 - x0) / length, (z1 - z0) / length];
  const at = (u, y, d = 0) => [x0 + ex * u - ez * d, y, z0 + ez * u + ex * d];
  return { at, length };
}
function sheet(out, slot, at, u0, u1, y0, y1, d, color) {
  face(out, slot, [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)], color);
}
/** A band around the top of a parapet, open in the middle. */
function collar(out, ring, y0, y1, width, color) {
  const inside = offset(ring, -width);
  const lift = (r, y) => r.map(([x, z]) => [x, y, z]);
  const rows = [lift(ring, y0), lift(ring, y1), lift(inside, y1), lift(inside, y0)];
  const faces = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const [a, b] = [rows[j], rows[(j + 1) % 4]];
      faces.push([a[i], a[k], b[k], b[i]]);
    }
  body(out, 'trim', faces, color);
}

/** A flat figure (u, y) pushed out of a wall. */
const relief = (out, slot, at, ring, d0, d1, color) =>
  extrude(out, slot, ring, (u, y, d) => at(u, y, d), d0, d1, color);
const slabOn = (out, slot, at, u0, u1, y0, y1, d, color) =>
  relief(
    out,
    slot,
    at,
    [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ],
    -0.05,
    d,
    color,
  );
const arc = (u, y, r, from, to, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps;
    return [u + r * Math.cos(t), y + r * Math.sin(t)];
  });

/* ---------------------------------------------------------------- levels */

const terrace = 3.3;
const lower = 7.1;
const upper = 7.95;
const cornice = 12.8;
const top = 14.2;
const footing = fit.footing;
const ring = outline(fit.outline);
const at0 = (i) => fit.outline[i];
const [courtL, courtR] = [at0(5), at0(4)];
const court = wallAt(courtL, courtR);
/** Distance along the court wall of the model axis. */
const axis = -courtL[0];

function window(out, at, u, w, lo, hi, detail, color = louvre, bars = [2, 2]) {
  sheet(out, 'pane', at, u - w / 2, u + w / 2, lo, hi, 0.04, color);
  if (detail < 2) return;
  slabOn(out, 'trim', at, u - w / 2 - 0.1, u + w / 2 + 0.1, lo - 0.12, lo, 0.12, trim);
  for (let i = 0; i <= bars[0]; i++) {
    const x = u - w / 2 + (w * i) / bars[0];
    sheet(out, 'metal', at, x - 0.03, x + 0.03, lo, hi, 0.075, frame);
  }
  for (let j = 1; j <= bars[1]; j++) {
    const y = lo + ((hi - lo) * j) / bars[1];
    sheet(out, 'metal', at, u - w / 2, u + w / 2, y - 0.03, y + 0.03, 0.08, frame);
  }
}

function shell(out, detail) {
  slab(out, 'wall', ring, footing, detail ? 12.4 : 12.2, cream);
  if (detail) slab(out, 'base', offset(ring, 0.08), footing, 1.05, plinth);
  slab(out, 'trim', offset(ring, detail ? 0.2 : 0.35), lower - 0.35, detail ? lower : upper, trim);
  if (detail) {
    slab(out, 'trim', offset(ring, 0.12), upper - 0.2, upper, trim);
    slab(out, 'trim', offset(ring, 0.2), terrace - 0.28, terrace, trim);
    slab(out, 'trim', offset(ring, 0.6), 12.36, cornice, trim);
  } else slab(out, 'trim', offset(ring, 0.6), 12.1, cornice, trim);
  if (detail > 1) slab(out, 'trim', offset(ring, 0.16), 11.88, 12.04, trim);
  parapet(out, offset(ring, -0.02), cornice - 0.05, top - (detail > 1 ? 0.16 : 0), 13.1, 0.3, cream);
  if (detail > 1) collar(out, offset(ring, 0.06), top - 0.17, top, 0.46, trim);
}

/** Rows of windows on the outer sides and the rear, which no open photograph shows. */
function outerWindows(out, detail) {
  for (const [i, j] of [
    [0, 13],
    [2, 1],
    [13, 12],
    [10, 9],
    [8, 7],
  ]) {
    const { at, length } = wallAt(at0(i), at0(j));
    if (length < 2) continue;
    const count = Math.max(1, Math.round(length / 3.4));
    for (let k = 0; k < count; k++) {
      const u = (length * (k + 0.5)) / count;
      window(out, at, u, 1.25, 1.25, 2.6, detail);
      window(out, at, u, 1.3, 4.5, 6.2, detail);
      window(out, at, u, 1.3, 8.4, 10, detail);
    }
  }
}

/* ----------------------------------------------------------- court front */

const pitch = 3.31;
function arches(out, detail) {
  const { at } = court;
  const k = [3, 6, 12][detail];
  const half = 0.79;
  const spring = 10.2;
  for (let i = -2; i <= 2; i++) {
    const u = axis + i * pitch;
    const hole = [[u - half, 8.14], [u + half, 8.14], ...arc(u, spring, half, 0, Math.PI, k)];
    for (const [a, b, c] of triangles(hole))
      face(
        out,
        'pane',
        [a, b, c].map((n) => at(hole[n][0], hole[n][1], 0.03)),
        green,
      );
    if (!detail) continue;
    const band = [...arc(u, spring, 1.15, 0, Math.PI, k), ...arc(u, spring, 0.96, Math.PI, 0, k)];
    relief(out, 'trim', at, band, -0.05, 0.12, trim);
    if (detail < 2) continue;
    slabOn(out, 'trim', at, u - half - 0.12, u + half + 0.12, 8, 8.14, 0.14, trim);
    for (const t of [-0.5, 0, 0.5]) {
      const reach = spring + half * Math.sqrt(1 - t * t) - 0.02;
      sheet(out, 'metal', at, u + t * half - 0.022, u + t * half + 0.022, 8.14, reach, 0.06, mullion);
    }
    for (const y of [8.65, 9.17, 9.69, 10.2])
      sheet(out, 'metal', at, u - half, u + half, y - 0.018, y + 0.018, 0.065, mullion);
  }
}

/** A curl of the plaster frieze, drawn as a thin raised ribbon. */
function curl(out, at, u, y, r, side) {
  const steps = 7;
  const spot = (i, w) => {
    const t = (i / steps) * 1.6 * Math.PI;
    const q = r * (1 - (0.65 * i) / steps) + w;
    return at(u + side * q * Math.cos(t), y + q * Math.sin(t), 0.11);
  };
  for (let i = 0; i < steps; i++) {
    const p = [spot(i, 0.03), spot(i + 1, 0.03), spot(i + 1, -0.03), spot(i, -0.03)];
    face(out, 'trim', side > 0 ? p : p.toReversed(), trim);
  }
}

function frieze(out, detail) {
  const { at, length } = court;
  if (!detail) return;
  for (let i = -2; i <= 1; i++) {
    const u = axis + (i + 0.5) * pitch;
    slabOn(out, 'trim', at, u - 0.32, u + 0.32, upper, 9.98, 0.1, cream);
    slabOn(out, 'trim', at, u - 0.46, u + 0.46, 9.95, 10.16, 0.2, trim);
    relief(out, 'trim', at, arc(u, 11.18, 0.68, Math.PI / 8, 2.125 * Math.PI, 8).slice(0, 8), -0.05, 0.17, trim);
    if (detail < 2) continue;
    relief(out, 'trim', at, arc(u, 11.18, 0.55, Math.PI / 8, 2.125 * Math.PI, 8).slice(0, 8), 0.1, 0.2, cream);
    const shield = [
      [u, 10.82],
      [u + 0.24, 11.05],
      [u + 0.26, 11.42],
      [u, 11.52],
      [u - 0.26, 11.42],
      [u - 0.24, 11.05],
    ];
    relief(out, 'trim', at, shield, 0.1, 0.27, trim);
    const tail = [
      [u - 0.3, 10.14],
      [u + 0.3, 10.14],
      [u + 0.46, 10.6],
      [u - 0.46, 10.6],
    ];
    relief(out, 'trim', at, tail, -0.05, 0.1, trim);
    for (const s of [-1, 1]) curl(out, at, u + s * 0.2, 10.36, 0.13, s);
    turned(
      out,
      'metal',
      [
        [at(u, 0, 0.3)[0], 8.86, at(u, 0, 0.3)[2], 0.03],
        [at(u, 0, 0.3)[0], 9, at(u, 0, 0.3)[2], 0.08],
        [at(u, 0, 0.3)[0], 9.24, at(u, 0, 0.3)[2], 0.13],
        [at(u, 0, 0.3)[0], 9.36, at(u, 0, 0.3)[2], 0.02],
      ],
      6,
      urn,
    );
    bar(out, 'metal', at(u, 8.95, -0.02), at(u, 8.95, 0.3), 0.05, urn);
  }
  for (const u of [0.28, length - 0.28]) slabOn(out, 'trim', at, u - 0.24, u + 0.24, upper, 9.98, 0.08, cream);
  if (detail < 2) return;
  for (let i = -2; i <= 2; i++) {
    const u = axis + i * pitch;
    for (const s of [-1, 1]) {
      curl(out, at, u + s * 0.42, 11.62, 0.2, s);
      curl(out, at, u + s * 0.86, 11.56, 0.17, -s);
    }
    slabOn(out, 'trim', at, u - 0.13, u + 0.13, 11.4, 11.88, 0.16, trim);
  }
  const count = 19;
  for (let i = 0; i < count; i++) {
    const u = 0.75 + ((length - 1.5) * i) / (count - 1);
    slabOn(out, 'trim', at, u - 0.14, u + 0.14, 12.12, 12.37, 0.46, trim);
  }
}

const strokes = {
  A: '00-25 25-40 12-32',
  B: '00-05 05-34 34-03 03-31 31-00',
  E: '00-05 05-45 03-33 00-40',
  I: '20-25',
  L: '05-00 00-40',
  M: '00-05 05-22 22-45 45-40',
  O: '00-05 05-45 45-40 40-00',
  R: '00-05 05-45 45-43 43-03 13-40',
  S: '45-05 05-03 03-43 43-40 40-00',
  U: '05-00 00-40 40-45',
  Y: '05-23 23-45 23-20',
  Z: '05-45 45-00 00-40',
  '&': '40-04 04-25 25-34 34-01 01-10 10-42',
};
/** The name on the parapet, laid as thin strokes. */
function inscription(out) {
  const text = 'RIZAL MEMORIAL LIBRARY & MUSEUM';
  const step = 6.6 / text.length;
  for (const [i, letter] of [...text].entries()) {
    if (!strokes[letter]) continue;
    const u0 = axis + (i + 0.5 - text.length / 2) * step - step * 0.36;
    const spot = (code) => [u0 + (Number(code[0]) / 4) * step * 0.72, 13.44 + Number(code[1]) * 0.076];
    for (const stroke of strokes[letter].split(' ')) {
      const [a, b] = stroke.split('-').map(spot);
      const d = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(...d);
      const n = [(-d[1] / l) * 0.026, (d[0] / l) * 0.026];
      const p = [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ];
      face(
        out,
        'metal',
        p.map(([u, y]) => court.at(u, y, 0.012)),
        letters,
      );
    }
  }
}

/** Light frames on the wall above the terrace and the dark museum door beside them. */
function mainFloor(out, detail) {
  const { at } = court;
  sheet(out, 'pane', at, axis - 7.45, axis - 6, terrace, 5.7, 0.04, dark);
  if (detail < 2) return;
  for (const [a, b] of [
    [-4.5, -1.7],
    [-1.05, 1.05],
    [1.7, 4.5],
  ])
    for (const [u0, u1, y0, y1] of [
      [a, b, 6.2, 6.28],
      [a, a + 0.08, terrace, 6.2],
      [b - 0.08, b, terrace, 6.2],
    ])
      sheet(out, 'trim', at, axis + u0, axis + u1, y0, y1, 0.035, trim);
}

/* --------------------------------------------------------------- terrace */

const front = 9.69;
const half = 5.45;

function baluster(out, x, y, z, h, detail) {
  if (detail < 2) return block(out, 'trim', [x - 0.09, y - 0.02, z - 0.09], [x + 0.09, y + h + 0.02, z + 0.09], trim);
  turned(
    out,
    'trim',
    [
      [x, y - 0.02, z, 0.11],
      [x, y + h * 0.12, z, 0.07],
      [x, y + h * 0.36, z, 0.125],
      [x, y + h * 0.78, z, 0.055],
      [x, y + h + 0.02, z, 0.1],
    ],
    6,
    trim,
  );
}

function pier(out, x0, x1, z0, z1, y0, y1, detail) {
  block(out, 'wall', [x0, y0, z0], [x1, y1 - 0.1, z1], cream);
  if (detail) block(out, 'trim', [x0 - 0.08, y1 - 0.16, z0 - 0.08], [x1 + 0.08, y1, z1 + 0.08], trim);
}

/** An iron urn with a clipped shrub. */
function pot(out, x, y, z, detail) {
  if (!detail) return;
  const n = detail > 1 ? 10 : 5;
  turned(
    out,
    'metal',
    [
      [x, y - 0.02, z, 0.2],
      [x, y + 0.1, z, 0.12],
      [x, y + 0.26, z, 0.32],
      [x, y + 0.4, z, 0.3],
      [x, y + 0.47, z, 0.38],
    ],
    n,
    urn,
  );
  turned(
    out,
    'base',
    [
      [x, y + 0.45, z, 0.26],
      [x + 0.04, y + 0.62, z, 0.46],
      [x - 0.03, y + 0.82, z, 0.34],
      [x, y + 0.95, z, 0.08],
    ],
    n - 2,
    leaf,
  );
}

/** A railing between two piers in the x or z direction. */
function railing(out, [x0, z0], [x1, z1], y, count, detail) {
  const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const beam = (w, y0, y1) =>
    block(
      out,
      'trim',
      along ? [Math.min(x0, x1), y0, z0 - w] : [x0 - w, y0, Math.min(z0, z1)],
      along ? [Math.max(x0, x1), y1, z0 + w] : [x0 + w, y1, Math.max(z0, z1)],
      trim,
    );
  beam(0.17, y - 0.02, y + 0.24);
  beam(0.19, y + 0.84, y + 0.98);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    baluster(out, x0 + (x1 - x0) * t, y + 0.24, z0 + (z1 - z0) * t, 0.6, detail);
  }
}

function terraceBlock(out, detail) {
  const back = 4.1;
  if (!detail) {
    block(out, 'wall', [-half, footing, back], [half, terrace, front], cream);
    block(out, 'wall', [-half, terrace - 0.05, front - 0.4], [half, terrace + 0.95, front - 0.05], trim);
    const { at } = wallAt([-half, front], [half, front]);
    sheet(out, 'pane', at, half - 0.98, half + 0.98, 0, 2.2, 0.06, dark);
  } else {
    const k = detail > 1 ? 14 : 6;
    block(out, 'wall', [-half, footing, back], [half, 3.1, front - 0.75], cream);
    const wall = [
      [-half, footing],
      [-0.98, footing],
      ...arc(0, 1.3, 0.98, Math.PI, 0, k),
      [0.98, footing],
      [half, footing],
      [half, 3.1],
      [-half, 3.1],
    ];
    extrude(out, 'wall', wall, (x, y, z) => [x, y, z], front - 0.8, front, cream);
    block(out, 'trim', [-half - 0.2, 3.02, back], [half + 0.2, terrace, front + 0.24], trim);
    const inner = wallAt([-0.98, front - 0.75], [0.98, front - 0.75]).at;
    sheet(out, 'pane', inner, 0.46, 1.46, -0.02, 2.1, 0.05, dark);
    block(out, 'trim', [-1.78, 2.74, front - 0.05], [1.78, 3.04, front + 0.85], trim);
    block(out, 'metal', [-1.05, 2.33, front - 0.05], [1.05, 2.68, front + 0.12], dark);
    const { at } = wallAt([-half, front], [half, front]);
    for (const x of [-3.25, 3.25]) {
      sheet(out, 'pane', at, half + x - 0.45, half + x + 0.45, 1.25, 2.45, 0.04, shutter);
      if (detail > 1)
        for (const s of [-0.45, 0, 0.45])
          sheet(out, 'metal', at, half + x + s - 0.025, half + x + s + 0.025, 1.25, 2.45, 0.07, frame);
    }
    if (detail > 1) {
      const band = [...arc(half, 1.3, 1.2, 0, Math.PI, k), ...arc(half, 1.3, 0.98, Math.PI, 0, k)];
      relief(out, 'trim', at, band, -0.05, 0.05, trim);
      for (const s of [-1, 1]) {
        block(out, 'trim', [Math.min(s, s * 1.2), footing, front - 0.1], [Math.max(s, s * 1.2), 1.3, front + 0.05], trim);
        const [a, b] = [half + s * 1.24, half + s * (half - 0.02)].toSorted((p, q) => p - q);
        slabOn(out, 'base', at, a, b, footing, 1.02, 0.08, plinth);
        for (const y of [1.52, 2.02, 2.52]) {
          const [c, d] = [half + s * 1.24, half + s * 2.75].toSorted((p, q) => p - q);
          const [e, f] = [half + s * 3.75, half + s * (half - 0.02)].toSorted((p, q) => p - q);
          sheet(out, 'base', at, c, d, y - 0.02, y + 0.02, 0.03, groove);
          sheet(out, 'base', at, e, f, y - 0.02, y + 0.02, 0.03, groove);
        }
        block(out, 'trim', [Math.min(s * 1.78, s * 1.5), 3, front + 0.4], [Math.max(s * 1.78, s * 1.5), 3.16, front + 0.88], trim);
      }
    }
  }
  const z = front - 0.35;
  for (const s of [-1, 1]) {
    // Floor beside the terrace, reached by the upper flight.
    const [a, b] = [s * half, s * 8.05].toSorted((p, q) => p - q);
    block(out, 'wall', [a - 0.02, footing, back], [b + 0.02, terrace - 0.01, 7.2], cream);
    if (!detail) continue;
    const [i0, i1] = [s * 1.04, s * 1.98].toSorted((p, q) => p - q);
    const [o0, o1] = [s * 4.76, s * 5.42].toSorted((p, q) => p - q);
    pier(out, i0, i1, z - 0.33, z + 0.33, terrace - 0.05, 4.35, detail);
    pier(out, o0, o1, z - 0.33, z + 0.33, terrace - 0.05, 4.35, detail);
    railing(out, [s * 1.96, z], [s * 4.78, z], terrace, detail > 1 ? 9 : 5, detail);
    pier(out, s < 0 ? -5.4 : 4.94, s < 0 ? -4.94 : 5.4, 7.2, 7.66, terrace - 0.05, 4.35, detail);
    railing(out, [s * 5.17, 7.64], [s * 5.17, z - 0.3], terrace, detail > 1 ? 4 : 2, detail);
    pot(out, s * 1.51, 4.33, z, detail);
    pot(out, s * 5.09, 4.33, z, detail);
  }
}

/** Rizal seated on his pedestal with a child on each side. */
function group(out, detail) {
  const z = front - 0.45;
  block(out, 'trim', [-1, terrace - 0.05, z - 0.55], [1, 3.62, front - 0.02], trim);
  block(out, 'trim', [-0.5, 3.6, z - 0.5], [0.5, 4.42, z + 0.4], trim);
  if (!detail) return block(out, 'trim', [-0.4, 4.4, z - 0.35], [0.4, 5.8, z + 0.25], statue);
  const { at } = wallAt([-0.5, z + 0.4], [0.5, z + 0.4]);
  sheet(out, 'metal', at, 0.05, 0.95, 3.74, 4.34, 0.03, plaque);
  const n = detail > 1 ? 10 : 5;
  const solid = (rows) => turned(out, 'trim', rows, n, statue);
  block(out, 'trim', [-0.36, 4.4, z - 0.42], [0.4, 5.25, z + 0.05], statue);
  solid([
    [0.02, 4.95, z - 0.04, 0.3, 0.24],
    [0.02, 5.25, z - 0.02, 0.27, 0.2],
    [0.02, 5.52, z - 0.02, 0.32, 0.19],
    [0.02, 5.64, z - 0.02, 0.12, 0.11],
  ]);
  solid([
    [0.02, 5.6, z + 0.02, 0.09],
    [0.02, 5.7, z + 0.02, 0.14, 0.15],
    [0.02, 5.84, z + 0.02, 0.14, 0.16],
    [0.02, 5.94, z + 0.01, 0.07],
  ]);
  for (const s of [-1, 1]) {
    bar(out, 'trim', [0.02 + s * 0.16, 5, z], [0.02 + s * 0.17, 4.98, z + 0.36], 0.22, statue);
    bar(out, 'trim', [0.02 + s * 0.17, 5.02, z + 0.32], [0.02 + s * 0.15, 4.4, z + 0.34], 0.17, statue);
    if (detail > 1) {
      bar(out, 'trim', [0.02 + s * 0.33, 5.45, z], [0.02 + s * 0.36, 5.15, z + 0.12], 0.13, statue);
      bar(out, 'trim', [0.02 + s * 0.36, 5.17, z + 0.1], [0.02 + s * 0.12, 5.24, z + 0.36], 0.11, statue);
    }
  }
  if (detail > 1) bar(out, 'trim', [-0.2, 5.26, z + 0.4], [0.26, 5.26, z + 0.42], 0.2, statue);
  for (const [x, dz, h] of [
    [-0.4, 0.24, 1.18],
    [0.14, 0.42, 1.02],
  ]) {
    solid([
      [x, 4.4, z + dz - 0.1, 0.11, 0.1],
      [x, 4.4 + h * 0.4, z + dz - 0.1, 0.15, 0.12],
      [x, 4.4 + h * 0.72, z + dz - 0.1, 0.15, 0.11],
      [x, 4.4 + h * 0.82, z + dz - 0.1, 0.05],
    ]);
    solid([
      [x, 4.4 + h * 0.8, z + dz - 0.08, 0.06],
      [x, 4.4 + h * 0.9, z + dz - 0.08, 0.11],
      [x, 4.4 + h, z + dz - 0.08, 0.05],
    ]);
  }
}

/* ---------------------------------------------------------------- stairs */

const landing = 1.55;
/** Steps as one solid; `at` places run, height and width. */
function flight(out, run0, y0, run1, y1, count, at, w0, w1) {
  const profile = [
    [run0, footing],
    [run0, y0],
  ];
  for (let i = 1; i <= count; i++) {
    // A slight sag keeps the inner corners off one line, which has no area to triangulate.
    const y = y0 + ((y1 - y0) * i) / count - 0.02 * Math.sin((Math.PI * i) / count);
    const [a, b] = [i - 1, i].map((k) => run0 + ((run1 - run0) * k) / count);
    profile.push([a, y], [b, y]);
  }
  profile.push([run1, footing]);
  extrude(out, 'tile', profile.filter((p, i) => !i || p[0] !== profile[i - 1][0] || p[1] !== profile[i - 1][1]), at, w0, w1, red);
}

function stairs(out, detail) {
  const [z0, z1] = [12.46, 12.88];
  for (const s of [-1, 1]) {
    const n = [2, 5, 9][detail];
    const X = (v) => s * v;
    flight(out, 2.1, 0, 4.75, landing, n, (r, y, w) => [X(r), y, w], front - 0.05, z0 + 0.05);
    const [a, b] = [X(half - 0.02), X(8.05)].toSorted((p, q) => p - q);
    block(out, 'tile', [Math.min(X(4.74), X(8.05)), footing, 10.38], [Math.max(X(4.74), X(8.05)), landing, z0 + 0.05], red);
    block(out, 'tile', [Math.min(X(4.74), X(5.5)), footing, front - 0.05], [Math.max(X(4.74), X(5.5)), landing - 0.004, 10.4], red);
    flight(out, 10.4, landing, 7.18, terrace - 0.012, detail ? n + 1 : 2, (r, y, w) => [w, y, r], a, b);
    const wall = [
      [X(2.7), footing],
      [X(2.7), 0.5],
      [X(4.68), 1.78],
      [X(8.02), 1.78],
      [X(8.02), footing],
    ];
    extrude(out, 'wall', wall, (x, y, z) => [x, y, z], z0, z1, cream);
    const cap = detail
      ? [
          [X(2.68), 1.18],
          [X(4.68), 2.46],
          [X(4.68), 2.62],
          [X(2.68), 1.34],
        ]
      : [
          [X(2.68), 0.4],
          [X(4.68), 1.7],
          [X(4.68), 2.6],
          [X(2.68), 1.34],
        ];
    extrude(out, 'trim', cap, (x, y, z) => [x, y, z], z0 + 0.02, z1 + 0.02, trim);
    const zm = (z0 + z1) / 2;
    if (detail) {
      const m = detail > 1 ? 7 : 4;
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m;
        baluster(out, X(2.7 + 1.98 * t), 0.47 + 1.28 * t, zm, 0.76, detail);
      }
      const c = detail > 1 ? 6 : 3;
      for (let i = 0; i < c; i++) baluster(out, X(5.42 + (2.2 * (i + 0.5)) / c), 1.77, zm, 0.72, detail);
    }
    block(out, 'trim', [Math.min(X(5.3), X(8)), detail ? 2.46 : 1.7, z0 + 0.02], [Math.max(X(5.3), X(8)), 2.62, z1 + 0.02], trim);
    const [p0, p1] = [X(2.14), X(2.72)].toSorted((p, q) => p - q);
    pier(out, p0, p1, z0 - 0.08, z1 + 0.1, footing, 1.5, detail);
    const [h0, h1] = [X(4.66), X(5.4)].toSorted((p, q) => p - q);
    pier(out, h0, h1, z0 - 0.08, z1 + 0.1, footing, 2.68, detail);
    if (detail) {
      const [w0, w1] = [X(7.6), X(8.01)].toSorted((p, q) => p - q);
      pier(out, w0, w1, z0 - 0.06, z1 + 0.08, footing, 2.68, 0);
      pot(out, X(2.43), 1.48, zm, detail);
      pot(out, X(5.03), 2.66, zm, detail);
    }
    if (detail > 1) {
      bar(out, 'metal', [X(2.3), 1.02, front + 0.12], [X(4.75), 2.45, front + 0.12], 0.06, steel);
      for (const [x, y] of [
        [2.6, 1.19],
        [4.45, 2.27],
      ])
        bar(out, 'metal', [X(x), y, front - 0.03], [X(x), y, front + 0.14], 0.05, steel);
    }
  }
  // Paving of the court between the stairs and its slope to the street side.
  extrude(
    out,
    'base',
    [
      [front - 0.8, footing],
      [front - 0.8, 0],
      [13.3, 0],
      [17.3, -1.1],
      [17.3, footing],
    ],
    (z, y, x) => [x, y, z],
    -2.12,
    2.12,
    paving,
  );
}

/* ----------------------------------------------------------------- wings */

function wing(out, from, to, detail) {
  const { at, length } = wallAt(from, to);
  const c = length / 2;
  if (!detail) {
    sheet(out, 'pane', at, c - 0.85, c + 0.85, 3.4, 6.55, 0.05, louvre);
    sheet(out, 'pane', at, c - 0.75, c + 0.75, 8.35, 9.95, 0.05, louvre);
    block(out, 'trim', [at(c - 1.6, 0)[0], 3, at(0, 0, -0.1)[2]], [at(c + 1.6, 0)[0], 3.95, at(0, 0, 1)[2]], trim);
    return;
  }
  window(out, at, c, 1.1, 1, 2.5, detail, shutter);
  window(out, at, c, 1.5, 8.4, 10, detail, louvre, [3, 2]);
  window(out, at, c, 1.75, 3.35, 6.5, detail, louvre, [4, 6]);
  for (const s of [-1, 1]) {
    const [a, b] = [c + s * 1.14, c + s * 1.34].toSorted((p, q) => p - q);
    slabOn(out, 'trim', at, a, b, terrace, 6.75, 0.08, trim);
    const [e, f] = [c + s * (c - 0.02), c + s * (c - 0.42)].toSorted((p, q) => p - q);
    slabOn(out, 'wall', at, e, f, terrace, lower - 0.35, 0.06, cream);
    slabOn(out, 'trim', at, c + s * 1.1 - 0.17, c + s * 1.1 + 0.17, 2.42, 3.02, detail > 1 ? 0.75 : 0.6, trim);
    // The two halves of the broken pediment.
    const from_ = s > 0 ? 0.65 : Math.PI - 0.65;
    const to_ = s > 0 ? 1.36 : Math.PI - 1.36;
    const m = detail > 1 ? 6 : 2;
    relief(out, 'trim', at, [...arc(c, 5.83, 2.13, from_, to_, m), ...arc(c, 5.83, 1.9, to_, from_, m)], -0.05, 0.3, trim);
  }
  slabOn(out, 'trim', at, c - 1.34, c + 1.34, 6.6, 6.78, 0.08, trim);
  const crest = [
    [c - 0.3, 7.05],
    [c + 0.3, 7.05],
    [c + 0.4, 7.55],
    [c + 0.24, 7.93],
    [c - 0.24, 7.93],
    [c - 0.4, 7.55],
  ];
  relief(out, 'trim', at, crest, -0.05, 0.3, trim);
  slabOn(out, 'trim', at, c - 1.6, c + 1.6, 3, terrace + 0.02, 1.02, trim);
  const railTop = 4.25;
  const lineOf = (u0, d0, u1, d1, count) => {
    for (const y of [3.4, railTop]) bar(out, 'metal', at(u0, y, d0), at(u1, y, d1), 0.045, frame);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const [u, d] = [u0 + (u1 - u0) * t, d0 + (d1 - d0) * t];
      bar(out, 'metal', at(u, 3.3, d), at(u, railTop, d), i % count ? 0.028 : 0.05, frame);
    }
  };
  lineOf(c - 1.38, 0.92, c + 1.38, 0.92, detail > 1 ? 12 : 4);
  for (const s of [-1, 1]) lineOf(c + s * 1.38, 0.05, c + s * 1.38, 0.92, detail > 1 ? 4 : 1);
  if (detail > 1) {
    // Rings of the wrought iron between the uprights.
    for (let i = 0; i < 6; i++)
      for (const y of [3.62, 4.02]) {
        const u = c - 1.38 + 0.46 * (i + 0.5);
        const ringOf = arc(u, y, 0.17, 0, 2 * Math.PI, 8);
        for (let k = 0; k < 8; k++) {
          const [p, q] = [ringOf[k], ringOf[k + 1]];
          const inner = ([x, v]) => [u + (x - u) * 0.8, y + (v - y) * 0.8];
          const w = [p, q, inner(q), inner(p)];
          face(out, 'metal', w.map(([x, v]) => at(x, v, 0.945)), frame);
        }
      }
    for (const y of [1.55, 2.05, 2.55])
      for (const s of [-1, 1]) {
        const [a, b] = [c + s * 0.75, c + s * (c - 0.02)].toSorted((p, q) => p - q);
        sheet(out, 'base', at, a, b, y - 0.02, y + 0.02, 0.03, groove);
      }
  }
}

function wings(out, detail) {
  wing(out, at0(7), at0(6), detail);
  wing(out, at0(3), at0(2), detail);
  for (const s of [-1, 1]) {
    const { at, length } = s > 0 ? wallAt(at0(4), at0(3)) : wallAt(at0(6), at0(5));
    const place = (z) => (s > 0 ? z - at0(4)[1] : at0(6)[1] - z);
    for (const z of [6.2, 8.6, 10.95]) window(out, at, place(z), 1.3, 8.4, 10, detail, louvre, [3, 2]);
    for (const z of [8.6, 10.95]) window(out, at, place(z), 1.25, 4.5, 6.15, detail, louvre, [3, 3]);
    if (detail) sheet(out, 'pane', at, place(6.1) - 0.5, place(6.1) + 0.5, terrace, 5.5, 0.04, doorway);
  }
}

function build(out, detail) {
  shell(out, detail);
  outerWindows(out, detail);
  arches(out, detail);
  frieze(out, detail);
  if (detail > 1) inscription(out);
  mainFloor(out, detail);
  terraceBlock(out, detail);
  group(out, detail);
  stairs(out, detail);
  wings(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
