import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  panel,
  planarMid,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { surveyOutline: outer, court, base } = site;
const [, , , , towerLeft, towerRight, eastEnd] = outer;
const run = Math.hypot(eastEnd[0] - towerRight[0], eastEnd[1] - towerRight[1]);
const back = eastEnd.map((value, i) => (value - towerRight[i]) * (7.25 / run));
const tower = [
  towerLeft,
  towerRight,
  towerRight.map((v, i) => v + back[i]),
  towerLeft.map((v, i) => v + back[i]),
];
const mainEave = 10.14,
  towerEave = 20.86,
  courtyardFloor = -0.02;
const stone = 'stone',
  trim = 'trim',
  roof = 'roof',
  wood = 'wood',
  iron = 'iron',
  plaster = 'plaster';
const colors = palette({
  masonry: 'c1b7a9',
  coolMasonry: 'b3ac9f',
  lowerStone: '979084',
  sideStone: 'b5ab9c',
  foundation: '8c897e',
  archStone: 'c1b69f',
  frame: 'bfb7a5',
  ledge: 'a59c8a',
  joint: '9a927f',
  courtyard: 'dcc8a9',
  oak: '615443',
  oakGlazed: '574c3e',
  dark: '494d4b',
  blueGray: '626d6d',
  terracotta: '966754',
  clayLight: 'a27459',
  clayDark: '8b5b48',
  eaves: '625747',
});

export const surfaces = {
  stone: surface('wall', 'stone_limestone_raw', 0.97),
  trim: surface('trim', 'stone_sandstone_raw', 0.92),
  roof: surface('roof', 'tile_ceramic', 0.92),
  wood: surface('trim', 'wood_plain', 0.91),
  iron: surface('trim', 'metal_painted', 0.68, 0.08),
  plaster: surface('wall', 'plaster_lime', 0.91),
};

function wallMesh(out, slot, wall, outline, holes, depth, color) {
  const coords = [outline, ...holes].flat();
  let offset = outline.length;
  const starts = holes.map((hole) => {
    const index = offset;
    offset += hole.length;
    return index;
  });
  const indices = triangulate(coords.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => wall.p(...coords[index], depth));
    const normal = normalFor(...points);
    const dot = normal[0] * wall.normal[0] + normal[2] * wall.normal[2];
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      points,
      dot < 0 ? normal.map((v) => -v) : normal,
      ([x, y, z]) => [-x * wall.normal[2] + z * wall.normal[0], y],
      color,
    );
  }
}

const rect = (l, b, r, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];
function archShape(center, radius, sill, shoulder, rise, segments) {
  return [
    [center - radius, sill],
    [center + radius, sill],
    ...Array.from({ length: segments + 1 }, (_, i) => {
      const a = (Math.PI * i) / segments;
      return [center + radius * Math.cos(a), shoulder + rise * Math.sin(a)];
    }),
  ];
}

function reveal(out, wall, opening, frame, innerDepth, outerDepth, lod) {
  const middle = planarMid(opening);
  for (const [[inner, next], i] of pairs(closed(opening)).map((p, i) => [p, i])) {
    const j = (i + 1) % opening.length;
    const p = wall.p(...middle),
      q = wall.p(mix(inner[0], next[0], 0.5), mix(inner[1], next[1], 0.5));
    const inward = p.map((v, k) => v - q[k]);
    face(
      out,
      trim,
      [
        wall.p(...inner, innerDepth),
        wall.p(...next, innerDepth),
        wall.p(...next, outerDepth),
        wall.p(...inner, outerDepth),
      ],
      inward,
      colors.ledge,
    );
    face(
      out,
      trim,
      [
        wall.p(...inner, outerDepth),
        wall.p(...next, outerDepth),
        wall.p(...frame[j], outerDepth),
        wall.p(...frame[i], outerDepth),
      ],
      wall.normal,
      lod === 3 && i % 4 === 1 ? colors.archStone : colors.frame,
    );
  }
}

