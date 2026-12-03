import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { beam as squaredBeam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  cut: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  vault: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  timber: { slot: 'trim', graph: 'wood_shou_sugi_ban', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.58 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
};

const stone = rgb('ccc1a8');
const ochre = rgb('a99a7e');
const limestone = rgb('d4cbb5');
const inner = rgb('8b806c');
const slate = rgb('555d65');
const slateShades = ['59616a', '505963', '555f67', '606973'].map(rgb);
const timber = rgb('53524b');
const glass = rgb('536066');
const iron = rgb('414942');
const ring = outwardRing(site.nativeLocal);
const half = 1.69;
const stoneTop = 17.55;
const beam = (out, slot, a, b, width, color) => squaredBeam(out, slot, a, b, width, width, color);

function mappedBuilder(out) {
  const toMap = ([x, z]) => [
    x * site.axisX[0] + z * site.axisZ[0],
    x * site.axisX[1] + z * site.axisZ[1],
  ];
  const P = ([x, y, z]) => {
    const [mx, mz] = toMap([x, z]);
    return [mx, y, mz];
  };
  const face = (method) => (slot, ref, points, normal, uv, color) =>
    out[method](slot, ref, points.map(P), P(normal), uv, color);
  return {
    addTriangle: face('addTriangle'),
    addQuad: face('addQuad'),
    addConvexPolygon: face('addConvexPolygon'),
    addCap(slot, ref, outer, holes, y, normal, uv, color) {
      const scratch = new MeshBufferBuilder();
      if (!scratch.addCap('foundation', ref, outer, holes, y, normal, uv, color)) return false;
      const mesh = scratch.finalize();
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const points = [0, 1, 2].map((j) =>
          Array.from(mesh.positions.slice(mesh.indices[i + j] * 3, mesh.indices[i + j] * 3 + 3)),
        );
        out.addTriangle(slot, ref, points.map(P), P(normal), [], color);
      }
      return true;
    },
  };
}

function wing(side) {
  const edge = side * half;
  const result = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    if (side * (p[0] - edge) >= 0) result.push(p);
    if (p[0] < edge !== q[0] < edge) {
      result.push([edge, p[1] + (q[1] - p[1]) * ((edge - p[0]) / (q[0] - p[0]))]);
    }
  }
  return result;
}

/** At the central gate, find the true face lines of the mapped stone body. */
function facadeZ(x, side) {
  const hits = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    if (p[0] <= x === q[0] <= x) continue;
    hits.push(p[1] + (q[1] - p[1]) * ((x - p[0]) / (q[0] - p[0])));
  }
  return side > 0 ? Math.max(...hits) : Math.min(...hits);
}

const facade = (side) => ({
  P: (s, y, depth = 0) => [s * side, y, facadeZ(s * side, side) + depth * side],
});
const grade = (side) => site.passageSlope[side > 0 ? 0 : 1];
const faceQuad = (out, slot, side, a, b, c, d, color) => {
  if (side > 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, d, c, b, a, color);
};

function gateway(out, steps) {
  for (const side of [-1, 1]) extrude(out, 'wall', wing(side), -1.05, stoneTop, stone);
  const spring = 2.28,
    crown = 1.79;
  const arch = pointedArch(half, crown, steps).map(([x, y]) => [x, y + spring]);
  const end = (p, side) => [p[0], p[1] + grade(side), facadeZ(p[0], side)];
  for (let i = 0; i < arch.length - 1; i++) {
    const a = arch[i],
      b = arch[i + 1];
    for (const side of [-1, 1]) {
      const A = end(a, side),
        B = end(b, side);
      faceQuad(out, 'wall', side, A, B, [B[0], stoneTop, B[2]], [A[0], stoneTop, A[2]], stone);
    }
    quad4(out, 'vault', end(b, -1), end(b, 1), end(a, 1), end(a, -1), inner);
  }
  // The pathway continues through the opening at its native grade. Its paving comes from the viewer.
  for (const side of [-1, 1]) {
    const mould = side > 0 ? [0.13, 0.3, 0.48, 0.69, 0.85] : [0.16, 0.34];
    const bands = steps < 5 ? [mould.at(-1)] : mould;
    const F = facade(side);
    let innerArch = arch;
    for (const [j, t] of bands.entries()) {
      const outer = pointedArch(half + t, crown + t * 0.72, steps).map(([x, y]) => [x, y + spring]);
      const p = ([x, y]) => F.P(side * x, y + grade(side), 0.045 + j * 0.043);
      const tint = j % 2 ? stone : limestone;
      for (let i = 0; i < outer.length - 1; i++) {
        faceQuad(
          out,
          'cut',
          side,
          p(innerArch[i]),
          p(innerArch[i + 1]),
          p(outer[i + 1]),
          p(outer[i]),
          tint,
        );
      }
      for (const edge of [-1, 1]) {
        const a = side * edge * innerArch.at(-1)[0],
          b = side * edge * outer.at(-1)[0];
        fbox(
          out,
          'cut',
          F,
          Math.min(a, b),
          Math.max(a, b),
          grade(side) - 0.41,
          spring + grade(side),
          0.036,
          0.065 + j * 0.043,
          tint,
        );
      }
      innerArch = outer;
    }
  }
}

