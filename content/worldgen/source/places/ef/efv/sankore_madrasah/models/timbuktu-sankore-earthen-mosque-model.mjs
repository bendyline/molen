import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'wall', graph: 'stucco', roughness: 0.99 },
  adobe: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  sand: { slot: 'foundation', graph: 'gravel', roughness: 1 },
};

const colors = {
  wall: rgb('c6a47b'),
  tower: rgb('bba583'),
  wash: rgb('cdb18d'),
  sand: rgb('c4ad8d'),
  roof: rgb('b49b7b'),
  wood: rgb('795239'),
  woodLight: rgb('956d48'),
  shade: rgb('94795d'),
};
const F = facade(site.origin, site.axis);
const y = (h) => site.grade + h;
const point = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};

function wallProfile(out, W, rings, color) {
  const p = ([u, h, d]) => W.P(u, y(h), d);
  for (let i = 1; i < rings.length; i++) {
    const lo = rings[i - 1].map(p);
    const hi = rings[i].map(p);
    for (let j = 0; j < lo.length; j++) {
      const next = (j + 1) % lo.length;
      quad4(out, 'earth', lo[j], lo[next], hi[next], hi[j], color);
    }
    if (i === rings.length - 1) quad4(out, 'earth', hi[3], hi[2], hi[1], hi[0], color);
  }
}

function wallCollar(u, h, width, inner, outer) {
  return [
    [u - width, h, outer],
    [u + width, h, outer],
    [u + width, h, inner],
    [u - width, h, inner],
  ];
}

function buttress(out, W, u, tall) {
  const h = tall ? 4.04 : 3.19;
  wallProfile(
    out,
    W,
    [
      wallCollar(u, -0.13, tall ? 0.55 : 0.48, -0.075, tall ? 0.94 : 0.72),
      wallCollar(u, h - 0.23, 0.32, -0.075, 0.22),
      wallCollar(u, h, 0.236, -0.075, 0.106),
    ],
    colors.wash,
  );
}

function merlon(out, W, u, h, width) {
  wallProfile(
    out,
    W,
    [
      wallCollar(u, h - 0.17, width, -0.51, 0.12),
      wallCollar(u, h + 0.34, width * 0.94, -0.47, 0.085),
      wallCollar(u, h + 0.64, width * 0.47, -0.34, -0.035),
      wallCollar(u, h + 0.71, width * 0.23, -0.26, -0.11),
    ],
    colors.wall,
  );
}

