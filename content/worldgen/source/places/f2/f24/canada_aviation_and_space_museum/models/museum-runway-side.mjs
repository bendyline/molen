/**
 * Side toward the runway: the northeast leg of the hall with its open tip, the row of windows, the
 * leaning two-storey office strip and the service hangars; and the plain wall with the hangar door.
 * Plan from the mapped outline, the rest from open photographs (plan-controls.json, runwaySide).
 */
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const tone = Object.fromEntries(
  Object.entries({
    panel: 'b4bdc1',
    band: 'c3cbd2',
    strip: 'bcc5ca',
    roof: 'c6cccb',
    joint: '7d888d',
    base: '9a9d97',
    glass: '34474d',
    mullion: 'c9cfd0',
    door: '9aa5ab',
    dark: '3a4247',
    white: 'd9dddb',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (a, b, t) => a + (b - a) * t;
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

/** The same builder seen in a mirror that stands at right angles to the long wall. */
export function mirrored(out, center) {
  const point = ([x, y, z]) => [2 * center - x, y, z];
  return {
    addQuad(slot, _ref, p, _n, _uv, color) {
      face(out, slot, p.map(point).toReversed(), color);
    },
    addTriangle(slot, _ref, p, _n, _uv, color) {
      triangle(out, slot, p.map(point).toReversed(), color);
    },
  };
}

/** Panel joints of the leg below the windows, between the open tip and the office strip. */
export function runwayWall(out, c, lod) {
  const { from, to, foot, bandTop, bandFoot, row, column } = c.wall;
  panel(out, 'paint', from, to, bandFoot, bandTop, 0.07, tone.band);
  if (lod < 2) return;
  for (let y = bandFoot - 0.25; y > foot; y -= row)
    panel(out, 'paint', from, to, y - 0.03, y + 0.03, 0.05, tone.joint);
  for (let x = from + column / 2; x < to; x += column)
    panel(out, 'paint', x - 0.03, x + 0.03, foot, bandFoot, 0.09, tone.joint);
}

/** Two storeys of offices with leaning walls and two rows of windows, lower at the tip end. */
export function officeStrip(out, c, { ground, apex }, lod) {
  const s = c.strip;
  const { lean: k, lowRoof: yl, roof: yt, datum: y0 } = s;
  const width = (x) => mix(s.width[0], s.width[1], (x - s.from) / (s.to - s.from));
  const front = (x, y, d = 0) => [x, y, width(x) - k * (y - y0) + d];
  const wall = (x, y) => [x, y, 0];
  const a = (y) => s.from + k * (y - y0),
    b = (y) => s.to - k * (y - y0),
    m = (y) => s.step + k * (y - yl);
  const foot = Math.min(ground(s.from, width(s.from)), ground(s.to, width(s.to)), ground(s.from, 0)) - 1.5;
  const quad = (points, tint, slot = 'paint') => face(out, slot, points, tint);
  // Upright base down into the ground.
  const below = (x) => [x, foot, width(x)];
  quad([below(s.from), below(s.to), front(s.to, y0), front(s.from, y0)], tone.base, 'concrete');
  quad([[s.from, foot, 0], [s.from, foot, width(s.from)], front(s.from, y0), wall(s.from, y0)], tone.base, 'concrete');
  quad([[s.to, foot, width(s.to)], [s.to, foot, 0], wall(s.to, y0), front(s.to, y0)], tone.base, 'concrete');
  quad([front(a(y0), y0), front(b(y0), y0), front(b(yl), yl), front(a(yl), yl)], tone.strip);
  quad([front(m(yl), yl), front(b(yl), yl), front(b(yt), yt), front(m(yt), yt)], tone.strip);
  quad([wall(a(y0), y0), front(a(y0), y0), front(a(yl), yl), wall(a(yl), yl)], tone.strip);
  quad([wall(m(yl), yl), front(m(yl), yl), front(m(yt), yt), wall(m(yt), yt)], tone.strip);
  quad([front(b(y0), y0), wall(b(y0), y0), wall(b(yt), yt), front(b(yt), yt)], tone.strip);
  quad([wall(a(yl), yl), front(a(yl), yl), front(m(yl), yl), wall(m(yl), yl)], tone.roof, 'roof');
  quad([wall(m(yt), yt), front(m(yt), yt), front(b(yt), yt), wall(b(yt), yt)], tone.roof, 'roof');
  // Behind the end of the hall the strip stands above the low wing.
  quad([wall(b(s.behind), s.behind), wall(apex, s.behind), wall(apex, yt), wall(b(yt), yt)], tone.strip);
  const ribbon = (x1, x2, y1, y2, d, tint, slot) =>
    quad([front(x1, y1, d), front(x2, y1, d), front(x2, y2, d), front(x1, y2, d)], tint, slot);
  for (const [x1, x2, y1, y2] of s.windows) {
    ribbon(x1, x2, y1, y2, 0.06, tone.glass, 'glass');
    if (lod < 2) continue;
    const step = s.pane * (lod > 2 ? 1 : 2);
    for (let x = x1 + step; x < x2 - 0.4; x += step)
      ribbon(x - 0.06, x + 0.06, y1, y2, 0.11, tone.mullion, 'paint');
  }
  const [g1, g2, h1, h2] = s.garage;
  ribbon(g1, g2, h1, h2, 0.06, tone.door, 'paint');
}

/** Large sliding door in the plain long wall toward the reserve hangar. */
export function hangarDoor(out, c, z, lod) {
  const { from, to, joint, foot, top } = c.hangarDoor;
  panel(out, 'metal', from, to, foot, top, z + 0.06, tone.door);
  if (lod === 0) return;
  panel(out, 'paint', from - 0.3, to + 0.3, top, top + 0.35, z + 0.12, tone.white);
  for (const x of [from, joint, to])
    panel(out, 'paint', x - 0.15, x + 0.15, foot, top, z + 0.1, tone.joint);
}

/** Doors of the two service hangars, on frames that run along their runway walls. */
export function serviceDoors(out, wall, doors, lod) {
  const length = Math.hypot(wall.to[0] - wall.from[0], wall.to[1] - wall.from[1]);
  const [u, v] = [(wall.to[0] - wall.from[0]) / length, (wall.to[1] - wall.from[1]) / length];
  const frame = transform(out, -Math.atan2(v, u), [wall.from[0], 0, wall.from[1]]);
  for (const [x1, x2, y1, y2, kind] of doors) {
    panel(frame, 'paint', x1, x2, y1, y2, 0.05, kind === 'open' ? tone.dark : tone.door);
    if (lod > 1 && kind !== 'open')
      panel(frame, 'glass', x1 + 0.3, x2 - 0.3, y1 + 1.5, y1 + 1.95, 0.09, tone.dark);
  }
}

/** White roof edge that stands out over one wall of a service hangar; open toward the wall. */
export function overhang(wall, length, top, height, out) {
  const low = top - height;
  panel(wall, 'paint', 0, length, low, top, out, tone.white);
  const flat = (y) => [
    [0, y, out],
    [length, y, out],
    [length, y, 0],
    [0, y, 0],
  ];
  face(wall, 'paint', flat(top), tone.white);
  face(wall, 'paint', flat(low).toReversed(), tone.white);
  const end = (x) => [
    [x, low, 0],
    [x, low, out],
    [x, top, out],
    [x, top, 0],
  ];
  face(wall, 'paint', end(0), tone.white);
  face(wall, 'paint', end(length).toReversed(), tone.white);
}
