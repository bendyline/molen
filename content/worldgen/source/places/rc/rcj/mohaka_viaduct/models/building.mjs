/**
 * Mohaka Viaduct, Hawke's Bay, New Zealand (J. E. L. Cull and W. L. Newnham, 1937): a railway in a trough of plate
 * girders with slatted timber windbreaks, on four tall braced steel towers, a short one and a single bent.
 *
 * Frame: origin in the middle of the viaduct, +X east along the track, +Z south, down the river; Y = 0 is the river
 * by the published height, 95 m under the rails. The twelve spans are published (four of 15.2 m, one of 19.8 m, three
 * of 24.7 m, four of 30.5 m); their order comes from photographs and the mapped feet of the towers. The lean of the
 * legs (1 in 6) and the storeys of 14 m were fitted to a photograph by the spans. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, plate, post, solid } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  timber: { slot: 'foundation', graph: 'wood_plain', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.1 },
  grey: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.2 },
};
const STEEL = rgb('756e6b'),
  LIT = rgb('817a78'),
  DARK = rgb('5f5855'),
  UNDER = rgb('4d4642'),
  RUST = rgb('8a5b46'),
  CONCRETE = rgb('9b958a'),
  STAINED = rgb('77736a'),
  SLAT = rgb('a59e95'),
  SLAT_DARK = rgb('6e6058'),
  PLANK = rgb('7d7468'),
  SLEEPER = rgb('4d453e'),
  RAILS = rgb('7a5d4c');

const RAIL = 95,
  HEAD = 92.5, // middle of the struts at the heads of the legs
  SEAT = 92.95,
  TOP = 96,
  FENCE = 98.1,
  HALF = 2.54,
  BATTER = 1 / 6,
  STOREY = 14,
  END = 138.35;
/** Where the girders meet, from west to east. */
const JOINTS = [-END];
for (const l of [19.8, 15.2, 30.5, 15.2, 30.5, 24.7, 30.5, 24.7, 30.5, 15.2, 24.7, 15.2]) JOINTS.push(JOINTS.at(-1) + l);
/** Trestles: x of their bents, depth of the feet and of the concrete under the heads, storeys. */
const TRESTLES = [
  { x: [JOINTS[1], JOINTS[2]], feet: [14.5, 25], floor: [21, 32], levels: [12.5] },
  { x: [JOINTS[3], JOINTS[4]], feet: [44, 52], floor: [52, 60], levels: [14, 28, 42] },
  { x: [JOINTS[5], JOINTS[6]], feet: [81, 90.5], floor: [90, 96], levels: [14, 28, 42, 56, 70, 80] },
  { x: [JOINTS[7], JOINTS[8]], feet: [90.5, 81], floor: [96, 90], levels: [14, 28, 42, 56, 70, 80] },
  { x: [JOINTS[9], JOINTS[10]], feet: [42.5, 35.5], floor: [50, 43], levels: [14, 28] },
  { x: [JOINTS[11]], feet: [17.5], floor: [26], levels: [7.8] },
];
const reach = (d) => HALF + d * BATTER;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A built-up member: two flanges and zigzag lacing up close, a solid bar further off. `n` is square to its plane. */
function member(out, a, b, n, deep, detail, color = STEEL) {
  if (detail < 3) return beam(out, 'steel', a, b, detail === 2 ? 0.36 : 0.5, detail === 2 ? deep * 0.85 : deep * 1.15, color, { sides: detail === 0 ? 2 : detail === 1 ? 3 : 4 });
  const d = sub(b, a),
    l = Math.hypot(...d),
    o = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]],
    k = (deep / 2 - 0.05) / Math.hypot(...o),
    at = (t, s) => mix(a, b, t).map((v, i) => v + o[i] * k * s),
    count = Math.max(3, Math.round(l / 1.05));
  for (const s of [-1, 1]) beam(out, 'steel', at(0, s), at(1, s), 0.34, 0.12, color);
  for (let i = 0; i < count; i++) beam(out, 'steel', at(i / count, i % 2 ? 1 : -1), at((i + 1) / count, i % 2 ? -1 : 1), 0.05, 0.11, DARK, { sides: 2 });
}

