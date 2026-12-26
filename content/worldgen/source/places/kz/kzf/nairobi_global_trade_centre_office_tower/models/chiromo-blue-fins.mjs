/** Global Trade Centre office tower, Nairobi: light stone frame, blue glass field and bays with toothed fins. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const WHITE = 'palette:#ffffff';
export const surfaces = {
  glass: {
    localRef: WHITE,
    name: 'Westlands blue curtain wall',
    slot: 'window',
    metallic: 0.15,
    roughness: 0.36,
  },
  fin: { graph: 'metal_painted', slot: 'trim', metallic: 0.08, roughness: 0.6 },
  frame: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.8 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.88 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
};
const light = rgb('dcdcd6');
const lightShade = rgb('cfcfc9');
const joint = rgb('b3b4b1');
const blues = ['55799a', '587d9d', '527697', '5a7f9f'].map(rgb);
const line = rgb('86a6bd');
const seam = rgb('496a87');
const deep = rgb('3f5a72');
const lobby = rgb('3b4f5e');
const steel = rgb('80868a');
const roofTint = rgb('a3a39d');
const paving = rgb('a5a29a');
const letter = rgb('8a8c92');
const slab = rgb('ecebe6');
const copper = rgb('b2927f');

const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const neg = (v) => v.map((w) => -w);
/** One flat four-sided face, turned toward the given direction. */
function face(out, slot, points, tint, toward) {
  const n = normalFor(points[0], points[1], points[2]);
  if (dot(n, toward) < 0) quad(out, slot, [...points].reverse(), neg(n), tint);
  else quad(out, slot, points, n, tint);
}
// A wall frame has an origin in plan, an outward normal and a running direction to the right of the viewer.
const wall = (x, z, n) => ({ p: [x, z], n, d: [n[1], -n[0]] });
const on = (q, a, y, o) => [q.p[0] + q.d[0] * a + q.n[0] * o, y, q.p[1] + q.d[1] * a + q.n[1] * o];
const out3 = (q) => [q.n[0], 0, q.n[1]];
const along = (q, s = 1) => [q.d[0] * s, 0, q.d[1] * s];
const panel = (out, slot, q, [a0, a1], [y0, y1], o, tint) =>
  face(
    out,
    slot,
    [on(q, a0, y0, o), on(q, a1, y0, o), on(q, a1, y1, o), on(q, a0, y1, o)],
    tint,
    out3(q),
  );
/** Upright face across the wall, seen from the side s. */
const cheek = (out, slot, q, a, [y0, y1], [o0, o1], tint, s) =>
  face(
    out,
    slot,
    [on(q, a, y0, o0), on(q, a, y0, o1), on(q, a, y1, o1), on(q, a, y1, o0)],
    tint,
    along(q, s),
  );
const shelf = (out, slot, q, [a0, a1], y, [o0, o1], tint, toward) =>
  face(
    out,
    slot,
    [on(q, a0, y, o0), on(q, a1, y, o0), on(q, a1, y, o1), on(q, a0, y, o1)],
    tint,
    toward,
  );