function pointedRoof(out, x, z, y0, y1, rx, rz, sides, bulge = true) {
  const rows = bulge
    ? [
        [y0, 1],
        [y0 + (y1 - y0) * 0.18, 0.77],
        [y0 + (y1 - y0) * 0.58, 0.35],
      ]
    : [[y0, 1]];
  const disk = ([y, r]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides + Math.PI / 4;
      return [x + rx * r * Math.cos(a), y, z + rz * r * Math.sin(a)];
    });
  const rings = rows.map(disk);
  for (let k = 0; k < sides; k++) {
    const next = (k + 1) % sides;
    const tint = slateShades[k % slateShades.length];
    for (let i = 1; i < rings.length; i++)
      quad4(out, 'slate', rings[i - 1][k], rings[i][k], rings[i][next], rings[i - 1][next], tint);
    tri(out, 'slate', rings.at(-1)[k], [x, y1, z], rings.at(-1)[next], tint);
  }
}

function cornice(out, level) {
  const expand = (factor) => ring.map(([x, z]) => [x * factor, z * factor]);
  extrude(out, 'cut', expand(1.02), stoneTop - 0.45, stoneTop - 0.2, limestone);
  extrude(out, 'wall', expand(1.035), stoneTop - 0.2, stoneTop + 1.27, stone);
  extrude(out, 'cut', expand(1.045), stoneTop + 1.27, stoneTop + 1.5, limestone);
  if (level === 0) return;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const n = Math.floor(F.length / (level === 1 ? 1.15 : 0.74));
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n;
      fbox(
        out,
        'cut',
        F,
        u - 0.105,
        u + 0.105,
        stoneTop - 0.94,
        stoneTop - 0.29,
        0.016,
        0.29,
        limestone,
      );
      if (level > 1)
        fbox(
          out,
          'cut',
          F,
          u - 0.087,
          u + 0.087,
          stoneTop - 1.12,
          stoneTop - 0.94,
          0.016,
          0.17,
          ochre,
        );
    }
  }
}

function lantern(out, level) {
  const sides = [7, 10, 14, 18][level];
  const turrets = [
    [-3.77, 1.17, 27.15, 2.14],
    [3.76, 1.02, 26.8, 2.11],
    [-4.4, -2.27, 25.3, 1.7],
    [4.84, -1.69, 25.25, 1.61],
  ];
  const roofBase = stoneTop + 1.43;
  pointedRoof(out, 0, 0, roofBase, 23.5, 6.6, 3.25, sides);
  for (const [x, z, top, r] of turrets) {
    pointedRoof(out, x, z, roofBase - 0.1, top, r, r * 0.86, sides);
    if (level > 0)
      abox(
        out,
        'iron',
        [x - 0.025, top - 0.06, z - 0.025],
        [x + 0.025, top + 0.27, z + 0.025],
        iron,
      );
  }
  // The central spire tapers to an open timber bell lantern on a square gallery.
  const y0 = 20.2,
    deck = 28.53,
    eave = 30.95;
  const bottom = [
    [-2.06, -1.7],
    [2.06, -1.7],
    [2.06, 1.7],
    [-2.06, 1.7],
  ];
  const top = bottom.map(([x, z]) => [x * 0.3, z * 0.36]);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad4(
      out,
      'slate',
      [bottom[i][0], y0, bottom[i][1]],
      [top[i][0], deck, top[i][1]],
      [top[n][0], deck, top[n][1]],
      [bottom[n][0], y0, bottom[n][1]],
      slate,
    );
  }
  abox(out, 'timber', [-0.82, deck - 0.15, -0.8], [0.82, deck + 0.14, 0.8], timber);
  const corners = [
    [-0.65, -0.64],
    [0.65, -0.64],
    [0.65, 0.64],
    [-0.65, 0.64],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [x, z] = corners[i],
      [nx, nz] = corners[(i + 1) % 4];
    abox(out, 'timber', [x - 0.067, deck, z - 0.067], [x + 0.067, eave, z + 0.067], timber);
    beam(out, 'timber', [x, deck + 0.64, z], [nx, deck + 0.64, nz], 0.1, timber);
    if (level > 0) {
      beam(out, 'timber', [x, deck + 0.17, z], [nx, deck + 0.63, nz], 0.045, timber);
      beam(out, 'timber', [nx, deck + 0.17, nz], [x, deck + 0.63, z], 0.045, timber);
      beam(
        out,
        'timber',
        [x, eave - 0.64, z],
        [(x + nx) / 2, eave - 0.04, (z + nz) / 2],
        0.082,
        timber,
      );
    }
  }
  abox(out, 'iron', [-0.24, deck + 0.47, -0.22], [0.24, deck + 0.98, 0.22], iron);
  pointedRoof(out, 0, 0, eave, 34.72, 1.14, 1.13, 4, false);
  abox(out, 'iron', [-0.053, 34.68, -0.053], [0.053, 35.0, 0.053], iron);
}

