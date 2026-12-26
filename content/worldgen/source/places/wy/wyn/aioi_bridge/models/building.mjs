/**
 * Aioi Bridge, Hiroshima (the bridge of 1983, on the site and in the T shape of the one of 1932): a road and tram
 * bridge over the Ota river just above the island of the Peace Memorial Park, with a second, narrower bridge that
 * leaves its downstream side at a right angle for the tip of the island. White steel girders, deeper over the piers,
 * carry a deck with granite balustrades that step out round each pier, lantern lamps and the poles of the tram.
 *
 * Frame: origin in the middle of the main bridge, +X along the road to the east bank (the side of the Atomic Bomb Dome),
 * +Z downstream to the island; Y = 0 is mean sea level. Spans of the main bridge as published, 32.6, 33.65, 28.65 and
 * 26.95 m from the west; the branch leaves over the second pier. Road heights are those of the government's laser survey.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, mirrored, plate, post, sheet, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.85 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const WHITE = rgb('dfe3e4'),
  PLATE = rgb('c9cecf'),
  SHADE = rgb('8b9091'),
  UNDER = rgb('6d706f'),
  PIER = rgb('b9b4a7'),
  GRANITE = rgb('cfc7b5'),
  GRANITE_DARK = rgb('a59d8c'),
  EDGE = rgb('8d8a82'),
  ASPHALT = rgb('56585a'),
  PAVING = rgb('b9b6ae'),
  TRACK = rgb('9a8672'),
  RAIL = rgb('5e5a56'),
  LINE = rgb('ecebe5'),
  IRON = rgb('3d3230'),
  GLASS = rgb('e6e4d8'),
  HEDGE = rgb('4c5f38');

const END = 61.7,
  PIERS = [-28.3, 5.35, 34],
  HALF = 20.5,
  KERB = 14;
/** Top of the road. */
const road = through([[-END, 6.1], [-30, 6.35], [5, 6.5], [35, 6.4], [END, 6.2]]);
/** The branch: middle line, half width and road height by the distance downstream. */
const BACK = 2.3; // the deck goes on over the abutments
const TIP = 73.6,
  NOTCH = 46.8; // its pier
const branchX = (z) => 6.45 + (z - HALF) * 0.0537;
const branchHalf = (z) => 6.5 - (0.8 * (z - HALF)) / (TIP - HALF);
const branchRoad = (z) => 6.45 - (0.15 * (z - HALF)) / (TIP - HALF);

/** Depth of the main girders under the road: they grow from the banks to the first pier and stay deep between the piers. */
const depth = (x) => {
  const near = Math.min(...PIERS.map((p) => Math.abs(x - p)));
  if (x < PIERS[0]) return 1.85 + 0.75 * Math.pow((x + END) / (PIERS[0] + END), 2);
  if (x > PIERS[2]) return 1.85 + 0.75 * Math.pow((END - x) / (END - PIERS[2]), 2);
  return 2.3 + 0.3 * Math.pow(Math.max(0, 1 - near / 9), 2);
};
const ARM = 2.35, // the same for the branch, of one depth
  FACE = 0.5; // the girders stand this far behind the edge of the deck

const line = (points) => (out, key, y0, y1, color) => {
  for (let i = 1; i < points.length; i++) sheet(out, key, [[points[i - 1][0], y0(points[i - 1]), points[i - 1][1]], [points[i][0], y0(points[i]), points[i][1]], [points[i][0], y1(points[i]), points[i][1]], [points[i - 1][0], y1(points[i - 1]), points[i - 1][1]]], color);
};

