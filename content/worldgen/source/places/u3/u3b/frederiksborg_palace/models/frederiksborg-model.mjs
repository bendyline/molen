import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.87, metallic: 0.16 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.71 },
};
const colors = {
  masonry: rgb('a09785'),
  brick: rgb('a36b56'),
  trim: rgb('c9b797'),
  copper: rgb('87a89a'),
  glass: rgb('53676b'),
};
const y = (height) => site.grade + height;
const spans = (ring) => outwardRing(ring).map((a, i, r) => wallFace(a, r[(i + 1) % r.length]));
const xy = ([x, , z]) => [x, z];
const material = (out, wall, slot, u0, u1, low, high, depth) =>
  fbox(out, slot, wall, u0, u1, y(low), y(high), -0.035, depth, colors[slot]);

function pane(out, wall, u, bottom, width, height, level, arched = false) {
  if (level === 3) {
    opening(out, wall, u, y(bottom), width, height, {
      head: arched ? 'round' : 'flat',
      d: 0.047,
      frameWidth: 0.12,
      frameDepth: 0.1,
      mullions: 1,
      transoms: 1,
      glass: colors.glass,
      frame: colors.trim,
    });
    return;
  }
  const p = (x, h) => wall.P(u + x, y(bottom + h), 0.042),
    w = width * 0.5;
  quad4(out, 'glass', p(-w, 0), p(w, 0), p(w, height), p(-w, height), colors.glass);
  if (level === 2)
    material(
      out,
      wall,
      'trim',
      u - w - 0.17,
      u + w + 0.17,
      bottom + height,
      bottom + height + 0.24,
      0.15,
    );
}

function topCap(out, ring, holes, height) {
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
      colors.copper,
    )
  )
    throw new Error('Frederiksborg roof section cannot be triangulated');
  const { positions, indices } = mesh.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const points = [0, 1, 2].map((j) =>
      positions.slice(indices[i + j] * 3, indices[i + j] * 3 + 3),
    );
    tri(out, 'copper', ...points, colors.copper);
  }
}
function steppedGable(out, wall, u, eave, width, height, level) {
  const steps = level === 0 ? 3 : level === 1 ? 5 : 7;
  for (let i = 0; i < steps; i++) {
    const half = width * 0.5 * (1 - i / (steps + 0.3));
    const low = eave + (height * i) / steps,
      high = eave + (height * (i + 1)) / steps;
    fbox(out, 'brick', wall, u - half, u + half, y(low - 0.03), y(high), -0.52, 0.15, colors.brick);
    if (level >= 2)
      material(out, wall, 'trim', u - half - 0.11, u + half + 0.11, high - 0.16, high + 0.04, 0.26);
  }
  if (level > 0)
    pane(
      out,
      wall,
      u,
      eave + height * 0.15,
      Math.min(1.7, width * 0.18),
      height * 0.44,
      level,
      true,
    );
}
function wing(out, mesh, component, level) {
  const { polygons, roof, origin, axis, cross, d, eave, ridge } = component;
  const mid = (d[0] + d[1]) * 0.5,
    half = (d[1] - d[0]) * 0.5;
  const acrossRoof = ([x, z]) => (x - origin[0]) * cross[0] + (z - origin[1]) * cross[1];
  const height = (point) =>
    y(ridge - (ridge - eave) * Math.min(1, Math.abs(acrossRoof(point) - mid) / half));
  for (const [ring, ...holes] of polygons) {
    if (level === 0)
      extrude(mesh, 'masonry', ring, site.foundation, y(1.8), colors.masonry, { holes });
    extrude(mesh, 'brick', ring, y(1.77), y(eave), colors.brick, { holes, top: false });
    for (const wall of spans(ring)) {
      if (wall.length < 0.2) continue;
      const foot = (u) => wall.P(u, y(eave), 0);
      const start = acrossRoof(xy(foot(0))),
        end = acrossRoof(xy(foot(wall.length)));
      const crossing = (wall.length * (mid - start)) / (end - start);
      const cuts =
        crossing > 0.001 && crossing < wall.length - 0.001
          ? [0, crossing, wall.length]
          : [0, wall.length];
      for (let i = 1; i < cuts.length; i++) {
        const a = foot(cuts[i - 1]),
          b = foot(cuts[i]);
        const c = [b[0], height(xy(b)), b[2]],
          d = [a[0], height(xy(a)), a[2]];
        const tallA = d[1] - a[1] > 0.001,
          tallB = c[1] - b[1] > 0.001;
        if (tallA && tallB) quad4(out, 'brick', a, b, c, d, colors.brick);
        else if (tallA || tallB) tri(out, 'brick', a, b, tallA ? d : c, colors.brick);
      }
      const across = Math.abs(wall.along[0] * axis[0] + wall.along[1] * axis[1]);
      if (level === 0) {
        if (across < 0.26 && wall.length > 9)
          steppedGable(
            out,
            wall,
            wall.length * 0.5,
            eave,
            wall.length * 0.94,
            ridge - eave + 1.11,
            level,
          );
        continue;
      }
      const courses = level === 1 ? [14.63, eave - 0.52] : [4.0, 9.41, 14.63, 20.53, eave - 0.52];
      for (const h of courses) material(out, wall, 'trim', 0, wall.length, h, h + 0.235, 0.12);
      if (wall.length < 2.4) continue;
      const bays = Math.max(1, Math.round(wall.length / (level === 1 ? 5.9 : 4.63)));
      const spacing = wall.length / bays;
      for (let i = 0; i < bays; i++) {
        const u = spacing * (i + 0.5),
          w = Math.min(1.62, spacing * 0.5);
        for (const [h, k] of [
          [4.32, 3.26],
          [10.06, 3.41],
          [15.37, 3.5],
          [21.02, 1.69],
        ].filter(([h]) => level >= 2 || h === 10.06 || h === 15.37))
          pane(out, wall, u, h, w, k, level, h === 4.32);
      }
      if (across < 0.26 && wall.length > 9)
        steppedGable(
          out,
          wall,
          wall.length * 0.5,
          eave,
          wall.length * 0.94,
          ridge - eave + 1.11,
          level,
        );
      else if (level >= 1 && wall.length > 32) {
        for (const fraction of [0.31, 0.69])
          steppedGable(out, wall, wall.length * fraction, eave - 0.23, 4.62, 4.59, level);
      }
    }
  }
  for (const side of roof) for (const [ring, ...holes] of side) topCap(out, ring, holes, height);
}

