import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  ring,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.95),
  stone: surface('foundation', 'stone_sandstone_raw', 0.98),
  tile: surface('roof', 'tile_ceramic', 0.93),
  window: surface('window', 'window_grid', 0.74),
  wood: surface('door', 'wood_plain', 0.88),
  iron: surface('trim', 'metal_painted', 0.83),
};
const c = palette({
  ochre: 'c89768',
  sunOchre: 'd0a26f',
  worn: 'dfba86',
  lime: 'ded2b0',
  damp: 'bda589',
  stone: 'a9a79b',
  coolStone: '888c86',
  stoneWarm: 'b1a18b',
  shadow: '55574c',
  open: '3b433b',
  vent: '2a2d25',
  shutter: '9ea79d',
  shutterLine: '6e7c72',
  tile: 'a77160',
  tileSun: 'b27d63',
  tileDull: '947263',
  oak: '6b4433',
  oakLight: '9b7052',
  iron: '524b3f',
  grayGlass: '526166',
});
const grade = floorSampler(site.gradeGrid);
const highEave = 9.06;
const up = [0, 1, 0];
const at = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const tint = (a, b, t) => lerp(a, b, t);

function walls(outline, inward = false) {
  const sign = areaSign(outline) * (inward ? -1 : 1);
  return outline.map((a, i) => edge(a, outline[(i + 1) % outline.length], sign));
}

function ground(wall, u, inset = 0) {
  return grade(xz(wall.p(u, 0, inset)));
}

function planePolygon(out, slot, outer, holes, y, color) {
  const plans = [outer, ...holes].flat();
  const starts = holes.map((_, i) =>
    [outer, ...holes.slice(0, i)].reduce((n, row) => n + row.length, 0),
  );
  const indices = earcut(plans.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices
      .slice(i, i + 3)
      .map((j) => at(plans[j], typeof y === 'number' ? y : y(plans[j])));
    face(out, slot, points, up, color);
  }
}

function wallFace(out, wall, a, b, y0, y1, top, depth, color, slot = 'wall') {
  face(
    out,
    slot,
    [wall.p(a, y0, depth), wall.p(b, y1, depth), wall.p(b, top, depth), wall.p(a, top, depth)],
    wall.normal,
    color,
  );
}

function stucco(out, wall, top, lod, paint = c.ochre) {
  const sections = lod === 0 ? 1 : Math.ceil(wall.length / (lod === 1 ? 6.3 : 3.55));
  for (let i = 0; i < sections; i++) {
    const a = (i * wall.length) / sections,
      b = ((i + 1) * wall.length) / sections,
      ya = ground(wall, a) - 0.23,
      yb = ground(wall, b) - 0.23;
    const shade = tint(
      paint,
      c.sunOchre,
      0.09 + 0.21 * (0.5 + 0.5 * Math.sin(i * 2.41 + wall.length)),
    );
    wallFace(out, wall, a, b, ya, yb, top, 0, shade);
    const capA = ya + 0.49 + 0.16 * Math.sin(i * 3.1),
      capB = yb + 0.49 + 0.16 * Math.sin((i + 1) * 3.1);
    face(
      out,
      'wall',
      [wall.p(a, ya, 0.021), wall.p(b, yb, 0.021), wall.p(b, capB, 0.021), wall.p(a, capA, 0.021)],
      wall.normal,
      tint(c.damp, c.lime, 0.4 + (i % 3) * 0.065),
    );
    if (lod < 2) continue;
    const p = a + (b - a) * 0.22,
      q = a + (b - a) * 0.7;
    const y = ground(wall, (a + b) * 0.5) + 0.68 + (i % 3) * 1.13;
    const shape = [
      [p, y],
      [q, y - 0.11],
      [q - 0.09, y + 0.39],
      [mix(p, q, 0.36), y + 0.57],
      [p - 0.09, y + 0.27],
    ];
    face(
      out,
      'wall',
      shape.map(([u, h]) => wall.p(u, h, 0.024)),
      wall.normal,
      tint(shade, c.lime, 0.44 + (i % 3) * 0.17),
    );
  }
}

