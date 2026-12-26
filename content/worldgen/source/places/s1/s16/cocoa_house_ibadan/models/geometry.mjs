/**
 * Cocoa House, Ibadan, solved from open photographs: a slab with rounded ends whose long fronts
 * bend outwards in the middle, 22 rows of strip windows between light corner piers, louvred
 * strips, ribbed drums, a roof terrace, an oval penthouse and two lattice masts.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  grid: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Office windows and louvres',
    roughness: 0.42,
  },
};
const pier = rgb('b3a48f'),
  pierShade = rgb('7d6e61'),
  spandrel = rgb('8e735c'),
  spandrelDark = rgb('6f5846'),
  drumWall = rgb('a08d75'),
  drumLedge = rgb('8a725b'),
  louvre = rgb('3b2b27'),
  louvreLight = rgb('6a5148'),
  slabEdge = rgb('b7a994'),
  frame = rgb('c3c2bb'),
  dark = rgb('22282a'),
  roofTone = rgb('6d655b'),
  plaster = rgb('cbc6bb'),
  doorTone = rgb('6b4030'),
  tank = rgb('a8462f'),
  rust = rgb('a4412f'),
  white = rgb('d8d6d0'),
  paving = rgb('8c8375'),
  dish = rgb('d5d6d4');
const panes = ['3f4e56', '4d5e66', '35434b', '5f7078', '46555a', '7b8a8f'].map((c) => rgb(c));

/** Plan in metres: x along the slab, z across it; everything repeats in both mirrors. */
const PIER_IN = 16.56,
  PIER_OUT = 21.26,
  PIER_Z = 7.46,
  FACE_Z = 6.4,
  BEND_Z = 9.27,
  DRUM_X = 23.6,
  DRUM_R = 4.76;
/** Heights in metres above the ground floor. */
const PITCH = 2.784,
  ROWS = 22,
  ROW0 = 8.45,
  WINDOW = 1.5,
  FIRST0 = 5.05,
  FIRST1 = 7.35,
  CROWN = 69.8,
  ROOF = 69.6,
  BOTTOM = -4.2;
const rowY = (i) => ROW0 + PITCH * i;

const at = ([x, z], y) => [x, y, z];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const face = (out, slot, a, b, y0, y1, color) =>
  quad4(out, slot, at(a, y0), at(b, y0), at(b, y1), at(a, y1), color);
/** The four half fronts, each from left to right for a viewer outside. */
const halves = (d = 0) => {
  const f = FACE_Z + d,
    b = BEND_Z + d;
  return [
    [[-PIER_IN, f], [0, b]],
    [[0, b], [PIER_IN, f]],
    [[PIER_IN, -f], [0, -b]],
    [[0, -b], [-PIER_IN, -f]],
  ];
};
/** Band along a line, d in front of it, closed below and above. */
function band(out, slot, a, b, d, y0, y1, color, { under = true, over = true } = {}) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.sqrt(dx * dx + dz * dz);
  // Fronts are shallow, so the offset runs straight out along z and meets at the bend.
  const steep = Math.abs(dz) > Math.abs(dx);
  const n = steep ? [(-dz / l) * d, (dx / l) * d] : [0, Math.sign(dx) * d];
  const p = [a[0] + n[0], a[1] + n[1]],
    q = [b[0] + n[0], b[1] + n[1]];
  face(out, slot, p, q, y0, y1, color);
  if (under) quad4(out, slot, at(a, y0), at(b, y0), at(q, y0), at(p, y0), color);
  if (over) quad4(out, slot, at(p, y1), at(q, y1), at(b, y1), at(a, y1), color);
}