function enclosure(out, mesh, detail) {
  extrude(mesh, 'sand', site.outline, site.foundation, y(site.courtFloor), colors.sand);
  if (!detail) {
    extrude(mesh, 'earth', site.outline, y(0), y(site.roof), colors.wall, {
      holes: [site.court],
      topSlot: 'adobe',
      topColor: colors.roof,
    });
    for (const W of courtyardWalls(site.outline)) {
      if (W.length > 17) {
        for (const t of [0.16, 0.47, 0.78]) merlon(out, W, W.length * t, site.roof, 0.35);
      }
    }
    return;
  }
  extrude(mesh, 'adobe', site.outline, y(site.roof - 0.31), y(site.roof), colors.roof, {
    holes: [site.court],
  });
  const doorFaces = new Map(
    site.doors.flatMap(({ edge: [a, b], ...d }) => [
      [[a, b].join(':'), d],
      [[b, a].join(':'), { ...d, position: 1 - d.position }],
    ]),
  );
  for (const W of courtyardWalls(site.outline)) {
    const [bx, , bz] = W.P(W.length, 0);
    const end = site.outline.find(([x, z]) => Math.hypot(x - bx, z - bz) < 0.002);
    const door = doorFaces.get([W.origin, end].join(':'));
    const wall = (a, b, lower) =>
      fbox(out, 'earth', W, a, b, y(lower), y(site.roof - 0.19), -0.64, 0, colors.wall);
    if (door) {
      const u = door.position * W.length;
      const a = u - door.width / 2;
      const b = u + door.width / 2;
      const spring = 2.43;
      wall(0, a, 0);
      wall(a, b, spring);
      wall(b, W.length, 0);
      fbox(out, 'wood', W, a + 0.035, b - 0.035, y(0.32), y(spring), -0.59, -0.41, colors.wood);
      fbox(out, 'earth', W, a - 0.095, b + 0.095, y(0), y(0.18), -0.61, 0.45, colors.wash);
      fbox(out, 'earth', W, a - 0.035, b + 0.035, y(0.18), y(0.33), -0.58, 0.17, colors.wash);
      if (detail > 1) {
        const center = (a + b) / 2;
        for (const v of [a + 0.091, center, b - 0.091]) {
          fbox(
            out,
            'wood',
            W,
            v - 0.034,
            v + 0.034,
            y(0.32),
            y(spring),
            -0.411,
            -0.374,
            colors.woodLight,
          );
        }
      }
    } else wall(0, W.length, 0);
    if (W.length < 9.4) continue;
    const bays = Math.round(W.length / 2.58);
    for (let i = 0; i < bays; i++) {
      const u = (W.length * (i + 0.5)) / bays;
      if (door && Math.abs(u / W.length - door.position) * W.length < 1.12) continue;
      buttress(out, W, u, i % 4 === 0);
      if (door || W.length > 17) merlon(out, W, u, site.roof, i % 4 === 0 ? 0.37 : 0.31);
    }
  }

  const court = site.court;
  const recess = 0.98;
  for (const edge of courtyardWalls(court)) {
    const [x, , z] = edge.P(edge.length, 0);
    const W = wallFace([x, z], edge.origin);
    const count = Math.max(1, Math.round(W.length / 2.32));
    fbox(
      out,
      'earth',
      W,
      0,
      W.length,
      y(site.courtFloor),
      y(site.roof - 0.24),
      -recess - 0.14,
      -recess,
      colors.shade,
    );
    fbox(
      out,
      'earth',
      W,
      0,
      W.length,
      y(3.29),
      y(site.roof - 0.19),
      -recess - 0.05,
      0,
      colors.wall,
    );
    for (let i = 0; i <= count; i++) {
      const u = (W.length * i) / count;
      const a = Math.max(0, u - 0.32);
      const b = Math.min(W.length, u + 0.32);
      fbox(
        out,
        'earth',
        W,
        a,
        b,
        y(site.courtFloor - 0.013),
        y(3.31),
        -recess - 0.065,
        0.015,
        colors.wall,
      );
    }
  }
}

function pinnacle(out, center, base, radius, height, detail) {
  lathe(
    out,
    'earth',
    center,
    [
      [base - 0.061, radius, radius],
      [base + height * 0.42, radius * 0.83, radius * 0.83],
      [base + height * 0.8, radius * 0.47, radius * 0.47],
      [base + height, 0, 0],
    ].map(([h, a, b]) => [y(h), a, b]),
    detail > 1 ? 10 : 6,
    colors.tower,
  );
}

