/** Curved Sandton office wings with daylight atria, layered floors and fins. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.6 },
  floorline: { graph: 'metal_painted', slot: 'wall', metallic: 0.16, roughness: 0.64 },
  podium: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'solar-control curtain wall',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.23,
  },
};
const silver = [0.66, 0.7, 0.68],
  high = [0.72, 0.76, 0.73],
  stone = [0.54, 0.53, 0.48],
  roof = [0.43, 0.47, 0.43];
const glass = [0.158, 0.31, 0.34],
  atrium = [0.36, 0.52, 0.52],
  shade = [0.24, 0.28, 0.27];
const tint = (c, f) => c.map((x) => x * f);
function plate(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
const up = [0, 1, 0];
const lobbyTop = 6.5;

function podium(out, tier) {
  const spans = tier === 0 ? site.coarseWalls : site.walls;
  for (const { a, b, opening } of spans) {
    const outward = normalize([b.z - a.z, 0, a.x - b.x]);
    if (opening) {
      const r = (p, y) => [p.x + outward[0] * -0.52, y, p.z + outward[2] * -0.52];
      plate(
        out,
        'glass',
        [r(a, a.band - 0.58), r(b, b.band - 0.58), r(b, lobbyTop), r(a, lobbyTop)],
        outward,
        tint(glass, 0.55),
      );
      plate(
        out,
        'podium',
        [[a.x, lobbyTop, a.z], [b.x, lobbyTop, b.z], r(b, lobbyTop), r(a, lobbyTop)],
        [0, -1, 0],
        stone,
      );
      const center = [(a.x + b.x) / 2, (a.z + b.z) / 2];
      if (tier > 0) {
        const width = Math.hypot(b.x - a.x, b.z - a.z);
        const dx = (b.x - a.x) / width,
          dz = (b.z - a.z) / width;
        const point = (d, y) => [
          center[0] + dx * d - outward[0] * 0.46,
          y,
          center[1] + dz * d - outward[2] * 0.46,
        ];
        plate(
          out,
          'fins',
          [
            point(-0.037, a.band - 0.55),
            point(0.037, b.band - 0.55),
            point(0.037, lobbyTop),
            point(-0.037, lobbyTop),
          ],
          outward,
          high,
        );
      }
      continue;
    }
    const closedFloor = (a, b) => [
      [a.x, a.base, a.z],
      [b.x, b.base, b.z],
      [b.x, b.band, b.z],
      [a.x, a.band, a.z],
    ];
    plate(out, 'podium', closedFloor(a, b), outward, tint(stone, 0.97));
    plate(
      out,
      'glass',
      [
        [a.x, a.band, a.z],
        [b.x, b.band, b.z],
        [b.x, lobbyTop, b.z],
        [a.x, lobbyTop, a.z],
      ],
      outward,
      tint(glass, 0.76),
    );
  }
  const stepCount = tier === 0 ? 3 : 5;
  for (const [i, a] of site.stairs.slice(0, -1).entries()) {
    const b = site.stairs[i + 1];
    for (let step = 0; step < stepCount; step++) {
      const depth = (r, j) => r.front + ((r.edge - r.front) * j) / stepCount;
      const grade = (r, j) => r.first + ((r.landing - r.first) * j) / (stepCount - 1);
      const p = [a.x, grade(a, step), depth(a, step)],
        q = [b.x, grade(b, step), depth(b, step)];
      plate(
        out,
        'podium',
        [p, q, [b.x, q[1], depth(b, step + 1)], [a.x, p[1], depth(a, step + 1)]],
        up,
        high,
      );
      plate(
        out,
        'podium',
        [
          [a.x, step ? grade(a, step - 1) : a.base, p[2]],
          [b.x, step ? grade(b, step - 1) : b.base, q[2]],
          q,
          p,
        ],
        [0, 0, 1],
        stone,
      );
    }
  }
}

function floors(out, tier) {
  const count = [2, 5, 8][tier];
  for (const [i, { a, b }] of site.panels.entries()) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      length = Math.hypot(dx, dz);
    const outward = [dz / length, 0, -dx / length];
    const point = (t, y, offset = 0) => [
      a.x + t * dx + outward[0] * offset,
      y,
      a.z + t * dz + outward[2] * offset,
    ];
    const height = (p, y) => lobbyTop + ((p.roof - lobbyTop) * y) / count;
    const panel = (slot, l, r, lo, hi, pigment, offset = 0) => {
      const at = (t, level, delta) =>
        point(t, height(a, level) + (height(b, level) - height(a, level)) * t + delta, offset);
      plate(
        out,
        slot,
        [at(l, lo[0], lo[1]), at(r, lo[0], lo[1]), at(r, hi[0], hi[1]), at(l, hi[0], hi[1])],
        outward,
        pigment,
      );
    };
    const bays = tier === 0 ? 1 : Math.max(1, Math.round(length / (tier === 1 ? 9 : 4.35)));
    for (let floor = 0; floor < count; floor++) {
      const band = tier === 0 ? 0.94 : 0.62;
      panel(
        'floorline',
        0,
        1,
        [floor, 0],
        [floor, band],
        tint(silver, 0.92 + 0.085 * (i % 3)),
        0.045,
      );
      for (let j = 0; j < bays; j++) {
        panel(
          'glass',
          j / bays,
          (j + 1) / bays,
          [floor, band],
          [floor + 1, 0],
          tint(glass, 0.87 + 0.063 * ((j + i + floor) % 5)),
        );
      }
    }
    if (tier > 0 && length > 1.5)
      for (let j = 0; j < bays; j++) {
        const width = 0.083 / length,
          t = (j + 0.5) / bays;
        panel('fins', t - width, t + width, [0, 0.05], [count, -0.04], high, 0.21);
      }
  }
}

function roofline(out) {
  const { vertices, indices } = site.deck;
  for (let i = 0; i < indices.length; i += 3) {
    plate(
      out,
      'roof',
      indices.slice(i, i + 3).map((j) => vertices[j]),
      up,
      roof,
    );
  }
  for (const { ring, center } of site.skylights)
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      plate(out, 'glass', [center, a, b], up, tint(atrium, 0.85 + 0.07 * (i % 4)));
    }
}

function build(out, tier) {
  podium(out, tier);
  floors(out, tier);
  roofline(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