function fronts(out, level) {
  for (const [h, [a, b]] of halves().entries()) {
    const back = h > 1;
    if (level === 0) {
      face(out, 'concrete', a, b, FIRST1, CROWN, spandrel);
      const [p, q] = halves(0.12)[h];
      for (let i = 0; i < ROWS; i += 1)
        face(out, 'glass', p, q, rowY(i), rowY(i) + WINDOW, panes[i % 3]);
    } else {
      // Glass (or the white frames behind the panes) lies back; the spandrels stand out.
      const n = 18;
      for (let i = 0; i < ROWS; i++) {
        const y = rowY(i);
        face(out, level > 1 ? 'grid' : 'glass', a, b, y - 0.05, y + WINDOW + 0.05, level > 1 ? frame : panes[(i + h) % 3]);
        if (level > 1) {
          const [p, q] = halves(0.05)[h];
          for (let k = 0; k < n; k++) {
            const tone = panes[(k * 5 + i * 3 + h * 7 + ((k * i) % 5)) % panes.length];
            face(out, 'glass', mix(p, q, (k + 0.07) / n), mix(p, q, (k + 0.93) / n), y + 0.06, y + WINDOW - 0.04, tone);
          }
        }
        if (i < ROWS - 1)
          band(out, 'concrete', a, b, 0.24, y + WINDOW, y + PITCH, spandrel);
      }
    }
    // Dark band under the lowest row and the taller crown over the top one.
    band(out, 'concrete', a, b, 0.42, FIRST1, ROW0, spandrelDark);
    const top = rowY(ROWS - 1) + WINDOW;
    band(out, 'concrete', a, b, back ? 0.75 : 0.5, top, back ? 71.3 : CROWN, back ? spandrelDark : spandrel);
    // First floor: a taller, set-back glazed front over the open ground floor.
    const [p, q] = halves(-1.1)[h];
    face(out, level > 1 ? 'grid' : 'glass', p, q, FIRST0, FIRST1, level > 1 ? frame : panes[2]);
    band(out, 'concrete', a, b, 0.3, 4.15, FIRST0, spandrelDark);
    if (level > 1) {
      const [u, v] = halves(-1.04)[h];
      for (let k = 0; k < 14; k++)
        face(out, 'glass', mix(u, v, (k + 0.06) / 14), mix(u, v, (k + 0.94) / 14), FIRST0 + 0.35, FIRST1 - 0.1, panes[(k * 3 + h) % 5]);
      for (const f of [0.25, 0.5, 0.75]) {
        const [u2, v2] = halves(0.29)[h];
        const w = 0.05 / 16.8;
        face(out, 'grid', mix(u2, v2, f - w), mix(u2, v2, f + w), ROW0 + WINDOW, CROWN - 1.6, slabEdge);
      }
    }
    // Undersides and floor of the two set-back storeys close the block.
    quad4(out, 'concrete', at(p, FIRST1), at(q, FIRST1), at(b, FIRST1), at(a, FIRST1), spandrelDark);
    quad4(out, 'concrete', at(a, FIRST0), at(b, FIRST0), at(q, FIRST0), at(p, FIRST0), spandrelDark);
    // Ground floor: glass far back, columns in front.
    const [g0, g1] = halves(-2.6)[h];
    face(out, 'glass', g0, g1, 0, 4.15, dark);
    quad4(out, 'concrete', at(g0, 4.15), at(g1, 4.15), at(b, 4.15), at(a, 4.15), spandrelDark);
    if (level > 0) {
      for (const f of [0.02, 0.35, 0.68]) {
        const [c0, c1] = halves(-0.55)[h];
        const c = mix(c0, c1, h % 2 ? 1 - f : f);
        abox(out, 'concrete', [c[0] - 0.32, 0, c[1] - 0.32], [c[0] + 0.32, 4.15, c[1] + 0.32], pier, { bottom: false });
      }
      if (level > 1)
        for (let k = 1; k < 10; k++) {
          const [u, v] = halves(-2.55)[h];
          face(out, 'grid', mix(u, v, k / 10 - 0.004), mix(u, v, k / 10 + 0.004), 0, 4.1, frame);
        }
    }
  }
  // Dark fin where each long front bends.
  for (const s of [1, -1]) {
    const z = s * BEND_Z;
    const lo = Math.min(z - s * 0.1, z + s * 0.62),
      hi = Math.max(z - s * 0.1, z + s * 0.62);
    abox(out, 'concrete', [-0.24, FIRST1, lo], [0.24, rowY(ROWS - 1) + WINDOW, hi], spandrelDark);
  }
}

