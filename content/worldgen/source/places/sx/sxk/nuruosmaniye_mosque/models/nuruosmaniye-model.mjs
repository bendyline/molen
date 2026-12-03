import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.89 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const C = {
  stone: rgb('c4c0b1'),
  trim: rgb('d3cbbc'),
  pale: rgb('dfd9cd'),
  lead: rgb('898b81'),
  glass: rgb('575e59'),
  paving: rgb('b9b5a6'),
};
const y = (h) => site.grade + h;
const prof = (p) => p.map(([h, r]) => [y(h), r, r]);
const xz = ([x, , z]) => [x, z];
const cap = (out, slot, outer, holes, h, color) => {
  if (
    !out.addCap(
      slot,
      'palette:#ffffff',
      outer,
      holes,
      () => y(h),
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Nuruosmaniye roof or court cap could not be triangulated');
};

function pane(out, W, u, b, width, height, d) {
  opening(out, W, u, y(b), width, height, {
    head: 'round',
    glass: C.glass,
    frame: C.trim,
    frameWidth: d === 3 ? 0.118 : 0,
    frameDepth: 0.123,
    mullions: d > 1 ? 1 : 0,
    transoms: d === 3 ? 3 : 0,
    sill: d > 1,
  });
}

function dome(out, center, radius, base, rise, d, small = false) {
  const n = small ? [6, 8, 14, 20][d] : [12, 22, 32, 48][d],
    count = small ? [2, 3, 5, 7][d] : [5, 8, 12, 18][d];
  const shape = [[y(base), radius, radius]];
  for (let i = 1; i <= count; i++) {
    const a = (i * Math.PI) / (2 * count),
      r = i === count ? 0 : radius * Math.cos(a);
    shape.push([y(base + Math.sin(a) * rise), r, r]);
  }
  lathe(out, 'lead', center, shape, n, C.lead, { capBottom: true });
}

function courtyard(out, mesh, d) {
  const outer = outwardRing(site.outline),
    court = outwardRing(site.court).reverse();
  const eave = 10.24;
  const gate = new Set([site.outline[1], site.outline[2]]);
  // The courtyard gallery is viewed from both the street and the court.
  const wallPanel = (W, start, end) => {
    const p = W.P;
    quad4(
      out,
      'stone',
      p(start, site.foundation),
      p(end, site.foundation),
      p(end, y(eave)),
      p(start, y(eave)),
      C.stone,
    );
    quad4(
      out,
      'stone',
      p(end, site.foundation, -0.032),
      p(start, site.foundation, -0.032),
      p(start, y(eave), -0.032),
      p(end, y(eave), -0.032),
      C.stone,
    );
  };
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i],
      b = outer[(i + 1) % outer.length],
      W = wallFace(a, b);
    if (gate.has(a) && gate.has(b)) {
      const m = W.length * 0.5;
      openArcade(out, W, {
        count: 1,
        start: m - 3.44,
        end: m + 3.44,
        bottom: y(0.03),
        top: y(eave),
        spring: y(4.83),
        depth: 1.3,
        slot: 'stone',
        color: C.stone,
        steps: d > 1 ? 9 : 4,
        openRatio: 0.38,
      });
      for (const [x, z] of [
        [0, m - 3.44],
        [m + 3.44, W.length],
      ]) {
        wallPanel(W, x, z);
      }
    } else {
      wallPanel(W, 0, W.length);
    }
    if (d && W.length > 3) {
      fbox(
        out,
        'trim',
        W,
        0.04,
        W.length - 0.04,
        y(eave - 0.68),
        y(eave - 0.335),
        -0.02,
        0.17,
        C.trim,
      );
      const n = Math.max(1, Math.round(W.length / 5.64));
      for (let j = 0; j < n; j++)
        if (
          !gate.has(a) ||
          !gate.has(b) ||
          Math.abs(((j + 0.5) * W.length) / n - W.length * 0.5) > 3.8
        )
          pane(out, W, ((j + 0.5) * W.length) / n, 3.35, 1.04, 2.7, d);
    }
  }
  cap(mesh, 'paving', outer, [], 0.055, C.paving);
  cap(mesh, 'lead', outer, [court], eave, C.lead);
  for (let i = 0; i < court.length; i++) {
    const W = wallFace(court[i], court[(i + 1) % court.length]);
    const count = Math.max(1, Math.round(W.length / 5.13));
    openArcade(out, W, {
      count,
      bottom: y(0.055),
      top: y(eave),
      spring: y(6.38),
      depth: 0.72,
      slot: 'stone',
      color: C.stone,
      steps: d > 1 ? 9 : 4,
      shallow: d === 0,
      openRatio: 0.414,
    });
    if (d > 1)
      for (let k = 0; k <= count; k++) {
        if (k === count) continue;
        const p = xz(W.P((k * W.length) / count, 0, 0.071));
        lathe(
          out,
          'trim',
          p,
          prof([
            [0.055, 0.33],
            [0.29, 0.34],
            [0.49, 0.252],
            [6.21, 0.193],
            [6.38, 0.278],
            [6.6, 0.405],
          ]),
          d === 3 ? 12 : 9,
          C.trim,
        );
      }
  }
  if (d) for (const o of site.fixtures) dome(out, o.center, 1.78, 10.21, 1.61, d, true);
}

