/**
 * United States Botanic Garden Conservatory, at the foot of Capitol Hill: a glasshouse of 1933 behind a
 * limestone orangery front. The octagonal Palm House rises 28 m to its lantern in the middle; the
 * hipped glass roof of the Garden Court runs behind the arcaded stone front to the north; low glass
 * wings with a domed pavilion at each south corner enclose two courtyards, and a stone entrance lodge
 * faces Independence Avenue.
 *
 * Frame (footprint.json): the origin lies in the Palm House's north half, +X runs east and +Z south.
 * The plan is the mapped outline; heights are scaled between photographs (reference-observations.json).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('e0d3b8'),
  TONE = rgb('dacdb1'),
  COURSE = rgb('d2c4a6'),
  PALE = rgb('ebe1cb'),
  LODGE = rgb('ebe4d4'),
  BASE = rgb('cfc3a9');
const PANES = [rgb('a9bcbf'), rgb('a2b6b9'), rgb('b0c2c4'), rgb('9cb0b3')],
  LOWER = [rgb('7f9690'), rgb('8aa09c'), rgb('768c88')],
  DOOR = rgb('4c5f63');
const BAR = rgb('eef1ee'),
  GREEN = rgb('8a9a63'),
  FLAT = rgb('ece9e0'),
  TRELLIS = rgb('cfcabd');

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => p.map((v, i) => lerp(v, q[i], t));
/** Rectangle with cut corners, counterclockwise from above so that wallFace looks out. */
const octagon = (x0, x1, z0, z1, c) =>
  outwardRing([[x0 + c, z0], [x1 - c, z0], [x1, z0 + c], [x1, z1 - c], [x1 - c, z1], [x0 + c, z1], [x0, z1 - c], [x0, z0 + c]]);
const box4 = (x0, x1, z0, z1) => outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);

/**
 * A glass shell: `levels` are [y, ring] from the bottom up, every ring with the same number of corners.
 * Panes run between the levels, `pitch` metres wide at the bottom; ribs follow the corners and bays,
 * rails the levels. `skip` lists sides that are hidden or open.
 */
function shell(out, L, levels, { pitch = 2.2, rib = 0.16, colors = PANES, skip = [], rails = 1, bars = true } = {}) {
  const rings = levels.map(([y, ring]) => ring.map(([x, z]) => [x, y, z])),
    n = rings[0].length;
  for (let i = 0; i < n; i++) {
    if (skip.includes(i)) continue;
    const k = (i + 1) % n,
      span = Math.hypot(rings[0][k][0] - rings[0][i][0], rings[0][k][2] - rings[0][i][2]),
      bays = L < 2 ? 1 : Math.max(1, Math.round(span / pitch / (L < 3 ? 3 : 1)));
    for (let j = 1; j < rings.length; j++)
      for (let b = 0; b < bays; b++) {
        const a0 = mix(rings[j - 1][i], rings[j - 1][k], b / bays),
          a1 = mix(rings[j - 1][i], rings[j - 1][k], (b + 1) / bays),
          b0 = mix(rings[j][i], rings[j][k], b / bays),
          b1 = mix(rings[j][i], rings[j][k], (b + 1) / bays);
        quad4(out, 'glass', a0, a1, b1, b0, colors[(b * 5 + j * 3 + i * 2) % colors.length]);
      }
    if (!bars || L < 1 || (L < 2 && rib < 0.15)) continue;
    const step = L < 2 ? Math.max(1, Math.round(span / 16)) : bays;
    for (let b = 0; b < step + (skip.includes(k) ? 1 : 0); b++)
      for (let j = 1; j < rings.length; j++)
        if (L > 1 || (!b && span > 5)) beam(out, 'metal', mix(rings[j - 1][i], rings[j - 1][k], b / step), mix(rings[j][i], rings[j][k], b / step), b ? rib : rib * 1.7, b ? rib : rib * 1.7, BAR);
    for (let j = 0; j < rings.length; j += L < 2 ? 3 : L < 3 ? 2 : rails)
      beam(out, 'metal', rings[j][i], rings[j][k], rib * 1.5, rib * 1.5, BAR);
  }
}