function corner(out, level, sx, sz) {
  // A run that is left to right seen from outside in the +x +z quadrant flips with each mirror.
  const flip = sx * sz < 0;
  const m = ([x, z]) => [x * sx, z * sz];
  const run = (slot, a, b, y0, y1, color) =>
    flip ? face(out, slot, m(b), m(a), y0, y1, color) : face(out, slot, m(a), m(b), y0, y1, color);
  const top = 70.1,
    A = [PIER_OUT, PIER_Z],
    B = [DRUM_X, DRUM_R];
  // The parapet is a sheet of its own, so that only it needs a back.
  for (const [y0, y1] of [
    [0, ROOF],
    [ROOF, top],
  ]) {
    run('concrete', [PIER_IN, PIER_Z], A, y0, y1, pier);
    run('concrete', [PIER_IN, FACE_Z - 2.6], [PIER_IN, PIER_Z], y0, y1, pier);
    run('concrete', A, B, y0, y1, slabEdge);
  }
  const dx = B[0] - A[0],
    dz = B[1] - A[1],
    l = Math.sqrt(dx * dx + dz * dz);
  const off = (p, d) => [p[0] - (dz / l) * d, p[1] + (dx / l) * d];
  const floors = ROWS + 1;
  if (level === 0) {
    run('glass', off(mix(A, B, 0.06), 0.1), off(mix(A, B, 0.94), 0.1), 5.3, top - 0.9, louvre);
    run('glass', [18.1, PIER_Z + 0.1], [19.7, PIER_Z + 0.1], 5.6, top - 1.2, pierShade);
    return;
  }
  for (let i = -1; i < floors - 1; i++) {
    const y = rowY(i);
    run('glass', off(mix(A, B, 0.05), 0.05), off(mix(A, B, 0.95), 0.05), y - 0.38, y + PITCH - 0.7, louvre);
    if (level > 1)
      for (let k = 0; k < 6; k++) {
        const f = 0.12 + k * 0.152;
        run('grid', off(mix(A, B, f - 0.022), 0.11), off(mix(A, B, f + 0.022), 0.11), y - 0.36, y + PITCH - 0.72, louvreLight);
      }
    // Square louvred opening in the light pier, in a raised frame.
    const y0 = y + 0.02,
      y1 = y + WINDOW - 0.02;
    if (level > 1) {
      const lo = m([18.0, PIER_Z - 0.05]),
        hi = m([19.8, PIER_Z + 0.14]);
      abox(out, 'concrete', [Math.min(lo[0], hi[0]), y0 - 0.14, Math.min(lo[1], hi[1])], [Math.max(lo[0], hi[0]), y1 + 0.14, Math.max(lo[1], hi[1])], drumLedge);
    }
    run('glass', [18.14, PIER_Z + 0.18], [19.66, PIER_Z + 0.18], y0, y1, louvre);
    if (level > 1)
      for (let k = 0; k < 4; k++)
        run('grid', [18.2, PIER_Z + 0.22], [19.6, PIER_Z + 0.22], y0 + 0.2 + k * 0.33, y0 + 0.29 + k * 0.33, louvreLight);
  }
}

