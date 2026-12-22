import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  gilding: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.66 },
};
const C = {
  wall: rgb('d5d1c2'),
  trim: rgb('e4ded0'),
  sill: rgb('b7b3a8'),
  shadow: rgb('6a6b64'),
  glass: rgb('565f5f'),
  lead: rgb('676b63'),
  gilding: rgb('bf9a43'),
  edge: rgb('d0ac56'),
  bell: rgb('796c50'),
};
const F = facade(site.origin, site.axis);
const P = (u, v) => [
  site.origin[0] + site.axis[0] * u + site.cross[0] * v,
  site.origin[1] + site.axis[1] * u + site.cross[1] * v,
];
const rect = (a, b, c, d) => [P(a, c), P(b, c), P(b, d), P(a, d)];
const y = (h) => site.grade + h;
const T = (h) => site.towerGrade + h;
const faces = (ring) => outwardRing(ring).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const profile = (base, points) => points.map(([h, r]) => [base + h, r, r]);

function pane(out, W, u, h, w, t, d, base = site.grade) {
  opening(out, W, u, base + h, w, t, {
    head: 'round',
    glass: C.glass,
    frame: C.trim,
    frameWidth: d === 3 || (d === 2 && w > 1.4) ? 0.185 : 0,
    frameDepth: 0.21,
    d: 0.043,
    mullions: d === 3 && w > 0.93 ? 1 : 0,
    mullionColor: C.lead,
    transoms: d === 3 ? 1 : 0,
  });
}
function cross(out, p, h, w, depth, d, grade) {
  const W = facade(p, F.along),
    half = w * 0.5,
    k = w * 0.075;
  if (!d) {
    for (const [l, r, b, t] of [
      [-k, k, 0, 1.28 * w],
      [-half, half, 0.84 * w, 0.99 * w],
    ]) {
      const points = [
        W.P(l, grade + h + b),
        W.P(r, grade + h + b),
        W.P(r, grade + h + t),
        W.P(l, grade + h + t),
      ];
      quad4(out, 'gilding', points[0], points[1], points[2], points[3], C.edge);
      quad4(out, 'gilding', points[3], points[2], points[1], points[0], C.edge);
    }
    return;
  }
  fbox(out, 'gilding', W, -k, k, grade + h, grade + h + w * 1.28, -depth, depth, C.edge);
  fbox(
    out,
    'gilding',
    W,
    -half,
    half,
    grade + h + w * 0.84,
    grade + h + w * 0.84 + k * 2,
    -depth * 0.9,
    depth * 0.9,
    C.edge,
  );
  if (d >= 2)
    fbox(
      out,
      'gilding',
      W,
      -w * 0.25,
      w * 0.25,
      grade + h + w * 0.374,
      grade + h + w * 0.374 + k * 1.5,
      -depth * 0.9,
      depth * 0.9,
      C.edge,
    );
}

function onion(out, center, start, top, radius, d, base = site.grade, gold = true) {
  const tall = top - start;
  const skeleton = [
    [0, 0.79],
    [0.089, 0.93],
    [0.241, 1],
    [0.369, 0.978],
    [0.519, 0.848],
    [0.655, 0.651],
    [0.799, 0.409],
    [0.873, 0.282],
    [0.921, 0.188],
    [0.969, 0.137],
    [1, 0.05],
  ];
  const silhouette = [skeleton[0], skeleton[2], skeleton[6], skeleton[10]];
  const shape = d >= 2 ? skeleton : d === 1 ? skeleton.filter((_, i) => i % 2 === 0) : silhouette;
  lathe(
    out,
    gold ? 'gilding' : 'lead',
    center,
    profile(
      base,
      shape.map(([t, r]) => [start + t * tall, r * radius]),
    ),
    [6, 10, 20, 32][d],
    gold ? C.gilding : C.lead,
    { capTop: true },
  );
}