function leg(out, x, q, foot, detail) {
  const at = (d, dx = 0, dz = 0) => [x + dx, HEAD + 0.3 - d, q * reach(d) + dz];
  if (detail < 3) return beam(out, 'steel', at(0), at(foot + 0.3), 0.66, 0.9, LIT, { sides: detail === 0 ? 3 : 4 });
  for (const s of [-1, 1]) beam(out, 'steel', at(0, 0, s * 0.38), at(foot + 0.3, 0, s * 0.38), 0.66, 0.16, LIT);
  const n = Math.round(foot / 1.15);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) beam(out, 'steel', at((i * foot) / n, s * 0.3, i % 2 ? 0.34 : -0.34), at(((i + 1) * foot) / n, s * 0.3, i % 2 ? -0.34 : 0.34), 0.05, 0.16, STEEL, { sides: 2 });
}

/** A gusset where two diagonals cross, square to x or z. */
const gusset = (out, p, half, across) => abox(out, 'steel', across ? [p[0] - 0.22, p[1] - half, p[2] - half] : [p[0] - half, p[1] - half, p[2] - 0.22], across ? [p[0] + 0.22, p[1] + half, p[2] + half] : [p[0] + half, p[1] + half, p[2] + 0.22], STEEL);

function trestle(out, t, detail) {
  const { x, feet, floor, levels } = t,
    long = x.length > 1,
    wide = long && x[1] - x[0] > 20,
    at = (i, q, d) => [x[i], HEAD - d, q * reach(d)];
  x.forEach((v, i) => {
    for (const q of [-1, 1]) {
      leg(out, v, q, feet[i], detail);
      const z = q * reach(feet[i]);
      if (detail === 0) continue;
      if (floor[i] > 92) post(out, 'concrete', [v, z], HEAD - floor[i], HEAD - feet[i], 1.5, detail === 3 ? 12 : 8, STAINED, { top: true });
      else solid(out, 'concrete', [plate(v, HEAD - floor[i], z, 1.7, 1.7), plate(v, HEAD - feet[i], z, 1.2, 1.2)], CONCRETE, { bottom: true });
    }
    // Across the track: a strut at the head, then struts and crossed diagonals in every storey.
    if (detail > 1) member(out, at(i, -1, 0), at(i, 1, 0), [1, 0, 0], 0.7, detail);
    const down = [0, ...levels.filter((d) => d < feet[i] - 3), ...(long && feet[i] > 88 ? [] : [feet[i] - 0.6])];
    if (feet[i] > 88) down.push(84.5);
    for (let k = 1; k < down.length; k++) {
      const [a, b] = [down[k - 1], down[k]];
      if (k < down.length - 1 || feet[i] > 88) member(out, at(i, -1, b), at(i, 1, b), [1, 0, 0], 0.75, detail, b > 80 ? RUST : LIT);
      if (detail === 0) continue;
      for (const q of [-1, 1]) member(out, at(i, q, a + 0.3), at(i, -q, b - 0.3), [1, 0, 0], 0.55, detail, b > 71 ? RUST : STEEL);
      const w = reach(a),
        v = reach(b);
      if (detail > 1) gusset(out, [x[i], HEAD - a - ((b - a) * w) / (w + v), 0], 0.55, true);
    }
    if (feet[i] > 88 && detail > 1) for (const q of [-1, 1]) member(out, at(i, q, 89.5), [x[i], HEAD - 84.8, q * (reach(84.8) - 4.5)], [1, 0, 0], 0.5, detail, RUST);
  });
  if (!long) return;
  // Along the track, on both faces.
  const deep = Math.max(...feet),
    marks = [0, ...levels.filter((d) => d < deep - 2)];
  if (marks.length < 3 || deep - marks.at(-1) > 6) if (deep < 88) marks.push(Math.min(...feet) - 0.6 > marks.at(-1) + 3 ? Math.min(...feet) - 0.6 : deep - 0.6);
  for (const q of [-1, 1]) for (let k = 0; k < marks.length; k++) {
    const b = marks[k],
      short = b > Math.min(...feet) - 0.3;
    if (!short || k === 0) if (k > 0 || detail > 1) member(out, at(0, q, b), at(1, q, b), [0, 0, 1], 0.75, detail, LIT);
    if (k === 0 || detail === 0) continue;
    const a = marks[k - 1],
      shallow = feet[0] < feet[1] ? 0 : 1,
      low = [b, b];
    if (short) low[shallow] = feet[shallow] - 0.4;
    member(out, at(0, q, a + 0.3), at(1, q, low[1] - 0.3), [0, 0, 1], wide ? 0.6 : 0.42, detail);
    member(out, at(1, q, a + 0.3), at(0, q, low[0] - 0.3), [0, 0, 1], wide ? 0.6 : 0.42, detail);
    if (detail < 2) continue;
    const m = (a + b) / 2,
      p = [(x[0] + x[1]) / 2, HEAD - m, q * reach(m)];
    if (!short) gusset(out, p, wide ? 0.6 : 0.4, false);
    if (wide) member(out, [p[0], HEAD - a - 0.3, q * reach(a)], p, [0, 0, 1], 0.42, detail);
  }
}