/** Hipped glass roof with a ridge along x or z. */
function hip(out, L, [x0, x1, z0, z1], y0, y1, run, { along = 'x', rib = 0.14, pitch = 2.2, colors = PANES } = {}) {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    a = along === 'x' ? [x0 + run, y1, cz] : [cx, y1, z0 + run],
    b = along === 'x' ? [x1 - run, y1, cz] : [cx, y1, z1 - run],
    c = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]];
  const slope = (p, q, r, s) => {
    const span = Math.hypot(q[0] - p[0], q[2] - p[2]),
      bays = L < 2 ? 1 : Math.max(1, Math.round(span / pitch / (L < 3 ? 3 : 1)));
    for (let i = 0; i < bays; i++)
      quad4(out, 'glass', mix(p, q, i / bays), mix(p, q, (i + 1) / bays), mix(s, r, (i + 1) / bays), mix(s, r, i / bays), colors[(i * 5 + 1) % colors.length]);
    if (L < 1 || (L < 2 && rib < 0.14)) return;
    const step = L < 2 ? Math.max(1, Math.round(span / 16)) : bays;
    for (let i = 0; i <= step; i++) if (L > 1 || i % step === 0) beam(out, 'metal', mix(p, q, i / step), mix(s, r, i / step), rib, rib, BAR);
    if (L > 1) for (const t of [0.35, 0.7]) beam(out, 'metal', mix(p, s, t), mix(q, r, t), rib, rib, BAR);
    beam(out, 'metal', p, q, rib * 1.6, rib * 1.6, BAR);
  };
  if (along === 'x') {
    slope(c[0], c[1], b, a);
    slope(c[2], c[3], a, b);
    tri(out, 'glass', c[1], c[2], b, colors[1]);
    tri(out, 'glass', c[3], c[0], a, colors[2]);
  } else {
    slope(c[1], c[2], a, b);
    slope(c[3], c[0], b, a);
    tri(out, 'glass', c[0], c[1], b, colors[1]);
    tri(out, 'glass', c[2], c[3], a, colors[2]);
  }
  if (L > 0) beam(out, 'metal', a, b, rib * 2, rib * 2, BAR);
}

