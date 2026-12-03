import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  pairs,
  palette,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const x0 = -site.width * 0.5,
  x1 = -x0,
  z0 = -site.depth * 0.5,
  z1 = -z0;
const base = site.base,
  loggiaFloor = 5.35,
  loggiaCeiling = 10.95,
  eave = 14.91;
const flatUp = [0, 1, 0];
const plaster = 'plaster',
  stone = 'stone',
  wood = 'wood',
  glass = 'glass',
  roof = 'roof',
  iron = 'iron';
const c = palette({
  wall: 'dfdace',
  base: 'b4aea0',
  mottled: 'c3bcb0',
  jamb: 'b4a98f',
  sunstone: 'c6ba9e',
  cornice: 'bdb6a1',
  threshold: '999791',
  loggia: 'b7b0a2',
  soffit: 'aaa08b',
  vault: 'c1b7a3',
  rib: '827767',
  shutter: '395c52',
  shutterPale: '4e6d61',
  shutterShadow: '263f3a',
  glazing: '434647',
  reflected: '7e8881',
  door: '6a5540',
  doorLight: '896f50',
  attic: '4b4134',
  fascia: '5c4d3a',
  tile: 'a56a54',
  tileLight: 'ac7457',
  tileDark: '895a49',
  rail: '454945',
});
export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.93),
  stone: surface('trim', 'stone_sandstone_raw', 0.93),
  wood: surface('trim', 'wood_plain', 0.9),
  glass: surface('trim', 'metal_painted', 0.5, 0.09),
  roof: surface('roof', 'tile_ceramic', 0.91),
  iron: surface('trim', 'metal_bronze_cast', 0.81, 0.22),
};

const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const plane = (along, normal) => ({ p: along, normal });
const west = plane((z, y, d = 0) => [x0 - d, y, z], [-1, 0, 0]);
const north = plane((x, y, d = 0) => [x, y, z0 - d], [0, 0, -1]);
const southWall = plane((x, y, d = 0) => [x, y, z1 + d], [0, 0, 1]);
const eastWall = plane((z, y, d = 0) => [x1 + d, y, z], [1, 0, 0]);
const block = (out, slot, lo, hi, col) => box(out, slot, lo, hi, col);
const panel = (out, slot, w, u, v, y, Y, d, color) =>
  face(out, slot, [w.p(u, y, d), w.p(v, y, d), w.p(v, Y, d), w.p(u, Y, d)], w.normal, color);

function polygon(out, slot, wall, points, depth, col, holes = []) {
  const rings = [points, ...holes],
    vertices = rings.flat();
  const indices = earcut(
    vertices.flat(),
    holes.map((_, i) => rings.slice(0, i + 1).reduce((s, p) => s + p.length, 0)),
  );
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => wall.p(...vertices[k], depth)),
      wall.normal,
      col,
    );
}

function arch(u, r, low, spring, cap, n) {
  const ellipse = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [u + r * Math.cos(a), spring + (cap - spring) * Math.sin(a)];
  });
  return [[u - r, low], [u + r, low], ...ellipse];
}

function rim(out, w, a, b, { inner, outer, skipBottom = false }) {
  for (let i = skipBottom ? 1 : 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(
      out,
      stone,
      [w.p(...a[i], inner), w.p(...a[j], inner), w.p(...b[j], outer), w.p(...b[i], outer)],
      w.normal,
      i % 4 === 0 ? c.sunstone : c.jamb,
    );
  }
}

function rectangularWindow(out, w, u, b, h, lod, { closed = true, wide = false } = {}) {
  const r = wide ? 0.97 : 0.92;
  const top = b + h;
  panel(out, stone, w, u - r - 0.151, u + r + 0.151, b - 0.175, top + 0.19, 0.065, c.jamb);
  panel(out, glass, w, u - r, u + r, b, top, 0.093, closed ? c.glazing : c.reflected);
  panel(out, stone, w, u - r - 0.26, u + r + 0.26, b - 0.18, b - 0.065, 0.18, c.sunstone);
  if (!closed && lod > 0) {
    panel(out, wood, w, u - 0.061, u + 0.061, b, top, 0.103, c.door);
    for (const y of [b + 0.55, b + 1.07, b + 1.58])
      panel(out, wood, w, u - r, u + r, y - 0.024, y + 0.024, 0.103, c.door);
  }
  const shutters = closed
    ? [
        [u - r + 0.055, u - 0.04],
        [u + 0.04, u + r - 0.055],
      ]
    : [
        [u - r - 0.47, u - r - 0.062],
        [u + r + 0.062, u + r + 0.47],
      ];
  for (const [a, k] of shutters) {
    panel(out, wood, w, a, k, b + 0.055, top - 0.05, 0.132, c.shutter);
    if (lod < 1) continue;
    for (const x of [a + 0.055, k - 0.056])
      panel(out, wood, w, x - 0.038, x + 0.038, b + 0.05, top - 0.038, 0.16, c.shutterPale);
    panel(out, wood, w, a, k, b + 0.075, b + 0.15, 0.162, c.shutterPale);
    panel(out, wood, w, a, k, top - 0.16, top - 0.075, 0.161, c.shutterPale);
    if (lod < 2) continue;
    for (let y = b + 0.22; y < top - 0.19; y += lod === 3 ? 0.117 : 0.24)
      panel(out, wood, w, a + 0.097, k - 0.103, y, y + 0.028, 0.151, c.shutterShadow);
  }
}

