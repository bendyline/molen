import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87, metallic: 0.06 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.89, alphaMode: 'OPAQUE' },
  stack: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
};
const {
  axes: { u, v },
  plan,
  outline,
  rooms,
  floorControls,
  terrainDatum,
  gradeBurial,
} = site;
const P = (x, z, y) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const level = (x, z) => 0.23 - 0.009 * x - 0.047 * z;
const eave = (x, z) => level(x, z) + 1.8;
const link = (x, z) => level(x, z) + 2.06;
const c = {
  green: rgb('486353'),
  greenDark: rgb('334a3b'),
  deep: rgb('253930'),
  plinth: rgb('515752'),
  trim: rgb('dbd7cb'),
  white: rgb('e5e0d2'),
  glass: rgb('505c57'),
  skylight: rgb('8b999a'),
  brick: rgb('864a38'),
  iron: rgb('343a31'),
  baseRoof: rgb('768f80'),
  folded: rgb('6e887a'),
  seam: rgb('627d6b'),
  soffit: rgb('40594b'),
};
const sheets = ['8b9f90', '879c8d', '82998b', '8ca092', '85998b', '8a9f91', '879c8c'].map(rgb);
const boards = ['466051', '476253', '486355', '465e4f', '4a6755', '496454'].map(rgb);
const ring = outwardRing(outline);
const forward = ring[0] === outline[0] && ring[1] === outline[1];
const W = (i) => {
  const j = (i + 1) % outline.length;
  return forward ? wallFace(outline[i], outline[j]) : wallFace(outline[j], outline[i]);
};
const sourceGrade = (i) => floorControls.perimeter[i] - terrainDatum;
const linkEdges = new Set([2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 16, 17, 18, 20]);

function shell(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const F = W(i);
    const [a, b] = forward ? [i, j] : [j, i];
    const y0 = sourceGrade(a),
      y1 = sourceGrade(b);
    const h0 = link(...plan[a]),
      h1 = link(...plan[b]);
    quad4(
      out,
      'plinth',
      F.P(0, y0 - 0.22),
      F.P(F.length, y1 - 0.22),
      F.P(F.length, y1 + 0.14),
      F.P(0, y0 + 0.14),
      c.plinth,
    );
    quad4(
      out,
      'siding',
      F.P(0, y0 + 0.14),
      F.P(F.length, y1 + 0.14),
      F.P(F.length, h1),
      F.P(0, h0),
      i === 4 || i === 6 ? c.greenDark : c.green,
    );
    if (detail > 1 && F.length > 1.3) {
      const count = Math.ceil(F.length / 0.32);
      for (let k = 1; k < count; k++) {
        const x = k * (F.length / count),
          t = x / F.length;
        const y = (1 - t) * y0 + t * y1,
          h = (1 - t) * h0 + t * h1;
        quad4(
          out,
          'siding',
          F.P(x - 0.012, y + 0.134, 0.014),
          F.P(x + 0.012, y + 0.134, 0.014),
          F.P(x + 0.012, h - 0.026, 0.014),
          F.P(x - 0.012, h - 0.026, 0.014),
          boards[(i * 7 + k) % boards.length],
        );
      }
    }
    if (detail > 0 && linkEdges.has(i)) {
      const span =
        i === 20
          ? [-2.59, 2.19]
              .map((z) => (z - plan[a][1]) / (plan[b][1] - plan[a][1]))
              .sort((x, y) => x - y)
          : [0, 1];
      const [t0, t1] = span;
      const start = F.length * t0 - 0.045,
        end = F.length * t1 + 0.045;
      const left = h0 + (h1 - h0) * t0,
        right = h0 + (h1 - h0) * t1;
      quad4(
        out,
        'roof',
        F.P(start, left - 0.125, 0.105),
        F.P(end, right - 0.125, 0.105),
        F.P(end, right + 0.019, 0.105),
        F.P(start, left + 0.019, 0.105),
        c.folded,
      );
      quad4(
        out,
        'roof',
        F.P(start, left + 0.021, 0.105),
        F.P(end, right + 0.021, 0.105),
        F.P(end, right + 0.021, -0.03),
        F.P(start, left + 0.021, -0.03),
        c.baseRoof,
      );
    }
  }
  const roofY = ([x, z]) => link(x * u[0] + z * u[1], x * v[0] + z * v[1]);
  const facets = earcut(ring.flat());
  for (let i = 0; i < facets.length; i += 3) {
    const [a, b, d] = facets.slice(i, i + 3).map((k) => ring[k]);
    const area = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const order = area < 0 ? [a, b, d] : [a, d, b];
    const [r0, r1, r2] = order.map((p) => [p[0], roofY(p), p[1]]);
    const [f0, f1, f2] = order.map((p) => [p[0], gradeBurial, p[1]]);
    tri(out, 'roof', r0, r1, r2, c.baseRoof);
    tri(out, 'plinth', f0, f2, f1, c.plinth);
  }
}