/** The balustrades' courses in plan, each with the height of the road beside it. */
function courses() {
  const bulge = (p, s) => [[p - 2.6, s * HALF], [p - 2.1, s * (HALF + 0.6)], [p + 2.1, s * (HALF + 0.6)], [p + 2.6, s * HALF]];
  const main = ([x]) => road(x),
    side = ([, z]) => branchRoad(z);
  const mouth = branchHalf(HALF),
    W = branchX(HALF);
  const arm = (q) => {
    const at = (z, d = 0) => [branchX(z) + q * (branchHalf(z) + d), z];
    return [[W + q * (mouth + 2), HALF], at(HALF + 2), at(NOTCH - 2.4), at(NOTCH - 2, 0.55), at(NOTCH + 2, 0.55), at(NOTCH + 2.4), at(TIP)];
  };
  return [
    { points: [[-END, -HALF], ...PIERS.flatMap((p) => bulge(p, -1)), [END, -HALF]], y: main },
    { points: [[-END, HALF], ...bulge(PIERS[0], 1), [W - mouth - 2, HALF]], y: main },
    { points: [[W + mouth + 2, HALF], ...bulge(PIERS[2], 1), [END, HALF]], y: main },
    { points: arm(-1), y: side },
    { points: arm(1), y: side },
  ];
}

/** Stations of the main deck, shared with the strips and lines that lie on it. */
const along = (detail) => (detail === 0 ? [-END - BACK, 0, END + BACK] : stations([-END - BACK, ...PIERS, END + BACK], [0, 30, 12, 6][detail]));

function deck(out, detail) {
  const xs = along(detail);
  const top = ['road', ASPHALT],
    walk = ['road', PAVING],
    side = ['concrete', GRANITE_DARK],
    under = ['steel', UNDER];
  {
    const half = [[-0.45, HALF], [0.15, HALF], [0.15, KERB + 0.15], [0, KERB]];
    sweep(out, xs, (x) => mirrored(half).map(([y, u]) => [x, road(x) + y, u]), [side, walk, side, top, side, walk, side, under]);
    for (const s of [-1, 1]) face(out, 'concrete', [[s * (END + BACK), 5.2, -HALF], [s * (END + BACK), 5.2, HALF], [s * (END + BACK), road(s * END), HALF], [s * (END + BACK), road(s * END), -HALF]], [s, 0, 0], GRANITE_DARK);
  }
  // The branch, let into the southern footway.
  const zs = detail === 0 ? [HALF, TIP + BACK] : stations([HALF, NOTCH, TIP + BACK], [0, 60, 20, 9][detail]);
  const from = KERB + 0.15;
  const cross = (z, half) => mirrored(half(z)).map(([y, u]) => [branchX(z) - u, branchRoad(z) + y, z]);
  const lane = 3.4;
  sweep(out, zs, (z) => cross(z, (q) => [[-0.45, branchHalf(q)], [0.15, branchHalf(q)], [0.15, lane + 0.12], [0, lane]]), [side, walk, side, top, side, walk, side, under]);
  // The mouth of the branch through the footway.
  fan(out, 'road', [[branchX(HALF) - 5.2, road(5) + 0.17, from], [branchX(HALF) - lane, branchRoad(HALF) + 0.17, HALF], [branchX(HALF) + lane, branchRoad(HALF) + 0.17, HALF], [branchX(HALF) + 5.2, road(5) + 0.17, from]], ASPHALT);
  face(out, 'concrete', [[branchX(TIP) - branchHalf(TIP), 5, TIP + BACK], [branchX(TIP) + branchHalf(TIP), 5, TIP + BACK], [branchX(TIP) + branchHalf(TIP), branchRoad(TIP + BACK), TIP + BACK], [branchX(TIP) - branchHalf(TIP), branchRoad(TIP + BACK), TIP + BACK]], [0, 0, 1], GRANITE_DARK);
  if (detail === 0) return;
  // Bays of the footway round the piers.
  for (const { points, y } of courses())
    for (let i = 0; i + 3 < points.length; i++) {
      const [a, b, c, d] = points.slice(i, i + 4),
        big = Math.abs(b[0] - a[0]) < 0.7 && Math.abs(b[1] - a[1]) < 0.7 && Math.abs(c[0] - d[0]) < 0.7 && Math.abs(c[1] - d[1]) < 0.7;
      if (!big) continue;
      const ring = (h) => [a, b, c, d].map((p) => [p[0], y(p) + h, p[1]]);
      solid(out, 'concrete', [ring(-0.45), ring(0.15)], GRANITE_DARK, { bottom: true });
    }
}

