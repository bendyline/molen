import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { dome, entries, foundation, outline, ribs, sectors } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  panel: { graph: 'concrete_panel', slot: 'wall', roughness: 0.87 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.46, metallic: 0.28 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.35, metallic: 0.06 },
  textile: { localRef: 'palette:#ffffff', name: 'Flag fabric', slot: 'trim', roughness: 0.94 },
};
const stone = rgb('c5c6bd'),
  darkStone = rgb('939d99'),
  pale = rgb('d1d4cc');
const footing = rgb('abaaa0'),
  roofTint = rgb('a2aaa1'),
  greenRoof = rgb('7c8776');
const silver = rgb('c4d0ce'),
  metal = rgb('a5b0ad'),
  darkMetal = rgb('788784');
const glass = rgb('506d78'),
  blue = rgb('4c6672'),
  smoke = rgb('354952'),
  olive = rgb('748789');
const glassChoices = [glass, blue, glass, olive, glass, smoke, blue];

function triangle(out, slot, a, b, c, tint) {
  const [x, y, z] = b.map((n, i) => n - a[i]),
    [u, v, w] = c.map((n, i) => n - a[i]);
  if (Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) > 0.00012)
    tri(out, slot, a, b, c, tint);
}
function quad(out, slot, a, b, c, d, tint) {
  triangle(out, slot, a, b, c, tint);
  triangle(out, slot, a, c, d, tint);
}
function cap(out, rings, y, tint) {
  const vertices = rings.flat();
  const starts = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((n, a) => n + a.length, 0));
  const index = earcut(vertices.flat(), starts);
  for (let j = 0; j < index.length; j += 3) {
    const [a, b, c] = index.slice(j, j + 3).map((i) => vertices[i]);
    const normal = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const points = [a, ...(normal > 0 ? [b, c] : [c, b])].map(([x, z]) => [x, y([x, z]), z]);
    triangle(out, 'roof', ...points, tint);
  }
}
function wall(out, slot, a, b, y0, y1, top0, top1, tint) {
  quad(out, slot, [b[0], y1, b[1]], [a[0], y0, a[1]], [a[0], top0, a[1]], [b[0], top1, b[1]], tint);
}
function onOutline(a, b) {
  const [x, z] = a.map((v, i) => (v + b[i]) / 2);
  return outline.some(([u, v], j) => {
    const p = outline[(j + 1) % outline.length],
      dx = p[0] - u,
      dz = p[1] - v;
    const m = dx * dx + dz * dz;
    const t = ((x - u) * dx + (z - v) * dz) / m;
    return t > -0.00001 && t < 1.00001 && Math.hypot(x - u - t * dx, z - v - t * dz) < 0.0002;
  });
}
function sideEntry(a, b) {
  const mid = a.map((v, i) => (v + b[i]) / 2);
  return entries.find((e) => {
    const [x, z] = mid.map((v, i) => v - e.mid[i]);
    const out = x * e.outside[0] + z * e.outside[1];
    const cross = x * e.tangent[0] + z * e.tangent[1];
    return Math.abs(out) < 0.002 && Math.abs(cross) < e.width + 0.2;
  });
}
function hallway(e, u, d) {
  return [
    e.mid[0] + e.tangent[0] * u + e.outside[0] * d,
    e.mid[1] + e.tangent[1] * u + e.outside[1] * d,
  ];
}
function roofHeight(sector, [x, z]) {
  return sector.base + sector.slope[0] * x + sector.slope[1] * z;
}
function gallery(out, sector, detail) {
  const height = (p) => roofHeight(sector, p);
  for (const rings of sector.geometry) {
    cap(out, rings, height, roofTint);
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.001) continue;
        const h0 = height(a),
          h1 = height(b),
          isExterior = onOutline(a, b);
        const e = isExterior ? sideEntry(a, b) : undefined;
        const frontage =
          isExterior &&
          ((a[0] + b[0]) / 2 > 27 || ((a[1] + b[1]) / 2 > 15 && (a[0] + b[0]) / 2 > -17));
        const lower = e ? e.threshold : frontage ? 0.78 : 2.4;
        wall(out, 'plinth', a, b, foundation, foundation, lower, lower, footing);
        if (e) {
          wall(out, 'panel', a, b, e.threshold + 3.48, e.threshold + 3.48, h0, h1, stone);
          // The park doors stand across the joint of two sectors: each has the wall on its own side
          // only, or the other piece would run back across the doors.
          const along = ([x, z]) =>
            (x - e.mid[0]) * e.tangent[0] + (z - e.mid[1]) * e.tangent[1];
          for (const [from, to] of [
            [a, hallway(e, -e.width, 0)],
            [hallway(e, e.width, 0), b],
          ])
            if (along(to) > along(from))
              wall(
                out,
                'panel',
                from,
                to,
                e.threshold,
                e.threshold,
                e.threshold + 3.48,
                e.threshold + 3.48,
                stone,
              );
        } else if (frontage) {
          const upper = Math.min(h0, h1) - 1.03;
          wall(out, 'glass', a, b, lower, lower, upper, upper, glass);
          wall(out, 'panel', a, b, upper, upper, h0, h1, pale);
          if (detail === 0) continue;
          const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
          const dx = (b[0] - a[0]) / len,
            dz = (b[1] - a[1]) / len;
          const n = Math.max(1, Math.round(len / (detail === 1 ? 5.7 : 3.26)));
          for (let j = 1; j < n; j++) {
            const t = (j * len) / n;
            const p = [a[0] + dx * t + dz * 0.036, a[1] + dz * t - dx * 0.036];
            wall(
              out,
              'steel',
              [p[0] - 0.061 * dx, p[1] - 0.061 * dz],
              [p[0] + 0.061 * dx, p[1] + 0.061 * dz],
              lower,
              lower,
              upper,
              upper,
              metal,
            );
          }
        } else {
          wall(
            out,
            'panel',
            a,
            b,
            lower,
            lower,
            h0,
            h1,
            sector.name === 'west' ? darkStone : stone,
          );
        }
      }
  }
}
function entry(out, e, detail) {
  const d = -0.42,
    y = e.threshold,
    upper = y + 3.43;
  const at = (u, y, depth) => {
    const [x, z] = hallway(e, u, depth);
    return [x, y, z];
  };
  const panel = (slot, l, r, lo, hi, depth, color) =>
    quad4(out, slot, at(r, lo, depth), at(l, lo, depth), at(l, hi, depth), at(r, hi, depth), color);
  panel('glass', -e.width - 0.1, e.width + 0.1, y, upper, d, smoke);
  panel('steel', -e.width, e.width, upper - 0.12, upper + 0.055, d + 0.06, silver);
  const l = -e.width,
    r = e.width;
  quad(out, 'panel', at(l, y, d), at(l, y, 0), at(l, upper, 0), at(l, upper, d), stone);
  quad(out, 'panel', at(r, y, 0), at(r, y, d), at(r, upper, d), at(r, upper, 0), stone);
  quad(out, 'panel', at(r, upper, 0), at(l, upper, 0), at(l, upper, d), at(r, upper, d), darkStone);
  if (detail > 0) {
    const n = e.name === 'park' ? 10 : 6;
    for (let i = 0; i <= n; i++) {
      const u = -e.width + (2 * e.width * i) / n;
      panel('steel', u - 0.042, u + 0.042, y, upper, d + 0.1, metal);
    }
    const main = e.name === 'park' ? 4.65 : 2.9;
    panel('glass', -main, main, y, y + 2.48, d + 0.051, blue);
    for (const u of [-main, -main * 0.5, 0, main * 0.5, main])
      panel('steel', u - 0.049, u + 0.049, y, y + 2.48, d + 0.16, silver);
  }
  const { offsets, ys } = e;
  for (let i = 1; i < offsets.length; i++) {
    const l = offsets[i - 1],
      r = offsets[i],
      lo = ys[i - 1],
      hi = ys[i];
    quad(
      out,
      'plinth',
      at(l, y, -1.25),
      at(r, y, -1.25),
      at(r, hi, e.depth),
      at(l, lo, e.depth),
      pale,
    );
    quad(
      out,
      'plinth',
      at(r, foundation, e.depth),
      at(l, foundation, e.depth),
      at(l, lo, e.depth),
      at(r, hi, e.depth),
      footing,
    );
    if (i === 1)
      quad(
        out,
        'plinth',
        at(l, foundation, -1.25),
        at(l, foundation, e.depth),
        at(l, lo, e.depth),
        at(l, y, -1.25),
        footing,
      );
    if (i === offsets.length - 1)
      quad(
        out,
        'plinth',
        at(r, foundation, e.depth),
        at(r, foundation, -1.25),
        at(r, y, -1.25),
        at(r, hi, e.depth),
        footing,
      );
  }
}
function rays(out, detail) {
  const fanOffsets = [-1.1, -1.4, -1.9, 1.2, 2.1, 1.75, 0.5, 0.26, 0.04, -0.26, -0.4];
  const crests = [12.8, 14.6, 16.1, 16.9, 15.1, 12.5, 13.6, 15, 16.3, 16.75, 15.05];
  ribs.forEach((r, i) => {
    const at = (u, y, depth) => [
      r.root[0] + r.direction[0] * u + r.normal[0] * depth,
      y,
      r.root[1] + r.direction[1] * u + r.normal[1] * depth,
    ];
    const shift = fanOffsets[i],
      crest = crests[i];
    const topProjection = 0.95 - r.reach * 0.02;
    const a = at(-r.width * 0.56, r.lower, 0.56),
      b = at(r.width * 0.56, r.lower + 0.22, 0.56),
      c = at(shift + r.width * 0.49, crest, topProjection),
      d = at(shift - r.width * 0.46, crest - 0.52, topProjection);
    const behind = ([x, y, z]) => [x - r.normal[0] * 0.82, y, z - r.normal[1] * 0.82];
    const A = behind(a),
      B = behind(b),
      C = behind(c),
      D = behind(d);
    quad(out, 'steel', b, a, d, c, i % 3 === 0 ? silver : metal);
    quad(out, 'steel', A, B, C, D, darkMetal);
    quad(out, 'steel', a, A, D, d, i % 2 === 0 ? darkMetal : silver);
    quad(out, 'steel', B, b, c, C, darkMetal);
    quad(out, 'steel', A, a, b, B, darkMetal);
    quad(out, 'steel', c, d, D, C, silver);
    if (detail > 1) {
      const m = a.map((v, j) => (v + b[j]) / 2),
        n = d.map((v, j) => (v + c[j]) / 2);
      beam(
        out,
        'steel',
        [m[0] + r.normal[0] * 0.06, m[1], m[2] + r.normal[1] * 0.06],
        [n[0] + r.normal[0] * 0.06, n[1], n[2] + r.normal[1] * 0.06],
        0.105,
        0.09,
        silver,
      );
    }
  });
}
function cupola(out, detail) {
  const [x, z] = dome.center;
  const sectors = [12, 20, 28, 40][detail],
    rings = [3, 5, 7, 9][detail];
  const domePoint = (a, p, extra = 0) => [
    x + (dome.radius + extra) * Math.cos(a) * Math.sin(p),
    dome.datum + (dome.apex - dome.datum + extra) * Math.cos(p),
    z + (dome.radius + extra) * Math.sin(a) * Math.sin(p),
  ];
  for (let i = 0; i < sectors; i++) {
    const a = (i * 2 * Math.PI) / sectors,
      b = ((i + 1) * 2 * Math.PI) / sectors;
    const p0 = domePoint(a, Math.PI / 2),
      p1 = domePoint(b, Math.PI / 2);
    const col = i % 2 === 0 ? metal : darkMetal;
    wall(
      out,
      'steel',
      [p0[0], p0[2]],
      [p1[0], p1[2]],
      dome.datum - 0.92,
      dome.datum - 0.92,
      dome.datum,
      dome.datum,
      col,
    );
    for (let j = 0; j < rings; j++) {
      const p = (j * Math.PI) / (2 * rings),
        q = ((j + 1) * Math.PI) / (2 * rings);
      quad(
        out,
        'glass',
        domePoint(a, p),
        domePoint(b, p),
        domePoint(b, q),
        domePoint(a, q),
        glassChoices[(i + 2 * j) % glassChoices.length],
      );
      if (detail > 0 && i % 2 === 0)
        beam(out, 'steel', domePoint(a, p, 0.053), domePoint(a, q, 0.053), 0.11, 0.078, silver);
      if (detail > 1 && j > 0 && j % 2 === 0)
        beam(out, 'steel', domePoint(a, p, 0.064), domePoint(b, p, 0.064), 0.073, 0.067, metal);
    }
  }
  abox(out, 'steel', [x - 0.068, 20.93, z - 0.068], [x + 0.068, 23.48, z + 0.068], silver);
  const flagZ = z + 0.026;
  for (const [lo, hi, tint] of [
    [21.77, 22.21, rgb('697953')],
    [22.21, 23.15, rgb('965549')],
  ]) {
    const a = [x + 0.06, lo, flagZ],
      b = [x + 2.45, lo - 0.075, flagZ + 0.14],
      c = [x + 2.45, hi - 0.075, flagZ + 0.14],
      d = [x + 0.06, hi, flagZ];
    quad(out, 'textile', a, b, c, d, tint);
    quad(out, 'textile', d, c, b, a, tint);
  }
}
function capRoofBand(out, sector, x, z, dz) {
  const coords = [
    [x - 0.44, z],
    [x + 0.44, z],
    [x + 0.44, z + dz],
    [x - 0.44, z + dz],
  ];
  const vertices = coords.toReversed().map((p) => [p[0], roofHeight(sector, p) + 0.042, p[1]]);
  quad(out, 'roof', ...vertices, greenRoof);
}
function make(out, detail) {
  for (const sector of sectors) gallery(out, sector, detail);
  for (const e of entries) entry(out, e, detail);
  rays(out, detail);
  cupola(out, detail);
  if (detail > 0) {
    for (const x of [-30.4, -24.2]) capRoofBand(out, sectors[0], x, -19.6, 37.5);
    for (const x of [-9.4, -3.2, 5.65]) capRoofBand(out, sectors[1], x, -30, 38.3);
  }
}
export const buildSkyline = outward((out) => make(out, 0));
export const buildDistrict = outward((out) => make(out, 1));
export const buildStreet = outward((out) => make(out, 2));
export const buildCloseup = outward((out) => make(out, 3));
