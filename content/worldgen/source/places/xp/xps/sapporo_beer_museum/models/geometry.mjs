import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** The retained malt-house envelope with two west gables, sash bays and detached brick stack. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73, metallic: 0.08 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.81, metallic: 0.03 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.11 },
};
const brick = rgb('b57556'),
  clay = rgb('a3705c'),
  pale = rgb('c08769'),
  umber = rgb('844c3d');
const stone = rgb('8e8473'),
  sage = rgb('557c74'),
  seam = rgb('648978');
const glass = rgb('334a4b'),
  wood = rgb('675446'),
  starRed = rgb('a42c35');
export const outline = site.outline;
export const stackCentre = site.chimney.centre;
const tint = (color, scale) => color.map((v) => v * scale);
const yRoof = (part, p) =>
  part.eave +
  (part.peak - part.eave) * Math.max(0.1, 1 - Math.abs(p[part.axis] - part.ridge) / part.run);
const d2 = (p, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
function outsideEdge(a, b) {
  const midpoint = a.map((v, i) => (v + b[i]) / 2);
  return outline.some((p, i) => d2(midpoint, p, outline[(i + 1) % outline.length]) < 0.00003);
}
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  if (u1 - u0 < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function arched(out, F, center, y0, spring, rise, r, detail) {
  const n = detail >= 2 ? 8 : 4;
  const frame = 0.14;
  const apron = F.P(center, spring, 0.056);
  flat(out, 'glazing', F, center - r, center + r, y0, spring, 0.056, glass);
  flat(out, 'trim', F, center - r - frame, center - r, y0, spring, 0.102, wood);
  flat(out, 'trim', F, center + r, center + r + frame, y0, spring, 0.102, wood);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const at = (theta, w, h, d) =>
      F.P(center + Math.cos(theta) * w, spring + Math.sin(theta) * h, d);
    tri(out, 'glazing', apron, at(a, r, rise, 0.056), at(b, r, rise, 0.056), glass);
    quad4(
      out,
      'brick',
      at(a, r, rise, 0.102),
      at(a, r + 0.19, rise + 0.16, 0.116),
      at(b, r + 0.19, rise + 0.16, 0.116),
      at(b, r, rise, 0.102),
      i === Math.floor(n / 2) ? pale : umber,
    );
  }
  if (detail >= 2) {
    flat(out, 'trim', F, center - 0.043, center + 0.043, y0, spring + 0.65 * rise, 0.132, wood);
    flat(out, 'trim', F, center - r, center + r, spring - 0.55, spring - 0.46, 0.135, wood);
    fbox(out, 'stone', F, center - r - 0.17, center + r + 0.17, y0 - 0.11, y0, 0.04, 0.17, stone);
  }
}
function rosette(out, F, u, y, r, size, asStar) {
  const depth = asStar ? 0.19 : 0.13;
  const center = F.P(u, y, depth);
  const count = asStar ? 10 : 12;
  for (let i = 0; i < count; i++) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / count,
      b = Math.PI / 2 + ((i + 1) * 2 * Math.PI) / count;
    const point = (t, index, d) => {
      const scale = asStar && index % 2 ? 0.42 : 1;
      return F.P(u + r * scale * Math.cos(t), y + r * scale * Math.sin(t), d);
    };
    tri(
      out,
      asStar ? 'trim' : 'stone',
      center,
      point(a, i, depth),
      point(b, i + 1, depth),
      asStar ? starRed : rgb('dfccb0'),
    );
    if (!asStar)
      quad4(
        out,
        'brick',
        point(a, i, 0.112),
        F.P(u + (r + size) * Math.cos(a), y + (r + size) * Math.sin(a), 0.112),
        F.P(u + (r + size) * Math.cos(b), y + (r + size) * Math.sin(b), 0.112),
        point(b, i + 1, 0.112),
        pale,
      );
  }
}
function doorSteps(out, F, u, y, grade, half, facing) {
  const base = site.baseY;
  for (const [far, top] of [
    [0.82, grade + 0.085],
    [0.43, y],
  ])
    fbox(out, 'stone', F, u - half, u + half, base, top, 0, far, stone);
  if (facing === 'museum_portal') {
    fbox(out, 'roof', F, u - 1.82, u + 1.82, y + 3.47, y + 3.63, 0.02, 0.85, sage);
    for (const d of [-1.64, 1.64])
      beam(out, 'trim', F.P(u + d, y + 2.93, 0.07), F.P(u + d, y + 3.51, 0.8), 0.09, 0.1, wood);
  }
}
function wallDetails(out, F, part, a, b, detail) {
  if (F.length < 2.6) return;
  const portal = site.portals.find((p) => p.key === part.key && d2(p.midpoint, a, b) < 0.00003);
  const historic = part.key !== 'east_kitchens';
  if (detail > 0) {
    const y = part.eave;
    fbox(out, 'brick', F, 0.017, F.length - 0.017, y - 0.63, y - 0.33, 0, 0.12, pale);
    if (historic) fbox(out, 'stone', F, 0.017, F.length - 0.017, 5.38, 5.53, 0, 0.095, stone);
  }
  if (portal) {
    const u = F.length * 0.5;
    const y = portal.grade + 0.194;
    const shifts = detail === 0 ? [0] : [-3.9, 0, 3.9];
    for (const shift of shifts) {
      const doorY = shift === 0 ? y : Math.max(2.71, y + 0.63);
      arched(
        out,
        F,
        u + shift,
        doorY,
        doorY + (shift === 0 ? 2.31 : 2.96),
        0.94,
        shift === 0 ? 1.08 : 0.93,
        detail,
      );
    }
    doorSteps(out, F, u, y, portal.grade, 1.27, part.key);
    const museum = part.key === 'museum_portal';
    const medallion = part.eave + (part.peak - part.eave) * 0.36;
    rosette(out, F, u, medallion, 1.42, 0.23, false);
    rosette(out, F, u, medallion, 1.24, 0, true);
    if (detail > 0) {
      const bays = museum ? [-4.8, -1.6, 1.6, 4.8] : [-4.35, 0, 4.35];
      for (const shift of bays)
        arched(out, F, u + shift, 7.44, 11.52, 1.09, 1.04, detail);
      fbox(out, 'brick', F, 0.04, F.length - 0.04, 7.02, 7.31, 0, 0.23, umber);
    }
    if (museum && detail >= 2) {
      // Two shallow curved hoods over the museum entrance, below the four tall sashes.
      const hood = (x, t, d) => F.P(u + x + 1.46 * Math.cos(t), 5.18 + 0.86 * Math.sin(t), d);
      for (const x of [-1.46, 1.46]) {
        for (let j = 0; j < 8; j++) {
          const a = Math.PI * j / 8, b = Math.PI * (j + 1) / 8;
          quad4(out, 'roof', hood(x, a, 0), hood(x, a, 1.58), hood(x, b, 1.58), hood(x, b, 0), seam);
          beam(out, 'trim', hood(x, a, 1.58), hood(x, b, 1.58), 0.13, 0.18, wood);
        }
      }
      const [x, z] = portal.midpoint;
      abox(out, 'roof', [x+3, 18.1, z-2.19], [x+8, 22.3, z+2.19], sage);
      abox(out, 'roof', [x+2.75, 22.25, z-2.44], [x+8.25, 22.5, z+2.44], seam);
      for (let j=-3; j<=3; j++)
        abox(out, 'trim', [x+2.94, 20.97, z+j*0.5-0.1], [x+3.06, 22.1, z+j*0.5+0.1], wood);
    }
    return;
  }
  if (detail === 0) return;
  const count = Math.max(1, Math.round(F.length / (detail === 1 ? 5.85 : historic ? 3.65 : 4.55)));
  const rows = historic
    ? [
        [2.81, 4.97, 0.51],
        [6.2, 9.05, 0.58],
        [10.24, 12.76, 0.65],
      ]
    : [
        [2.33, 4.54, 0.52],
        [5.79, 7.39, 0.49],
      ];
  const modeledRows = detail === 1 ? rows.filter((_, i) => i !== 1 || !historic) : rows;
  for (let i = 0; i < count; i++) {
    const u = (F.length * (i + 0.5)) / count;
    for (const [sill, spring, rise] of modeledRows)
      arched(out, F, u, sill, spring, rise, Math.min(0.71, (F.length / count) * 0.235), detail);
  }
}
function building(out, detail) {
  for (const part of site.roofs) {
    for (const [index, ring] of part.walls.entries()) {
      const outside = outwardRing(ring);
      for (let i = 0; i < outside.length; i++) {
        const a = outside[i],
          b = outside[(i + 1) % outside.length];
        const F = wallFace(a, b);
        if (F.length < 0.0001) continue;
        const isOutside = outsideEdge(a, b);
        const base = isOutside ? 0.45 : 3;
        if (isOutside) flat(out, 'stone', F, 0, F.length, site.baseY, base, 0, stone);
        const t = (part.ridge - a[part.axis]) / (b[part.axis] - a[part.axis]);
        const cuts = [
          a,
          ...(t > 1e-6 && t < 1 - 1e-6 ? [a.map((v, j) => v + (b[j] - v) * t)] : []),
          b,
        ];
        for (let j = 0; j < cuts.length - 1; j++) {
          const [one, two] = [cuts[j], cuts[j + 1]];
          quad4(
            out,
            'brick',
            [one[0], base, one[1]],
            [two[0], base, two[1]],
            [two[0], yRoof(part, two), two[1]],
            [one[0], yRoof(part, one), one[1]],
            tint(part.key === 'east_kitchens' ? clay : brick, 0.94 + 0.021 * ((index + i) % 6)),
          );
          if (isOutside && detail > 0) {
            const edgeA = [one[0], yRoof(part, one) - 0.055, one[1]],
              edgeB = [two[0], yRoof(part, two) - 0.055, two[1]];
            beam(out, 'roof', edgeA, edgeB, 0.13, 0.16, seam);
          }
        }
        if (isOutside) wallDetails(out, F, part, a, b, detail);
      }
    }
    for (const [i, side] of part.sides.entries()) {
      for (const row of side.triangles) {
        const [a, b, c] = row.map((j) => {
          const p = side.outline[j];
          return [p[0], yRoof(part, p), p[1]];
        });
        const winding = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
        tri(out, 'roof', a, winding > 0 ? b : c, winding > 0 ? c : b, tint(sage, 0.92 + 0.093 * i));
      }
    }
  }
}
function dormers(out, detail) {
  if (detail === 0) return;
  const wing = site.roofs.find((row) => row.key === 'main_hall');
  for (const z of [-25, -14, -3, 9, 20]) {
    const x = -5.75,
      base = yRoof(wing, [x, z]) - 0.22;
    abox(out, 'brick', [x - 0.76, base, z - 1], [x + 0.95, base + 1.1, z + 1], brick);
    const F = wallFace([x - 0.76, z - 1], [x - 0.76, z + 1]);
    flat(out, 'glazing', F, 0.37, 1.63, base + 0.16, base + 0.87, 0.024, glass);
    const ridge = (y) => [y, base + 1.87, z];
    const right = (y) => [y, base + 1.06, z + 1.16];
    const left = (y) => [y, base + 1.06, z - 1.16];
    quad4(out, 'roof', left(x - 0.92), left(x + 1.11), ridge(x + 1.11), ridge(x - 0.92), sage);
    quad4(out, 'roof', ridge(x - 0.92), ridge(x + 1.11), right(x + 1.11), right(x - 0.92), seam);
    tri(out, 'brick', left(x - 0.76), right(x - 0.76), ridge(x - 0.76), brick);
  }
}
function stack(out, detail) {
  const {
    centre: [x, z],
    radius,
    height,
    foot,
    ground,
  } = site.chimney;
  const n = [12, 18, 26, 32][detail];
  const ring = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const theta = (2 * Math.PI * i) / n;
      return [x + r * Math.cos(theta), y, z - r * Math.sin(theta)];
    });
  const sections = [
    [foot, radius, 'stone', stone],
    [ground + 0.43, radius, 'stone', stone],
    [ground + 0.62, radius - 0.15, 'brick', clay],
    [ground + 3.92, 1.93, 'brick', brick],
    [ground + 24, 1.55, 'brick', brick],
    [ground + height - 1.28, 1.15, 'brick', brick],
    [ground + height - 0.94, 1.34, 'brick', umber],
    [ground + height, 1.34, 'brick', brick],
  ];
  for (let j = 1; j < sections.length; j++) {
    const [y0, r0] = sections[j - 1],
      [y1, r1, slot, color] = sections[j];
    const first = ring(r0, y0),
      second = ring(r1, y1);
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      quad4(
        out,
        slot,
        first[i],
        first[next],
        second[next],
        second[i],
        tint(color, 0.93 + (i % 4) * 0.026),
      );
    }
  }
  const top = ring(1.34, ground + height),
    inside = ring(0.98, ground + height);
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    quad4(out, 'brick', top[i], top[next], inside[next], inside[i], umber);
    quad4(
      out,
      'brick',
      inside[next],
      inside[i],
      [inside[i][0], ground + height - 1.5, inside[i][2]],
      [inside[next][0], ground + height - 1.5, inside[next][2]],
      umber,
    );
  }

  if (detail < 2) return;
  const stencil = [
    [
      [
        [-0.43, 0.16],
        [0.43, 0.16],
      ],
      [
        [-0.21, 0.38],
        [-0.21, -0.02],
      ],
      [
        [0.23, 0.43],
        [0.23, -0.14],
        [0.08, -0.37],
        [-0.11, -0.45],
      ],
    ],
    [
      [
        [-0.32, 0.19],
        [-0.23, 0.05],
      ],
      [
        [-0.11, 0.29],
        [-0.03, 0.13],
      ],
      [
        [0.31, 0.28],
        [0.23, -0.02],
        [0.07, -0.22],
        [-0.18, -0.33],
      ],
    ],
    [
      [
        [-0.37, 0.16],
        [0.35, 0.16],
      ],
      [
        [0.015, 0.41],
        [0.015, -0.34],
      ],
      [
        [-0.24, -0.06],
        [-0.37, -0.28],
      ],
      [
        [0.21, -0.04],
        [0.37, -0.29],
      ],
      [
        [0.25, 0.26],
        [0.34, 0.28],
        [0.4, 0.36],
        [0.37, 0.45],
        [0.28, 0.47],
        [0.22, 0.37],
        [0.25, 0.26],
      ],
    ],
    [
      [
        [-0.31, -0.32],
        [-0.31, 0.29],
        [0.31, 0.29],
        [0.31, -0.32],
        [-0.31, -0.32],
      ],
    ],
    [
      [
        [-0.27, 0.37],
        [-0.27, -0.23],
        [-0.17, -0.33],
        [0.34, -0.33],
      ],
      [
        [-0.27, 0.04],
        [0.03, 0.07],
        [0.3, 0.22],
      ],
      [
        [0.2, 0.44],
        [0.28, 0.32],
      ],
      [
        [0.34, 0.48],
        [0.43, 0.36],
      ],
    ],
    [
      [
        [0.015, 0.4],
        [0.015, -0.39],
      ],
    ],
    [
      [
        [-0.16, 0.34],
        [-0.17, -0.08],
        [-0.3, -0.34],
      ],
      [
        [0.055, 0.4],
        [0.055, -0.34],
        [0.27, -0.19],
        [0.4, 0.05],
      ],
    ],
  ];
  const face = (u, y) => {
    const r =
      y < 24
        ? 1.93 + ((1.55 - 1.93) * (y - 3.92)) / (24 - 3.92)
        : 1.55 + ((1.15 - 1.55) * (y - 24)) / (height - 1.28 - 24);
    const d = r + 0.025;
    return [x - d * Math.cos(u / d), ground + y, z + d * Math.sin(u / d)];
  };
  for (const [index, paths] of stencil.entries())
    for (const path of paths)
      for (let i = 0; i < path.length - 1; i++) {
        const point = ([u, v]) => face(u * 1.37, 41 - index * 2.55 + v * 1.65);
        beam(out, 'trim', point(path[i]), point(path[i + 1]), 0.158, 0.095, rgb('e1d8c1'));
      }
  for (const y of [44.1, 22.15]) {
    const dot = (i) => {
      const t = Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 0.28 : 0.68;
      return face(r * Math.cos(t), y + r * Math.sin(t));
    };
    for (let i = 0; i < 10; i++) tri(out, 'trim', face(0, y), dot(i), dot(i + 1), starRed);
  }
}
function build(out, detail) {
  building(out, detail);
  dormers(out, detail);
  stack(out, detail);
}
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => build(out, 0),
  buildDistrict: (out) => build(out, 1),
  buildStreet: (out) => build(out, 2),
  buildCloseup: (out) => build(out, 3),
});