function balustrades(out, detail) {
  for (const { points, y } of courses()) {
    if (detail < 2) {
      if (detail === 1) line(points)(out, 'granite', (p) => y(p) - 0.45, (p) => y(p) + 1.25, GRANITE);
      else line([points[0], points.at(-1)])(out, 'granite', (p) => y(p) - 0.5, (p) => y(p) + 1.25, GRANITE);
      continue;
    }
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        at = (t, h) => [a[0] + (b[0] - a[0]) * t, y([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) + h, a[1] + (b[1] - a[1]) * t];
      const bays = Math.max(1, Math.round(l / 2.65)),
        [px, pz] = l < 1.5 ? [0.17, 0.17] : Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0.28, 0.17] : [0.17, 0.28];
      beam(out, 'granite', at(0, 0.24), at(1, 0.24), 0.34, 0.2, GRANITE_DARK);
      beam(out, 'granite', at(0, 1.19), at(1, 1.19), 0.36, 0.17, GRANITE);
      for (let k = 0; k < bays; k++) {
        const p = at(k / bays, 0);
        abox(out, 'granite', [p[0] - px, p[1] + 0.12, p[2] - pz], [p[0] + px, p[1] + 1.3, p[2] + pz], GRANITE);
        if (l < 1.5) continue;
        // Five broad flat balusters between two posts.
        const pitch = l / bays,
          gap = (pitch - 0.56 - 5 * 0.26) / 6;
        for (let m = 0; m < 5; m++) {
          const t = (k + (0.28 + gap + m * (0.26 + gap) + 0.13) / pitch) / bays,
            [p0, p1] = [at(t, 0.34), at(t, 1.11)],
            [hx, hz] = px > pz ? [0.13, 0.08] : [0.08, 0.13];
          solid(out, 'granite', [plate(p0[0], p0[1], p0[2], hx, hz), plate(p1[0], p1[1], p1[2], hx, hz)], GRANITE, { top: false });
        }
      }
    }
    // Pillars with a stone ball where a course ends.
    for (const p of [points[0], points.at(-1)]) {
      const h = y(p);
      abox(out, 'granite', [p[0] - 0.5, h - 0.45, p[1] - 0.5], [p[0] + 0.5, h + 1.7, p[1] + 0.5], GRANITE);
      abox(out, 'granite', [p[0] - 0.58, h + 1.6, p[1] - 0.58], [p[0] + 0.58, h + 1.78, p[1] + 0.58], GRANITE);
      const n = detail === 3 ? 7 : 4,
        r = 0.4;
      lathe(out, 'granite', [p[0], p[1]], Array.from({ length: n + 1 }, (_, k) => [h + 1.75 + r - r * Math.cos((Math.PI * k) / n), Math.max(0.02, r * Math.sin((Math.PI * k) / n)), Math.max(0.02, r * Math.sin((Math.PI * k) / n))]), detail === 3 ? 12 : 6, GRANITE);
    }
  }
}