function windowAt(u, b, width, height, { arched = false, door = false, grille = false } = {}) {
  return { u, b, width, height, arched, door, grille };
}

function windowShapes(w, lod) {
  const { u, b, width, height, arched } = w;
  const half = width / 2,
    rise = arched ? Math.min(width * 0.46, height * 0.38) : 0;
  if (!arched)
    return [
      rect(u - half, b, u + half, b + height),
      rect(u - half - 0.13, b - 0.12, u + half + 0.13, b + height + 0.14),
    ];
  const n = [4, 6, 10, 14][lod];
  return [
    archShape(u, half, b, b + height - rise, rise, n),
    archShape(u, half + 0.18, b - 0.12, b + height - rise, rise + 0.18, n),
  ];
}

function facade(out, w, bottom, top, windows, lod, options = {}) {
  const slot = options.slot ?? stone,
    color = options.color ?? colors.masonry;
  if (lod === 0) {
    panel(out, slot, w, 0, w.length, bottom, top, 0, color);
    for (const win of windows) {
      const [opening, frame] = windowShapes(win, 0);
      wallMesh(out, trim, w, frame, [], 0.025, colors.frame);
      wallMesh(
        out,
        win.door ? wood : iron,
        w,
        opening,
        [],
        0.042,
        win.door ? colors.oakGlazed : colors.dark,
      );
    }
    return;
  }
  const openings = windows.map((win) => windowShapes(win, lod));
  wallMesh(
    out,
    slot,
    w,
    rect(0, bottom, w.length, top),
    openings.map((p) => p[0]),
    0,
    color,
  );
  for (const [i, win] of windows.entries()) {
    const [inner, frame] = openings[i];
    const { u, b, width, height, door, grille } = win;
    const recess = door ? -0.43 : -0.24;
    wallMesh(out, door ? wood : iron, w, inner, [], recess, door ? colors.oakGlazed : colors.dark);
    reveal(out, w, inner, frame, recess, 0.034, lod);
    if (lod > 0 && !door)
      panel(
        out,
        trim,
        w,
        u - width * 0.5 - 0.19,
        u + width * 0.5 + 0.19,
        b - 0.14,
        b - 0.05,
        0.15,
        colors.ledge,
      );
    if (lod > 1 && grille) {
      for (const delta of [-0.28, 0, 0.28])
        panel(
          out,
          iron,
          w,
          u + delta * width - 0.027,
          u + delta * width + 0.027,
          b + 0.07,
          b + height - 0.08,
          -0.02,
          colors.dark,
        );
      for (const f of [0.34, 0.68])
        panel(
          out,
          iron,
          w,
          u - width * 0.5 + 0.037,
          u + width * 0.5 - 0.037,
          b + f * height - 0.022,
          b + f * height + 0.022,
          -0.017,
          colors.dark,
        );
    }
    if (lod > 1 && door) {
      panel(
        out,
        wood,
        w,
        u - 0.028,
        u + 0.028,
        b + 0.025,
        b + height - 0.13,
        recess + 0.022,
        colors.eaves,
      );
      for (const v of [-0.25, 0.25])
        for (const h of [0.3, 0.57]) {
          const x = u + v * width,
            y = b + h * height;
          panel(
            out,
            wood,
            w,
            x - width * 0.15,
            x + width * 0.15,
            y - height * 0.108,
            y + height * 0.108,
            recess + 0.018,
            colors.oak,
          );
        }
    }
  }
}

function offsetRing(points, distance) {
  const sign = areaSign(points);
  return points.map((p, i) => {
    const a = edge(points[(i + points.length - 1) % points.length], p, sign).normal;
    const b = edge(p, points[(i + 1) % points.length], sign).normal;
    const dot = a[0] * b[0] + a[2] * b[2];
    return [
      p[0] + ((a[0] + b[0]) * distance) / (1 + dot),
      p[1] + ((a[2] + b[2]) * distance) / (1 + dot),
    ];
  });
}