function basementWindow(out, w, u, b, lod) {
  const n = lod === 0 ? 4 : 8,
    width = 0.62,
    h = 2.07;
  const hole = arch(u, width, b, b + h - 0.35, b + h, n);
  polygon(out, glass, w, hole, 0.064, c.glazing);
  rim(out, w, hole, arch(u, width + 0.11, b - 0.11, b + h - 0.35, b + h + 0.11, n), {
    inner: 0.077,
    outer: 0.14,
  });
  if (lod === 0) return;
  panel(out, stone, w, u - width - 0.17, u + width + 0.17, b - 0.14, b - 0.055, 0.21, c.jamb);
  for (const x of [u - 0.3, u, u + 0.3])
    panel(out, wood, w, x - 0.032, x + 0.032, b + 0.07, b + h - 0.19, 0.093, c.doorLight);
  for (let y = b + 0.29; y < b + h - 0.33; y += lod === 3 ? 0.24 : 0.41)
    panel(out, wood, w, u - width + 0.045, u + width - 0.045, y, y + 0.055, 0.095, c.doorLight);
}

function doorway(out, w, u, b, lod, { pediment = false } = {}) {
  const r = 0.86,
    h = 2.92;
  panel(out, stone, w, u - r - 0.24, u + r + 0.24, b, b + h + 0.22, 0.065, c.jamb);
  panel(out, wood, w, u - r, u + r, b + 0.07, b + h, 0.102, c.door);
  panel(out, stone, w, u - r - 0.33, u + r + 0.33, b + h + 0.04, b + h + 0.25, 0.21, c.sunstone);
  if (pediment) {
    const left = [u - r - 0.37, b + h + 0.25],
      right = [u + r + 0.37, b + h + 0.25],
      tip = [u, b + h + 0.99];
    const ledge = [left, right, tip];
    polygon(out, stone, w, ledge, 0.245, c.jamb);
    if (lod > 0)
      beamPath(
        out,
        stone,
        [left, tip, right].map((p) => w.p(...p, 0.32)),
        0.13,
        0.21,
        c.sunstone,
      );
  }
  if (lod > 0) {
    panel(out, wood, w, u - 0.03, u + 0.03, b + 0.08, b + h, 0.133, c.attic);
    for (const s of [-1, 1])
      for (const y of [b + 0.55, b + 1.48, b + 2.4])
        panel(
          out,
          wood,
          w,
          u + s * 0.42 - 0.27,
          u + s * 0.42 + 0.27,
          y - 0.31,
          y + 0.31,
          0.127,
          c.doorLight,
        );
  }
}

