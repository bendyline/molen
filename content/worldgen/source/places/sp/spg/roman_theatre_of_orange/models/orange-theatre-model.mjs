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
  roundArch,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  carving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  seating: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  canopy: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const ashlar = rgb('ad9c84');
const worn = rgb('9d8e76');
const seatTints = ['ae9e85', 'a6977e', 'b4a58b', 'ac9b81'].map(rgb);
const trim = rgb('bcb09b');
const shadow = rgb('65594c');
const roof = rgb('72868c');
const grey = rgb('7e817b');
const tile = rgb('a8826d');
const F = wallFace(...site.wallEnds);
const h = (y) => site.floor + y;
const p = (u, y, v) => F.P(u + F.length / 2, h(y), v);
const xz = ([x, , z]) => [x, z];
const rim = site.portions[251208240];

function cavea(out, mesh, level) {
  const skip = [16, 8, 2, 1][level];
  const arcs = site.arc.filter((_, i) => i % skip === 0);
  const [u, v] = site.caveaCenter;
  const at = ({ theta, rim, inner }, t, y, offset = 0) => {
    const r = inner + (rim - inner) * t + offset;
    return p(u + r * Math.cos(theta), y, v + r * Math.sin(theta));
  };
  const [a, b, c] = [
    [0.0, 0.31, 0, 5.82],
    [0.36, 0.64, 6.17, 11.81],
    [0.69, 1, 12.17, 18.7],
  ];
  const tiers = [a, [a[1], b[0], a[3], b[2]], b, [b[1], c[0], b[3], c[2]], c];
  for (const [j, [start, end, y0, y1]] of tiers.entries()) {
    const terrace = j % 2 !== 0;
    const rows = terrace ? 1 : [2, 7, 13, 16][level];
    for (let i = 0; i < rows; i++) {
      const x = start + ((end - start) * i) / rows,
        z = start + ((end - start) * (i + 1)) / rows;
      const height = y0 + ((y1 - y0) * (i + 1)) / rows;
      const previous = y0 + ((y1 - y0) * i) / rows;
      for (let k = 0; k < arcs.length - 1; k++) {
        const [A, B] = [arcs[k], arcs[k + 1]];
        const aisle =
          level >= 2 &&
          [0.15, 0.325, 0.5, 0.675, 0.85].some(
            (t) => Math.abs((k + 0.5) / (arcs.length - 1) - t) < 0.018,
          );
        const inset = aisle ? 0.12 : 0;
        const y = height - inset;
        const color =
          terrace || aisle ? worn : seatTints[(Math.floor(i / 3) + j + Math.floor(k / 8)) % 4];
        quad4(out, 'seating', at(A, x, y), at(B, x, y), at(B, z, y), at(A, z, y), color);
        quad4(
          out,
          'seating',
          at(A, x, previous - inset),
          at(B, x, previous - inset),
          at(B, x, y),
          at(A, x, y),
          worn,
        );
      }
      const west = arcs.at(-1);
      const east = arcs[0];
      // Stone cheeks support the bank and close the cuts beside the stepped rows.
      quad4(
        out,
        'ashlar',
        at(east, z, -4.3),
        at(east, x, -4.3),
        at(east, x, height),
        at(east, z, height),
        ashlar,
      );
      quad4(
        out,
        'ashlar',
        at(west, x, -4.3),
        at(west, z, -4.3),
        at(west, z, height),
        at(west, x, height),
        worn,
      );
    }
  }
  for (let i = 0; i < arcs.length - 1; i++) {
    const A = arcs[i],
      B = arcs[i + 1];
    quad4(
      out,
      'seating',
      at(A, 1, 18.7),
      at(B, 1, 18.7),
      at(B, 1, 18.7, 1.48),
      at(A, 1, 18.7, 1.48),
      worn,
    );
  }
  // The mapped outer wall closes the rear of the cavea. At the skyline level retain the arc only.
  const back = level === 0 ? rim.filter((_, i) => i % 5 === 0) : rim;
  // It stands on the base, whose edge runs in the same plane: carried down, the two flickered.
  extrude(mesh, 'ashlar', back, h(0.04), h(23.82), worn, { topSlot: 'carving', topColor: trim });
  if (level >= 2) {
    const edge = outwardRing(back);
    for (let i = 0; i < edge.length; i++) {
      const face = wallFace(edge[i], edge[(i + 1) % edge.length]);
      if (face.length < 3.1 || i % 2 === 0) continue;
      opening(out, face, face.length / 2, h(19.2), 0.88, 2.46, {
        head: 'round',
        glassSlot: 'shade',
        frameSlot: 'carving',
        frame: ashlar,
        glass: shadow,
        frameWidth: 0.12,
      });
    }
  }
}

