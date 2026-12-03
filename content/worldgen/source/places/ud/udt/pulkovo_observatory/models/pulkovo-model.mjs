import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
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
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const ochre = rgb('b18d54'),
  ochreDark = rgb('a2804b'),
  cream = rgb('c0b9a4'),
  stone = rgb('9b978a');
const roof = rgb('a9aea1'),
  dome = rgb('aeb1aa'),
  seam = rgb('7b827c'),
  glass = rgb('485657'),
  door = rgb('6e5b42');
const faces = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
const mix = (a, b, t) => a + (b - a) * t;

function hip(out, [x0, x1, z0, z1], y, rise) {
  const points = [
      [x0, y, z0],
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
    ],
    [a, b, c, d] = points;
  const w = x1 - x0,
    depth = z1 - z0,
    cut = 0.47 * Math.min(w, depth);
  const ridge =
    w > depth
      ? [
          [x0 + cut, y + rise, (z0 + z1) * 0.5],
          [x1 - cut, y + rise, (z0 + z1) * 0.5],
        ]
      : [
          [(x0 + x1) * 0.5, y + rise, z0 + cut],
          [(x0 + x1) * 0.5, y + rise, z1 - cut],
        ];
  const [p, q] = ridge;
  if (w > depth) {
    tri(out, 'roof', a, b, p, roof);
    quad4(out, 'roof', b, c, q, p, roof);
    tri(out, 'roof', c, d, q, roof);
    quad4(out, 'roof', d, a, p, q, roof);
  } else {
    quad4(out, 'roof', a, b, q, p, roof);
    tri(out, 'roof', b, c, q, roof);
    quad4(out, 'roof', c, d, p, q, roof);
    tri(out, 'roof', d, a, p, roof);
  }
}

function sections(out, mesh, level) {
  const terrainBase = Math.min(...site.sections.map((row) => row.foot)) - 0.14;
  extrude(mesh, 'base', site.outline, terrainBase, 5.34, stone);
  for (const part of site.sections) {
    extrude(mesh, 'wall', part.ring, 5.29, part.top, part.id === 295624918 ? ochreDark : ochre, {
      topSlot: 'roof',
      topColor: roof,
    });
    if (level === 0) continue;
    const wall = outwardRing(part.ring);
    for (const f of faces(wall)) {
      if (f.length < 2.38) continue;
      const w = f.length;
      fbox(out, 'trim', f, 0, w, part.top - 0.44, part.top - 0.17, -0.13, 0.19, cream);
      fbox(out, 'trim', f, 0, w, 5.24, 5.49, -0.11, 0.12, stone);
      const tall = part.top > 12.8 && part.id !== 295624918;
      const width = tall ? 5.2 : 4.2;
      const bays = Math.max(1, Math.round(w / (level === 1 ? width * 1.5 : width)));
      if (part.top >= 9.0)
        for (let i = 0; i < bays; i++) {
          const u = (w * (i + 0.5)) / bays;
          opening(
            out,
            f,
            u,
            tall ? 6.23 : 6.16,
            Math.min(1.18, (w / bays) * 0.48),
            tall ? 2.52 : Math.min(2.37, part.top - 6.72),
            {
              head: 'flat',
              glass,
              frame: cream,
              frameWidth: level > 1 ? 0.115 : 0,
              sill: level > 1,
              d: 0.048,
            },
          );
          if (tall)
            opening(out, f, u, 9.92, 1.14, 2.11, {
              glass,
              frame: cream,
              frameWidth: level > 1 ? 0.115 : 0,
              sill: level > 1,
            });
        }
      if (level >= 2 && w > 4.1) {
        for (const u of [0.43, w - 0.43])
          fbox(out, 'trim', f, u - 0.1, u + 0.1, 5.47, part.top - 0.52, -0.04, 0.048, cream);
      }
    }
  }
  for (const bounds of [
    [-96.26, -53.36, -26.33, -11.29],
    [-69.75, -53.36, -53.95, -25.98],
  ])
    hip(out, bounds, 13.18, 3.42);
  for (const bounds of [
    [58.6, 101.44, -26.34, -11.29],
    [58.6, 75.06, -53.95, -26.0],
  ])
    hip(out, bounds, 13.28, 3.48);
  hip(out, [-53.26, -32.38, -15.96, -11.29], 8.23, 1.28);
  hip(out, [38.34, 58.5, -15.96, -11.29], 8.23, 1.28);
  hip(out, [-6.54, 14.48, -24.1, -7.54], 15.36, 1.83);
}