const lowerArches = [-10.48, -6.24, -1.99, 2.27];
function loggia(out, lod) {
  const r = 1.47,
    spring = 9.13,
    crown = 10.61,
    n = [6, 8, 12, 16][lod];
  const portals = lowerArches.map((u) => arch(u, r, loggiaFloor, spring, crown, n));
  const perimeter = [
    [z0, loggiaFloor - 0.23],
    [z1, loggiaFloor - 0.23],
    [z1, loggiaCeiling],
    [z0, loggiaCeiling],
  ];
  polygon(out, plaster, west, perimeter, 0, c.wall, portals);
  const reach = 4.03,
    end = 4.18;
  const span = [z0 + 0.07, 4.36];
  const back = plane((z, y, d = 0) => [x0 + end - d, y, z], west.normal);
  panel(out, plaster, back, ...span, loggiaFloor - 0.06, loggiaCeiling, 0, c.loggia);
  block(
    out,
    stone,
    [x0, loggiaFloor - 0.21, span[0]],
    [x0 + end, loggiaFloor, span[1]],
    c.threshold,
  );
  const floor = [x0 + end, loggiaFloor, span[1]],
    ceiling = [x0 + end, loggiaCeiling, span[1]];
  for (const z of span) {
    const f = z === span[0] ? 1 : -1;
    face(
      out,
      plaster,
      [
        [x0, loggiaFloor, z],
        [floor[0], floor[1], z],
        [ceiling[0], ceiling[1], z],
        [x0, loggiaCeiling, z],
      ],
      [0, 0, f],
      c.soffit,
    );
  }
  face(
    out,
    plaster,
    [
      [x0, loggiaCeiling, span[0]],
      [x0, loggiaCeiling, span[1]],
      ceiling,
      [ceiling[0], ceiling[1], span[0]],
    ],
    [0, -1, 0],
    c.soffit,
  );
  for (const [i, hole] of portals.entries()) {
    const u = lowerArches[i];
    rim(out, west, hole, arch(u, r + 0.125, loggiaFloor, spring, crown + 0.125, n), {
      inner: 0.034,
      outer: 0.082,
      skipBottom: true,
    });
    for (const [a, b] of pairs(hole.slice(2))) {
      const normal = [0, -1, -((a[0] + b[0]) * 0.5 - u) * 0.56];
      face(
        out,
        plaster,
        [west.p(...a, -0.005), west.p(...b, -0.005), west.p(...b, -reach), west.p(...a, -reach)],
        normal,
        c.vault,
      );
    }
    for (const s of [-1, 1]) {
      const at = u + s * r;
      face(
        out,
        stone,
        [
          west.p(at, loggiaFloor, 0),
          west.p(at, spring, 0),
          west.p(at, spring, -0.58),
          west.p(at, loggiaFloor, -0.58),
        ],
        [0, 0, -s],
        c.jamb,
      );
    }
    if (lod > 0) {
      rectangularWindow(out, back, u, loggiaFloor + 0.38, 2.67, lod, { closed: false });
      const rail = loggiaFloor + 0.96;
      beam(
        out,
        iron,
        west.p(u - r + 0.1, rail, -0.09),
        west.p(u + r - 0.1, rail, -0.09),
        0.052,
        0.048,
        c.rail,
      );
      for (let z = u - r + 0.16; z < u + r - 0.14; z += lod === 3 ? 0.23 : 0.47)
        beam(
          out,
          iron,
          west.p(z, loggiaFloor + 0.04, -0.09),
          west.p(z, rail, -0.09),
          0.023,
          0.026,
          c.rail,
        );
      if (lod > 1) {
        const archRib = arch(u, r - 0.046, loggiaFloor, spring, crown - 0.049, 10).slice(2);
        for (const d of [-0.2, -1.7, -3.9])
          beamPath(
            out,
            stone,
            archRib.map((p) => west.p(...p, d)),
            0.105,
            0.13,
            c.rib,
          );
        beamPath(
          out,
          stone,
          [
            [-0.15, spring, -0.2],
            [-0.035, crown - 0.04, -2.05],
            [0.15, spring, -3.9],
          ].map(([z, y, d]) => west.p(u + z * 0.6, y, d)),
          0.066,
          0.1,
          c.rib,
        );
      }
    }
  }
}

function elevations(out, lod) {
  const bounds = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  shell(
    out,
    bounds,
    () => base,
    eave,
    { wall: plaster, color: c.wall },
    (i) => i !== 3,
  );
  panel(out, plaster, west, z0, z1, base, loggiaFloor - 0.23, 0, c.mottled);
  panel(out, plaster, west, z0, z1, loggiaCeiling, eave, 0, c.wall);
  for (const w of [north, southWall, eastWall])
    panel(out, plaster, w, z0, z1, base, 0.76, 0.023, c.base);
  panel(out, plaster, west, z0, z1, base, 0.52, 0.022, c.base);
  panel(out, stone, west, z0, z1, loggiaFloor - 0.27, loggiaFloor - 0.11, 0.18, c.cornice);
  loggia(out, lod);
  const bays = [...lowerArches, 6.49, 10.73];
  for (const [i, u] of bays.entries())
    rectangularWindow(out, west, u, 11.82, 2.09, lod, { closed: i !== 1 });
  for (const u of bays.slice(4))
    rectangularWindow(out, west, u, 5.67, 4.06, lod, { closed: true, wide: true });
  for (const u of [-10.48, -6.24, 2.27, 6.49, 10.73]) basementWindow(out, west, u, 1.15, lod);
  doorway(out, west, -1.99, 0, lod, { pediment: true });
  doorway(out, north, -1.0, site.stockRoadwardGrade + 0.06, lod);
  for (const [i, x] of bays.entries()) {
    if (i !== 2)
      rectangularWindow(out, north, x, 8.1 + i * 0.23, 1.88, lod, { closed: i % 4 !== 1 });
    rectangularWindow(out, north, x, 12.35, 1.47, lod, { closed: i % 3 !== 1 });
  }
  for (const [i, u] of [-8.55, -4.29, 0.0, 4.26, 8.55].entries()) {
    rectangularWindow(out, southWall, u, 6.17 + i * 0.27, 2.54, lod, { closed: i % 4 !== 2 });
    rectangularWindow(out, southWall, u, 11.91, 1.98, lod, { closed: i % 4 !== 2 });
    if (i % 2 !== 0) basementWindow(out, southWall, u, 1.15, lod);
    rectangularWindow(out, eastWall, u, 10.86, 2.17, lod, { closed: true });
    if (i > 0 && i < 4)
      rectangularWindow(out, eastWall, u, 7.78 + i * 0.31, 1.55, lod, { closed: i % 3 !== 1 });
  }
  if (lod > 1)
    for (const u of [z0 + 0.17, z1 - 0.17])
      panel(
        out,
        stone,
        west,
        u - 0.055,
        u + 0.055,
        loggiaFloor + 0.08,
        eave - 0.2,
        0.044,
        c.cornice,
      );
}