function drum(out, item, d) {
  const chief = item.top > 30;
  const r = item.radius,
    eave = item.top - (chief ? 6.65 : 4.62),
    start = chief ? 14.22 : 13.96;
  const n = [6, 10, 20, 32][d];
  const courses = [
    [start, r * 0.82],
    [eave - 0.72, r * 0.77],
    [eave - 0.66, r * 0.88],
    [eave - 0.36, r * 0.91],
    [eave - 0.13, r * 0.93],
    [eave, r * 0.94],
  ];
  lathe(
    out,
    'wall',
    item.center,
    profile(
      site.grade,
      d >= 2
        ? courses
        : d === 1
          ? [courses[0], courses[1], courses[3], courses[5]]
          : [courses[0], courses[5]],
    ),
    n,
    C.wall,
    { capTop: true },
  );
  if (d)
    for (let i = 0; i < 8; i++) {
      const a = ((2 * i + 1) * Math.PI) / 8,
        x = Math.cos(a),
        z = Math.sin(a),
        R = r * 0.805;
      const W = facade([item.center[0] + x * R, item.center[1] + z * R], [z, -x]);
      if (i % 4 === 0 || d >= 2) {
        pane(
          out,
          W,
          0,
          eave - (chief ? 6.47 : 4.77),
          Math.min(1.31, 0.35 * r),
          chief ? 4.96 : 3.49,
          d,
        );
        if (d >= 2)
          fbox(
            out,
            'trim',
            W,
            -r * 0.255,
            -r * 0.202,
            y(eave - 5.25),
            y(eave - 0.87),
            -0.14,
            0.12,
            C.trim,
          );
      }
    }
  onion(out, item.center, eave, item.top, r * 0.978, d);
  cross(out, item.center, item.top - 0.04, chief ? 2.05 : 1.49, 0.064, d, site.grade);
}

function archedCrown(out, W, u, half, spring, h, d) {
  const n = [3, 5, 8, 12][d];
  const P = (a, r, offset) =>
    W.P(u - Math.cos(a) * half * r, y(spring + Math.sin(a) * h * r), offset);
  for (let k = 0; k < n; k++) {
    const a = (k * Math.PI) / n,
      b = ((k + 1) * Math.PI) / n;
    tri(out, 'wall', W.P(u, y(spring) - 0.012, 0.016), P(b, 1, 0.016), P(a, 1, 0.016), C.wall);
    quad4(out, 'lead', P(b, 1, 0.018), P(b, 1, -0.78), P(a, 1, -0.78), P(a, 1, 0.018), C.lead);
    if (d >= 2)
      quad4(
        out,
        'trim',
        P(b, 0.86, 0.048),
        P(b, 1, 0.048),
        P(a, 1, 0.048),
        P(a, 0.86, 0.048),
        C.trim,
      );
  }
}