function drum(out, level, s) {
  const n = level > 1 ? 14 : level > 0 ? 7 : 5;
  const arc = (r) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI / 2 - (Math.PI * i) / n;
      const p = [DRUM_X + r * Math.cos(a), r * Math.sin(a)];
      return s > 0 ? p : [-p[0], -p[1]];
    });
  const outer = arc(DRUM_R),
    inner = arc(DRUM_R - 0.55);
  const each = (fn) => {
    for (let i = 0; i < n; i++) fn(i);
  };
  each((i) => {
    face(out, 'concrete', inner[i], inner[i + 1], 0, ROOF, drumWall);
    if (level === 0) {
      face(out, 'concrete', outer[i], outer[i + 1], ROOF, 70.1, drumLedge);
      return;
    }
    face(out, 'concrete', inner[i + 1], inner[i], ROOF, 70.1, drumWall);
    // Floor by floor: a curved ledge over a set-back wall.
    for (let f = -1; f <= ROWS; f++) {
      const y0 = f < ROWS ? rowY(f) - 0.62 : 68.75,
        y1 = f < ROWS ? y0 + 1.08 : 70.1;
      face(out, 'concrete', outer[i], outer[i + 1], y0, y1, drumLedge);
      quad4(out, 'concrete', at(inner[i], y0), at(inner[i + 1], y0), at(outer[i + 1], y0), at(outer[i], y0), spandrelDark);
      if (level > 1 || f === ROWS)
        quad4(out, 'concrete', at(outer[i], y1), at(outer[i + 1], y1), at(inner[i + 1], y1), at(inner[i], y1), drumWall);
    }
    face(out, 'concrete', outer[i], outer[i + 1], 0, 3.6, drumWall);
    quad4(out, 'concrete', at(outer[i], 3.6), at(outer[i + 1], 3.6), at(inner[i + 1], 3.6), at(inner[i], 3.6), drumWall);
  });
  if (level === 0) {
    each((i) => {
      for (let f = 1; f <= ROWS; f += 3)
        face(out, 'concrete', outer[i], outer[i + 1], rowY(f) - 0.62, rowY(f) + 0.7, drumLedge);
    });
  }
  // Cheeks that close the ledges against the louvred strips.
  for (const e of [0, n]) {
    const a = e ? inner[n] : outer[0],
      b = e ? outer[n] : inner[0];
    face(out, 'concrete', a, b, 0, ROOF, slabEdge);
  }
  // Low roof of the rounded end with its red tank.
  const ring = [[s * PIER_IN, s * PIER_Z], [s * PIER_OUT, s * PIER_Z], ...outer, [s * PIER_OUT, -s * PIER_Z], [s * PIER_IN, -s * PIER_Z]];
  for (let i = 1; i < ring.length - 1; i++)
    tri(out, 'roof', at(ring[0], ROOF), at(ring[i], ROOF), at(ring[i + 1], ROOF), roofTone);
  if (level > 0) {
    const x = [s * 20.4, s * 24.8].sort((a, b) => a - b);
    abox(out, 'grid', [x[0], 69.5, -1.1], [x[1], 71.3, 1.1], tank);
  }
}

function crown(out, level) {
  // Main roof, the terrace on the south-west front and the straight beam over it.
  const X = PIER_IN - 0.05;
  const slab = [[-X, 5.3], [X, 5.3], [X, -FACE_Z], [0, -BEND_Z], [-X, -FACE_Z]];
  for (let i = 1; i < 4; i++)
    tri(out, 'roof', at(slab[0], 73.7), at(slab[i], 73.7), at(slab[i + 1], 73.7), roofTone);
  face(out, 'concrete', [-X, 4.9], [X, 4.9], 69.7, 73.7, plaster);
  abox(out, 'concrete', [-X, 71.9, 4.9], [X, 73.85, 6.3], spandrel);
  for (const s of [1, -1]) {
    const lo = Math.min(s * X, s * (X + 1.7)),
      hi = Math.max(s * X, s * (X + 1.7));
    abox(out, 'concrete', [lo, 69.6, -FACE_Z], [hi, 73.85, 6.3], plaster, { bottom: false });
  }
  for (const [a, b] of halves(-0.05).slice(2)) face(out, 'concrete', a, b, 71.2, 73.7, plaster);
  // Terrace floor behind the crown of the south-west front.
  tri(out, 'roof', [-PIER_IN, 69.75, 4.9], [0, 69.75, BEND_Z + 0.1], [PIER_IN, 69.75, 4.9], roofTone);
  tri(out, 'roof', [-PIER_IN, 69.75, 4.9], [-PIER_IN, 69.75, FACE_Z + 0.1], [0, 69.75, BEND_Z + 0.1], roofTone);
  tri(out, 'roof', [PIER_IN, 69.75, 4.9], [0, 69.75, BEND_Z + 0.1], [PIER_IN, 69.75, FACE_Z + 0.1], roofTone);
  if (level > 0) {
    for (const x of [-7.4, 0.4, 8])
      face(out, 'glass', [x - 0.5, 4.96], [x + 0.5, 4.96], 69.75, 71.9, doorTone);
  }
  if (level > 1) {
    // Railing on the crown.
    for (const [a, b] of halves(0.4).slice(0, 2)) {
      for (const y of [70.25, 70.7]) face(out, 'grid', a, b, y, y + 0.06, frame);
      for (let k = 0; k <= 16; k++)
        face(out, 'grid', mix(a, b, (k - 0.03) / 16.5), mix(a, b, (k + 0.03) / 16.5), CROWN, 70.72, frame);
    }
  }
  // Oval penthouse with slot windows between ribs under a deep cap.
  const n = level > 1 ? 40 : level > 0 ? 20 : 12;
  const oval = (rx, rz) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (2 * Math.PI * (i % n)) / n;
      return [rx * Math.sin(a), rz * Math.cos(a) - 0.4];
    });
  const w = oval(10.8, 6.0),
    o = oval(11.4, 6.6),
    g = oval(10.86, 6.06);
  for (let i = 0; i < n; i++) {
    face(out, 'concrete', w[i], w[i + 1], 73.6, 76.4, drumLedge);
    if (level > 0)
      face(out, 'glass', mix(g[i], g[i + 1], 0.2), mix(g[i], g[i + 1], 0.8), 74.9, 76.1, dark);
    face(out, 'concrete', o[i], o[i + 1], 76.4, 77.3, spandrelDark);
    if (level > 0)
      quad4(out, 'concrete', at(w[i], 76.4), at(w[i + 1], 76.4), at(o[i + 1], 76.4), at(o[i], 76.4), spandrelDark);
    tri(out, 'roof', [0, 77.3, -0.4], at(o[i], 77.3), at(o[i + 1], 77.3), roofTone);
  }
}

