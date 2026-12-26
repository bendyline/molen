/**
 * Reserve hangar: two sliding aircraft doors toward the museum, a twisted window wall at the
 * southwest end and a rounded metal roof that rises toward the northeast.
 */
import {
  face,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const tone = {
  roof: rgb('d0d3d1'),
  rib: rgb('b6bfbe'),
  cladding: rgb('8f9aa3'),
  shell: rgb('99a3a6'),
  door: rgb('a3adb5'),
  louvre: rgb('4c5661'),
  concrete: rgb('a6a6a0'),
  glass: rgb('3c5a72'),
  divider: rgb('d3d9d9'),
};

const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const unit = (v) => {
  const length = Math.hypot(...v);
  return v.map((n) => n / length);
};
const shift = (p, n, d) => p.map((v, i) => v + n[i] * d);

export function buildReserveHangar(out, { ring, floor, ground, controls: c }, lod) {
  // The mapped outline is the edge of the roof.
  const [eastNear, eastFar, westFar, westNear] = ring;
  const heights = c.roofEdge;
  const roofHeight = (u) => {
    const i = heights.findIndex(([t]) => t > u);
    if (i < 0) return floor + heights.at(-1)[1];
    const [[a, h], [b, k]] = [heights[i - 1], heights[i]];
    return floor + mix(h, k, (u - a) / (b - a));
  };
  const edge = (u, v) => {
    const [x, z] = between(between(westNear, westFar, v), between(eastNear, eastFar, v), u);
    return [x, roofHeight(u), z];
  };
  const stops = lod === 0 ? [0, 0.4, 1] : heights.map(([u]) => u);
  const front = westNear[1],
    back = westFar[1];
  const wallFoot = [c.doorWallFootX, floor, front],
    glassFoot = [c.windowWallFootX[0], floor, front],
    backFoot = [c.windowWallFootX[1], floor, back];
  const top = edge(0, 0),
    farTop = edge(0, 1);
  const eastFoot = [eastNear[0], floor, front],
    eastBackFoot = [eastFar[0], floor, eastFar[1]];

  // Long walls: their upper edge follows the roof, their west end leans with the window wall.
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    face(
      out,
      'paint',
      [between(eastFoot, wallFoot, 1 - b), between(eastFoot, wallFoot, 1 - a), edge(a, 0), edge(b, 0)],
      tone.cladding,
    );
    face(
      out,
      'paint',
      [between(backFoot, eastBackFoot, a), between(backFoot, eastBackFoot, b), edge(b, 1), edge(a, 1)],
      tone.cladding,
    );
    const bays = lod < 2 ? 1 : 4;
    for (let j = 0; j < bays; j++)
      face(
        out,
        'roof',
        [edge(a, j / bays), edge(a, (j + 1) / bays), edge(b, (j + 1) / bays), edge(b, j / bays)],
        tone.roof,
      );
  }
  face(out, 'paint', [eastBackFoot, eastFoot, edge(1, 0), edge(1, 1)], tone.cladding);
  // Southwest end: glass below, metal above the line from the near roof corner to the far foot.
  triangle(out, 'glass', [glassFoot, backFoot, top], tone.glass);
  triangle(out, 'paint', [top, backFoot, farTop], tone.shell);
  triangle(out, 'glass', [wallFoot, glassFoot, top], tone.glass);

  const foundation = [glassFoot, eastFoot, eastBackFoot, backFoot];
  const depth = ([x, , z]) => Math.min(floor - 0.4, ground([x, z]) - 1.5);
  foundation.forEach((a, i) => {
    const b = foundation[(i + 1) % 4];
    face(
      out,
      'concrete',
      [
        [b[0], depth(b), b[2]],
        [a[0], depth(a), a[2]],
        [a[0], floor, a[2]],
        [b[0], floor, b[2]],
      ],
      tone.concrete,
    );
  });

  // Doors and louvres lie on the plane of the wall toward the museum.
  const panel = (slot, x1, x2, y1, y2, d, tint) =>
    face(
      out,
      slot,
      [
        [x2, floor + y1, front - d],
        [x1, floor + y1, front - d],
        [x1, floor + y2, front - d],
        [x2, floor + y2, front - d],
      ],
      tint,
    );
  for (const { from, to, leaf } of c.doors) {
    panel('paint', from, to, 0.1, c.doorHeightMeters, 0.05, tone.door);
    if (lod === 0) continue;
    panel('paint', from - 0.25, to + 0.25, c.doorHeightMeters, c.doorHeightMeters + 0.3, 0.09, tone.divider);
    panel('paint', leaf - 0.25, leaf + 0.25, 0.1, c.doorHeightMeters, 0.09, tone.louvre);
    if (lod > 1)
      for (let y = 1.6; y < c.doorHeightMeters - 0.5; y += 1.5)
        panel('paint', from + 0.1, to - 0.1, y, y + 0.05, 0.13, tone.cladding);
  }
  if (lod === 0) return;
  const [first, second] = c.doors;
  const strip = c.louvreStripMeters;
  panel(
    'glass',
    first.to + 0.6,
    second.from - 0.6,
    c.doorHeightMeters - strip,
    c.doorHeightMeters,
    0.05,
    tone.louvre,
  );

  // Mullions run up the glass side by side, parallel to its near edge.
  const lines = (normal, count, foot, head, width) => {
    const n = unit(normal);
    for (let i = 1; i < count; i++) {
      const p = shift(foot(i / count), n, 0.06),
        q = shift(head(i / count), n, 0.06);
      const s = unit(cross(n, minus(q, p)));
      face(
        out,
        'paint',
        [shift(p, s, width), shift(p, s, -width), shift(q, s, -width), shift(q, s, width)],
        tone.divider,
      );
    }
  };
  const endNormal = cross(minus(top, glassFoot), minus(backFoot, glassFoot));
  const outward = endNormal[0] < 0 ? endNormal : endNormal.map((v) => -v);
  const count = [0, 12, 22, 33][lod];
  lines(
    outward,
    count,
    (t) => between(glassFoot, backFoot, t),
    (t) => between(top, backFoot, t),
    lod > 1 ? 0.09 : 0.14,
  );
  lines(
    [0, 0, -1],
    Math.round(count / 3.3),
    (t) => between(wallFoot, glassFoot, t),
    (t) => between(wallFoot, top, t),
    lod > 1 ? 0.09 : 0.14,
  );
  if (lod < 2) return;
  const n = unit(outward);
  for (const t of [0.2, 0.4, 0.6, 0.8]) {
    const p = shift(between(glassFoot, top, t), n, 0.1),
      q = shift(between(backFoot, top, t), n, 0.1);
    face(
      out,
      'paint',
      [
        [q[0], q[1] - 0.05, q[2]],
        [p[0], p[1] - 0.05, p[2]],
        [p[0], p[1] + 0.05, p[2]],
        [q[0], q[1] + 0.05, q[2]],
      ].toReversed(),
      tone.divider,
    );
  }
}