function body(out, d) {
  const eave = 13.42;
  const main = d === 0 ? rect(-27.51, 3.76, -23.65, 2.98) : site.main;
  extrude(out, 'wall', main, site.foundation, y(eave), C.wall, {
    topSlot: 'lead',
    topColor: C.lead,
  });
  const core = rect(-27.51, 3.76, -23.65, 2.98);
  extrude(out, 'wall', core, y(eave - 0.041), y(15.64), C.wall);
  gableRoof(out, 'lead', P(-27.51, -10.335), P(3.76, -10.335), 26.63, y(15.64), y(18.23), C.lead, {
    overhang: 0.2,
    endSlot: 'wall',
    endColor: C.wall,
  });
  const crowns = [
    [P(3.82, 3.03), P(-27.51, 3.03), 4],
    [P(3.92, -23.48), P(3.92, 3.03), 3],
    [P(-27.57, 2.94), P(-27.57, -23.72), 3],
    [P(-27.59, -23.73), P(3.9, -23.73), 4],
  ];
  for (const [a, b, count] of d ? crowns : crowns.slice(0, 1)) {
    const W = wallFace(a, b),
      step = W.length / count;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * step;
      archedCrown(out, W, u, step * 0.475, 15.47, i === Math.floor(count / 2) ? 3.21 : 2.8, d);
      if (d >= 2) {
        pane(out, W, u, 9.15, 1.27, 4.8, d);
        if (d >= 2) {
          const left = i * step + 0.11;
          fbox(out, 'trim', W, left - 0.204, left + 0.204, y(0.64), y(15.52), -0.18, 0.184, C.trim);
          fbox(out, 'trim', W, left - 0.342, left + 0.342, y(14.99), y(15.5), -0.12, 0.23, C.sill);
        }
      }
    }
  }
  if (d) {
    ribbon(out, 'trim', site.main, y(0.4), y(0.79), C.sill, {
      offset: 0.105,
      minLength: 0.62,
      inset: 0,
    });
    ribbon(out, 'trim', site.main, y(12.76), y(13.11), C.trim, {
      offset: 0.118,
      minLength: 0.62,
      inset: 0,
    });
    for (const W of faces(site.main).filter((W) => W.length > 4.0)) {
      const door = W.normal[0] < 0 && W.normal[1] > 0 && W.origin[0] < -5 && W.length < 6;
      pane(out, W, W.length * 0.49, door ? 0.24 : 3.46, door ? 2.72 : 1.14, door ? 5.85 : 3.26, d);
    }
  }
  for (const [i, apse] of site.apses.entries()) {
    const roofAbove = apse.eave + (i === 1 ? 2.72 : 2.18);
    if (d)
      extrude(out, 'wall', apse.ring, y(eave - 0.22), y(apse.eave), C.wall, {
        topSlot: 'lead',
        topColor: C.lead,
      });
    else
      lathe(
        out,
        'wall',
        apse.center,
        profile(site.grade, [
          [0, apse.radius],
          [apse.eave, apse.radius],
        ]),
        6,
        C.wall,
      );
    const rs = [
      apse.radius * 1.014,
      apse.radius * 0.9,
      apse.radius * 0.671,
      apse.radius * 0.365,
      0,
    ];
    lathe(
      out,
      'lead',
      apse.center,
      profile(
        site.grade,
        rs.map((radius, k) => [
          apse.eave + (roofAbove - apse.eave) * [0, 0.47, 0.77, 0.94, 1][k],
          radius,
        ]),
      ),
      [5, 8, 18, 26][d],
      C.lead,
    );
    if (d) {
      const [x, z] = apse.center,
        R = apse.radius;
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.252,
          p = [
            x + (site.axis[0] * Math.sin(a) - site.cross[0] * Math.cos(a)) * (R - 0.035),
            z + (site.axis[1] * Math.sin(a) - site.cross[1] * Math.cos(a)) * (R - 0.035),
          ];
        const n = [p[0] - x, p[1] - z],
          W = facade(p, [n[1], -n[0]]);
        if (d >= 2 && j % 2 === 0) pane(out, W, 0, 6.02, 0.6, 3.54, d);
        if (d >= 2) {
          const t = 0.58;
          fbox(
            out,
            'trim',
            W,
            t - 0.039,
            t + 0.039,
            y(10.9),
            y(apse.eave - 0.21),
            -0.034,
            0.149,
            C.trim,
          );
          archedCrown(out, W, 0, 0.42, apse.eave - 0.64, 0.38, d);
        }
      }
    }
  }
}

function auxiliary(out, ring, h, grade, level) {
  extrude(out, 'wall', ring, site.foundation, grade + h, C.wall, {
    topSlot: 'lead',
    topColor: C.lead,
  });
  if (level) {
    ribbon(out, 'trim', ring, grade + h - 0.52, grade + h - 0.21, C.trim, {
      offset: 0.09,
      minLength: 1.1,
      inset: 0,
    });
    for (const W of faces(ring).filter((W) => W.length > 4)) {
      const count = Math.max(1, Math.round(W.length / 4.46));
      for (let i = 0; i < count; i++)
        pane(out, W, ((i + 0.5) * W.length) / count, 3.66, 1.26, 3.34, level, grade);
    }
  }
}