function panel(out, F, center, base, width, height, columns, rows, detail, door = false) {
  const a = center - width * 0.5,
    b = center + width * 0.5;
  const y = base + (door ? 0.06 : 0.83),
    h = y + height;
  fbox(out, 'trim', F, a - 0.045, b + 0.045, y - 0.035, h + 0.043, 0.012, 0.078, c.trim, {
    bottom: true,
  });
  const gx = 0.072,
    gy = 0.075;
  const glassY = door ? y + 0.73 : y + gy;
  fbox(out, 'glass', F, a + gx, b - gx, glassY, h - gy, 0.082, 0.089, c.glass);
  if (detail <= 1) return;
  const inset = 0.092;
  for (let i = 1; i < columns; i++) {
    const u = a + gx + (b - a - gx * 2) * (i / columns);
    fbox(out, 'trim', F, u - 0.015, u + 0.015, glassY, h - gy, inset, inset + 0.022, c.white);
  }
  for (let j = 1; j < rows; j++) {
    const yy = glassY + (h - gy - glassY) * (j / rows);
    fbox(out, 'trim', F, a + gx, b - gx, yy - 0.013, yy + 0.013, inset, inset + 0.02, c.white);
  }
  if (door) fbox(out, 'trim', F, b - 0.13, b - 0.05, y + 0.87, y + 0.913, 0.09, 0.14, c.iron);
  else fbox(out, 'trim', F, a - 0.093, b + 0.093, y - 0.049, y - 0.012, 0.003, 0.15, c.trim);
}

function windowBase(i, distance) {
  const j = (i + 1) % outline.length,
    F = W(i),
    t = distance / F.length;
  const [a, b] = forward ? [i, j] : [j, i];
  return (1 - t) * sourceGrade(a) + t * sourceGrade(b);
}

function oculus(out, F, x, y, detail) {
  const count = detail > 1 ? 20 : 12;
  const circle = (r, d) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      return F.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
    });
  const rim = circle(0.435, 0.085),
    inner = circle(0.364, 0.095);
  fan(out, 'glass', inner, c.glass);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    quad4(out, 'trim', rim[i], rim[j], inner[j], inner[i], c.white);
  }
  if (detail < 2) return;
  const ends = circle(0.372, 0.117);
  for (let i = 0; i < count; i += 2)
    beam(out, 'trim', F.P(x, y, 0.118), ends[i], 0.013, 0.015, c.trim);
}

function fenestration(out, detail) {
  const doors = [
    [2, 0.52, 0.98],
    [5, 0.5, 1.58],
    [12, 0.37, 0.88],
    [20, 0.47, 0.81],
  ];
  for (const [i, t, width] of doors) {
    const F = W(i),
      x = t * F.length;
    panel(out, F, x, windowBase(i, x), width, 1.96, 3, 4, detail, true);
  }
  const windows = [
    [0, 0.57, 0.72, 0.93],
    [1, 0.34, 0.74, 0.96],
    [6, 0.68, 0.7, 0.86],
    [7, 0.49, 0.78, 0.88],
    [10, 0.41, 0.7, 1.06],
    [12, 0.78, 0.63, 0.86],
    [14, 0.41, 0.74, 1.03],
    [15, 0.55, 0.82, 0.96],
    [19, 0.52, 0.78, 0.98],
  ];
  for (const [i, t, width, height] of windows) {
    const F = W(i),
      x = F.length * t;
    panel(out, F, x, windowBase(i, x), width, height, 4, 5, detail);
  }
  const F = W(17);
  for (const t of [0.195, 0.5, 0.805]) {
    const x = F.length * t;
    oculus(out, F, x, windowBase(17, x) + 1.42, detail);
  }
}