function gate(out, level) {
  const { origin, axis, span, depth } = site.gateFrame;
  const F = facade(origin, axis),
    [a, b] = span,
    e = depth[0],
    d = depth[1];
  const height = 9.1,
    base = 1.8,
    length = b - a;
  const n = level === 0 ? 3 : level === 1 ? 7 : 9,
    step = length / n;
  for (let i = 0; i < n; i++) {
    const u = a + (i + 0.5) * step,
      main = i === (n - 1) / 2;
    const w = Math.min(step * (main ? 0.82 : 0.64), main ? 4.85 : 3.7),
      mid = main ? 5.23 : 4.19;
    fbox(out, 'brick', F, a + i * step, u - w * 0.5, y(base), y(height), e, d, colors.brick);
    fbox(out, 'brick', F, u + w * 0.5, a + (i + 1) * step, y(base), y(height), e, d, colors.brick);
    const arc = roundArch(w * 0.5, level === 0 ? 4 : level >= 2 ? 12 : 6);
    for (let j = 1; j < arc.length; j++) {
      const [j0, h0] = arc[j - 1],
        [j1, h1] = arc[j];
      const p = F.P(u + j0, y(mid + h0), d),
        q = F.P(u + j1, y(mid + h1), d);
      const r = F.P(u + j1, y(mid + h1), e),
        s = F.P(u + j0, y(mid + h0), e);
      quad4(out, 'brick', p, q, F.P(u + j1, y(height), d), F.P(u + j0, y(height), d), colors.brick);
      quad4(out, 'brick', r, s, F.P(u + j0, y(height), e), F.P(u + j1, y(height), e), colors.brick);
      quad4(out, 'trim', s, r, q, p, colors.trim);
      if (level >= 1) {
        quad4(
          out,
          'trim',
          F.P(u + j0, y(mid + h0), d + 0.032),
          F.P(u + j1, y(mid + h1), d + 0.032),
          F.P(u + j1, y(mid + h1 + 0.24), d + 0.032),
          F.P(u + j0, y(mid + h0 + 0.24), d + 0.032),
          colors.trim,
        );
      }
    }
  }
  fbox(out, 'trim', F, a, b, y(8.38), y(8.71), e - 0.16, d + 0.16, colors.trim);
  fbox(out, 'masonry', F, a, b, y(8.96), y(9.19), e - 0.21, d + 0.21, colors.masonry);
}