function girders(out, detail) {
  const xs = detail === 0 ? [-END, PIERS[0], PIERS[1], PIERS[2], END] : stations([-END, ...PIERS, END], [0, 9, 5, 2.4][detail]);
  const E = HALF - FACE;
  const inner = [[], [], [-9, 0, 9], [-15, -10.5, -6, -1.8, 1.8, 6, 10.5, 15]][detail];
  // A closed white body to the middle levels; plate girders of their own close to.
  const outer = detail < 2 ? [[-E, E]] : [[-E, -E + 0.5], [E - 0.5, E]];
  const web = (u0, u1, color) => {
    const look = ['steel', color];
    sweep(out, xs, (x) => [[x, road(x) - depth(x), u0], [x, road(x) - 0.4, u0], [x, road(x) - 0.4, u1], [x, road(x) - depth(x), u1]], [look, null, look, ['steel', SHADE]]);
  };
  for (const [a, b] of outer) web(a, b, WHITE);
  for (const u of inner) web(u - 0.22, u + 0.22, SHADE);
  // Under the edge of the deck: a pale coping, and the white upper flange below the concrete.
  if (detail > 1) {
    const trim = (at) => {
      for (const [y, h, w, key, color] of [[0.08, 0.17, 0.12, 'concrete', PAVING], [-0.4, 0.22, 0.1, 'steel', WHITE]]) for (let i = 1; i < at.length; i++) beam(out, key, [at[i - 1][0], at[i - 1][1] + y, at[i - 1][2]], [at[i][0], at[i][1] + y, at[i][2]], w, h, color);
    };
    const mouth = branchHalf(HALF);
    trim([-END, ...PIERS, END].map((x) => [x, road(x), -HALF]));
    trim([-END, PIERS[0], branchX(HALF) - mouth].map((x) => [x, road(x), HALF]));
    trim([branchX(HALF) + mouth, PIERS[2], END].map((x) => [x, road(x), HALF]));
    for (const q of [-1, 1]) trim([HALF, NOTCH, TIP].map((z) => [branchX(z) + q * branchHalf(z), branchRoad(z), z]));
  }
  if (detail === 3)
    for (const s of [-1, 1]) {
      // Bottom flanges, stiffeners over the piers and the splices of the plates.
      for (let i = 1; i < xs.length; i++) beam(out, 'steel', [xs[i - 1], road(xs[i - 1]) - depth(xs[i - 1]) + 0.03, s * (E - 0.2)], [xs[i], road(xs[i]) - depth(xs[i]) + 0.03, s * (E - 0.2)], 0.72, 0.06, WHITE);
      for (const p of PIERS) beam(out, 'steel', [p, road(p) - depth(p), s * (E + 0.06)], [p, road(p) - 0.45, s * (E + 0.06)], 0.24, 0.16, WHITE, { sides: 4 });
      for (let x = -END + 9; x < END; x += 9.6) sheet(out, 'steel', [[x, road(x) - depth(x) + 0.07, s * (E + 0.03)], [x + 0.35, road(x) - depth(x) + 0.07, s * (E + 0.03)], [x + 0.35, road(x) - 0.46, s * (E + 0.03)], [x, road(x) - 0.46, s * (E + 0.03)]], PLATE);
    }
  // The branch: plain girders of one depth.
  const zs = detail === 0 ? [HALF, TIP] : stations([E + 0.1, NOTCH, TIP], [0, 60, 14, 9][detail]);
  const arm = (f, color) => {
    const look = ['steel', color];
    sweep(out, zs, (z) => {
      const [u0, u1] = f(z);
      const at = (u, h) => [branchX(z) - u, branchRoad(z) + h, z];
      return [at(u0, -ARM), at(u0, -0.4), at(u1, -0.4), at(u1, -ARM)];
    }, [look, null, look, ['steel', SHADE]]);
  };
  const edge = (z) => branchHalf(z) - FACE;
  if (detail < 2) arm((z) => [-edge(z), edge(z)], WHITE);
  else {
    arm((z) => [-edge(z), -edge(z) + 0.4], WHITE);
    arm((z) => [edge(z) - 0.4, edge(z)], WHITE);
    for (const u of detail === 3 ? [-2.6, 0, 2.6] : [0]) arm(() => [u - 0.2, u + 0.2], SHADE);
  }
}