/** One stone wall with round-arched bays cut through it, windows standing back in the reveals. */
function arcade(out, L, F, length, arches) {
  const top = 12,
    hw = 1.95,
    spring = 5.7,
    deep = 0.9,
    steps = L > 2 ? 12 : L > 1 ? 8 : 4;
  const face = (u0, u1, y0, y1, color = STONE) => quad4(out, 'stone', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  let from = 0,
    high = 0;
  for (const u of arches) {
    const wide = L > 1 ? hw * 1.75 : hw;
    face(from, u - hw, -1.2, spring);
    face(high, u - wide, spring, top);
    from = u + hw;
    high = u + wide;
    face(u - hw, u + hw, -1.2, 0.35, BASE);
    const arc = Array.from({ length: steps + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / steps);
      return [u + Math.cos(t) * hw, spring + Math.sin(t) * hw];
    });
    for (let i = 0; i < steps; i++) {
      const [a, b] = [arc[i], arc[i + 1]];
      // Long voussoirs fan out from the arch, in stones of two tones.
      const far = ([x, y], r = L > 1 ? 1.75 : 1) => [u + (x - u) * r, spring + (y - spring) * r];
      const [c, d] = [far(a), far(b)];
      if (L > 1) quad4(out, 'stone', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(d[0], d[1], 0), F.P(c[0], c[1], 0), i % 2 ? PALE : COURSE);
      quad4(out, 'stone', F.P(c[0], c[1], 0), F.P(d[0], d[1], 0), F.P(d[0], top, 0), F.P(c[0], top, 0), STONE);
      quad4(out, 'stone', F.P(a[0], a[1], -deep), F.P(b[0], b[1], -deep), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), COURSE);
      tri(out, 'glass', F.P(u, spring, -deep), F.P(b[0], b[1], -deep), F.P(a[0], a[1], -deep), DOOR);
    }
    quad4(out, 'glass', F.P(u - hw, 0.35, -deep), F.P(u + hw, 0.35, -deep), F.P(u + hw, spring, -deep), F.P(u - hw, spring, -deep), DOOR);
    for (const s of [-1, 1]) quad4(out, 'stone', F.P(u + s * hw, 0.35, 0), F.P(u + s * hw, 0.35, -deep), F.P(u + s * hw, spring, -deep), F.P(u + s * hw, spring, 0), COURSE);
    quad4(out, 'stone', F.P(u - hw, 0.35, 0), F.P(u + hw, 0.35, 0), F.P(u + hw, 0.35, -deep), F.P(u - hw, 0.35, -deep), PALE);
    if (L > 1) {
      fbox(out, 'metal', F, u - hw, u - hw + 0.42, 0.35, spring, -deep, -deep + 0.2, PALE, { bottom: true });
      fbox(out, 'metal', F, u + hw - 0.42, u + hw, 0.35, spring, -deep, -deep + 0.2, PALE, { bottom: true });
      fbox(out, 'metal', F, u - hw, u + hw, spring - 0.75, spring, -deep, -deep + 0.22, PALE, { bottom: true });
      fbox(out, 'metal', F, u - 0.12, u + 0.12, 0.35, spring - 0.75, -deep, -deep + 0.16, PALE, { bottom: true });
      fbox(out, 'stone', F, u - 0.42, u + 0.42, spring + hw - 0.1, spring + hw + 1.5, 0, 0.3, PALE, { bottom: true });
    }
    if (L > 2) {
      for (const y of [1.45, 2.5, 3.5, 4.3]) fbox(out, 'metal', F, u - hw + 0.42, u + hw - 0.42, y - 0.04, y + 0.04, -deep, -deep + 0.08, PALE, { bottom: true });
      for (const d of [-1.03, -0.57, 0.57, 1.03]) fbox(out, 'metal', F, u + d - 0.035, u + d + 0.035, 0.35, spring - 0.75, -deep, -deep + 0.08, PALE, { bottom: true });
      for (const t of [30, 60, 90, 120, 150]) {
        const a = (t * Math.PI) / 180;
        beam(out, 'metal', F.P(u, spring, -deep + 0.03), F.P(u + Math.cos(a) * (hw - 0.05), spring + Math.sin(a) * (hw - 0.05), -deep + 0.03), 0.08, 0.08, PALE);
      }
    }
  }
  face(from, length, -1.2, spring);
  face(high, length, spring, top);
  if (L > 1) {
    fbox(out, 'stone', F, 0, length, 10.05, 10.3, 0, 0.12, PALE, { bottom: true });
    // Rusticated courses between the arches.
    if (L > 2)
      for (let y = 1.1; y < 9.9; y += 1.1) {
        let u0 = 0.05;
        for (const u of [...arches, Infinity]) {
          const gap = y < spring ? hw + 0.05 : hw + 1.4;
          const u1 = Math.min(length - 0.05, u - gap);
          if (u1 - u0 > 0.8) fbox(out, 'stone', F, u0, u1, y, y + 0.55, 0, 0.055, TONE, { bottom: true });
          u0 = u + gap;
        }
      }
  }
}

const FRONT = outwardRing([[-41.6, -30.1], [41.4, -30.1], [43.7, -27.5], [43.7, -8.4], [41.4, -5.9], [30.2, -5.9], [30.2, -22.9], [-30.2, -22.9], [-30.2, -6.5], [-41.6, -6.5], [-44, -8.7], [-44, -27.5]]);