function bar(out, a, b, t, color) {
  // Three-sided bar, slim enough to read as lattice steel.
  const d = b.map((v, i) => v - a[i]);
  const up = Math.abs(d[1]) > Math.abs(d[0]) + Math.abs(d[2]) ? [1, 0, 0] : [0, 1, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const nz = (v) => {
    const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return v.map((c) => c / l);
  };
  const u = nz(cr(d, up)),
    v = nz(cr(u, d));
  const pt = (p, k) => {
    const c = [1, -0.5, -0.5][k] * t,
      s = [0, 0.87, -0.87][k] * t;
    return p.map((q, i) => q + u[i] * c + v[i] * s);
  };
  for (let k = 0; k < 3; k++) {
    const m = (k + 1) % 3;
    quad4(out, 'grid', pt(a, m), pt(a, k), pt(b, k), pt(b, m), color);
  }
}
function masts(out, level) {
  const x = 2,
    z = -0.4,
    y0 = 77.25,
    y1 = 105;
  if (level === 0) {
    for (let i = 0; i < 6; i++) {
      const a = y0 + ((y1 - y0) * i) / 6,
        b = y0 + ((y1 - y0) * (i + 1)) / 6;
      bar(out, [x, a, z], [x, b, z], 0.55, i % 2 ? white : rust);
    }
    bar(out, [5.8, y0, z], [5.8, 90, z], 0.35, rust);
    return;
  }
  const n = level > 1 ? 12 : 5;
  const half = (y) => 0.95 - (0.25 * (y - y0)) / (y1 - y0);
  for (let i = 0; i < n; i++) {
    const a = y0 + ((y1 - y0) * i) / n,
      b = y0 + ((y1 - y0) * (i + 1)) / n;
    const color = Math.floor((i * 6) / n) % 2 ? white : rust;
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) {
      const [p, q] = [c[k], c[(k + 1) % 4]];
      const P = (e, y) => [x + e[0] * half(y), y, z + e[1] * half(y)];
      bar(out, P(p, a), P(p, b), level > 1 ? 0.1 : 0.14, color);
      bar(out, i % 2 ? P(p, a) : P(q, a), i % 2 ? P(q, b) : P(p, b), level > 1 ? 0.06 : 0.1, color);
      if (level > 1) bar(out, P(p, b - 0.06), P(q, b - 0.06), 0.06, color);
    }
  }
  bar(out, [5.8, y0, z], [5.8, 90, z], 0.22, rust);
  if (level < 2) return;
  for (const [px, py, pz, r] of [[3.6, 80.2, 1.2, 0.8], [3.7, 84.2, 1.2, 0.8], [6.7, 81.6, 0.6, 0.55], [5.2, 86.2, 0.6, 0.45], [6.4, 87.6, 0, 0.45]]) {
    // Drum antennas, facing the south-west.
    const m = 10;
    const ring = (zz) => Array.from({ length: m }, (_, i) => [px + r * Math.sin((2 * Math.PI * i) / m), py + r * Math.cos((2 * Math.PI * i) / m), zz]);
    const f = ring(pz + 0.35),
      b = ring(pz - 0.35);
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      tri(out, 'grid', [px, py, pz + 0.35], f[j], f[i], dish);
      tri(out, 'grid', [px, py, pz - 0.35], b[i], b[j], dish);
      quad4(out, 'grid', f[i], f[j], b[j], b[i], dish);
    }
  }
}