/** A wall pier with round ends and low openings between its feet. */
function wall(out, [cx, cz], along, half, top, holes, detail) {
  const T = 1.15,
    n = [1, 2, 4, 8][detail],
    foot = -6;
  const at = (u, v, y) => (along === 'z' ? [cx + v, y, cz + u] : [cx + u, y, cz + v]);
  if (detail === 0) return solid(out, 'concrete', [plate(cx, foot, cz, along === 'z' ? T : half, along === 'z' ? half : T), plate(cx, top, cz, along === 'z' ? T : half, along === 'z' ? half : T)], PIER, { top: false });
  const flat = half - T;
  const outward3 = (points, u, v) => face(out, 'concrete', points, along === 'z' ? [v, 0, u] : [u, 0, v], PIER);
  for (const s of [-1, 1])
    for (let k = 0; k < n; k++) {
      const a = (-Math.PI / 2) + (Math.PI * k) / n,
        b = (-Math.PI / 2) + (Math.PI * (k + 1)) / n,
        p = (w, y) => at(s * (flat + T * Math.cos(w)), T * Math.sin(w), y),
        m = (a + b) / 2;
      outward3([p(a, foot), p(b, foot), p(b, top), p(a, top)], s * Math.cos(m), Math.sin(m));
      face(out, 'concrete', [at(s * flat, 0, top), p(a, top), p(b, top)], [0, 1, 0], PIER);
    }
  face(out, 'concrete', [at(-flat, -T, top), at(flat, -T, top), at(flat, T, top), at(-flat, T, top)], [0, 1, 0], PIER);
  const marks = [-flat, ...holes.flatMap(([c, w]) => [c - w, c + w]), flat];
  for (const v of [-1, 1]) for (let i = 0; i < marks.length; i += 2) outward3([at(marks[i], v * T, foot), at(marks[i + 1], v * T, foot), at(marks[i + 1], v * T, top), at(marks[i], v * T, top)], 0, v);
  for (const [c, w, h] of holes) {
    const shape = [[c - w, foot], [c - w, h - 1], [c - w + 1, h], [c + w - 1, h], [c + w, h - 1], [c + w, foot]];
    for (const v of [-1, 1]) {
      outward3([at(c - w, v * T, h - 1), at(c - w + 1, v * T, h), at(c - w + 1, v * T, top), at(c - w, v * T, top)], 0, v);
      outward3([at(c - w + 1, v * T, h), at(c + w - 1, v * T, h), at(c + w - 1, v * T, top), at(c - w + 1, v * T, top)], 0, v);
      outward3([at(c + w - 1, v * T, h), at(c + w, v * T, h - 1), at(c + w, v * T, top), at(c + w - 1, v * T, top)], 0, v);
    }
    for (let i = 1; i < shape.length; i++) {
      const [p, q] = [shape[i - 1], shape[i]],
        m = at(c, 0, h - 2),
        a = at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2);
      face(out, 'concrete', [at(p[0], -T, p[1]), at(p[0], T, p[1]), at(q[0], T, q[1]), at(q[0], -T, q[1])], m.map((e, k) => e - a[k]), EDGE);
    }
  }
}

function piers(out, detail) {
  for (const p of PIERS) wall(out, [p, 0], 'z', HALF, road(p) - depth(p) - (detail > 1 ? 0.14 : 0), detail < 2 ? [] : [[-13.2, 2.2, 1.6], [-6, 2.2, 1.6], [6, 2.2, 1.6], [13.2, 2.2, 1.6]], detail);
  wall(out, [branchX(NOTCH), NOTCH], 'x', branchHalf(NOTCH), branchRoad(NOTCH) - ARM - (detail > 1 ? 0.14 : 0), [], detail);
  // Abutments of stone, with the bearings' shelf.
  for (const s of [-1, 1]) {
    const x = s * (END + 0.9);
    solid(out, 'granite', [plate(x, -6, 0, 1.4, HALF), plate(x, road(s * END) - 0.47, 0, 1.4, HALF)], GRANITE_DARK);
  }
  solid(out, 'granite', [plate(branchX(TIP), -5, TIP + 0.7, branchHalf(TIP), 1.6), plate(branchX(TIP), branchRoad(TIP) - 0.47, TIP + 0.7, branchHalf(TIP), 1.6)], GRANITE_DARK);
}