const FOOT = -5;
const TOP = 184;
const FIELD = 175.8;
const EDGE = 183;
const BAY = 152;
const HALL = 9.9;
const STOREY = 3.95;
const [HX, HZ] = [21.25, 14.9];
const HOLE = 14.2;
const HALF = 13.2;
const DEEP = 7.5;
const TEETH = 12;
/** Storey lines from the top of the glass field down. */
const lines = (from, to, step) => {
  const list = [];
  for (let k = 0; FIELD - k * STOREY > from + 0.4; k += step) {
    const y = FIELD - k * STOREY;
    if (y < to - 0.4) list.push(y);
  }
  return [to, ...list.filter((y) => y < to), from];
};
/** Glass in storeys of slightly different blue. */
function glazing(out, detail, q, [a0, a1], [y0, y1], o, parts = 1, tint = line) {
  const rows = lines(y0, y1, [99, 4, 1][detail]);
  for (let i = 0; i + 1 < rows.length; i++)
    for (let k = 0; k < parts; k++)
      panel(
        out,
        'glass',
        q,
        [a0 + ((a1 - a0) * k) / parts, a0 + ((a1 - a0) * (k + 1)) / parts],
        [rows[i + 1], rows[i]],
        o,
        blues[(i * 5 + k * 3) % 4],
      );
  if (detail === 2)
    for (const y of rows.slice(1, -1))
      panel(
        out,
        'fin',
        q,
        [a0, a1],
        [y - (tint === line ? 0.16 : 0.09), y + (tint === line ? 0.16 : 0.09)],
        o + 0.04,
        tint,
      );
}
/** Broad side: stone frame, recessed glass field above and toothed bay below. */
function broad(out, detail, q, signed) {
  for (const s of [-1, 1]) {
    const span = s < 0 ? [-HX, -HOLE] : [HOLE, HX];
    panel(out, 'frame', q, span, [FOOT, TOP], 0, light);
    // reveal of the glass field and of the slot beside the bay
    cheek(out, 'frame', q, s * HOLE, [HALL, FIELD], [-0.8, 0], lightShade, -s);
    if (detail < 2) continue;
    for (let i = 1; i < 6; i++) {
      const a = span[0] + ((span[1] - span[0]) * i) / 6;
      panel(out, 'fin', q, [a - 0.05, a + 0.05], [HALL, FIELD], 0.035, joint);
    }
    for (const y of lines(HALL, FIELD, 1).slice(0, -1))
      panel(out, 'fin', q, span, [y - 0.05, y + 0.05], 0.07, joint);
  }
  panel(out, 'frame', q, [-HOLE, HOLE], [FIELD, TOP], 0, light);
  shelf(out, 'frame', q, [-HOLE, HOLE], FIELD, [-0.8, 0], lightShade, DOWN);
  if (detail === 2) {
    // ribbed parapet band
    panel(out, 'fin', q, [-HX, HX], [178.8, 178.95], 0.05, joint);
    for (let i = 0; i <= 38; i++) {
      const a = -HX + 0.2 + ((2 * HX - 0.4) * i) / 38;
      if (signed && a > -6.6 && a < 5.2) continue;
      panel(out, 'fin', q, [a - 0.07, a + 0.07], [178.95, TOP - 0.2], 0.05, joint);
    }
  }
  glazing(out, detail, q, [-HOLE, HOLE], [BAY - 1, FIELD], -0.8, detail === 2 ? 2 : 1);
  // slot between frame and bay
  for (const s of [-1, 1])
    panel(out, 'glass', q, s < 0 ? [-HOLE, -HALF] : [HALF, HOLE], [HALL, BAY - 1], -0.8, deep);
  bay(out, detail, q);
  if (signed && detail) {
    panel(out, 'fin', q, [-6.1, -3.8], [176.6, 182.4], 0.3, slab);
    for (const [a, s] of [
      [-6.1, -1],
      [-3.8, 1],
    ])
      cheek(out, 'fin', q, a, [176.6, 182.4], [0, 0.3], steel, s);
    panel(out, 'fin', q, [-3, 4.8], [176.6, 178.7], 0.2, copper);
    if (detail === 1) panel(out, 'fin', q, [-3, 4.8], [179.6, 182.6], 0.2, letter);
    else sign(out, q);
  }
}
/** Projecting bay: glass between blades that lean toward the middle of the bay, most at its two ends. */
function bay(out, detail, q) {
  const cap = BAY - 0.9;
  glazing(out, detail, q, [-HALF, HALF], [HALL, cap], DEEP, 1, seam);
  for (const s of [-1, 1]) {
    const rows = lines(HALL, cap, [99, 6, 1][detail]);
    for (let i = 0; i + 1 < rows.length; i++)
      cheek(out, 'glass', q, s * HALF, [rows[i + 1], rows[i]], [-0.8, DEEP], blues[(i * 3) % 4], s);
    if (detail === 2) for (const y of rows.slice(1, -1)) cheekLine(out, q, s, y);
  }
  const n = detail ? TEETH : 6;
  for (let i = 0; i < n; i++) {
    const t = (2 * i) / (n - 1) - 1;
    const c = t * 12.9;
    const w = detail ? 0.24 : 0.6;
    const r = c - t * 0.85;
    const [o0, o1] = [DEEP, DEEP + 0.85];
    const run = (a0, d0, a1, d1, tint, side) =>
      face(
        out,
        'fin',
        [on(q, a0, HALL, d0), on(q, a1, HALL, d1), on(q, a1, cap, d1), on(q, a0, cap, d0)],
        tint,
        side ? along(q, side) : out3(q),
      );
    run(c - w, o0, r - w, o1, lightShade, -1);
    run(r - w, o1, r + w, o1, light, 0);
    run(r + w, o1, c + w, o0, light, 1);
  }
  // cap over the fins, roof of the bay and sill over the hall
  const o = DEEP + 0.95;
  const f = HALF + 0.1;
  for (const [y0, y1] of [
    [cap, BAY],
    [HALL - 0.7, HALL],
  ]) {
    panel(out, 'fin', q, [-f, f], [y0, y1], o, light);
    for (const s of [-1, 1]) cheek(out, 'fin', q, s * f, [y0, y1], [-0.8, o], light, s);
    shelf(out, 'fin', q, [-f, f], y0, [DEEP, o], lightShade, DOWN);
    shelf(out, 'fin', q, [-f, f], y1, [y1 > 100 ? DEEP - 0.3 : DEEP, o], light, UP);
  }
  shelf(out, 'roof', q, [-f, f], BAY - (detail ? 0.6 : 0), [-0.8, DEEP - 0.3], roofTint, UP);
  if (detail) panelBack(out, q, f);
  else shelf(out, 'fin', q, [-f, f], BAY, [DEEP - 0.3, DEEP], light, UP);
  // glazed hall under the bay
  panel(out, 'glass', q, [-HALF, HALF], [0, HALL - 0.7], DEEP - 0.4, lobby);
  panel(out, 'base', q, [-HALF, HALF], [FOOT, 0], DEEP - 0.4, paving);
  for (const s of [-1, 1]) {
    cheek(out, 'glass', q, s * HALF, [0, HALL - 0.7], [0, DEEP - 0.4], lobby, s);
    cheek(out, 'base', q, s * HALF, [FOOT, 0], [0, DEEP - 0.4], paving, s);
    // frame foot beside the hall
    panel(out, 'frame', q, s < 0 ? [-HOLE, -HALF] : [HALF, HOLE], [FOOT, HALL], 0, light);
  }
  shelf(out, 'fin', q, [-f, f], HALL - 0.7, [0, DEEP], lightShade, DOWN);
  if (detail === 2) {
    for (let i = 0; i <= 12; i++) {
      const a = -HALF + 0.1 + ((2 * HALF - 0.2) * i) / 12;
      panel(out, 'fin', q, [a - 0.09, a + 0.09], [0, HALL - 0.7], DEEP - 0.34, steel);
    }
    panel(out, 'fin', q, [-HALF, HALF], [3.2, 3.42], DEEP - 0.3, steel);
  }
}
const cheekLine = (out, q, s, y) =>
  face(
    out,
    'fin',
    [
      on(q, s * (HALF + 0.04), y - 0.09, 0.05),
      on(q, s * (HALF + 0.04), y - 0.09, DEEP),
      on(q, s * (HALF + 0.04), y + 0.09, DEEP),
      on(q, s * (HALF + 0.04), y + 0.09, 0.05),
    ],
    seam,
    along(q, s),
  );