function stone(out, L) {
  const n = FRONT.length;
  if (L < 1) {
    extrude(out, 'stone', FRONT, -1.2, 13.6, STONE, { topSlot: 'roof', topColor: GREEN });
    const F = wallFace([41.4, -30.1], [-41.6, -30.1]);
    for (let k = 0; k < 11; k++) {
      const u = 41.5 + (k - 5) * 7.35;
      quad4(out, 'glass', F.P(u - 1.7, 0.4, 0.2), F.P(u + 1.7, 0.4, 0.2), F.P(u + 1.7, 7.2, 0.2), F.P(u - 1.7, 7.2, 0.2), DOOR);
    }
  }
  else {
    extrude(out, 'roof', FRONT, 12.2, 12.6, GREEN, { bottom: false });
    for (let i = 0; i < n; i++) {
      const a = FRONT[i],
        b = FRONT[(i + 1) % n],
        F = wallFace(a, b),
        length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const inner = Math.abs(a[0]) < 31 && Math.abs(b[0]) < 31 && a[1] > -23 && b[1] > -23;
      if (inner) {
        quad4(out, 'stone', F.P(0, -1.2, 0), F.P(length, -1.2, 0), F.P(length, 13.4, 0), F.P(0, 13.4, 0), STONE);
        fbox(out, 'stone', F, 0, length, 12.4, 13.4, -0.4, 0, PALE);
        continue;
      }
      const arches = length > 50 ? Array.from({ length: 11 }, (_, k) => length / 2 + (k - 5) * 7.35) : length > 15 ? [length / 2 - 3.9, length / 2 + 3.9] : [];
      arcade(out, L, F, length, arches);
      const lap = 0.35;
      fbox(out, 'stone', F, -lap * 0.6, length + lap * 0.6, 11.4, 11.75, 0, 0.35, COURSE, { bottom: true });
      fbox(out, 'stone', F, -lap, length + lap, 11.75, 12.25, -0.4, 0.75, PALE, { bottom: true });
      if (L < 2) fbox(out, 'stone', F, 0, length, 12.25, 14.1, -0.45, 0.05, STONE);
      else {
        fbox(out, 'stone', F, 0, length, 12.25, 12.75, -0.45, 0.05, STONE);
        fbox(out, 'stone', F, -0.05, length + 0.05, 13.75, 14.1, -0.55, 0.15, PALE, { bottom: true });
        // Two short runs of balusters to every bay, solid stone between them.
        const pitch = arches.length ? 3.675 : length,
          runs = Math.max(1, Math.round((length - 1.2) / pitch)),
          w = Math.min(1.05, length / runs / 3);
        let from = 0;
        for (let k = 0; k < runs; k++) {
          const u = (length * (k + 0.5)) / runs;
          fbox(out, 'stone', F, from, u - w, 12.75, 13.75, -0.4, 0, STONE, { bottom: false });
          from = u + w;
          if (L > 2) for (let q = 0; q < 5; q++) fbox(out, 'stone', F, u - w + ((q + 0.5) * 2 * w) / 5 - 0.11, u - w + ((q + 0.5) * 2 * w) / 5 + 0.11, 12.75, 13.75, -0.32, -0.08, PALE, { bottom: false });
          else fbox(out, 'stone', F, u - w, u + w, 12.75, 13.75, -0.35, -0.2, BASE, { bottom: false });
        }
        fbox(out, 'stone', F, from, length, 12.75, 13.75, -0.4, 0, STONE, { bottom: false });
        if (length > 6) fbox(out, 'stone', F, 0, length, -1.2, 0.35, 0, 0.18, BASE);
      }
    }
    // Plant boxes and strips of skylight on the planted roofs.
    for (const x of [-25, -1, 23]) abox(out, 'roof', [x - 4, 12.6, -28.6], [x + 4, 14.6, -24.6], FLAT, { bottom: false });
    for (const s of [-1, 1]) {
      abox(out, 'metal', [s * 37.4 - 1.2, 12.6, -20], [s * 37.4 + 1.2, 13.3, -10], BAR, { bottom: false });
      if (L > 1) abox(out, 'glass', [s * 37.4 - 1, 13.3, -19.7], [s * 37.4 + 1, 13.42, -10.3], PANES[1], { bottom: false });
    }
  }
}