/** Lines, tram tracks, hedges, lanterns and the poles of the overhead wire. */
function street(out, detail) {
  const xs = along(detail);
  const strip = (key, u0, u1, y, color) => {
    for (let i = 1; i < xs.length; i++) fan(out, key, [[xs[i - 1], road(xs[i - 1]) + y, u1], [xs[i], road(xs[i]) + y, u1], [xs[i], road(xs[i]) + y, u0], [xs[i - 1], road(xs[i - 1]) + y, u0]], color);
  };
  strip('road', -3.2, 3.2, 0.02, TRACK);
  if (detail < 2) return;
  for (const c of [-1.75, 1.75]) for (const g of [-0.74, 0.74]) strip('paint', c + g - 0.05, c + g + 0.05, 0.045, RAIL);
  const w = detail === 3 ? 0.08 : 0.12;
  for (const u of [-13.4, -3.55, 3.55, 13.4]) strip('paint', u - w, u + w, 0.03, LINE);
  for (const u of [-10.1, -6.8, 6.8, 10.1]) for (let x = -END + 2; x < END - 5; x += 10) if (!(u > 0 && x > -4 && x < 12)) fan(out, 'paint', [[x, road(x) + 0.03, u + w], [x + 5, road(x + 5) + 0.03, u + w], [x + 5, road(x + 5) + 0.03, u - w], [x, road(x) + 0.03, u - w]], LINE);
  // The crossing over the mouth of the branch.
  for (let x = 2.4; x < 10.4; x += 0.95) fan(out, 'paint', [[x, 6.71, 19.7], [x + 0.45, 6.71, 19.7], [x + 0.45, 6.71, 16.6], [x, 6.71, 16.6]], LINE);
  const lantern = (x, z, y, turn) => {
    const n = detail === 3 ? 8 : 4;
    post(out, 'steel', [x, z], y, y + 0.9, 0.17, n, IRON, { r1: 0.12 });
    post(out, 'steel', [x, z], y + 0.9, y + 7.1, 0.09, n, IRON, { r1: 0.06, top: true });
    const [dx, dz] = turn ? [0, 1] : [1, 0];
    beam(out, 'steel', [x - dx * 0.85, y + 6.3, z - dz * 0.85], [x + dx * 0.85, y + 6.3, z + dz * 0.85], 0.08, 0.1, IRON, { ends: true });
    for (const s of [-0.85, 0.85]) {
      const [p, q] = [x + dx * s, z + dz * s];
      solid(out, 'paint', [plate(p, y + 6.4, q, 0.13, 0.13), plate(p, y + 6.95, q, 0.25, 0.25)], GLASS, { bottom: true });
      solid(out, 'steel', [plate(p, y + 6.95, q, 0.32, 0.32), plate(p, y + 7.2, q, 0.06, 0.06)], IRON, { bottom: true });
    }
  };
  for (const s of [-1, 1]) for (const x of [-57.4, -30.4, -3.9, 23.6, 50.7]) lantern(x, s * 14.35, road(x) + 0.12, false);
  for (const [x, z] of [[branchX(NOTCH) - 5.4, NOTCH], [branchX(NOTCH) + 5.4, NOTCH]]) lantern(x, z, branchRoad(NOTCH) + 0.12, true);
  // Centre poles of the tram on a low granite kerb.
  for (const x of [-44, -17, 14, 41]) {
    const y = road(x);
    abox(out, 'granite', [x - 0.9, y, -0.24], [x + 0.9, y + 0.32, 0.24], GRANITE_DARK);
    beam(out, 'steel', [x, y + 0.3, 0], [x, y + 6.6, 0], 0.2, 0.2, IRON, { ends: true });
    beam(out, 'steel', [x, y + 6.15, -1.6], [x, y + 6.15, 1.6], 0.14, 0.16, IRON, { ends: true });
  }
  // Clipped bushes between road and footway.
  for (const s of [-1, 1]) for (const [x0, x1] of s < 0 ? [[-54, -33], [-28, -6], [-1.5, 21], [26, 48]] : [[-54, -33], [-28, -7], [26, 48]]) for (const x of steps(x0, x1, 4.4).slice(0, -1)) solid(out, 'road', [plate(x + 2, road(x) + 0.1, s * 14.75, 1.2, 0.35), plate(x + 2, road(x) + 0.55, s * 14.75, 1.25, 0.42), plate(x + 2, road(x) + 0.8, s * 14.75, 0.9, 0.22)], HEDGE);
}

function build(out, detail) {
  girders(out, detail);
  deck(out, detail);
  piers(out, detail);
  balustrades(out, detail);
  street(out, detail);
}
/** For the placement record and its checks. */
export const frame = { END, HALF, TIP, road, branchX, branchHalf, branchRoad };
export const parts = { girders, deck, piers, balustrades, street };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'steel', 'granite', 'road', 'paint'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