/** Inner faces of the parapet round the roof of a bay. */
function panelBack(out, q, f) {
  const y = [BAY - 0.6, BAY];
  face(
    out,
    'fin',
    [
      on(q, -f, y[0], DEEP - 0.3),
      on(q, f, y[0], DEEP - 0.3),
      on(q, f, y[1], DEEP - 0.3),
      on(q, -f, y[1], DEEP - 0.3),
    ],
    lightShade,
    neg(out3(q)),
  );
  for (const s of [-1, 1]) {
    cheek(out, 'fin', q, s * (f - 0.3), y, [0, DEEP - 0.3], lightShade, -s);
    shelf(out, 'fin', q, s < 0 ? [-f, 0.3 - f] : [f - 0.3, f], BAY, [-0.8, DEEP - 0.3], light, UP);
  }
}
/** The letters GTC on the parapet band. */
function sign(out, q) {
  const bar = (a0, a1, y0, y1) => {
    panel(out, 'fin', q, [a0, a1], [y0, y1], 0.25, letter);
  };
  const [y0, y1, w] = [179.5, 182.6, 0.55];
  bar(-3, -0.8, y1 - w, y1);
  bar(-3, -3 + w, y0 + w, y1 - w);
  bar(-3, -0.8, y0, y0 + w);
  bar(-0.8 - w, -0.8, y0 + w, y0 + 1.6);
  bar(-0.4, 2, y1 - w, y1);
  bar(0.8 - w / 2, 0.8 + w / 2, y0, y1 - w);
  bar(2.4, 4.8, y1 - w, y1);
  bar(2.4, 2.4 + w, y0 + w, y1 - w);
  bar(2.4, 4.8, y0, y0 + w);
}
/** Narrow side: glass behind close light mullions. */
function narrow(out, detail, q, entrance) {
  glazing(out, detail, q, [-HZ, HZ], [HALL, EDGE], 0, 1);
  panel(out, 'frame', q, [-HZ, HZ], [EDGE, TOP], 0.2, light);
  shelf(out, 'frame', q, [-HZ, HZ], EDGE, [0, 0.2], lightShade, DOWN);
  const n = [6, 14, 27][detail];
  const w = [0.9, 0.4, 0.24][detail];
  for (let i = 0; i <= n; i++) {
    const a = -HZ + w + ((2 * HZ - 2 * w) * i) / n;
    panel(out, 'fin', q, [a - w, a + w], [HALL, EDGE], 0.2, i % n ? lightShade : light);
    if (detail)
      for (const s of [-1, 1])
        cheek(out, 'fin', q, a + w * s, [HALL, EDGE], [0, 0.2], lightShade, s);
  }
  panel(out, 'frame', q, [-HZ, HZ], [HALL - 0.9, HALL], 0.2, light);
  shelf(out, 'frame', q, [-HZ, HZ], HALL, [0, 0.2], light, UP);
  shelf(out, 'frame', q, [-HZ, HZ], HALL - 0.9, [0, 0.2], lightShade, DOWN);
  panel(out, 'glass', q, [-HZ, HZ], [0, HALL - 0.9], 0, lobby);
  panel(out, 'base', q, [-HZ, HZ], [FOOT, 0], 0, paving);
  // corners of the broad frame, closed toward this side
  for (const s of [-1, 1]) {
    cheek(out, 'frame', q, s * HZ, [EDGE, TOP], [0, 0.2], light, s);
    cheek(out, 'frame', q, s * HZ, [HALL - 0.9, HALL], [0, 0.2], light, s);
  }
  if (detail === 2)
    for (let i = 0; i <= 14; i++) {
      const a = -HZ + 0.1 + ((2 * HZ - 0.2) * i) / 14;
      panel(out, 'fin', q, [a - 0.09, a + 0.09], [0, HALL - 0.9], 0.06, steel);
    }
  if (!entrance) return;
  // mapped entrance roof in front of the southwest side
  const [y0, y1, o1] = [8, 8.7, 10.1];
  panel(out, 'fin', q, [-HZ, HZ], [y0, y1], o1, light);
  for (const s of [-1, 1]) cheek(out, 'fin', q, s * HZ, [y0, y1], [0, o1], light, s);
  shelf(out, 'fin', q, [-HZ, HZ], y1, [0, o1], light, UP);
  shelf(out, 'fin', q, [-HZ, HZ], y0, [0, o1], lightShade, DOWN);
  for (const a of [-12.6, -4.2, 4.2, 12.6]) {
    const c = on(q, a, 0, 8.6);
    tube(out, 'fin', [c[0], FOOT, c[2]], [c[0], y0 + 0.05, c[2]], 0.4, light, [4, 6, 12][detail]);
  }
}
function tower(out, detail) {
  broad(out, detail, wall(0, HZ, [0, 1]), true);
  broad(out, detail, wall(0, -HZ, [0, -1]), false);
  narrow(out, detail, wall(-HX, 0, [-1, 0]), true);
  narrow(out, detail, wall(HX, 0, [1, 0]), false);
  // flat roof behind the parapet
  const top = wall(0, 0, [0, 1]);
  if (!detail) {
    shelf(out, 'roof', top, [-HX - 0.2, HX + 0.2], TOP, [-HZ, HZ], roofTint, UP);
    return;
  }
  const deck = TOP - 2.2;
  const [ix, iz] = [HX - 0.4, HZ - 0.6];
  shelf(out, 'roof', top, [-ix, ix], deck, [-iz, iz], roofTint, UP);
  for (const s of [-1, 1]) {
    const z = s < 0 ? [-HZ, -iz] : [iz, HZ];
    shelf(out, 'frame', top, [-HX - 0.2, HX + 0.2], TOP, z, light, UP);
    shelf(out, 'frame', top, s < 0 ? [-HX - 0.2, -ix] : [ix, HX + 0.2], TOP, [-iz, iz], light, UP);
    panel(out, 'frame', wall(0, s * iz, [0, -s]), [-ix, ix], [deck, TOP], 0, lightShade);
    panel(out, 'frame', wall(s * ix, 0, [-s, 0]), [-iz, iz], [deck, TOP], 0, lightShade);
  }
  // lift and plant rooms, lower than the parapet
  const [x1, z1, y1] = [9, 5.5, TOP - 0.5];
  for (const s of [-1, 1]) {
    panel(out, 'base', wall(0, s * z1, [0, s]), [-x1, x1], [deck, y1], 0, paving);
    panel(out, 'base', wall(s * x1, 0, [s, 0]), [-z1, z1], [deck, y1], 0, paving);
  }
  shelf(out, 'roof', top, [-x1, x1], y1, [-z1, z1], roofTint, UP);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildMaster = (out) => tower(out, 2);