function roofSurface(out, outerRing, y, innerRing, innerY, color, slot = roof) {
  const total = [...outerRing, ...innerRing];
  const indices = triangulate(total.flat(), innerRing.length ? [outerRing.length] : []);
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices
      .slice(i, i + 3)
      .map((k) => at(total[k], k < outerRing.length ? y : innerY));
    face(out, slot, triangle, up, color);
  }
}

function roofRing(out, lod) {
  const pavilionRoof = [...outer.slice(0, 4), tower[3], tower[2], outer[6]];
  const ledge = offsetRing(pavilionRoof, 0.49),
    inner = offsetRing(court, -0.22),
    ridge = offsetRing(court, 1.27);
  roofSurface(out, ledge, mainEave + 0.25, ridge, mainEave + 1.77, colors.terracotta);
  roofSurface(out, ridge, mainEave + 1.77, inner, mainEave + 0.13, colors.clayLight);
  const courtSign = -areaSign(court);
  for (const [a, b] of pairs(closed(inner))) {
    const w = edge(a, b, courtSign);
    panel(out, wood, w, 0, w.length, mainEave - 0.12, mainEave + 0.125, 0, colors.eaves);
  }
  if (lod >= 2) {
    for (const [a, b] of pairs(closed(ridge))) {
      const w = edge(a, b, areaSign(ridge));
      panel(out, roof, w, 0, w.length, mainEave + 1.73, mainEave + 1.79, 0, colors.clayDark);
    }
  }
}

function corbels(out, w, eave, count, lod, { from = 0, to = w.length, tall = false } = {}) {
  const pierStart = eave - (tall ? 2.22 : 1.38),
    shoulder = eave - (tall ? 1.53 : 0.91),
    crown = eave - 0.485;
  const span = (to - from) / count,
    beamDepth = tall ? 0.63 : 0.45;
  const silhouette = rect(from, eave - 0.55, to, eave + 0.23);
  if (lod === 0) {
    wallMesh(out, stone, w, silhouette, [], beamDepth, colors.archStone);
    for (let j = 0; j < count; j++) {
      const u = from + span * (j + 0.5);
      wallMesh(
        out,
        wood,
        w,
        archShape(u, span * 0.32, pierStart, shoulder, crown - shoulder, 4),
        [],
        beamDepth + 0.008,
        colors.eaves,
      );
    }
  } else {
    const floor = pierStart + 0.015;
    const arches = Array.from({ length: count }, (_, i) =>
      archShape(
        from + span * (i + 0.5),
        span * 0.34,
        floor,
        shoulder,
        crown - shoulder,
        lod === 3 ? 10 : lod === 2 ? 6 : 4,
      ),
    );
    for (const [i, arch] of arches.entries()) {
      const left = from + span * i,
        right = from + span * (i + 1);
      const lower = [arch[0], ...arch.slice(2).reverse(), arch[1]];
      wallMesh(
        out,
        trim,
        w,
        [
          [left, pierStart],
          ...lower,
          [right, pierStart],
          [right, eave + 0.22],
          [left, eave + 0.22],
        ],
        [],
        beamDepth,
        colors.archStone,
      );
      const middle = planarMid(arch);
      for (let j = 1; j < arch.length; j++) {
        const k = (j + 1) % arch.length;
        const p = w.p(...middle),
          q = w.p(mix(arch[j][0], arch[k][0], 0.5), mix(arch[j][1], arch[k][1], 0.5));
        const inward = p.map((v, index) => v - q[index]);
        face(
          out,
          trim,
          [
            w.p(...arch[j], beamDepth),
            w.p(...arch[k], beamDepth),
            w.p(...arch[k], 0.008),
            w.p(...arch[j], 0.008),
          ],
          inward,
          j % 3 === 0 ? colors.frame : colors.ledge,
        );
      }
      wallMesh(out, wood, w, arch, [], 0.007, colors.eaves);
      for (const [a, b] of [
        [left, arch[0][0]],
        [arch[1][0], right],
      ])
        face(
          out,
          trim,
          [
            w.p(a, pierStart, 0),
            w.p(b, pierStart, 0),
            w.p(b, pierStart, beamDepth),
            w.p(a, pierStart, beamDepth),
          ],
          [0, -1, 0],
          colors.ledge,
        );
    }
  }
  panel(out, wood, w, from, to, eave + 0.02, eave + 0.245, beamDepth + 0.01, colors.eaves);
}