function shutters(out, wall, u, y, width, height, lod, barred = false) {
  const a = u - width / 2,
    b = u + width / 2;
  const pigment = barred ? c.open : c.shutter;
  panel(out, barred ? 'window' : 'wood', wall, a, b, y, y + height, 0.053, pigment);
  if (lod < 1) return;
  if (lod === 1) {
    panel(out, 'stone', wall, a - 0.09, b + 0.09, y - 0.095, y + height + 0.1, 0.026, c.stone);
    return;
  }
  for (const [x0, x1] of [
    [a - 0.085, a],
    [b, b + 0.085],
  ])
    trimBlock(out, 'stone', wall, x0, x1, y - 0.08, y + height + 0.1, 0.021, 0.106, c.stone);
  trimBlock(out, 'stone', wall, a - 0.17, b + 0.17, y - 0.13, y + 0.005, 0.02, 0.178, c.coolStone);
  trimBlock(
    out,
    'stone',
    wall,
    a - 0.13,
    b + 0.13,
    y + height,
    y + height + 0.104,
    0.021,
    0.14,
    c.stoneWarm,
  );
  if (lod < 2) return;
  if (barred) {
    for (let i = 1; i <= 5; i++) {
      const x = a + (i * width) / 6;
      panel(out, 'iron', wall, x - 0.014, x + 0.014, y + 0.044, y + height - 0.044, 0.163, c.iron);
    }
  } else {
    panel(
      out,
      'wood',
      wall,
      u - 0.024,
      u + 0.024,
      y + 0.045,
      y + height - 0.05,
      0.106,
      c.shutterLine,
    );
    for (let i = 1; i < (lod === 3 ? 10 : 5); i++) {
      const at = y + height * (i / (lod === 3 ? 10 : 5));
      panel(out, 'wood', wall, a + 0.038, b - 0.038, at - 0.013, at + 0.012, 0.076, c.shutterLine);
    }
  }
}

function arch(out, wall, u, low, spring, rx, ry, lod, slot, fill, trim, depth = 0.075) {
  panel(out, slot, wall, u - rx, u + rx, low, spring, depth, fill);
  const n = [6, 8, 12, 16][lod];
  const curve = Array.from({ length: n + 1 }, (_, j) => {
    const a = (Math.PI * j) / n;
    return wall.p(u - rx * Math.cos(a), spring + ry * Math.sin(a), depth);
  });
  face(out, slot, curve, wall.normal, fill);
  if (lod === 0) return;
  const margin = 0.17;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const p = (angle, width) =>
      wall.p(
        u - (rx + width) * Math.cos(angle),
        spring + (ry + width) * Math.sin(angle),
        depth + 0.024,
      );
    const tone = tint(trim, c.stoneWarm, 0.13 + (i % 3) * 0.1);
    face(out, 'stone', [p(a, 0), p(b, 0), p(b, margin), p(a, margin)], wall.normal, tone);
  }
  for (const sign of [-1, 1]) {
    const a = u + rx * sign,
      b = u + (rx + margin) * sign;
    trimBlock(
      out,
      'stone',
      wall,
      Math.min(a, b),
      Math.max(a, b),
      low - 0.09,
      spring,
      0.026,
      depth + 0.088,
      trim,
    );
  }
}