function palmHouse(out, L) {
  const [x0, x1, z0, z1, c] = [-12, 10.4, -8.3, 21.6, 5.2];
  const at = (y, t) => [y, octagon(x0 + t, x1 - t, z0 + t, z1 - t, c - t * 0.42)];
  const low = [at(L < 1 ? -1.2 : 3.9, 0), ...(L < 2 ? [] : [at(8.6, 0), at(10.4, 0), at(12.2, 0), at(14, 0)]), at(16, 0)];
  shell(out, L, low, { colors: LOWER, pitch: 1.7 });
  if (L > 0) shell(out, L, [at(16, -0.15), at(17.3, -0.15)], { colors: PANES, pitch: 1.7, rib: 0.22 });
  const dome = [[17.3, 0], [18.9, 0.35], [20.3, 1.05], [21.5, 2.05], [22.4, 3.3], [23.1, 4.7], [23.5, 6]].map(([y, t]) => at(y, t));
  shell(out, L, L < 1 ? [at(16, 0), dome[2], dome[4], dome[6]] : L < 3 ? [dome[0], dome[2], dome[4], dome[6]] : dome, { pitch: 1.7, rib: 0.15 });
  const box = [x0 + 6, x1 - 6, z0 + 6, z1 - 6];
  shell(out, L, [[23.4, box4(...box)], [25.4, box4(...box)]], { colors: LOWER, pitch: 1.7, rib: 0.14 });
  if (L > 0) abox(out, 'metal', [box[0] - 0.6, 25.3, box[2] - 0.6], [box[1] + 0.6, 25.55, box[3] + 0.6], BAR);
  hip(out, L, [box[0] - 0.5, box[1] + 0.5, box[2] - 0.5, box[3] + 0.5], L ? 25.55 : 25.4, 28, 5, { along: 'z', pitch: 1.7 });
  if (L > 1) abox(out, 'metal', [-0.87, 27.9, 1.5], [-0.73, 31, 1.64], BAR, { bottom: false });
}

function aisles(out, L) {
  for (const s of [-1, 1]) {
    const [wall, edge] = s < 0 ? [-11.9, -16] : [10.3, 14.3];
    const ring = (t) => (s < 0 ? box4(edge + t, wall, -8.2, 19.6 - t) : box4(wall, edge - t, -8.2, 19.6 - t));
    const levels = [[L < 1 ? -1.2 : 0, 0], [8.4, 0], [10.2, 0.45], [11.6, 1.5], [12.4, 2.9], [12.7, 3.7]].map(([y, t]) => [y, ring(t)]);
    if (L > 0) extrude(out, 'stone', ring(-0.25), -1.2, 1, LODGE, {});
    shell(out, L, L < 3 ? [levels[0], levels[1], levels[3], levels[5]] : levels, { pitch: 2 });
  }
}

function court(out, L) {
  shell(out, L, [[L < 1 ? 6 : 0, box4(-30, 30, -22.8, -6.2)], [13.4, box4(-30, 30, -22.8, -6.2)]], { pitch: 2.4, colors: LOWER, skip: [] });
  if (L > 0) extrude(out, 'stone', box4(-30.1, 30.1, -7, -5.9), -1.2, 2.6, LODGE, {});
  hip(out, L, [-30.1, 30.1, -23, -6], 13.4, 18.6, 6.2, { pitch: 2.4 });
}

