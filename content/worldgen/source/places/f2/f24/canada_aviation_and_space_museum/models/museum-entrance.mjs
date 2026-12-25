/**
 * Entrance side of the museum: the open portal at the southwest tip of the hall, the panelled truss
 * band with its row of windows, the lobby with the glass front, the canopy and the open porch.
 * Plan from the mapped outline, heights from two open photographs (plan-controls.json, entranceSide).
 */
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const tone = Object.fromEntries(
  Object.entries({
    panel: 'b4bdc1',
    wall: 'cfd3d1',
    white: 'e2e4e1',
    joint: '7d888d',
    soffit: 'c9ccc9',
    louvre: '8b969a',
    paving: 'a9a89c',
    glass: '7fa3a6',
    lowGlass: '34474d',
    darkGlass: '2f4048',
    skylight: '5f8296',
    mullion: '55666c',
    door: 'd9dcda',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (a, b, t) => a + (b - a) * t;
const xyz = ([x, z], y) => [x, y, z];
const step = ([x, z], [u, v], t) => [x + u * t, z + v * t];
export const heading = ([a, b], [c, d]) => {
  const length = Math.hypot(c - a, d - b);
  return [(c - a) / length, (d - b) / length];
};
/** Frame at a plan point whose +x runs along a wall and whose +z points out of it. */
export const wallFrame = (out, [x, z], [u, v]) => transform(out, -Math.atan2(v, u), [x, 0, z]);
const panel = (out, slot, x1, x2, y1, y2, depth, tint) =>
  face(
    out,
    slot,
    [
      [x1, y1, depth],
      [x2, y1, depth],
      [x2, y2, depth],
      [x1, y2, depth],
    ],
    tint,
  );
/** A flat line on a wall between two points (x, y). */
function joint(out, [x1, y1], [x2, y2], width, depth) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const u = ((y1 - y2) / length) * (width / 2),
    v = ((x2 - x1) / length) * (width / 2);
  face(
    out,
    'paint',
    [
      [x1 - u, y1 - v, depth],
      [x2 - u, y2 - v, depth],
      [x2 + u, y2 + v, depth],
      [x1 + u, y1 + v, depth],
    ],
    tone.joint,
  );
}

/** Plan of the side: the tip, the west leg of the hall and the lobby front. */
export function entrancePlan(controls, mapped) {
  const point = ([x, z]) => {
    const p = mapped.find((q) => Math.hypot(q[0] - x, q[1] - z) < 0.01);
    if (!p) throw Error(`The museum outline has no corner at ${x}, ${z}`);
    return p;
  };
  const tip = [point(controls.tip)[0], controls.airsideZ];
  const westWall = point(controls.westWall);
  const lobby = point(controls.lobbyCorner);
  const west = heading(tip, westWall);
  const front = heading(lobby, point(controls.lobbyEnd));
  return {
    tip,
    westWall,
    west,
    lobby,
    front,
    inward: [front[1], -front[0]],
    westLength: Math.hypot(westWall[0] - tip[0], westWall[1] - tip[1]),
    /** Plan point from metres along the lobby front and metres into the building. */
    at: (a, b) => step(step(lobby, front, a), [front[1], -front[0]], b),
    on: (s) => step(tip, west, s),
  };
}

/** Panelled truss band over the open tip, its corner pier, the soffit and the wall set back behind. */
export function openPortal(out, plan, c, { ground, top, lod }) {
  const { tip, west, on, westLength, westWall } = plan;
  const back = [westWall[0], tip[1]];
  const corner = on(c.chamfer),
    side = [tip[0] + c.chamfer, tip[1]];
  const run = heading(westWall, tip);
  const leaf = wallFrame(out, tip, run);
  const airside = wallFrame(out, tip, [1, 0]);
  const cut = heading(corner, side);
  const cutWidth = Math.hypot(side[0] - corner[0], side[1] - corner[1]);
  const nose = wallFrame(out, corner, cut);
  const foot = Math.min(...[corner, side, on(c.pierWidth)].map(ground)) - 1.5;
  panel(leaf, 'paint', -westLength, -c.pierWidth, c.soffit, top, 0, tone.panel);
  panel(leaf, 'paint', -c.pierWidth, -c.chamfer, foot, top, 0, tone.panel);
  panel(nose, 'paint', 0, cutWidth, foot, top, 0, tone.wall);
  panel(airside, 'paint', c.chamfer, c.pierWidth, foot, top, 0, tone.panel);
  panel(airside, 'paint', c.pierWidth, back[0] - tip[0], c.soffit, top, 0, tone.panel);
  const inner = [tip[0] + c.pierWidth, tip[1]],
    outer = on(c.pierWidth);
  face(
    out,
    'paint',
    [xyz(inner, foot), xyz(outer, foot), xyz(outer, c.soffit), xyz(inner, c.soffit)],
    tone.panel,
  );
  face(
    out,
    'paint',
    [westWall, back, inner, outer].map((p) => xyz(p, c.soffit)),
    tone.soffit,
  );
  // The wall behind the portal runs square to the airfield side.
  const wall = wallFrame(out, westWall, [0, 1]);
  const width = back[1] - westWall[1];
  const base = Math.min(ground(westWall), ground(back)) - 1.5;
  panel(wall, 'concrete', 0, width, base, c.floor, 0, tone.paving);
  panel(wall, 'paint', 0, width, c.floor, c.soffit, 0, tone.wall);
  if (lod === 0) return;
  const [g1, g2] = c.wallGlass;
  panel(wall, 'glass', g1, g2, c.floor + 1.1, c.soffit, 0.05, tone.lowGlass);
  const thin = lod > 1;
  for (let y = c.soffit - c.wallRow; y > c.floor + 0.6; y -= c.wallRow)
    if (thin) joint(wall, [0, y], [width, y], 0.06, 0.08);
  if (thin)
    for (let x = g2 + 0.2; x < width - 0.5; x += c.wallColumn)
      joint(wall, [x, c.floor], [x, c.soffit], 0.06, 0.09);
  // Zigzag joints of the truss, one module a triangle, on both faces of the tip and along the leg.
  const line = thin ? 0.09 : 0.16;
  const { module: m, firstJoint: s0, upperJoint: hi, lowerJoint: lo } = c;
  const length = plan.legLength;
  joint(leaf, [-length, hi], [-c.chamfer, hi], line, 0.035);
  joint(leaf, [-length, lo], [-c.chamfer, lo], line, 0.035);
  for (let s = s0; s + m < length; s += m) {
    joint(leaf, [-Math.max(s, c.chamfer + 0.05), hi], [-(s + m / 2), lo], line, 0.05);
    joint(leaf, [-(s + m / 2), lo], [-(s + m), hi], line, 0.05);
  }
  for (const [frame, sign] of [
    [leaf, -1],
    [airside, 1],
  ]) {
    const [near, far] = [c.chamfer + 0.05, c.pierWidth - 0.05].map((x) => x * sign);
    for (let i = 0, y = lo; y > c.floor + 0.22; i++, y -= c.pierRow) {
      const next = Math.max(c.floor - 0.58, y - c.pierRow);
      if (y < lo) joint(frame, [Math.min(near, far), y], [Math.max(near, far), y], line, 0.035);
      joint(frame, i % 2 ? [near, y] : [far, y], i % 2 ? [far, next] : [near, next], line, 0.05);
    }
  }
  const airEnd = back[0] - tip[0];
  joint(airside, [c.chamfer, hi], [airEnd, hi], line, 0.035);
  joint(airside, [c.chamfer, lo], [airEnd, lo], line, 0.035);
  for (let s = s0; s + m < airEnd + 1; s += m) {
    joint(airside, [Math.max(s, c.chamfer + 0.05), hi], [s + m / 2, lo], line, 0.05);
    joint(airside, [s + m / 2, lo], [Math.min(s + m, airEnd), hi], line, 0.05);
  }
}

/** Glass pyramid on the roof of the hall, seen above the band in the photograph. */
export function roofSkylight(out, { center: [x, z], side, height }, top) {
  const h = side / 2;
  const base = [
    [x - h, z + h],
    [x + h, z + h],
    [x + h, z - h],
    [x - h, z - h],
  ];
  base.forEach((p, i) =>
    triangle(
      out,
      'glass',
      [xyz(p, top - 0.05), xyz(base[(i + 1) % 4], top - 0.05), [x, top + height, z]],
      tone.glass,
    ),
  );
}

/**
 * Row of windows under the band: one module wide above, two below, between inverted panels. Some
 * are closed with louvres. The first and the last are cut by the ends of the wall.
 */
export function legWindows(out, plan, c, lod) {
  const leaf = wallFrame(out, plan.tip, heading(plan.westWall, plan.tip));
  const { module: m, firstJoint: s0, lowerJoint: y1, windowFoot: y0 } = c;
  const at = (n) => -(s0 + m * n);
  const start = -plan.westLength - 0.12;
  let first = 1;
  while (at(first) > start) first += 2;
  const slope = (at(first - 0.5) - start) / (at(first - 0.5) - at(first));
  triangle(
    leaf,
    'glass',
    [
      [at(first) + 0.15, y0, 0.05],
      [start, y0, 0.05],
      [start, mix(y1, y0, Math.max(0, slope)) - 0.2, 0.05],
    ],
    tone.darkGlass,
  );
  const end = -plan.legLength + 0.35;
  for (let n = first; at(n + 0.5) > end + 0.5; n += 2) {
    const closed = c.closedWindows.includes(n);
    const whole = at(n + 2) > end;
    const [a, b, d, e] = [
      whole ? at(n + 2) + 0.15 : end,
      at(n) - 0.15,
      at(n + 0.5) - 0.1,
      whole ? at(n + 1.5) + 0.1 : end,
    ];
    face(
      leaf,
      closed ? 'metal' : 'glass',
      [
        [a, y0, 0.05],
        [b, y0, 0.05],
        [d, y1 - 0.12, 0.05],
        [e, y1 - 0.12, 0.05],
      ],
      closed ? tone.louvre : tone.darkGlass,
    );
    if (lod < 2 || closed) continue;
    for (const t of [1 / 3, 2 / 3]) {
      const y = mix(y0, y1 - 0.12, t);
      joint(leaf, [mix(a, e, t), y], [mix(b, d, t), y], 0.07, 0.09);
    }
    const middle = (at(n) + at(n + 2)) / 2;
    for (const x of whole ? [e, middle, d] : [d])
      joint(leaf, [x, y0], [x, y1 - 0.12], 0.07, 0.1);
  }
}

/** Sloping glass strip below the windows, down to the roof of the porch and the low wing. */
export function legSkylight(out, plan, c, lod) {
  const leaf = wallFrame(out, plan.tip, heading(plan.westWall, plan.tip));
  const { module: m, windowFoot: y0 } = c;
  const s1 = plan.westLength + 0.3,
    s2 = s1 + c.skylightLength;
  const upper = y0 - 0.08,
    lower = c.skylightFoot,
    deep = c.skylightDepth;
  face(
    leaf,
    'glass',
    [
      [-s2, lower, deep],
      [-s1, lower, deep],
      [-s1, upper, 0.02],
      [-s2, upper, 0.02],
    ],
    tone.skylight,
  );
  for (const [s, order] of [
    [s1, 1],
    [s2, -1],
  ]) {
    const p = [
      [-s, c.lowRoof - 0.2, deep],
      [-s, c.lowRoof - 0.2, 0],
      [-s, upper, 0],
      [-s, lower, deep],
    ];
    face(leaf, 'paint', order > 0 ? p : p.toReversed(), tone.wall);
  }
  panel(leaf, 'paint', -s2, -s1, c.lowRoof - 0.2, lower, deep, tone.wall);
  if (lod > 1)
    for (let s = s1 + m / 2; s < s2 - 0.5; s += m / 2)
      face(
        leaf,
        'paint',
        [
          [-s - 0.05, lower + 0.03, deep + 0.03],
          [-s + 0.05, lower + 0.03, deep + 0.03],
          [-s + 0.05, upper, 0.08],
          [-s - 0.05, upper, 0.08],
        ],
        tone.joint,
      );
}

/** The lobby of 2010: glass front with five fins, dark clerestory and a broad flat roof. */
export function lobby(out, plan, c, { ground, lod }) {
  const { at, front } = plan;
  const l = c.lobby;
  const frame = wallFrame(out, plan.lobby, front);
  const f = c.floor;
  const corners = [
    [0, 0],
    [l.width, 0],
    [l.width, l.depth],
    [l.backStart, l.depth],
  ];
  const foot = Math.min(...corners.map(([a, b]) => ground(at(a, b)))) - 1.5;
  for (let i = 0; i < 4; i++) {
    const p = at(...corners[i]),
      q = at(...corners[(i + 1) % 4]);
    face(out, 'concrete', [xyz(p, foot), xyz(q, foot), xyz(q, f), xyz(p, f)], tone.paving);
    const band = (slot, y1, y2, tint) =>
      face(out, slot, [xyz(p, y1), xyz(q, y1), xyz(q, y2), xyz(p, y2)], tint);
    if (i === 0) {
      band('glass', f, l.fins.at(-1), tone.lowGlass);
      band('glass', l.fins.at(-1), l.beamTop - l.beam, tone.glass);
    } else band('paint', f, l.beamTop - l.beam, tone.wall);
    band('paint', l.beamTop - l.beam, l.beamTop, tone.white);
    band('glass', l.beamTop, l.roofTop - l.roof, tone.darkGlass);
  }
  // The left edge of the roof runs with the theater wall behind it, not square to the front.
  const rear = l.depth + 1.2,
    ahead = l.overhang + 0.3;
  const [u, v] = [front[0], plan.inward[0]];
  const slab = [
    [-l.overhang, -ahead],
    [l.width + l.overhang, -ahead],
    [l.width + l.overhang, rear],
    [-l.overhang + ((rear + ahead) * u) / v, rear],
  ].map(([a, b]) => at(a, b));
  const [y1, y2] = [l.roofTop - l.roof, l.roofTop];
  slab.forEach((p, i) => {
    const q = slab[(i + 1) % 4];
    face(out, 'paint', [xyz(p, y1), xyz(q, y1), xyz(q, y2), xyz(p, y2)], tone.white);
  });
  face(
    out,
    'roof',
    slab.map((p) => xyz(p, y2)),
    tone.white,
  );
  face(out, 'paint', slab.map((p) => xyz(p, y1)).toReversed(), tone.soffit);
  box(
    frame,
    'paint',
    [-0.35, l.beamTop - l.beam, -0.3],
    [l.width + 0.35, l.beamTop + 0.04, 0.42],
    tone.white,
  );
  for (const x of [-0.12, l.width - 0.4])
    box(frame, 'paint', [x, foot, -0.3], [x + 0.52, l.beamTop - l.beam, 0.3], tone.white);
  if (lod === 0) return;
  for (const y of l.fins)
    box(frame, 'paint', [-0.5, y - 0.05, -0.1], [l.width + 0.5, y + 0.05, 0.62], tone.white);
  const panes = lod === 1 ? 7 : l.panes;
  for (let i = 1; i < panes; i++) {
    const x = mix(0.4, l.width - 0.4, i / panes);
    panel(frame, 'paint', x - 0.045, x + 0.045, f, l.beamTop - l.beam, 0.05, tone.mullion);
  }
  if (lod < 2) return;
  for (let i = 1; i < 6; i++) {
    const x = (l.width * i) / 6;
    box(
      frame,
      'paint',
      [x - 0.07, l.beamTop, 0.02],
      [x + 0.07, l.roofTop - l.roof, 0.12],
      tone.white,
    );
  }
}

/** Low glazed vestibule with its canopy, and the open porch on two pillars beside it. */
export function canopyAndPorch(out, plan, c, { ground, lod }) {
  const { at, front } = plan;
  const f = c.floor;
  const frame = wallFrame(out, plan.lobby, front);
  const v = c.vestibule,
    p = c.porch;
  const foot = Math.min(ground(at(v.from, -v.canopyDepth)), ground(at(p.to, -p.depth))) - 1.5;
  box(frame, 'concrete', [v.from, foot, -0.2], [p.from + 0.1, f + 0.02, v.depth], tone.paving);
  box(
    frame,
    'glass',
    [v.from, f + 0.02, -0.2],
    [p.from + 0.1, v.canopyFoot, v.depth],
    tone.lowGlass,
  );
  box(
    frame,
    'paint',
    [v.canopyFrom, v.canopyFoot, -0.2],
    [p.from + 0.05, v.canopyTop, v.canopyDepth],
    tone.white,
  );
  box(frame, 'concrete', [p.from, foot, p.back], [p.to - 0.6, f, p.depth], tone.paving);
  box(frame, 'paint', [p.from, p.soffit, -p.reach], [p.to + 0.4, p.top, p.depth], tone.wall);
  for (const [z1, z2] of p.pillars)
    box(frame, 'paint', [p.from, f, z1], [p.from + 0.65, p.soffit, z2], tone.wall);
  box(frame, 'paint', [p.to - 0.6, foot, p.back - 0.2], [p.to + 0.35, p.soffit, p.depth], tone.wall);
  panel(frame, 'glass', p.from + 0.16, p.to - 0.6, f, p.soffit, p.back + 0.06, tone.lowGlass);
  if (lod === 0) return;
  // The long side of the porch block behind the second pillar is glass above the canopy.
  const side = wallFrame(out, at(p.from + 0.14, 0), plan.inward.map((n) => -n));
  panel(side, 'glass', -2.9, p.back - 0.1, f, p.soffit, 0.06, tone.lowGlass);
  if (lod < 2) return;
  for (const [x1, x2] of v.doors) {
    box(frame, 'paint', [x1, f + 0.02, v.depth], [x2, f + 2.62, v.depth + 0.04], tone.door);
    const half = (x1 + x2) / 2;
    for (const [a, b] of [
      [x1 + 0.12, half - 0.08],
      [half + 0.08, x2 - 0.12],
    ])
      panel(frame, 'glass', a, b, f + 0.32, f + 2.1, v.depth + 0.08, tone.lowGlass);
    panel(frame, 'glass', x1 + 0.12, x2 - 0.12, f + 2.26, f + 2.54, v.depth + 0.08, tone.lowGlass);
  }
  box(
    frame,
    'paint',
    [v.from - 0.05, f + 0.02, v.depth - 0.1],
    [v.from + 0.13, v.canopyFoot, v.depth + 0.08],
    tone.white,
  );
  for (const y of [f + 1.4, f + 2.9])
    panel(
      frame,
      'paint',
      p.from + 0.16,
      p.to - 0.6,
      y - 0.04,
      y + 0.04,
      p.back + 0.1,
      tone.mullion,
    );
  for (let x = p.from + 2.1; x < p.to - 1; x += 1.75)
    panel(frame, 'paint', x - 0.04, x + 0.04, f, p.soffit, p.back + 0.1, tone.mullion);
  for (const x of [p.from + 2.2, p.from + 4.4, p.from + 6.6])
    joint(frame, [x, p.soffit], [x, p.top], 0.05, p.depth + 0.03);
  for (const y of [p.soffit + 1, p.soffit + 2])
    joint(frame, [p.from, y], [p.to + 0.4, y], 0.05, p.depth + 0.03);
}
