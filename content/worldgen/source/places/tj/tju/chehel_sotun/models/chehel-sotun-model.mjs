import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.39 },
};
const C = {
  wall: rgb('b5a084'),
  trim: rgb('c5b193'),
  plinth: rgb('a79c83'),
  wood: rgb('7e644a'),
  metal: rgb('806c56'),
  glass: rgb('564c42'),
  water: rgb('697b70'),
  darkWood: rgb('685346'),
  gold: rgb('b49a69'),
  ink: rgb('647267'),
};
const { origin, axis, cross } = site.frame,
  y = (h) => site.grade + h;
const P = (u, d) => [
  origin[0] + u * axis[0] + d * cross[0],
  origin[1] + u * axis[1] + d * cross[1],
];
const at = (u, d, h) => {
  const [x, z] = P(u, d);
  return [x, y(h), z];
};
const walls = (r) => outwardRing(r).map((a, i, b) => wallFace(a, b[(i + 1) % b.length]));

function pane(out, F, u, bottom, w, h, level) {
  if (level >= 2) {
    opening(out, F, u, y(bottom), w, h, {
      head: 'pointed',
      frame: C.trim,
      glass: C.glass,
      frameWidth: 0.121,
      frameDepth: 0.088,
      d: 0.037,
      glassSlot: 'glass',
      sill: true,
      mullions: level === 3 ? 1 : 0,
    });
    return;
  }
  const r = w * 0.5,
    p = (x, z) => F.P(u + x, y(bottom + z), 0.043);
  quad4(out, 'glass', p(-r, 0), p(r, 0), p(r, h - r), p(-r, h - r), C.glass);
  tri(out, 'glass', p(-r, h - r), p(r, h - r), p(0, h), C.glass);
}

function hall(out, mesh, level) {
  extrude(mesh, 'plinth', site.outline, site.foundation, y(0.91), C.plinth);
  extrude(mesh, 'plinth', site.terrace, site.foundation, y(0.91), C.plinth);
  for (const [r, ...holes] of site.hall) {
    extrude(mesh, 'wall', r, y(0.9), y(11.02), C.wall, {
      holes,
      topSlot: 'metal',
      topColor: C.metal,
    });
    for (const F of walls(r)) {
      if (F.length < 2.0) continue;
      fbox(out, 'trim', F, 0, F.length, y(9.97), y(10.23), -0.05, 0.27, C.trim);
      if (level === 0) continue;
      const n = Math.max(1, Math.floor(F.length / 5.6)),
        step = F.length / n;
      for (let i = 0; i < n; i++) {
        const u = step * (i + 0.5);
        pane(out, F, u, 1.43, Math.min(1.63, step * 0.62), 3.88, level);
        pane(out, F, u, 6.11, Math.min(1.43, step * 0.57), 1.89, level);
        if (level >= 2 && step > 3.3)
          for (const d of [-0.34, 0.34]) {
            const p = u + step * d;
            fbox(out, 'trim', F, p - 0.11, p + 0.11, y(1.07), y(9.94), 0, 0.076, C.trim);
          }
      }
    }
  }
}

function column(out, mesh, { position, base, height, width }, level) {
  const bottom = y(base),
    top = y(base + height),
    num = level === 0 ? 4 : level === 1 ? 6 : 8;
  const r = width * 0.54,
    angle = Math.atan2(axis[1], axis[0]) + Math.PI / 4;
  if (level === 0) {
    lathe(
      out,
      'wood',
      position,
      [
        [bottom, r * 1.27, r * 1.27],
        [top, r, r],
      ],
      num,
      C.wood,
      { rotation: angle },
    );
    return;
  }
  const ring = Array.from({ length: 4 }, (_, i) => {
    const a = angle - (i * Math.PI) / 2;
    return [position[0] + Math.cos(a) * 0.44, position[1] + Math.sin(a) * 0.44];
  });
  extrude(mesh, 'plinth', ring, bottom, bottom + 0.67, C.plinth);
  lathe(
    out,
    'wood',
    position,
    [
      [bottom + 0.61, r * 1.38, r * 1.38],
      [bottom + 0.81, r, r],
      [top - 0.55, r * 0.88, r * 0.88],
      [top - 0.22, r * 1.55, r * 1.55],
      [top, r * 1.55, r * 1.55],
    ],
    num,
    C.wood,
    { rotation: angle },
  );
  if (level < 2) return;
  const [x, z] = position;
  const S = wallFace([x - 0.3, z], [x + 0.3, z]);
  fbox(out, 'wood', S, 0, 0.6, top - 0.28, top - 0.025, -0.31, 0.31, C.darkWood);
}