function minaret(out, mesh, detail) {
  const {
    center: [u, v],
    half: [w, d],
    crest,
    top,
  } = site.main;
  const sections = [
    [-0.34, 1],
    [3.6, 0.805],
    [7.36, 0.624],
    [10.28, 0.487],
    [crest, 0.407],
  ];
  const ring = (shrink) => {
    const a = w * shrink;
    const b = d * shrink;
    const c = 0.24 * shrink;
    return [
      [-a, -b + c],
      [-a, b - c],
      [-a + c, b],
      [a - c, b],
      [a, b - c],
      [a, -b + c],
      [a - c, -b],
      [-a + c, -b],
    ].map(([x, z]) => point(u + x, v + z));
  };
  for (let i = 1; i < sections.length; i++) {
    const [lo, a] = sections[i - 1];
    const [hi, b] = sections[i];
    const lower = ring(a);
    const upper = ring(b);
    for (let j = 0; j < lower.length; j++) {
      const n = (j + 1) % lower.length;
      const p = ([x, z], h) => [x, y(h), z];
      quad4(
        out,
        'earth',
        p(lower[j], lo),
        p(lower[n], lo),
        p(upper[n], hi),
        p(upper[j], hi),
        colors.tower,
      );
    }
  }
  mesh.addCap(
    'adobe',
    'palette:#ffffff',
    ring(0.407),
    [],
    () => y(crest),
    [0, 1, 0],
    (p) => p,
    colors.roof,
  );
  pinnacle(out, point(u, v), crest, 0.99, top - crest, detail);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      pinnacle(
        out,
        point(u + x * (w * 0.407 - 0.37), v + z * (d * 0.407 - 0.35)),
        crest,
        0.38,
        0.74,
        detail,
      );
    }
  }
  if (!detail) return;
  for (let line = 0; line < 11; line += detail === 1 ? 2 : 1) {
    const level = 1.05 + line * 1.066;
    const i = sections.findIndex(([h]) => h > level);
    const [lo, a] = sections[i - 1];
    const [hi, b] = sections[i];
    const size = a + ((b - a) * (level - lo)) / (hi - lo);
    for (let face = 0; face < 4; face++) {
      const alongU = face < 2;
      const sign = face % 2 === 0 ? -1 : 1;
      const length = (alongU ? w : d) * size;
      const radial = (alongU ? d : w) * size;
      const count = Math.max(2, Math.round(length * (detail > 1 ? 1.68 : 1.06)));
      for (let i = 0; i < count; i++) {
        const tangent = 1.64 * length * ((i + 0.5 + (line % 2 ? 0.18 : -0.11)) / count - 0.5);
        const peg = (extension, offset) => {
          const edge = sign * (radial + extension);
          return F.P(
            u + (alongU ? tangent : edge),
            y(level + offset),
            v + (alongU ? edge : tangent),
          );
        };
        const key = (i + face * 3 + line * 11) % 7;
        const reach = 0.37 + key * 0.065;
        beam(
          out,
          'wood',
          peg(-0.12, 0),
          peg(reach, 0.039),
          0.122 + key * 0.007,
          0.124,
          colors.wood,
        );
      }
    }
  }
}

function roundedTower(out, detail) {
  const { center, radius, top } = site.cone;
  const path = [
    [-0.16, 1],
    [3.38, 0.69],
    [6.56, 0.382],
    [8.64, 0.195],
    [9.44, 0.094],
    [top, 0],
  ];
  const sides = [8, 10, 14, 18][detail];
  lathe(
    out,
    'earth',
    center,
    path.map(([h, r]) => [y(h), radius * r, radius * r * 0.93]),
    sides,
    colors.tower,
  );
  if (!detail) return;
  for (let row = 0; row < 8; row += detail === 1 ? 2 : 1) {
    const h = 1.21 + row * 0.905;
    const i = path.findIndex(([a]) => a > h);
    const [lo, r] = path[i - 1];
    const [hi, s] = path[i];
    const radial = radius * (r + ((s - r) * (h - lo)) / (hi - lo));
    const count = detail === 1 ? 4 : 7;
    for (let j = 0; j < count; j++) {
      const angle = ((j + row * 0.3) * 2 * Math.PI) / count;
      const peg = (d, dy) => [
        center[0] + d * Math.cos(angle),
        y(h + dy),
        center[1] + d * 0.93 * Math.sin(angle),
      ];
      beam(
        out,
        'wood',
        peg(radial - 0.14, 0),
        peg(radial + 0.4 + (j % 3) * 0.074, 0.036),
        0.123,
        0.116,
        colors.wood,
      );
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  enclosure(out, mesh, detail);
  minaret(out, mesh, detail);
  roundedTower(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