function bellLevel(out, ring, bottom, top, d, carved) {
  const trimTop = top - 0.38;
  extrude(out, 'trim', ring, T(bottom - 0.24), T(bottom + 0.08), C.trim);
  for (const W of faces(ring)) {
    openArcade(out, W, {
      count: 1,
      bottom: T(bottom + 0.07),
      top: T(trimTop),
      spring: T(trimTop - 0.29 - W.length * 0.27),
      depth: 0.52,
      slot: 'wall',
      color: C.wall,
      steps: [3, 4, 9, 12][d],
      openRatio: 0.27,
      shallow: d === 0,
    });
    if (d) {
      fbox(out, 'trim', W, 0.0, W.length, T(trimTop - 0.01), T(top), -0.09, 0.16, C.trim);
      if (carved && d >= 2)
        for (const i of [0.12, 0.88]) {
          const a = W.length * i;
          fbox(
            out,
            'trim',
            W,
            a - 0.214,
            a + 0.214,
            T(bottom + 0.34),
            T(trimTop - 0.15),
            -0.022,
            0.21,
            C.trim,
          );
          fbox(
            out,
            'trim',
            W,
            a - 0.32,
            a + 0.32,
            T(trimTop - 0.68),
            T(trimTop - 0.2),
            0.01,
            0.29,
            C.trim,
          );
        }
    } else fbox(out, 'wall', W, 0, W.length, T(trimTop - 0.01), T(top), -0.09, 0, C.wall);
  }
}

function tower(out, d) {
  const [one, two, dr, bulb, spire] = site.towerTiers,
    center = site.towerCenter;
  auxiliary(out, site.towerBase, 13.54, site.towerGrade, d);
  bellLevel(out, one.outline, 13.51, one.height, d, true);
  bellLevel(out, two.outline, one.height - 0.025, two.height, d, true);
  const rim = dr.outline.filter((_, i) => d > 1 || i % 3 === 0);
  extrude(out, 'wall', rim, T(two.height - 0.025), T(dr.height), C.wall);
  if (d)
    ribbon(out, 'trim', rim, T(dr.height - 0.58), T(dr.height - 0.22), C.trim, {
      minLength: 0.4,
      inset: 0,
      offset: 0.095,
    });
  if (d >= 2)
    for (const W of faces(rim).filter((_, i) => i % 4 === 1))
      pane(
        out,
        W,
        W.length * 0.5,
        32.29,
        Math.min(0.75, W.length * 0.63),
        2.65,
        d,
        site.towerGrade,
      );
  onion(out, bulb.center, dr.height, bulb.height, 2.67, d, site.towerGrade);
  lathe(
    out,
    'gilding',
    spire.center,
    profile(site.towerGrade, [
      [bulb.height - 0.12, 0.47],
      [bulb.height + 0.25, 0.39],
      [bulb.height + 0.66, 0.44],
      [44.28, 0.275],
      [50.08, 0.105],
      [52.55, 0.047],
      [spire.height, 0],
    ]),
    [6, 9, 14, 20][d],
    C.edge,
  );
  if (d) {
    for (const p of site.galleryLevels)
      onion(out, p.center, 13.26, 16, 1.2, d === 1 ? 0 : d, site.towerGrade, false);
    lathe(
      out,
      'bell',
      center,
      profile(site.towerGrade, [
        [17.28, 0.87],
        [17.47, 0.84],
        [17.87, 0.63],
        [18.56, 0.49],
        [18.9, 0.08],
        [21.8, 0.054],
      ]),
      d >= 2 ? 13 : 8,
      C.bell,
      { capTop: true },
    );
  }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  body(out, d);
  auxiliary(out, site.annex, 9.72, site.grade, d);
  auxiliary(out, site.chapel, 11.9, site.grade, d);
  if (d)
    gableRoof(out, 'lead', P(-41.73, -28.43), P(-41.73, -1.84), 16.36, y(11.91), y(13.21), C.lead, {
      overhang: 0.1,
      endSlot: 'wall',
      endColor: C.wall,
    });
  const chapCenter = P(-42.08, -28.0);
  if (d) onion(out, chapCenter, 11.41, 15.72, 2.54, d, site.grade, false);
  if (d) cross(out, chapCenter, 15.65, 0.85, 0.044, d, site.grade);
  for (const cupola of site.domes) drum(out, cupola, d);
  tower(out, d);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