function wings(out, L) {
  for (const s of [-1, 1]) {
    const cx = s < 0 ? -35.9 : 34.6,
      hw = 4.4;
    // Gabled glass link between the stone front and the corner pavilion.
    extrude(out, 'stone', box4(cx - hw, cx + hw, -6.2, 17.8), -1.2, 3.4, LODGE, {});
    shell(out, L, [[3.4, box4(cx - hw + 0.1, cx + hw - 0.1, -6, 17.8)], [5.2, box4(cx - hw + 0.1, cx + hw - 0.1, -6, 17.8)]], { pitch: 2.2 });
    hip(out, L, [cx - hw, cx + hw, -6, 18.5], 5.2, 8.2, 0.3, { along: 'z', pitch: 2.2 });
    // Domed corner pavilion with its own lantern.
    const x0 = cx - 4.9,
      x1 = cx + 4.9,
      z0 = 16.6,
      z1 = 26.6,
      at = (y, t) => [y, octagon(x0 + t, x1 - t, z0 + t, z1 - t, 1.6 - t * 0.3)];
    extrude(out, 'stone', box4(x0 - 0.2, x1 + 0.2, z0, z1 + 0.2), -1.2, 3.9, LODGE, {});
    const dome = [[3.9, 0], [5.6, 0], [6.8, 0.3], [7.8, 0.95], [8.6, 1.9], [9.1, 3]].map(([y, t]) => at(y, t));
    shell(out, L, L < 3 ? [dome[0], dome[1], dome[3], dome[5]] : dome, { pitch: 1.4, rib: 0.13 });
    const b = [x0 + 3, x1 - 3, z0 + 3, z1 - 3];
    shell(out, L, [[9, box4(...b)], [10, box4(...b)]], { pitch: 1.3, rib: 0.12, colors: LOWER });
    hip(out, L, [b[0] - 0.4, b[1] + 0.4, b[2] - 0.4, b[3] + 0.4], 10, 11.3, 1.9, { pitch: 1.5, rib: 0.12 });
  }
  // Long glass slope in front of the Palm House, falling to the entrance lodge.
  const [x0, x1] = [-31, 29.7],
    [zt, zb] = [17.2, 26.7],
    [yt, yb] = [8.6, 4.5];
  extrude(out, 'stone', box4(x0, x1, zt, zb), -1.2, 4, LODGE, {});
  const bays = L < 1 ? 1 : L < 2 ? 5 : L < 3 ? 14 : 28;
  for (let i = 0; i < bays; i++) {
    const a = lerp(x0, x1, i / bays),
      b = lerp(x0, x1, (i + 1) / bays);
    quad4(out, 'glass', [a, yb, zb], [b, yb, zb], [b, yt, zt], [a, yt, zt], PANES[(i * 5) % 4]);
    if (L > 0) beam(out, 'metal', [a, yb + 0.03, zb], [a, yt + 0.03, zt], 0.14, 0.14, BAR);
    quad4(out, 'glass', [b, 3.9, zt], [a, 3.9, zt], [a, yt, zt], [b, yt, zt], LOWER[i % 3]);
  }
  quad4(out, 'glass', [x0, 3.9, zb], [x1, 3.9, zb], [x1, yb, zb], [x0, yb, zb], PANES[1]);
  quad4(out, 'glass', [x0, 3.9, zt], [x1, 3.9, zt], [x1, 3.9, zb], [x0, 3.9, zb], PANES[1]);
  quad4(out, 'glass', [x0, 3.9, zt], [x0, 3.9, zb], [x0, yb, zb], [x0, yt, zt], PANES[2]);
  quad4(out, 'glass', [x1, 3.9, zb], [x1, 3.9, zt], [x1, yt, zt], [x1, yb, zb], PANES[2]);
  if (L > 1) for (const t of [0.02, 0.33, 0.66, 0.99]) beam(out, 'metal', [x0, lerp(yb, yt, t) + 0.03, lerp(zb, zt, t)], [x1, lerp(yb, yt, t) + 0.03, lerp(zb, zt, t)], 0.14, 0.14, BAR);
}