function hip(out, name, room, detail) {
  const [x, z] = room.center;
  const r = room.side * 0.5 + 0.69;
  const corner = [
    [-r, -r],
    [-r, r],
    [r, r],
    [r, -r],
  ];
  const crest = eave(x, z) + (name === 'northeast' ? 7.29 : 7.03);
  const ridge = P(x, z, crest);
  for (let i = 0; i < corner.length; i++) {
    const [ax, az] = corner[i],
      [bx, bz] = corner[(i + 1) % corner.length];
    const xx = x + (ax + bx) * 0.5,
      zz = z + (az + bz) * 0.5;
    const dx = (bx - ax) / (2 * r),
      dz = (bz - az) / (2 * r);
    const Q = (s, t, h = 0) => {
      const X = xx + (x - xx) * t + dx * s,
        Z = zz + (z - zz) * t + dz * s;
      return P(X, Z, eave(X, Z) + (crest - eave(x, z)) * t + h);
    };
    tri(out, 'roof', Q(-r, 0), Q(r, 0), ridge, sheets[i]);
    const under = c.soffit;
    quad4(out, 'roof', Q(-r, 0, -0.095), Q(r, 0, -0.095), Q(r, 0), Q(-r, 0), c.folded);
    // A continuous soffit closes the visible overhang. It sits above the trim on the corner rooms.
    const b0 = (s, t) =>
      P(
        xx + (x - xx) * t + dx * s,
        zz + (z - zz) * t + dz * s,
        eave(xx + dx * s, zz + dz * s) - 0.096,
      );
    quad4(out, 'siding', b0(r, 0), b0(-r, 0), b0(-r * 0.72, 0.28), b0(r * 0.72, 0.28), under);
    if (detail > 0) {
      const stripes = detail === 1 ? 8 : 16;
      for (let j = 1; j < stripes; j++) {
        const s = ((2 * j) / stripes - 1) * r;
        const w = detail > 1 ? 0.013 : 0.024;
        const top = 1 - (Math.abs(s) + w * 1.7) / r;
        quad4(
          out,
          'roof',
          Q(s - w, 0.012, 0.012),
          Q(s + w, 0.012, 0.012),
          Q(s + w, top, 0.012),
          Q(s - w, top, 0.012),
          c.seam,
        );
        if (detail > 1) {
          for (const y of [0.185, 0.37, 0.56, 0.76]) {
            const t = y + 0.018 * ((j + i) % 3);
            const edge = r * (1 - t - 0.01);
            const a = Math.max(-edge, s),
              b = Math.min(edge, s + r * (2 / stripes));
            if (b - a > 0.085)
              quad4(
                out,
                'roof',
                Q(a, t, 0.013),
                Q(b, t, 0.013),
                Q(b, t + 0.005, 0.013),
                Q(a, t + 0.005, 0.013),
                c.seam,
              );
          }
        }
      }
    }
    if (detail === 3 && (i === 1 || i === 3)) {
      const vent = (r, h) =>
        Array.from({ length: 14 }, (_, j) => {
          const theta = (2 * Math.PI * j) / 14;
          return Q(r * Math.cos(theta), 0.78 + (r / 8.2) * Math.sin(theta), h);
        });
      const edge = vent(0.155, 0.032);
      const inset = vent(0.109, 0.041);
      fan(out, 'roof', inset, c.iron);
      for (let j = 0; j < edge.length; j++) {
        const k = (j + 1) % edge.length;
        quad4(out, 'roof', edge[j], edge[k], inset[k], inset[j], c.folded);
      }
    }
    // Narrow roof lights, set into the seam runs, are visible on the forest lawns.
    if (
      detail > 0 &&
      (i === 3 || (i === 0 && name === 'northwest') || (i === 2 && name === 'southeast'))
    ) {
      const s = i === 3 ? 0.55 : -0.48,
        b = 0.235,
        h = 0.103,
        w = 0.51;
      quad4(
        out,
        'trim',
        Q(s - w - 0.052, b - 0.012, 0.047),
        Q(s + w + 0.052, b - 0.012, 0.047),
        Q(s + w + 0.052, b + h + 0.01, 0.048),
        Q(s - w - 0.052, b + h + 0.01, 0.048),
        c.folded,
      );
      quad4(
        out,
        'glass',
        Q(s - w, b, 0.063),
        Q(s + w, b, 0.063),
        Q(s + w, b + h, 0.063),
        Q(s - w, b + h, 0.063),
        c.skylight,
      );
      if (detail > 1)
        for (const j of [-0.166, 0.166])
          beam(out, 'trim', Q(s + j, b, 0.071), Q(s + j, b + h, 0.071), 0.022, 0.022, c.trim);
    }
  }
}

function chimney(out, detail) {
  const x = -3.75,
    z = -5.1,
    bottom = link(x, z) - 0.26,
    top = 8.62;
  const F = wallFace(
    P(x - 0.44, z + 0.46, 0).filter((_, i) => i !== 1),
    P(x + 0.44, z + 0.46, 0).filter((_, i) => i !== 1),
  );
  fbox(out, 'stack', F, 0, 0.88, bottom, top, -0.92, 0, c.brick);
  if (detail > 0) {
    fbox(out, 'roof', F, -0.06, 0.94, top - 0.17, top + 0.021, -0.97, 0.057, c.iron);
    fbox(out, 'stack', F, -0.02, 0.9, top - 0.36, top - 0.28, -0.944, 0.02, c.brick);
  }
}

function ventHood(out, detail) {
  const x = -2.7,
    z = -4.8,
    r = 1.15,
    y = link(x, z) - 0.026;
  const apex = P(x, z, y + 3.25);
  const skirt = [
    [x - r, z - r],
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
  ].map(([xx, zz]) => P(xx, zz, link(xx, zz) - 0.04));
  for (let i = 0; i < skirt.length; i++) {
    const a = skirt[i],
      b = skirt[(i + 1) % skirt.length];
    tri(out, 'roof', a, b, apex, sheets[i + 2]);
    if (detail > 2) beam(out, 'roof', a, apex, 0.025, 0.021, c.seam);
  }
}

function build(out, detail) {
  shell(out, detail);
  for (const [name, room] of Object.entries(rooms)) hip(out, name, room, detail);
  chimney(out, detail);
  ventHood(out, detail);
  if (detail > 0) fenestration(out, detail);
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