function corbelGallery(out, wall, lod) {
  const target = lod === 0 ? 3.58 : 1.83;
  const count = Math.max(1, Math.round(wall.length / target));
  const width = wall.length / count;
  const projection = 0.7;
  const crown = 7.29;
  trimBlock(out, 'wall', wall, 0, wall.length, crown, highEave + 0.15, -0.01, projection, c.worn);
  if (lod > 0)
    trimBlock(
      out,
      'stone',
      wall,
      0,
      wall.length,
      8.91,
      9.045,
      -0.03,
      projection + 0.072,
      c.coolStone,
    );
  const n = [3, 5, 9, 12][lod];
  for (let i = 0; i < count; i++) {
    const center = (i + 0.5) * width;
    const px = width * 0.46;
    const at = (j, inset) =>
      wall.p(
        center - px * Math.cos((Math.PI * j) / n),
        6.31 + 0.72 * Math.sin((Math.PI * j) / n),
        inset,
      );
    if (lod > 1) {
      const recess = Array.from({ length: 7 }, (_, j) =>
        wall.p(
          center - px * 0.9 * Math.cos((Math.PI * j) / 6),
          6.18 + 0.77 * Math.sin((Math.PI * j) / 6),
          0.028,
        ),
      );
      face(out, 'wall', recess, wall.normal, tint(c.shadow, c.ochre, 0.24));
    }
    for (let j = 0; j < n; j++) {
      const a = at(j, projection),
        b = at(j + 1, projection);
      if (lod > 0)
        face(
          out,
          'stone',
          [a, b, at(j + 1, 0.032), at(j, 0.032)],
          [0, -1, 0],
          tint(c.coolStone, c.shadow, 0.33),
        );
      const f = (j) => center - px * Math.cos((Math.PI * j) / n);
      face(
        out,
        'wall',
        [a, b, wall.p(f(j + 1), crown, projection), wall.p(f(j), crown, projection)],
        wall.normal,
        tint(c.worn, c.damp, 0.27),
      );
    }
    const a = (i + 1) * width;
    if (i < count - 1) {
      const start = a - width * 0.075,
        end = a + width * 0.075;
      const side =
        lod === 0
          ? [
              [6.35, 0.71],
              [5.48, 0.025],
            ]
          : [
              [6.35, 0.71],
              [5.96, 0.53],
              [5.61, 0.24],
              [5.48, 0.025],
            ];
      for (const [j, b] of side.slice(1).entries()) {
        const a = side[j];
        face(
          out,
          'stone',
          [
            wall.p(start, a[0], a[1]),
            wall.p(end, a[0], a[1]),
            wall.p(end, b[0], b[1]),
            wall.p(start, b[0], b[1]),
          ],
          wall.normal,
          tint(c.stone, c.coolStone, 0.2 + j * 0.11),
        );
      }
      if (lod > 1)
        trimBlock(
          out,
          'stone',
          wall,
          start - 0.023,
          end + 0.023,
          6.29,
          6.42,
          0.025,
          projection + 0.072,
          c.stone,
        );
    }
    panel(
      out,
      'wood',
      wall,
      center - px * 0.53,
      center + px * 0.53,
      7.73,
      8.8,
      projection + 0.014,
      c.vent,
    );
  }
}

function roofStrip(out, chain, inner0, inner1, lod, tone) {
  const lengths = [0];
  for (let i = 1; i < chain.length; i++)
    lengths.push(
      lengths[i - 1] + Math.hypot(chain[i][0] - chain[i - 1][0], chain[i][1] - chain[i - 1][1]),
    );
  const length = lengths.at(-1);
  const knots = [
    ...new Set([
      0,
      ...lengths.map((v) => v / length),
      0.22,
      0.78,
      ...(lod === 0 ? [] : [0.1, 0.39, 0.61, 0.9]),
    ]),
  ].sort((a, b) => a - b);
  const at = (t) => {
    const index = Math.max(
      1,
      lengths.findIndex((x) => x + 1e-8 >= t * length),
    );
    const f = (t * length - lengths[index - 1]) / (lengths[index] - lengths[index - 1]);
    const outer = lerp(chain[index - 1], chain[index], f);
    const inner = lerp(inner0, inner1, t);
    const roofRise = 1.96 * Math.min(1, t / 0.22, (1 - t) / 0.22);
    return [
      at3(outer, highEave + 0.1),
      at3(lerp(outer, inner, 0.47), highEave + 0.1 + roofRise),
      at3(inner, highEave + 0.1),
    ];
  };
  const at3 = ([x, z], y) => [x, y, z];
  const lobes = knots.map(at);
  for (let i = 0; i < lobes.length - 1; i++)
    for (let k = 0; k < 2; k++) {
      const a = lobes[i][k],
        b = lobes[i + 1][k],
        c = lobes[i + 1][k + 1],
        d = lobes[i][k + 1];
      face(
        out,
        'tile',
        [a, b, c],
        up,
        tint(tone, k === 0 ? cTileSun : cTileShadow, (i % 3) * 0.088),
      );
      face(
        out,
        'tile',
        [a, c, d],
        up,
        tint(tone, k === 0 ? cTileSun : cTileShadow, (i % 3) * 0.088),
      );
    }
  if (lod > 1)
    beamPath(
      out,
      'tile',
      lobes.map((row) => row[1]),
      0.17,
      0.15,
      c.tileDull,
    );
}
const cTileSun = c.tileSun;
const cTileShadow = c.tileDull;