function canopy(out, mesh, level) {
  const innerCanopy = [P(-6.13, 14.53), P(0.04, 14.53), P(0.04, 25.12), P(-6.13, 25.12)];
  extrude(mesh, 'wood', innerCanopy, y(10.5), y(11.02), C.wood, {
    topSlot: 'metal',
    topColor: C.metal,
    bottom: true,
  });
  extrude(mesh, 'wood', site.porch, y(10.51), y(11.32), C.wood, {
    topSlot: 'metal',
    topColor: C.metal,
    bottom: true,
  });
  const ring = walls(site.porch);
  for (const F of ring) {
    fbox(out, 'wood', F, -0.076, F.length + 0.076, y(11.0), y(11.29), -0.13, 0.14, C.darkWood);
    if (level === 0) continue;
    fbox(out, 'trim', F, 0, F.length, y(10.82), y(10.93), 0.005, 0.039, C.gold);
    fbox(out, 'wood', F, 0, F.length, y(11.3), y(11.5), -0.09, 0.17, C.wood);
    if (level >= 2) {
      const num = Math.floor(F.length / 0.92),
        step = F.length / num;
      for (let i = 0; i < num; i++) {
        const u = step * (i + 0.51);
        const p = (x, h) => F.P(u + x, y(h), 0.158);
        quad4(
          out,
          'wood',
          p(-0.21, 11.2),
          p(0, 11.14),
          p(0.21, 11.2),
          p(0, 11.28),
          i % 3 === 0 ? C.ink : C.gold,
        );
      }
    }
  }
  if (level === 0) return;
  for (const u of [1.1, 6.57, 13.58, 19.84]) {
    const F = wallFace(P(u, 0.18), P(u, 39.84));
    fbox(out, 'wood', F, 0, F.length, y(10.24), y(10.54), -0.14, 0.14, C.darkWood, {
      bottom: true,
    });
  }
  for (const d of [2.08, 9.2, 16.22, 23.26, 30.37, 37.5]) {
    const F = wallFace(P(0.12, d), P(20.11, d));
    fbox(out, 'wood', F, 0, F.length, y(10.28), y(10.54), -0.13, 0.13, C.darkWood, {
      bottom: true,
    });
  }
  if (level >= 2) {
    for (const u of [3.88, 10.1, 16.7])
      for (const d of [5.61, 12.71, 19.77, 26.81, 33.91]) {
        const ring = (r, h) =>
          Array.from({ length: 8 }, (_, i) => {
            const a = (Math.PI * i) / 4;
            return at(u + Math.cos(a) * r, d + Math.sin(a) * r, h);
          });
        fan(out, 'wood', ring(0.98, 10.491), C.gold);
        fan(out, 'wood', ring(0.77, 10.488), C.darkWood);
        fan(out, 'wood', ring(0.26, 10.484), C.ink);
      }
  }
}

function pool(mesh, p) {
  const { ring, center, base, level } = p;
  const extent = ring.map(([x, z]) => [x - center[0], z - center[1]]);
  const spanU = Math.max(...extent.map(([x, z]) => Math.abs(x * axis[0] + z * axis[1])));
  const spanD = Math.max(...extent.map(([x, z]) => Math.abs(x * cross[0] + z * cross[1])));
  const inner = extent.map(([x, z]) => {
    const u = (x * axis[0] + z * axis[1]) * (1 - 0.54 / spanU),
      d = (x * cross[0] + z * cross[1]) * (1 - 0.46 / spanD);
    return [center[0] + u * axis[0] + d * cross[0], center[1] + u * axis[1] + d * cross[1]];
  });
  extrude(mesh, 'plinth', ring, base, level + 0.31, C.plinth, {
    holes: [inner],
    topSlot: 'trim',
    topColor: C.trim,
  });
  extrude(mesh, 'water', inner, level - 0.09, level, C.water);
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  hall(out, mesh, level);
  for (const c of site.columns) column(out, mesh, c, level);
  canopy(out, mesh, level);
  for (const p of site.pools) pool(mesh, p);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