function hippedRoof(out, lod) {
  const left = x0 - 0.78,
    right = x1 + 0.78,
    north = z0 - 0.76,
    south = z1 + 0.76;
  const ridge = 17.3,
    xA = -5.15,
    xB = 5.22;
  const low = eave + 0.16;
  const plan = [
    [left, low, north],
    [right, low, north],
    [right, low, south],
    [left, low, south],
  ];
  const ridgeA = [xA, ridge, 0],
    ridgeB = [xB, ridge, 0];
  block(out, wood, [left, eave - 0.26, north], [right, low, south], c.attic);
  const slopes = [
    [plan[0], plan[1], ridgeB, ridgeA],
    [plan[1], plan[2], ridgeB],
    [plan[2], plan[3], ridgeA, ridgeB],
    [plan[3], plan[0], ridgeA],
  ];
  for (const [i, slope] of slopes.entries())
    face(out, roof, slope, flatUp, [c.tileDark, c.tile, c.tileLight, c.tile][i]);
  if (lod > 0) {
    beam(out, roof, ridgeA, ridgeB, 0.16, 0.2, c.tileLight);
    for (const [i, p] of plan.entries())
      beam(out, roof, p, i === 0 || i === 3 ? ridgeA : ridgeB, 0.13, 0.13, c.tileDark);
  }
  if (lod > 1) {
    for (const [a, b] of pairs([...plan, plan[0]])) {
      const distance = Math.hypot(a[0] - b[0], a[2] - b[2]);
      const outDir = [(a[2] - b[2]) / distance, 0, (b[0] - a[0]) / distance];
      for (let s = 0.25; s < distance - 0.08; s += lod === 3 ? 0.49 : 0.91) {
        const p = a.map((v, i) => mix(v, b[i], s / distance));
        const q = p.map((v, i) => v + outDir[i] * 0.55);
        beam(
          out,
          wood,
          [p[0], eave - 0.29, p[2]],
          [q[0], eave - 0.48, q[2]],
          0.095,
          0.13,
          c.fascia,
        );
      }
      beam(out, wood, [a[0], low + 0.022, a[2]], [b[0], low + 0.022, b[2]], 0.1, 0.122, c.fascia);
    }
  }
  for (const [x, z, y, h] of [
    [4.38, -4.1, 16.38, 1.89],
    [-4.22, 5.25, 16.32, 1.5],
  ]) {
    block(out, plaster, [x - 0.32, y - 0.34, z - 0.35], [x + 0.32, y + h, z + 0.35], c.mottled);
    block(
      out,
      roof,
      [x - 0.45, y + h - 0.09, z - 0.45],
      [x + 0.45, y + h + 0.07, z + 0.45],
      c.tileDark,
    );
    if (lod > 0)
      for (const s of [-1, 1])
        face(
          out,
          glass,
          [
            [x - 0.17, y + h - 0.4, z + s * 0.357],
            [x + 0.17, y + h - 0.4, z + s * 0.357],
            [x + 0.17, y + h - 0.19, z + s * 0.357],
            [x - 0.17, y + h - 0.19, z + s * 0.357],
          ],
          [0, 0, s],
          c.glazing,
        );
  }
}

function rotated(out) {
  return {
    addConvexPolygon(slot, ref, pts, n, uv, color) {
      out.addConvexPolygon(slot, ref, pts.map(world), world(n), uv, color);
    },
    addQuad(slot, ref, pts, n, uv, color) {
      out.addQuad(slot, ref, pts.map(world), world(n), uv, color);
    },
    addTriangle(slot, ref, pts, n, uv, color) {
      out.addTriangle(slot, ref, pts.map(world), world(n), uv, color);
    },
  };
}
function build(builder, lod) {
  const out = rotated(builder);
  elevations(out, lod);
  hippedRoof(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