function mainWalls(out, lod) {
  const sign = areaSign(outer);
  for (const [[a, b], i] of pairs(closed(outer)).map((p, i) => [p, i])) {
    if (i === 4) continue;
    const start = i === 5 ? tower[2] : a;
    const w = edge(start, b, sign),
      len = w.length;
    const windows = [];
    if (i === 1) {
      for (const f of [0.17, 0.43, 0.69, 0.9]) windows.push(windowAt(len * f, 5.3, 0.91, 1.23));
      windows.push(windowAt(len * 0.63, 1.25, 0.73, 0.82, { grille: true }));
      if (lod > 0) windows.push(windowAt(len * 0.25, 1.23, 0.65, 0.78, { grille: true }));
    } else if (i === 2) {
      windows.push(
        windowAt(len * 0.54, 5.26, 0.88, 1.25),
        windowAt(len * 0.48, 1.36, 0.73, 0.91, { grille: true }),
      );
    } else if (i === 3) {
      windows.push(windowAt(len * 0.48, 5.28, 0.62, 1.05));
    } else {
      for (const f of i === 0
        ? [0.12, 0.29, 0.48, 0.67, 0.84]
        : i === 5
          ? [0.22, 0.55, 0.83]
          : [0.16, 0.42, 0.66, 0.84]) {
        windows.push(windowAt(len * f, 5.52, 0.72, 1.15));
        if (lod > 0 && f > 0.3)
          windows.push(windowAt(len * f, i === 0 ? 0.2 : 0.77, 0.55, 0.88, { grille: true }));
      }
    }
    facade(out, w, base, mainEave + 0.2, windows, lod, {
      color: i === 1 || i === 2 ? colors.masonry : colors.coolMasonry,
    });
    if (i !== 3) corbels(out, w, mainEave, Math.max(2, Math.round(len / 1.44)), lod);
    else panel(out, wood, w, 0, len, mainEave + 0.019, mainEave + 0.235, 0.2, colors.eaves);
  }
}