function mainBlock(out, lod) {
  const p = site.core,
    h = site.court;
  const exterior = walls(p);
  for (const [i, w] of exterior.entries()) {
    const dominant = [1, 2, 3, 4, 5].includes(i);
    stucco(out, w, highEave + 0.11, lod, i === 4 ? c.sunOchre : c.ochre);
    if (dominant) corbelGallery(out, w, lod);
    const count = Math.max(1, Math.round(w.length / 4.45));
    for (let j = 0; j < count; j++) {
      const offset = ((j + 0.59) * w.length) / count;
      if (offset > w.length - 0.75) continue;
      shutters(out, w, offset, 3.26, 1.11, 1.71, lod);
      if (i !== 1 || Math.abs(offset - 6.75) > 2.02)
        shutters(out, w, offset, ground(w, offset) + 0.9, 1.06, 1.32, lod, true);
    }
  }
  const portal = exterior[1];
  arch(out, portal, 6.75, 0.064, 2.76, 1.1, 1.36, lod, 'wood', c.oak, c.stone, 0.088);
  if (lod > 1) {
    for (const u of [6.19, 6.75, 7.31])
      panel(out, 'wood', portal, u - 0.041, u + 0.041, 0.145, 2.73, 0.108, c.oakLight);
    for (const y of [0.54, 1.13, 1.75, 2.31])
      panel(out, 'wood', portal, 5.72, 7.78, y - 0.041, y + 0.041, 0.107, c.oakLight);
    trimBlock(out, 'stone', portal, 5.55, 7.95, 0.015, 0.088, -0.11, 0.55, c.stoneWarm);
  }

  // Four hip strips share their corner seams and leave the measured open court.
  roofStrip(out, [p[6], p[7], p[0], p[1]], h[0], h[3], lod, c.tileDull);
  roofStrip(out, [p[1], p[2], p[3], p[4]], h[3], h[2], lod, c.tile);
  roofStrip(out, [p[4], p[5]], h[2], h[1], lod, c.tileSun);
  roofStrip(out, [p[5], p[6]], h[1], h[0], lod, c.tileDull);
  for (const [i, w] of exterior.entries())
    if (lod > 0) {
      const projection = [1, 2, 3, 4, 5].includes(i) ? 0.735 : 0.18;
      beam(
        out,
        'wood',
        w.p(0, highEave + 0.16, projection),
        w.p(w.length, highEave + 0.16, projection),
        0.12,
        0.15,
        c.oak,
      );
    }
  for (const w of walls(h, true)) {
    stucco(out, w, highEave + 0.09, lod, c.lime);
    const count = Math.max(1, Math.floor(w.length / 2.75));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * w.length) / count;
      arch(out, w, u, ground(w, u) + 0.14, 1.69, 0.66, 0.71, lod, 'wood', c.open, c.stoneWarm);
      shutters(out, w, u, 4.12, 0.79, 1.42, lod);
    }
  }
  planePolygon(
    out,
    'stone',
    h,
    [],
    [...h].reduce((y, p) => y + grade(p) / h.length, 0) + 0.09,
    c.stoneWarm,
  );
}