function wallDetail(out, face, level) {
  for (const [y0, y1] of [
    [1.26, 1.59],
    [10.13, 10.55],
    [19.71, 20.1],
    [28.35, 28.62],
    [35.68, 35.97],
  ]) {
    fbox(out, 'carving', face, 0.06, face.length - 0.06, h(y0), h(y1), -0.022, 0.21, trim);
  }
  for (let i = 0; i < 17; i += level >= 2 ? 1 : 2) {
    const x = 3.98 + (i * (face.length - 7.96)) / 16;
    fbox(
      out,
      'ashlar',
      face,
      x - 0.34,
      x + 0.34,
      h(2),
      h(10.12),
      0.018,
      0.15,
      i % 3 ? ashlar : worn,
    );
    if (level >= 2) {
      for (const y of [12.4, 21.7, 29.61])
        fbox(out, 'shade', face, x - 0.125, x + 0.125, h(y), h(y + 0.31), 0.03, 0.035, shadow);
    }
  }
  for (const i of level >= 2 ? [7, 17, 28, 39, 51, 63, 75, 86, 97] : [7, 28, 51, 75, 97])
    opening(out, face, i, h(0.02), i === 51 ? 2.95 : 1.5, i === 51 ? 4.85 : 3.29, {
      head: 'round',
      glassSlot: 'shade',
      frameSlot: 'carving',
      frame: worn,
      glass: shadow,
      frameWidth: 0.22,
      sill: false,
    });
}

function wings(out, mesh, level) {
  for (const [i, id] of [129089229, 129089228].entries()) {
    const outline = site.portions[id];
    const ring =
      level === 0 ? outline.filter((_, j) => j % 5 === 0) : outline.filter((_, j) => j % 2 === 0);
    extrude(mesh, 'ashlar', ring, h(-4.4), h(32.86), i ? ashlar : worn, { top: false });
    const z0 = i ? 30.3 : -51.7,
      z1 = i ? 51.9 : -31.45;
    const slope = (u) => (i ? 33.0 + (u - z0) * 0.144 : 36.03 - (u - z0) * 0.145);
    quad4(
      out,
      'tile',
      p(z1, slope(z1), 1.2),
      p(z0, slope(z0), 1.2),
      p(z0, slope(z0), 18.71),
      p(z1, slope(z1), 18.71),
      tile,
    );
    for (const v of [1.2, 18.71]) {
      const Q = [p(z0, 32.86, v), p(z1, 32.86, v), p(z1, slope(z1), v), p(z0, slope(z0), v)];
      quad4(out, 'ashlar', ...(v > 10 ? Q : Q.toReversed()), ashlar);
    }
    const u = i ? z1 : z0;
    const Q = [p(u, 32.86, 1.2), p(u, 32.86, 18.71), p(u, slope(u), 18.71), p(u, slope(u), 1.2)];
    quad4(out, 'ashlar', ...(i ? Q.toReversed() : Q), ashlar);
    if (level >= 1) {
      const face = wallFace(xz(p(z0, 0, 18.71)), xz(p(z1, 0, 18.71)));
      opening(out, face, face.length * 0.51, h(1.16), 3.35, 5.1, {
        head: 'round',
        glassSlot: 'shade',
        frameSlot: 'carving',
        frame: trim,
        glass: shadow,
        frameWidth: 0.26,
      });
      for (const y of [10.72, 19, 28.42])
        fbox(out, 'carving', face, 0.12, face.length - 0.19, h(y), h(y + 0.22), 0.019, 0.2, trim);
    }
  }
}