/** Folded concrete canopy over the gate on the Bank Road front, beside the north-west pier. */
function canopy(out, level) {
  const z0 = -7.2,
    z1 = -13.2;
  const fold = [[-18.6, 6.5], [-15.3, 4.5], [-13.4, 6.3], [-11.4, 4.5], [-9.4, 6.3], [-7.4, 4.5], [-3.9, 6.5]];
  const t = 0.42;
  for (let i = 0; i < fold.length - 1; i++) {
    const [a, b] = [fold[i], fold[i + 1]];
    // Plates rise from the wall to the folded front edge; outward() closes their undersides.
    const wa = [a[0], 4.55, z0],
      wb = [b[0], 4.55, z0];
    const fa = [a[0], a[1], z1],
      fb = [b[0], b[1], z1];
    tri(out, 'concrete', wa, wb, fb, pier);
    tri(out, 'concrete', wa, fb, fa, pier);
    quad4(out, 'concrete', [a[0], a[1] - t, z1 - 0.04], [a[0], a[1] + 0.05, z1 - 0.04], [b[0], b[1] + 0.05, z1 - 0.04], [b[0], b[1] - t, z1 - 0.04], drumWall);
  }
  if (level > 0)
    for (const x of [-15.3, -7.4]) {
      abox(out, 'concrete', [x - 0.35, 0, z1 + 0.6], [x + 0.35, 4.55, z1 + 1.3], pier, { bottom: false });
      abox(out, 'concrete', [x - 0.3, 4.0, z1 + 0.6], [x + 0.3, 4.6, z0], drumWall);
    }
}

function base(out, level) {
  // Floor slab on a plinth that follows the rounded plan down below the falling ground.
  const n = level > 1 ? 10 : 4;
  const ring = [];
  for (const s of [1, -1]) {
    ring.push([-s * PIER_OUT, s * (PIER_Z + 0.35)], [0, s * (BEND_Z + 0.9)], [s * PIER_OUT, s * (PIER_Z + 0.35)]);
    for (let i = 0; i <= n; i++) {
      const a = Math.PI / 2 - (Math.PI * i) / n;
      ring.push([s * (DRUM_X + (DRUM_R + 0.35) * Math.cos(a)), s * (DRUM_R + 0.35) * Math.sin(a)]);
    }
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    face(out, 'foundation', a, b, BOTTOM, 0, paving);
    tri(out, 'foundation', [0, 0, 0], at(a, 0), at(b, 0), paving);
  }
  if (level > 0) {
    // Paved court under the canopy and the step down to it.
    abox(out, 'foundation', [-17.6, BOTTOM, -14.2], [-4.9, -0.12, -7.5], paving, { bottom: false });
  }
  // Closed core behind the open ground floor.
  for (const s of [1, -1])
    face(out, 'concrete', [s * PIER_IN, s * (FACE_Z - 2.6)], [s * PIER_IN, -s * (FACE_Z - 2.6)], 0, 5, drumWall);
}

function build(out, level) {
  base(out, level);
  fronts(out, level);
  for (const sx of [1, -1]) for (const sz of [1, -1]) corner(out, level, sx, sz);
  for (const s of [1, -1]) drum(out, level, s);
  crown(out, level);
  masts(out, level);
  canopy(out, level);
}
const open = { grade: 0 };
export const buildSkyline = outward((out) => build(out, 0), { ...open, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ...open, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ...open, maxTriangles: 16000 });
export const buildCloseup = buildStreet;