function crown(out, W, bottom, h, d) {
  const center = W.length * 0.5,
    R = W.length * 0.431,
    steps = d > 1 ? 16 : 6;
  const base = 0.035;
  const end = (i) => {
    const a = (Math.PI * i) / steps;
    return [center - R * Math.cos(a), bottom + h * Math.sin(a)];
  };
  for (let k = 0; k < steps; k++) {
    const [a, b] = end(k),
      [x, z] = end(k + 1);
    const p = W.P;
    quad4(
      out,
      'stone',
      p(a, y(bottom - base), -0.03),
      p(x, y(bottom - base), -0.03),
      p(x, y(z), -0.03),
      p(a, y(b), -0.03),
      C.stone,
    );
    quad4(
      out,
      'stone',
      p(x, y(bottom - base), -0.83),
      p(a, y(bottom - base), -0.83),
      p(a, y(b), -0.83),
      p(x, y(z), -0.83),
      C.stone,
    );
    quad4(
      out,
      'trim',
      p(a, y(b - 0.15), 0.11),
      p(x, y(z - 0.15), 0.11),
      p(x, y(z + 0.11), 0.11),
      p(a, y(b + 0.11), 0.11),
      C.trim,
    );
    quad4(
      out,
      'lead',
      p(a, y(b), -0.03),
      p(x, y(z), -0.03),
      p(x, y(z), -0.83),
      p(a, y(b), -0.83),
      C.lead,
    );
  }
}

function prayerHall(out, mesh, d) {
  const eave = 20.04;
  extrude(mesh, 'stone', site.main, y(10.16), y(eave), C.stone, {
    topSlot: 'lead',
    topColor: C.lead,
  });
  for (const W of courtyardWalls(site.main)) {
    if (W.length < 10.02) continue;
    const n = Math.max(2, Math.round(W.length / 4.13));
    const arch = W.length > 18,
      rise = Math.min(6.31, W.length * 0.245);
    if (arch) crown(out, W, eave, rise, d);
    if (d) {
      fbox(out, 'trim', W, 0, W.length, y(10.96), y(11.55), -0.035, 0.185, C.trim);
      fbox(out, 'trim', W, 0.03, W.length - 0.03, y(19.19), y(19.88), -0.035, 0.198, C.trim);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * W.length) / n;
        pane(out, W, u, 12.07, 1.35, 3.03, d);
        pane(out, W, u, 16.02, 1.27, 2.98, d);
        const dist = Math.abs(u - W.length * 0.5) + 0.89;
        const radius = W.length * 0.431;
        if (arch && dist < radius) {
          const clearance = rise * Math.sqrt(1 - (dist * dist) / (radius * radius)) - 0.49;
          if (clearance > 1.61) pane(out, W, u, 20.34, 1.43, Math.min(clearance, 4.35), d);
        }
        if (d > 1) {
          const x = (i * W.length) / n + 0.23;
          fbox(out, 'trim', W, x - 0.16, x + 0.16, y(11.51), y(19.72), -0.021, 0.148, C.trim);
        }
      }
    }
  }
  const c = site.dome,
    r = 12.88;
  lathe(
    out,
    'stone',
    c,
    prof([
      [19.68, r * 0.96],
      [21.33, r * 0.982],
      [23.49, r],
      [24.67, r * 1.01],
      [25.28, r],
    ]),
    [10, 22, 32, 48][d],
    C.stone,
  );
  dome(out, c, r, 25.21, 10.48, d);
  lathe(
    out,
    'trim',
    c,
    prof([
      [35.55, 0.26],
      [35.93, 0.26],
      [36.19, 0.35],
      [36.47, 0.2],
      [37.08, 0],
    ]),
    7,
    C.trim,
  );
  if (d)
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8,
        N = [Math.cos(a), Math.sin(a)];
      const W = facade(
        c.map((x, i) => x + N[i] * r * 0.996),
        [N[1], -N[0]],
      );
      pane(out, W, 0, 22.04, 1.4, 2.81, d);
    }
}

function minaret(out, p, d) {
  const sides = [6, 10, 16, 22][d];
  const shape =
    d === 0
      ? [
          [8.9, 2.5],
          [15.33, 1.84],
          [34.84, 1.43],
          [36.98, 2.16],
          [38.04, 1.35],
          [48.28, 1.17],
        ]
      : [
          [8.9, 2.5],
          [12.92, 2.42],
          [15.33, 1.84],
          [32.65, 1.41],
          [34.54, 1.36],
          [35.67, 1.91],
          [36.57, 2.19],
          [37.57, 2.09],
          [38.04, 1.35],
          [43.02, 1.26],
          [44.54, 1.9],
          [45.34, 1.74],
          [45.81, 1.2],
          [48.28, 1.17],
        ];
  lathe(out, 'stone', p, prof(shape), sides, C.stone, { capBottom: true, capTop: false });
  lathe(
    out,
    'lead',
    p,
    prof([
      [48.19, 1.24],
      [49.44, 0.87],
      [54.92, 0.16],
      [55.37, 0],
    ]),
    sides,
    C.lead,
  );
  if (d > 1) {
    for (const [b, k, r] of [
      [35.95, 36.19, 2.11],
      [36.64, 36.98, 2.175],
      [44.53, 44.78, 1.9],
    ]) {
      lathe(
        out,
        'trim',
        p,
        prof([
          [b, r],
          [k, r * 0.985],
        ]),
        sides,
        C.pale,
        { capBottom: true, capTop: false },
      );
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  courtyard(out, mesh, d);
  prayerHall(out, mesh, d);
  for (const p of site.minarets) minaret(out, p, d);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