function column(out, mesh, { u, v, y, height, radius }, level) {
  const center = xz(p(u, 0, v));
  const sides = [4, 6, 8, 12][level];
  tower(mesh, 'carving', center, radius * 1.28, sides, h(y), h(y + 0.33), worn);
  lathe(
    out,
    'carving',
    center,
    [
      [h(y + 0.28), radius, radius],
      [h(y + height - 0.28), radius * 0.83, radius * 0.83],
    ],
    sides,
    trim,
  );
  tower(mesh, 'carving', center, radius * 1.27, sides, h(y + height - 0.28), h(y + height), trim);
}

function recessedArch(out, face, u, y, w, head, top, level) {
  const r = w / 2;
  const arc = roundArch(r, [4, 6, 9, 14][level]);
  const P = (a, b, d) => face.P(u + a, h(b), d);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, b] = arc[i],
      [c, d] = arc[i + 1];
    const j = head + b,
      k = head + d;
    quad4(out, 'ashlar', P(a, j, 0), P(c, k, 0), P(c, top, 0), P(a, top, 0), ashlar);
    quad4(out, 'seating', P(c, k, 0), P(a, j, 0), P(a, j, -1.3), P(c, k, -1.3), worn);
    if (level >= 1)
      quad4(
        out,
        'carving',
        P(a, j, 0.055),
        P(c, k, 0.055),
        P(c, k + 0.23, 0.055),
        P(a, j + 0.23, 0.055),
        trim,
      );
  }
  quad4(out, 'seating', P(-r, y, -1.3), P(-r, y, 0), P(-r, head, 0), P(-r, head, -1.3), worn);
  quad4(out, 'seating', P(r, y, 0), P(r, y, -1.3), P(r, head, -1.3), P(r, head, 0), worn);
  fbox(out, 'seating', face, u - r, u + r, h(y - 0.29), h(y), -1.3, 0, worn);
}