function towerWalls(out, lod) {
  const sign = areaSign(tower);
  const roofOutline = offsetRing(tower, 0.72),
    crest = offsetRing(tower, -2.17);
  const caps = triangulate(crest.flat());
  roofSurface(out, roofOutline, towerEave + 0.22, crest, towerEave + 1.18, colors.clayDark);
  for (let i = 0; i < caps.length; i += 3)
    face(
      out,
      roof,
      caps.slice(i, i + 3).map((index) => at(crest[index], towerEave + 1.18)),
      up,
      colors.terracotta,
    );
  for (const [[a, b], i] of pairs(closed(tower)).map((p, i) => [p, i])) {
    const w = edge(a, b, sign),
      mid = w.length * 0.5;
    const bottom = i < 2 ? base : mainEave - 0.54;
    const windows = [];
    if (i === 0) {
      windows.push(
        windowAt(mid, 0, 1.5, 3.12, { arched: true, door: true }),
        windowAt(mid + 0.29, 6.17, 0.76, 1.0),
        windowAt(mid + 0.23, 10.55, 0.8, 0.97),
        windowAt(mid + 0.23, 14.34, 0.72, 1.01),
      );
      if (lod > 0) windows.push(windowAt(mid - 2.13, 2.81, 0.71, 0.68, { grille: true }));
    } else if (i === 1) {
      windows.push(windowAt(mid - 0.8, 6.15, 0.65, 0.92), windowAt(mid + 0.4, 12.87, 0.51, 0.88));
      if (lod > 0) windows.push(windowAt(mid + 0.27, 16.22, 0.44, 0.85));
    } else if (i === 2) {
      windows.push(windowAt(mid + 0.8, 13.75, 0.49, 0.91));
    } else {
      windows.push(windowAt(mid + 0.56, 14.23, 0.49, 0.76));
    }
    facade(out, w, bottom, towerEave + 0.18, windows, lod, {
      color: i === 0 ? colors.masonry : colors.sideStone,
    });
    corbels(out, w, towerEave, 5, lod, { tall: true });
    const prev = edge(tower[(i + tower.length - 1) % tower.length], a, sign);
    const low = towerEave - 2.22,
      high = towerEave + 0.21,
      depth = 0.63;
    const point = prev.p(prev.length, low, depth),
      next = w.p(0, low, depth);
    const outward = w.normal.map((v, k) => v + prev.normal[k]);
    face(
      out,
      trim,
      [point, next, [next[0], high, next[2]], [point[0], high, point[2]]],
      outward,
      colors.archStone,
    );
    face(out, trim, [at(a, low), point, next], [0, -1, 0], colors.ledge);
    if (i === 0 && lod > 0) {
      const wash = Array.from({ length: 16 }, (_, j) => {
        const angle = (j * Math.PI) / 8,
          r = 0.63 + 0.026 * Math.cos(3 * angle);
        return [w.length * 0.78 + r * Math.cos(angle), 6.22 + r * 0.88 * Math.sin(angle)];
      });
      wallMesh(out, plaster, w, wash, [], 0.015, colors.frame);
    }
  }
  const front = edge(towerLeft, towerRight, sign),
    center = front.length * 0.5;
  const threshold = [
    front.p(center - 1, -0.015, 0.01),
    front.p(center + 1, -0.015, 0.01),
    front.p(center + 1, -0.015, 0.36),
    front.p(center - 1, -0.015, 0.36),
  ];
  face(out, trim, threshold, up, colors.ledge);
}

function courtyard(out, lod) {
  const sign = -areaSign(court);
  roofSurface(out, court, courtyardFloor, [], 0, colors.lowerStone, trim);
  for (const [[a, b], i] of pairs(closed(court)).map((p, i) => [p, i])) {
    const w = edge(a, b, sign),
      len = w.length;
    const windows = [];
    if (lod > 0 && len > 4) {
      if (i === 3)
        windows.push(
          windowAt(len * 0.26, 0.19, 1.55, 3.74, { arched: true, door: true }),
          windowAt(len * 0.72, 0.19, 1.94, 4.06, { arched: true, door: true }),
        );
      else if (i !== 5)
        windows.push(windowAt(len * 0.55, 0.2, 1.04, 2.77, { arched: true, door: true }));
      windows.push(windowAt(len * 0.42, 5.32, 0.64, 1.16));
    }
    facade(out, w, courtyardFloor, mainEave + 0.13, windows, lod, {
      slot: plaster,
      color: colors.courtyard,
    });
    if (lod === 3 && i === 3) {
      for (const [f, width] of [
        [0.26, 1.55],
        [0.72, 1.94],
      ]) {
        const u = f * len;
        for (const s of [-0.25, 0, 0.25])
          panel(
            out,
            wood,
            w,
            u + s * width - 0.026,
            u + s * width + 0.026,
            0.23,
            3.57,
            -0.414,
            colors.eaves,
          );
        for (const y of [1.02, 1.59, 2.14, 2.7, 3.3])
          panel(
            out,
            wood,
            w,
            u - width * 0.46,
            u + width * 0.46,
            y - 0.027,
            y + 0.027,
            -0.411,
            colors.eaves,
          );
      }
    }
  }
}

function build(out, lod) {
  mainWalls(out, lod);
  towerWalls(out, lod);
  courtyard(out, lod);
  roofRing(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