function spiredTower(out, mesh, tower, level) {
  const { ring, center, crest, role } = tower;
  const clock = role === 'clock';
  const radius = ring.reduce(
    (s, p) => s + Math.hypot(p[0] - center[0], p[1] - center[1]) / ring.length,
    0,
  );
  const shaft = clock ? 35.48 : crest >= 40 ? 30.3 : crest - 8.9;
  extrude(mesh, 'brick', ring, level === 0 ? site.foundation : y(1.76), y(shaft), colors.brick);
  for (const wall of level === 0 ? [] : spans(ring)) {
    if (wall.length < 0.6) continue;
    const courses = level === 1 ? [shaft - 0.62] : [8, 14.65, 20.53, shaft - 0.62];
    for (const h of courses.filter((h) => h < shaft))
      material(out, wall, 'trim', 0, wall.length, h, h + 0.24, 0.16);
    if (level >= 2 && wall.length > 1.26)
      for (const h of [10.25, 17.21, shaft - 3.3])
        pane(
          out,
          wall,
          wall.length * 0.5,
          h,
          Math.min(1.17, wall.length * 0.53),
          2.03,
          level,
          true,
        );
    if (clock && wall.length > 2.81) {
      const u = wall.length * 0.5,
        p = (a, r, d) => wall.P(u + Math.cos(a) * r, y(shaft - 2.6 + Math.sin(a) * r), d);
      const n = level === 0 ? 8 : 20;
      fan(
        out,
        'trim',
        Array.from({ length: n }, (_, i) => p((i * Math.PI * 2) / n, 1.2, 0.2)),
        colors.trim,
      );
      fan(
        out,
        'glass',
        Array.from({ length: n }, (_, i) => p((i * Math.PI * 2) / n, 1.03, 0.217)),
        colors.glass,
      );
      if (level >= 2) {
        quad4(
          out,
          'trim',
          wall.P(u - 0.07, y(shaft - 2.86), 0.228),
          wall.P(u + 0.07, y(shaft - 2.86), 0.228),
          wall.P(u + 0.04, y(shaft - 1.85), 0.228),
          wall.P(u - 0.044, y(shaft - 1.85), 0.228),
          colors.trim,
        );
      }
    }
  }
  const tiers = clock
    ? [
        [0, 1],
        [0.045, 1.04],
        [0.11, 0.93],
        [0.29, 0.59],
        [0.36, 0.64],
        [0.41, 0.65],
        [0.53, 0.54],
        [0.57, 0.61],
        [0.64, 0.5],
        [0.72, 0.35],
        [0.78, 0.27],
        [0.83, 0.27],
        [0.91, 0.15],
        [0.94, 0.16],
        [1, 0.012],
      ]
    : [
        [0, 1],
        [0.069, 1.04],
        [0.14, 0.94],
        [0.35, 0.65],
        [0.44, 0.49],
        [0.53, 0.42],
        [0.63, 0.39],
        [0.73, 0.32],
        [0.9, 0.17],
        [1, 0.014],
      ];
  lathe(
    out,
    'copper',
    center,
    tiers
      .filter((_, i) => level >= 2 || i % (level === 1 ? 2 : 3) === 0 || i === tiers.length - 1)
      .map(([a, r]) => [y(shaft + (crest - shaft) * a), radius * r, radius * r]),
    level === 0 ? 6 : level === 1 ? 8 : 16,
    colors.copper,
  );
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  if (level > 0) {
    extrude(mesh, 'masonry', site.outline, site.foundation, y(1.8), colors.masonry, {
      holes: [site.court],
    });
    if (
      !mesh.addCap(
        'masonry',
        'palette:#ffffff',
        site.court,
        [],
        () => y(1.79),
        [0, 1, 0],
        (p) => p,
        colors.masonry,
      )
    )
      throw new Error('Frederiksborg courtyard cannot be triangulated');
  }
  for (const component of site.wings) wing(out, mesh, component, level);
  gate(out, level);
  for (const tower of site.towers) spiredTower(out, mesh, tower, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