function stageFacade(out, mesh, level) {
  const face = wallFace(xz(p(-30.8, 0, 7.18)), xz(p(30.3, 0, 7.18)));
  const span = face.length;
  fbox(out, 'ashlar', face, 0, span, h(0.73), h(35.95), -2.45, -1.35, worn);
  let start = 0;
  for (const [t, w, spring, top] of [
    [0.18, 3.1, 5.19, 8.72],
    [0.5, 4.87, 6.59, 10.6],
    [0.82, 3.1, 5.19, 8.72],
  ]) {
    const x = span * t;
    fbox(out, 'ashlar', face, start, x - w / 2, h(0.73), h(10.8), -1.36, 0.01, ashlar);
    recessedArch(out, face, x, 1.04, w, spring, top, level);
    fbox(out, 'ashlar', face, x - w / 2, x + w / 2, h(top), h(10.8), -1.36, 0.01, ashlar);
    start = x + w / 2;
  }
  fbox(out, 'ashlar', face, start, span, h(0.73), h(10.8), -1.36, 0.01, ashlar);
  const columns = level === 0 ? [-22, 22] : [-27, -20, -12, -6, 6, 12, 20, 27];
  for (const u of columns)
    column(out, mesh, { u, v: 8.17, y: 1.1, height: 9.38, radius: 0.44 }, level);
  for (const [y, j, d] of [
    [10.8, 11.4, 0.4],
    [18.32, 18.79, 0.39],
    [25.06, 25.58, 0.32],
    [32.69, 33.08, 0.28],
  ]) {
    fbox(out, 'carving', face, 0.03, span - 0.04, h(y), h(j), -1.43, d, trim);
  }
  fbox(out, 'ashlar', face, 0, span, h(11.4), h(32.69), -1.41, -0.42, ashlar);
  fbox(out, 'ashlar', face, 0, span * 0.455, h(18.79), h(26.1), -0.45, 0.08, ashlar);
  fbox(out, 'ashlar', face, span * 0.545, span, h(18.79), h(26.1), -0.45, 0.08, ashlar);
  if (level >= 1) {
    for (const u of [0.08, 0.18, 0.32, 0.5, 0.68, 0.82, 0.92]) {
      const w = u === 0.5 ? 3.98 : 2.27,
        y = u === 0.5 ? 19.14 : 12.05,
        head = u === 0.5 ? 25.14 : 16.2;
      opening(out, face, span * u, h(y), w, head - y, {
        head: 'round',
        glassSlot: 'shade',
        frameSlot: 'carving',
        frame: trim,
        glass: shadow,
        frameWidth: 0.24,
        d: 0.105,
      });
    }
    if (level >= 2) {
      const center = xz(p(0.15, 0, 7.53));
      fbox(
        out,
        'carving',
        face,
        span * 0.5 - 0.77,
        span * 0.5 + 0.77,
        h(19.58),
        h(20.05),
        0.09,
        0.76,
        trim,
      );
      lathe(
        out,
        'carving',
        center,
        [
          [20.01, 0.38],
          [20.41, 0.46],
          [21.53, 0.37],
          [22.37, 0.54],
          [22.65, 0.26],
          [22.9, 0.19],
          [23.26, 0.28],
          [23.4, 0.12],
        ].map(([y, r]) => [h(y), r, r * 0.7]),
        level === 2 ? 8 : 12,
        trim,
      );
      for (const side of [-1, 1])
        beam(
          out,
          'carving',
          p(0.15 + side * 0.41, 22.48, 7.53),
          p(0.15 + side * 0.47, 21.52, 7.59),
          0.23,
          0.26,
          trim,
        );
    }
  }
}

function canopy(out, mesh, level) {
  const ring = site.portions[129089227];
  extrude(
    mesh,
    'canopy',
    level === 0 ? ring.filter((_, i) => i % 5 === 0) : ring,
    h(35.91),
    h(36.45),
    roof,
  );
  if (level >= 1)
    for (let i = 0; i < 13; i++) {
      const u = -30.05 + 5 * i;
      beam(out, 'metal', p(u, 35.77, 0.96), p(u, 35.77, 18.43), 0.19, 0.29, grey);
      if (level >= 2) beam(out, 'metal', p(u, 35.65, 12.44), p(u, 34.01, 4.55), 0.13, 0.14, grey);
    }
}

function theatre(out, level) {
  const mesh = withFootprintCaps(out);
  const outline = level === 0 ? site.outline.filter((_, i) => i % 3 === 0) : site.outline;
  extrude(mesh, 'seating', outline, h(-6.1), h(0.061), worn);
  const lowFootprint = (ring) => (level === 0 ? ring.filter((_, i) => i % 3 === 0) : ring);
  extrude(mesh, 'seating', lowFootprint(site.orchestra), h(0.04), h(0.16), seatTints[2]);
  extrude(mesh, 'seating', lowFootprint(site.stage), h(0.05), h(1.04), seatTints[1]);
  fbox(out, 'ashlar', F, 0, F.length, h(-4), h(36.99), 0, 1.2, ashlar);
  if (level >= 1) wallDetail(out, wallFace(...site.wallEnds.toReversed()), level);
  wings(out, mesh, level);
  stageFacade(out, mesh, level);
  canopy(out, mesh, level);
  cavea(out, mesh, level);
}

export const buildSkyline = outward((out) => theatre(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => theatre(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => theatre(out, 2), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => theatre(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