function entrance(out, level) {
  const { platform, eaves, crest, columns } = site.portico;
  const f = wallFace([10.77, -37.92], [-3.41, -37.92]),
    w = f.length;
  const steps = [2, 4, 6, 7][level],
    lo = site.floor - 1.04;
  for (let i = 0; i < steps; i++) {
    const u = (i + 1) / steps;
    fbox(
      out,
      'base',
      f,
      0,
      w,
      lo,
      mix(site.floor - 0.43, platform, u),
      -10.75,
      mix(2.11, 0.04, i / steps),
      stone,
    );
  }
  fbox(out, 'trim', f, -0.13, w + 0.13, eaves - 0.78, eaves - 0.46, -10.75, 0.29, cream);
  fbox(out, 'trim', f, -0.29, w + 0.29, eaves - 0.46, eaves - 0.14, -10.84, 0.48, cream);
  fbox(out, 'trim', f, -0.44, w + 0.44, eaves - 0.15, eaves + 0.04, -10.86, 0.61, cream);
  const p = (u, y, d) => f.P(u, y, d);
  tri(out, 'wall', p(-0.35, eaves, 0.5), p(w + 0.35, eaves, 0.5), p(w / 2, crest, 0.5), ochre);
  quad4(
    out,
    'roof',
    p(-0.35, eaves, 0.55),
    p(w / 2, crest, 0.55),
    p(w / 2, crest, -10.65),
    p(-0.35, eaves, -10.65),
    roof,
  );
  quad4(
    out,
    'roof',
    p(w / 2, crest, 0.55),
    p(w + 0.35, eaves, 0.55),
    p(w + 0.35, eaves, -10.65),
    p(w / 2, crest, -10.65),
    roof,
  );
  if (level >= 1) {
    beam(
      out,
      'trim',
      p(-0.45, eaves + 0.035, 0.56),
      p(w / 2, crest + 0.035, 0.56),
      0.2,
      0.29,
      cream,
    );
    beam(
      out,
      'trim',
      p(w / 2, crest + 0.035, 0.56),
      p(w + 0.45, eaves + 0.035, 0.56),
      0.2,
      0.29,
      cream,
    );
  }
  for (let i = 0; i < columns; i++) {
    const u = mix(1.22, w - 1.22, i / (columns - 1)),
      [x, , z] = p(u, 0, -0.62);
    const layers =
      level < 2
        ? [
            [platform, 0.61, 0.61],
            [eaves - 0.75, 0.53, 0.53],
          ]
        : [
            [platform, 0.73, 0.73],
            [platform + 0.18, 0.73, 0.73],
            [platform + 0.38, 0.6, 0.6],
            [eaves - 1.17, 0.49, 0.49],
            [eaves - 1.02, 0.61, 0.61],
            [eaves - 0.77, 0.64, 0.64],
          ];
    lathe(out, 'trim', [x, z], layers, [6, 8, 10, 14][level], cream, { capTop: false });
  }
  const inner = wallFace([10.75, -27.27], [-3.36, -27.27]);
  const center = inner.length * 0.5;
  opening(out, inner, center, platform - 0.12, 2.81, 5.7, {
    head: 'flat',
    glassSlot: 'timber',
    glass: door,
    frame: cream,
    frameWidth: level === 0 ? 0 : 0.16,
    frameDepth: 0.31,
    sill: false,
    d: 0.05,
    mullions: level >= 2 ? 1 : 0,
  });
}

function domes(out, mesh, level) {
  for (const item of site.domes) {
    const { center, radius, spring, rise, bottom } = item;
    extrude(mesh, 'wall', item.ring, bottom, spring, ochre, { top: false });
    if (level === 0) {
      const layers = [
        [spring, radius, radius],
        [spring + rise * 0.43, radius * 0.93, radius * 0.93],
        [spring + rise * 0.79, radius * 0.61, radius * 0.61],
        [spring + rise, 0, 0],
      ];
      lathe(out, 'dome', center, layers, 10, dome);
      continue;
    }
    lathe(
      out,
      'trim',
      center,
      [
        [spring - 0.36, radius + 0.05, radius + 0.05],
        [spring - 0.08, radius + 0.18, radius + 0.18],
      ],
      16,
      cream,
      { capTop: false },
    );
    const n = [0, 5, 8, 10][level];
    const layers = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i * Math.PI) / 2 / n,
        r = i === n ? 0 : radius * Math.cos(t);
      return [spring + rise * Math.sin(t), r, r];
    });
    lathe(out, 'dome', center, layers, [10, 16, 24, 28][level], dome);
    for (const [i, f] of faces(outwardRing(item.ring)).entries()) {
      if (i % 2 === 0)
        opening(
          out,
          f,
          f.length * 0.5,
          bottom + 0.56,
          Math.min(f.length * 0.58, 0.97),
          spring - bottom - 1.12,
          { head: 'flat', glass, frame: cream, frameWidth: level > 1 ? 0.105 : 0, sill: level > 1 },
        );
    }
    if (level >= 2) {
      const slit = item.id === 295624887 ? -0.69 : 0.53;
      for (const direction of [-1, 1]) {
        const a = slit + direction * 0.11;
        const path = layers
          .slice(0, -1)
          .map(([y, r]) => [
            center[0] + (r + 0.021) * Math.cos(a),
            y,
            center[1] + (r + 0.021) * Math.sin(a),
          ]);
        path.push([
          center[0] + 0.14 * Math.cos(a),
          spring + rise - 0.019,
          center[1] + 0.14 * Math.sin(a),
        ]);
        for (let i = 1; i < path.length; i++)
          beam(out, 'dome', path[i - 1], path[i], 0.101, 0.062, seam);
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  sections(out, mesh, level);
  entrance(out, level);
  domes(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
