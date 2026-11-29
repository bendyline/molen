import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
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
  mint: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.83, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
};
const finish = {
  mint: rgb('88a69e'),
  trim: rgb('d3cbb6'),
  plinth: rgb('928a7c'),
  roof: rgb('777d7d'),
  copper: rgb('5a6763'),
  glass: rgb('57676b'),
};
const { grade, foundation, center, frame } = site;
const elevation = (height) => grade + height;
const eave = 17.2;
const at = ([x, z], y) => [x, y, z];
const spans = (ring) => ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
const project = ([x, z], [u, v]) => (x - frame.origin[0]) * u + (z - frame.origin[1]) * v;
const azimuth = Math.atan2(frame.axis[1], frame.axis[0]);

function pane(out, wall, u, y, width, height, level, arched = false) {
  if (level >= 3) {
    opening(out, wall, u, elevation(y), width, height, {
      head: arched ? 'round' : 'flat',
      d: 0.046,
      glass: finish.glass,
      frame: finish.trim,
      frameWidth: 0.113,
      frameDepth: 0.092,
      mullions: 1,
      transoms: 1,
      sill: true,
    });
    return;
  }
  const p = (x, h) => wall.P(u + x, elevation(y + h), 0.038);
  const w = width * 0.5;
  quad4(out, 'glass', p(-w, 0), p(w, 0), p(w, height), p(-w, height), finish.glass);
  if (level === 2)
    fbox(
      out,
      'trim',
      wall,
      u - w - 0.15,
      u + w + 0.15,
      elevation(y + height),
      elevation(y + height + 0.15),
      0,
      0.16,
      finish.trim,
    );
}

function range(out, wall, level) {
  const width = wall.length;
  if (width < (level === 1 ? 2.34 : 0.3)) return;
  for (const [y, h, depth] of [
    [1.26, 0.3, 0.2],
    [4.85, 0.29, 0.24],
    [14.87, 0.19, 0.11],
    [16.7, 0.5, 0.32],
  ]) {
    if (level === 1 && (y === 1.26 || y === 14.87)) continue;
    fbox(out, 'trim', wall, 0, width, elevation(y), elevation(y + h), -0.06, depth, finish.trim);
  }
  if (width < 2.34) return;
  const bays = Math.max(1, Math.round(width / 4.35));
  const spacing = width / bays;
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * spacing;
    for (const [y, h, w] of [
      [2.05, 2.09, 0.91],
      [5.67, 2.84, 1.35],
      [9.3, 2.65, 1.33],
      [12.96, 1.48, 1.14],
    ])
      pane(out, wall, u, y, Math.min(w, spacing * 0.51), h, level);
    if (i > 0 || level >= 2) {
      const x = i === 0 ? 0.12 : i * spacing;
      fbox(
        out,
        'trim',
        wall,
        x - 0.175,
        x + 0.175,
        elevation(5.0),
        elevation(16.62),
        -0.025,
        0.15,
        finish.trim,
      );
      if (level >= 2)
        for (const y of [5.04, 16.16])
          fbox(
            out,
            'trim',
            wall,
            x - 0.315,
            x + 0.315,
            elevation(y),
            elevation(y + 0.37),
            -0.04,
            0.34,
            finish.trim,
          );
    }
  }
}

function roof(out) {
  for (const { polygons, across, edge, half } of site.roofBands) {
    const height = (point) =>
      elevation(
        eave +
          4.65 *
            Math.max(
              0,
              1 - Math.abs(project(point, across ? frame.cross : frame.axis) - edge) / half,
            ),
      );
    for (const [ring, ...holes] of polygons) {
      const mesh = new MeshBufferBuilder();
      if (
        !mesh.addCap(
          'roof',
          'palette:#ffffff',
          ring,
          holes,
          height,
          [0, 1, 0],
          () => [0, 0],
          finish.roof,
        )
      )
        throw new Error('Kunstkamera roof section cannot be triangulated');
      const { positions, indices } = mesh.finalize();
      for (let i = 0; i < indices.length; i += 3) {
        const a = [0, 1, 2].map((j) => positions.slice(indices[i + j] * 3, indices[i + j] * 3 + 3));
        tri(out, 'roof', ...a, finish.roof);
      }
      const rim = outwardRing(ring);
      for (const [i, a] of rim.entries()) {
        const b = rim[(i + 1) % rim.length];
        quad4(
          out,
          'roof',
          at(a, elevation(eave - 0.03)),
          at(b, elevation(eave - 0.03)),
          at(b, height(b)),
          at(a, height(a)),
          finish.roof,
        );
      }
    }
  }
}

function towerRing(radius) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = azimuth - Math.PI / 8 - (i * Math.PI) / 4;
    return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)];
  });
}
function tower(out, mesh, level) {
  for (const [radius, bottom, top, window] of [
    [7.71, 16.96, 23.15, [19.04, 2.81, 1.47]],
    [5.59, 22.78, 34.39, [25.57, 6.38, 1.48]],
    [3.54, 34.21, 40.82, [35.46, 3.92, 1.07]],
  ]) {
    const ring = towerRing(radius);
    extrude(mesh, 'mint', ring, elevation(bottom), elevation(top), finish.mint);
    extrude(
      mesh,
      'trim',
      towerRing(radius + 0.31),
      elevation(top - 0.34),
      elevation(top + 0.29),
      finish.trim,
    );
    for (const wall of spans(ring)) {
      const [y, h, w] = window;
      pane(out, wall, wall.length * 0.5, y, w, h, level, true);
      if (level === 0) continue;
      for (const u of [0.16, 0.84])
        fbox(
          out,
          'trim',
          wall,
          wall.length * u - 0.135,
          wall.length * u + 0.135,
          elevation(bottom + 0.25),
          elevation(top - 0.21),
          -0.04,
          0.18,
          finish.trim,
        );
      if (level >= 2)
        fbox(
          out,
          'trim',
          wall,
          0,
          wall.length,
          elevation(y - 0.32),
          elevation(y - 0.11),
          -0.07,
          0.22,
          finish.trim,
        );
    }
  }
  const profile = [
    [40.75, 3.64],
    [41.37, 3.78],
    [42.02, 3.48],
    [43.54, 2.9],
    [44.44, 2.16],
    [44.94, 1.44],
    [45.32, 0.88],
    [46.52, 0.78],
    [47.02, 0.56],
    [47.31, 0.42],
    [47.61, 0.63],
    [48.22, 0.57],
    [48.51, 0.28],
    [49.16, 0.025],
  ];
  const sides = level === 0 ? 8 : level === 1 ? 12 : 20;
  lathe(
    out,
    'copper',
    center,
    profile.map(([h, r]) => [elevation(h), r, r]),
    sides,
    finish.copper,
    { rotation: azimuth },
  );
  if (level < 2) return;
  for (const wall of spans(towerRing(3.57))) {
    const u = wall.length * 0.5,
      p = (s, h) => wall.P(u + s, elevation(h), 0.055);
    tri(out, 'trim', p(-0.78, 40.59), p(0.78, 40.59), p(0, 41.45), finish.trim);
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  const ring = outwardRing(site.outline);
  extrude(mesh, 'plinth', ring, foundation, elevation(1.44), finish.plinth);
  extrude(mesh, 'mint', ring, elevation(1.43), elevation(eave), finish.mint, { top: false });
  roof(out);
  if (level > 0) for (const wall of spans(ring)) range(out, wall, level);
  tower(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