function pavilionRoof(out, outline, eave, lod) {
  const center = [0, 1].map((axis) => outline.reduce((s, p) => s + p[axis] / outline.length, 0));
  const outwards = outline.map((p) => lerp(center, p, 1.025));
  const tipA = lerp(lerp(outwards[0], outwards[1], 0.5), center, 0.53);
  const tipB = lerp(lerp(outwards[2], outwards[3], 0.5), center, 0.53);
  for (const [i, row] of [
    [0, [outwards[0], outwards[1], tipA]],
    [1, [outwards[1], outwards[2], tipB, tipA]],
    [2, [outwards[2], outwards[3], tipB]],
    [3, [outwards[3], outwards[0], tipA, tipB]],
  ]) {
    face(
      out,
      'tile',
      row.map((p) => at(p, eave + (p === tipA || p === tipB ? 1.32 : 0))),
      up,
      i % 2 ? c.tileSun : c.tileDull,
    );
  }
  planePolygon(out, 'wood', outwards, [], eave - 0.018, c.oak);
  if (lod > 0)
    beamPath(
      out,
      'wood',
      outwards.map((p) => at(p, eave - 0.037)),
      0.17,
      0.16,
      c.oak,
      true,
    );
}

function openLoggia(out, outline, lod) {
  const eave = 6.29,
    sill = 1.92;
  const sides = walls(outline);
  for (const [i, w] of sides.entries()) {
    const open = i === 1 || i === 2;
    stucco(out, w, open ? sill : eave + 0.02, lod, c.sunOchre);
    if (!open) continue;
    const count = Math.max(3, Math.round(w.length / 1.52));
    if (lod > 0)
      trimBlock(out, 'stone', w, 0, w.length, sill - 0.047, sill + 0.112, -0.05, 0.07, c.stoneWarm);
    for (let j = 0; j <= count; j++) {
      const u = 0.165 + (j * (w.length - 0.33)) / count;
      const p = w.p(u, 0, 0.017);
      if (lod < 2)
        trimBlock(out, 'stone', w, u - 0.137, u + 0.137, sill, eave, -0.115, 0.147, c.stone);
      else
        ring(
          out,
          'stone',
          [p[0], p[2]],
          [
            [sill, 0.174],
            [sill + 0.15, 0.174],
            [sill + 0.26, 0.123],
            [eave - 0.37, 0.105],
            [eave - 0.21, 0.17],
            [eave, 0.195],
          ],
          lod === 3 ? 9 : 6,
          c.stone,
        );
    }
    const base = [w.length * 0.171, w.length * 0.5, w.length * 0.829];
    for (const u of base) {
      const low = ground(w, u) + 0.14;
      arch(
        out,
        w,
        u,
        low,
        -0.39,
        w.length * 0.105,
        1.01,
        lod,
        'window',
        c.grayGlass,
        c.lime,
        0.068,
      );
      if (lod > 1) {
        const rx = w.length * 0.105;
        for (const p of [-0.6, 0, 0.6])
          panel(
            out,
            'wood',
            w,
            u + rx * p - 0.028,
            u + rx * p + 0.028,
            low + 0.05,
            -0.45,
            0.092,
            c.oak,
          );
        for (const y of [-1.9, -1.31, -0.72])
          panel(out, 'wood', w, u - rx + 0.078, u + rx - 0.078, y - 0.025, y + 0.025, 0.091, c.oak);
      }
    }
  }
  planePolygon(out, 'stone', outline, [], sill + 0.035, c.stoneWarm);
  pavilionRoof(out, outline, eave, lod);
}

function build(out, lod) {
  mainBlock(out, lod);
  for (const [i, part] of site.parts.entries()) {
    const outline = part.outline;
    if (i === 1) {
      openLoggia(out, outline, lod);
      continue;
    }
    const eave = i === 0 ? 6.02 : 5.91;
    for (const w of walls(outline)) {
      stucco(out, w, eave + 0.008, lod, i === 0 ? c.worn : c.sunOchre);
      if (w.length > 3.7) shutters(out, w, w.length * 0.51, 2.07, 0.91, 1.48, lod);
    }
    pavilionRoof(out, outline, eave, lod);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