function lodge(out, L) {
  const ring = outwardRing([[-28.3, 26.7], [27.3, 26.7], [27.3, 36.4], [17.5, 36.4], [17.5, 37], [-17.5, 37], [-17.5, 36.4], [-28.3, 36.4]]);
  extrude(out, 'stone', ring, -1.2, 4.3, LODGE, { topSlot: 'roof', topColor: FLAT });
  // The outer strip of the lodge's roof is an open trellis over the wall.
  const F = wallFace([-28.3, 36.4], [27.3, 36.4]);
  if (L > 0) {
    fbox(out, 'stone', F, -0.3, 55.9, 4.3, 4.75, -9.5, 0.95, PALE, { bottom: true });
    abox(out, 'roof', [-26.4, 4.75, 28], [25.4, 5.1, 34.6], FLAT, { bottom: false });
    abox(out, 'glass', [-2.6, 5.1, 30], [1.4, 5.9, 33], PANES[1], { bottom: false });
  }
  // Entrance in the middle, two gates and the windows between them.
  const C = wallFace([-17.5, 37], [17.5, 37]);
  for (const [u, w, h, d] of [[17, 4.4, 3, 1], [5, 3, 2.7, 1], [29, 3, 2.7, 1], [11, 3.4, 1.7, 0], [23, 3.4, 1.7, 0]]) {
    const y0 = d ? 0 : 1.1;
    if (L > 0) fbox(out, 'glass', C, u - w / 2, u + w / 2, y0 + 0.05, y0 + h, 0, 0.14, DOOR, { bottom: true });
    if (L < 2) continue;
    fbox(out, 'stone', C, u - w / 2 - 0.4, u + w / 2 + 0.4, y0 + h, y0 + h + 0.4, 0, 0.35, PALE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'stone', C, u + (s * (w + 0.4)) / 2 - 0.2, u + (s * (w + 0.4)) / 2 + 0.2, y0, y0 + h, 0, 0.35, PALE, { bottom: true });
    const m = Math.round(w / 0.9);
    for (let i = 1; i < m; i++) fbox(out, 'metal', C, u - w / 2 + (w * i) / m - 0.05, u - w / 2 + (w * i) / m + 0.05, y0 + 0.05, y0 + h, 0.14, 0.24, BAR, { bottom: true });
  }
  if (L > 1) {
    const step = L > 2 ? 1.1 : 3.3;
    for (let u = 0.4; u < 55.6; u += step) fbox(out, 'metal', F, u, u + 0.16, 4.75, 4.98, -1.6, 1.15, TRELLIS, { bottom: true });
    for (const u of [-0.1, 54.6]) for (let d = -8.6; d < -1.8; d += step) fbox(out, 'metal', F, u - 0.3, u + 1.4, 4.75, 4.98, d, d + 0.16, TRELLIS, { bottom: true });
    for (const y of [1.1, 2.2, 3.3]) for (const [u0, u1] of [[0, 10.6], [45, 55.6]]) fbox(out, 'stone', F, u0, u1, y, y + 0.55, 0, 0.055, PALE, { bottom: true });
  }
  // Walled yards at the two street corners.
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -41 : 27.3,
      x1 = s < 0 ? -28.3 : 39.6,
      edge = s < 0 ? x0 : x1;
    abox(out, 'stone', [x0, -1.2, 35.4], [x1, 3.6, 36], LODGE, { bottom: false });
    abox(out, 'stone', [edge - 0.3, -1.2, 26.7], [edge + 0.3, 3.6, 36], LODGE, { bottom: false });
    if (L > 1) {
      abox(out, 'stone', [x0 - 0.15, 3.6, 35.25], [x1, 3.85, 36.15], PALE);
      abox(out, 'stone', [edge - 0.45, 3.6, 26.8], [edge + 0.45, 3.85, 35.25], PALE);
    }
  }
}

function build(out, L) {
  stone(out, L);
  court(out, L);
  aisles(out, L);
  palmHouse(out, L);
  wings(out, L);
  lodge(out, L);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['glass', 'metal'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['glass', 'metal'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['glass', 'metal'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['glass', 'metal'] });