/** The trough: girders on both sides, the floor between them, slatted windbreaks on top. */
function deck(out, detail) {
  const joints = detail < 2 ? [-END, END] : JOINTS;
  if (detail === 0) {
    abox(out, 'steel', [-END, SEAT, -HALF - 0.2], [END, TOP, HALF + 0.2], STEEL);
    return abox(out, 'timber', [-END, TOP, -HALF - 0.1], [END, FENCE - 0.2, HALF + 0.1], SLAT_DARK);
  }
  if (detail === 1) {
    abox(out, 'timber', [-END, SEAT + 0.5, -HALF], [END, RAIL - 0.2, HALF], SLEEPER);
    for (const q of [-1, 1]) {
      abox(out, 'steel', [-END, SEAT, q * HALF - 0.2], [END, TOP, q * HALF + 0.2], STEEL);
      abox(out, 'timber', [-END, TOP + 0.15, q * HALF - 0.06], [END, FENCE - 0.1, q * HALF + 0.06], SLAT_DARK);
    }
    return;
  }
  for (let j = 1; j < joints.length; j++) {
    const [x0, x1] = [joints[j - 1] + 0.05, joints[j] - 0.05],
      n = Math.round((x1 - x0) / (detail === 3 ? 1.55 : 3.1));
    for (const q of [-1, 1]) {
      const z = q * HALF,
        t = detail === 3 ? 0.05 : 0.12;
      abox(out, 'steel', [x0, SEAT + 0.05, z - t], [x1, TOP - 0.05, z + t], STEEL);
      abox(out, 'steel', [x0, SEAT, z - 0.24], [x1, SEAT + 0.1, z + 0.24], LIT);
      abox(out, 'steel', [x0, TOP - 0.1, z - 0.24], [x1, TOP, z + 0.24], LIT);
      for (let i = 0; i <= n; i++) {
        const x = Math.min(x1 - 0.06, Math.max(x0 + 0.06, x0 + (i * (x1 - x0)) / n));
        abox(out, 'steel', [x - 0.05, SEAT + 0.1, z - 0.2], [x + 0.05, TOP - 0.1, z + 0.2], i % 2 ? STEEL : DARK, { bottom: false });
        // Knees between the girder and the floor beams.
        if (detail === 3 && i % 2 === 0) beam(out, 'steel', [x, RAIL - 0.3, z - q * 1], [x, TOP - 0.15, z - q * 0.1], 0.12, 0.14, DARK, { sides: 3 });
      }
      // Bearings on the trestles.
      for (const x of [x0 + 0.5, x1 - 0.5]) if (Math.abs(x) < END - 1) abox(out, 'steel', [x - 0.3, SEAT - 0.35, z - 0.35], [x + 0.3, SEAT, z + 0.35], DARK);
    }
    const m = Math.round((x1 - x0) / 3.1);
    for (let i = 0; i <= m; i++) {
      const x = Math.min(x1 - 0.12, Math.max(x0 + 0.12, x0 + (i * (x1 - x0)) / m));
      abox(out, 'steel', [x - 0.1, SEAT + 0.15, -HALF + 0.1], [x + 0.1, SEAT + 0.95, HALF - 0.1], UNDER);
      if (i < m) for (const s of detail === 3 ? [-1, 1] : [i % 2 ? 1 : -1]) beam(out, 'steel', [x, SEAT + 0.12, -s * HALF], [x + (x1 - x0) / m, SEAT + 0.12, s * HALF], 0.16, 0.1, DARK, { sides: 3 });
    }
  }
  for (const z of [-0.75, 0.75]) abox(out, 'steel', [-END, SEAT + 0.95, z - 0.12], [END, RAIL - 0.42, z + 0.12], UNDER);
  if (detail === 3) for (let x = -END + 0.3; x < END; x += 0.6) abox(out, 'timber', [x - 0.11, RAIL - 0.42, -1.15], [x + 0.11, RAIL - 0.15, 1.15], SLEEPER);
  else abox(out, 'timber', [-END, RAIL - 0.42, -1.15], [END, RAIL - 0.17, 1.15], SLEEPER);
  for (const q of [-1, 1]) {
    abox(out, 'timber', [-END, RAIL - 0.45, q * 1.85 - 0.6], [END, RAIL - 0.3, q * 1.85 + 0.6], PLANK);
    abox(out, 'grey', [-END, RAIL - 0.16, q * 0.57 - 0.04], [END, RAIL, q * 0.57 + 0.04], RAILS);
    if (detail === 3) abox(out, 'grey', [-END, RAIL - 0.16, q * 0.37 - 0.03], [END, RAIL - 0.02, q * 0.37 + 0.03], RAILS);
    // Windbreak: posts, two rails and slats.
    const z = q * HALF;
    for (const y of [TOP + 0.45, FENCE - 0.5]) abox(out, 'timber', [-END, y - 0.07, z - 0.09], [END, y + 0.07, z - 0.02], SLAT_DARK);
    const posts = detail === 3 ? 92 : 46,
      slats = detail === 3 ? 700 : 184;
    for (let i = 0; i <= posts; i++) {
      const x = -END + 0.1 + (i * (2 * END - 0.2)) / posts;
      beam(out, 'timber', [x, TOP, z - 0.08], [x, FENCE - 0.4, z - 0.08], 0.1, 0.12, SLAT_DARK, { sides: 3 });
    }
    for (let i = 0; i < slats; i++) {
      const p = (2 * END) / slats,
        x = -END + (i + 0.5) * p,
        k = (i * 7 + (i % 11) * 5 + (q > 0 ? 3 : 0)) % 13;
      if (detail === 3 && k === 0) continue;
      beam(out, 'timber', [x, TOP + 0.12, z + 0.02], [x, FENCE - (k % 4) * 0.03, z + 0.02], 0.05, p * (detail === 3 ? 0.55 : 0.7), k % 5 === 1 ? SLAT_DARK : SLAT, { sides: 2 });
    }
  }
}

function abutment(out, s, floor, detail) {
  const x = (a, b) => [s * a, s * b].sort((u, v) => u - v),
    [a, b] = x(END, END + 4),
    [c, d] = x(END + 0.3, END + 4);
  abox(out, 'concrete', [a, floor, -3.6], [b, SEAT - 0.05, 3.6], STAINED, { bottom: true });
  if (detail === 0) return;
  for (const q of [-1, 1]) solid(out, 'concrete', [c, d].map((v) => [[v, SEAT - 0.1, q * 1.9], [v, SEAT - 0.1, q * 3.6], [v, TOP, q * 3.4], [v, TOP, q * 2.5], [v, RAIL - 0.3, q * 1.9]]), CONCRETE, { bottom: true });
  abox(out, 'concrete', [c, SEAT - 0.1, -1.95], [d, RAIL - 0.3, 1.95], STAINED);
}

function build(out, detail) {
  for (const t of TRESTLES) trestle(out, t, detail);
  deck(out, detail);
  abutment(out, -1, 78, detail);
  abutment(out, 1, 78, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'timber', 'steel', 'grey'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