function gableDormer(out, x, z, side, width, y, level, central = false) {
  const front = side * z;
  const F = { P: (u, h, d = 0) => [u * side, h, (front + d) * side] };
  const height = central ? 4.05 : 2.65;
  const u = x * side;
  const local = [u - width / 2, u + width / 2];
  fbox(
    out,
    central ? 'cut' : 'slate',
    F,
    ...local,
    y,
    y + height * 0.66,
    -0.54,
    0.03,
    central ? limestone : slate,
  );
  tri(
    out,
    central ? 'cut' : 'slate',
    F.P(local[0], y + height * 0.66, 0.03),
    F.P(local[1], y + height * 0.66, 0.03),
    F.P(u, y + height, 0.03),
    central ? limestone : slate,
  );
  gableRoof(
    out,
    'slate',
    [x, z + side * 0.19],
    [x, z - side * 0.92],
    width + 0.22,
    y + height * 0.66,
    y + height,
    0.03,
    slate,
  );
  if (level > 0)
    opening(out, F, u, y + 0.18, width * (central ? 0.68 : 0.65), height * 0.44, {
      glass,
      frame: central ? limestone : timber,
      frameSlot: central ? 'cut' : 'timber',
      frameWidth: 0.11,
      mullions: level > 1 ? 1 : 0,
      transoms: level > 2 ? 1 : 0,
    });
}

function facadeDetail(out, side, level) {
  const F = facade(side);
  const window = (x, y, w, h) =>
    opening(out, F, x, y, w, h, {
      glass,
      frame: ochre,
      frameSlot: 'cut',
      frameWidth: 0.17,
      mullions: level > 1 ? 1 : 0,
      transoms: level > 1 ? 1 : 0,
    });
  if (side > 0) {
    for (const x of [-2.73, 2.84]) window(x, 10.3, 1.88, 2.72);
    for (const x of [-1.63, 1.62]) window(x, 7.16, 0.52, 0.94);
    // Charles VIII occupies the river-side central niche between two smaller reliefs.
    for (const x of [-4.19, 0, 4.15]) {
      const y = x === 0 ? 6.7 : 8.72,
        h = x === 0 ? 3.9 : 2.44,
        w = x === 0 ? 0.9 : 0.69;
      fbox(out, 'vault', F, x - w / 2, x + w / 2, y, y + h, 0.022, 0.18, inner);
      fbox(
        out,
        'cut',
        F,
        x - w / 2 - 0.12,
        x + w / 2 + 0.12,
        y - 0.13,
        y + 0.04,
        0.044,
        0.34,
        limestone,
      );
      fbox(out, 'cut', F, x - 0.19, x + 0.19, y + 0.22, y + h * 0.65, 0.17, 0.36, limestone);
      fbox(out, 'cut', F, x - 0.11, x + 0.11, y + h * 0.65, y + h * 0.78, 0.17, 0.33, limestone);
      if (level > 1)
        tri(
          out,
          'cut',
          F.P(x - w / 2 - 0.1, y + h, 0.27),
          F.P(x + w / 2 + 0.1, y + h, 0.27),
          F.P(x, y + h + 0.45, 0.27),
          limestone,
        );
    }
  } else {
    window(0.59, 10.65, 1.92, 3.06);
    for (const x of [-2.05, 2.2]) window(x, 7.91, 0.66, 1.31);
    const crest = [
      [-1.07, 7.04],
      [1.42, 7.04],
      [1.29, 8.0],
      [0.15, 9.27],
      [-0.94, 8.04],
    ];
    for (let i = 1; i < crest.length - 1; i++)
      tri(
        out,
        'cut',
        F.P(...crest[0], 0.16),
        F.P(...crest[i], 0.16),
        F.P(...crest[i + 1], 0.16),
        ochre,
      );
    if (level > 1) for (let i = -1; i <= 1; i++) window(0.15 + i * 0.47, 7.34, 0.16, 0.66);
  }
  if (level > 1)
    for (const x of [-3.88, -2.0, 0, 2.0, 3.88])
      opening(out, F, x, stoneTop + 0.03, 0.37, 0.54, {
        head: 'pointed',
        glass: inner,
        frame: limestone,
        frameSlot: 'cut',
        frameWidth: 0.11,
      });
}

function build(builder, level) {
  const out = mappedBuilder(builder);
  gateway(out, [4, 6, 10, 14][level]);
  cornice(out, level);
  lantern(out, level);
  for (const side of [-1, 1]) {
    gableDormer(out, 0.22, side * 2.87, side, 1.9, stoneTop + 1.27, level, true);
    if (level > 0) {
      facadeDetail(out, side, level);
      if (side > 0)
        for (const x of [-3.19, 3.2])
          gableDormer(out, x, side * 2.56, side, 1.42, stoneTop + 1.42, level);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
