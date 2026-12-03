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
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  dome: { slot: 'roof', graph: 'tile_glazed', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.83 },
};
const C = {
  stone: rgb('d2c099'),
  trim: rgb('c1ac87'),
  light: rgb('decdae'),
  roof: rgb('aaa798'),
  gold: rgb('a08a5c'),
  blue: rgb('6f8786'),
  green: rgb('839087'),
  shade: rgb('554d44'),
};
const y = (h) => site.grade + h;
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const local = (p) =>
  [site.axis, site.cross].map((a) => a.reduce((n, x, i) => n + x * (p[i] - site.origin[i]), 0));
const xyz = (u, h, v) => [...P(u, v).slice(0, 1), y(h), P(u, v)[1]];
const W = (u0, v0, u1, v1) => wallFace(P(u0, v0), P(u1, v1));
const features = new Map(site.roofFeatures.map((f) => [f.id, f]));
const profile = (offset, pts) => pts.map(([h, r]) => [y(h + offset), r, r]);

function shell(out, mesh, d) {
  // Preserve the major corners and entry at skyline distance. The recessed arcade stays open.
  const corners = [
    0, 1, 2, 3, 4, 7, 8, 11, 13, 15, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 32, 45, 51, 65, 69,
    78, 85,
  ];
  const outer = outwardRing(d ? site.outline : corners.map((i) => site.outline[i]));
  const openingFront = new Set(site.outline.slice(20, 23));
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i],
      b = outer[(i + 1) % outer.length];
    if (openingFront.has(a) && openingFront.has(b)) continue;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.004) continue;
    const F = wallFace(a, b);
    quad4(
      out,
      'wall',
      F.P(0, site.foundation),
      F.P(F.length, site.foundation),
      F.P(F.length, y(11.57)),
      F.P(0, y(11.57)),
      C.stone,
    );
    if (d && F.length > 4.02) {
      const count = Math.round(F.length / 4.22);
      for (let k = 0; k < count; k++) {
        const u = ((k + 0.5) * F.length) / count;
        opening(out, F, u, y(5.55), Math.min(0.98, F.length * 0.25), 2.95, {
          head: 'round',
          glass: C.shade,
          frame: C.trim,
          frameWidth: d > 1 ? 0.115 : 0,
          frameDepth: 0.105,
          sill: d > 1,
        });
      }
      fbox(out, 'trim', F, 0, F.length, y(10.97), y(11.24), -0.025, 0.13, C.trim);
    }
  }
  if (
    !mesh.addCap(
      'roof',
      'palette:#ffffff',
      outer,
      [],
      () => y(11.57),
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw Error('Ketchaoua roof plate could not be triangulated');
}

function forecourt(out, d) {
  const front = W(-10.67, -0.015, 10.64, -0.015);
  const top = site.stepLength,
    landing = site.stepLanding;
  const n = [2, 5, 8, 11][d];
  const step = (a, b, h) =>
    fbox(out, 'trim', front, 0, front.length, site.foundation, y(h), a, b, C.trim);
  for (let i = 0; i < n; i++) {
    const r = (i + 1) / n;
    step((6.82 * i) / n, 6.82 * r, (-1.75 * i) / n);
  }
  step(6.82, landing + 0.38, -1.75);
  for (let i = 0; i < Math.ceil(n * 0.6); i++) {
    const k = Math.ceil(n * 0.6),
      x = landing + 0.38;
    step(
      x + ((top - x) * i) / k,
      x + ((top - x) * (i + 1)) / k,
      -1.75 - ((site.rise - 1.75) * i) / k,
    );
  }
}

function entry(out, d) {
  const a = local(site.outline[22])[0],
    b = local(site.outline[20])[0];
  const front = W(a, 0, b, 0);
  openArcade(out, front, {
    count: 3,
    bottom: y(0),
    top: y(11.58),
    spring: y(6.94),
    depth: 1.15,
    slot: 'wall',
    color: C.light,
    steps: d > 1 ? 10 : 4,
    openRatio: 0.421,
  });
  const rear = W(a, -2.31, b, -2.31);
  fbox(out, 'wall', rear, 0, rear.length, y(0.01), y(11.43), -0.29, 0, C.stone);
  if (!d) return;
  fbox(out, 'tile', front, 0.13, front.length - 0.13, y(8.98), y(10.47), -0.028, 0.135, C.blue);
  fbox(out, 'trim', front, 0.04, front.length - 0.04, y(10.49), y(10.98), -0.035, 0.18, C.light);
  for (let k = 0; k < 3; k++) {
    const u = ((k + 0.5) * front.length) / 3;
    opening(out, rear, u, y(0.25), 2.44, 7.36, {
      head: 'round',
      glass: C.shade,
      frame: C.trim,
      frameWidth: d > 1 ? 0.18 : 0,
      frameDepth: 0.13,
      sill: false,
      mullions: d > 1 ? 2 : 0,
    });
  }
  if (d > 1) {
    for (let i = 0; i < 18; i++) {
      const u = ((i + 0.5) * front.length) / 18;
      for (const h of [9.34, 10.03])
        quad4(
          out,
          'tile',
          front.P(u - 0.156, y(h), 0.139),
          front.P(u, y(h - 0.14), 0.139),
          front.P(u + 0.156, y(h), 0.139),
          front.P(u, y(h + 0.14), 0.139),
          rgb('91a3a0'),
        );
    }
    for (let i = 0; i <= 18; i++) {
      const u = ((i + 0.5) * front.length) / 19;
      fbox(out, 'trim', front, u - 0.11, u + 0.11, y(10.99), y(11.82), -0.04, 0.25, C.light);
    }
    for (const x of [4.27, 8.61]) {
      const [u, , v] = front.P(x, 0, 0.115);
      lathe(
        out,
        'trim',
        [u, v],
        profile(0, [
          [0.055, 0.39],
          [0.31, 0.39],
          [0.49, 0.23],
          [6.21, 0.22],
          [6.45, 0.35],
        ]),
        12,
        C.light,
      );
    }
  }
}

function barrel(out, feature, base, rise, d, frontGable = false) {
  const points = feature.ring.map(local);
  const limits = (i) => [
    Math.min(...points.map((p) => p[i])),
    Math.max(...points.map((p) => p[i])),
  ];
  const [left, right] = limits(0),
    [back, front] = limits(1);
  const n = [4, 8, 14, 20][d];
  const arch = (i) => {
    const t = (i * Math.PI) / n,
      u = left + ((right - left) * (1 - Math.cos(t))) / 2;
    return [u, base + Math.sin(t) * rise];
  };
  for (let i = 0; i < n; i++) {
    const [a, h] = arch(i),
      [b, k] = arch(i + 1);
    quad4(
      out,
      'roof',
      xyz(a, h, back),
      xyz(a, h, front),
      xyz(b, k, front),
      xyz(b, k, back),
      C.roof,
    );
    const floor = base - 0.095;
    quad4(
      out,
      'wall',
      xyz(a, floor, front),
      xyz(b, floor, front),
      xyz(b, k, front),
      xyz(a, h, front),
      C.stone,
    );
    quad4(
      out,
      'wall',
      xyz(b, floor, back),
      xyz(a, floor, back),
      xyz(a, h, back),
      xyz(b, k, back),
      C.stone,
    );
    if (frontGable && d > 1) {
      quad4(
        out,
        'trim',
        xyz(a, h - 0.15, front + 0.08),
        xyz(b, k - 0.15, front + 0.08),
        xyz(b, k + 0.105, front + 0.08),
        xyz(a, h + 0.105, front + 0.08),
        C.light,
      );
    }
  }
  if (frontGable && d) {
    const face = W(left, front, right, front);
    for (const dx of [-1.21, 0, 1.21])
      opening(out, face, face.length * 0.5 + dx, y(12.02), 1.09, 4.02, {
        head: 'round',
        glass: C.shade,
        frame: C.light,
        frameWidth: d > 1 ? 0.113 : 0,
        frameDepth: 0.085,
        transoms: d > 1 ? 3 : 0,
      });
  }
}

function cup(out, center, radius, base, height, d, ornate = false) {
  const rings = ornate ? [3, 5, 10, 16][d] : [1, 2, 4, 5][d];
  const sides = ornate ? [10, 20, 32, 48][d] : [3, 8, 12, 14][d];
  const points = [[y(base), radius, radius]];
  for (let i = 1; i <= rings; i++) {
    const a = (i * Math.PI) / (2 * rings),
      r = i === rings ? 0 : Math.cos(a) * radius;
    points.push([y(base + Math.sin(a) * height), r, r]);
  }
  lathe(out, ornate ? 'dome' : 'roof', center, points, sides, ornate ? C.gold : C.roof);
  if (ornate && d > 1) {
    for (let i = 2; i < rings - 1; i += 2) {
      const [h, r] = points[i];
      lathe(
        out,
        'dome',
        center,
        [
          [h - 0.055, r * 1.007, r * 1.007],
          [h + 0.046, r * 0.998, r * 0.998],
        ],
        sides,
        C.trim,
        { capTop: false },
      );
    }
  }
}

function roof(out, mesh, d) {
  barrel(out, features.get(1488448503), 11.56, 5.38, d, true);
  for (const [id, h] of [
    [1488448504, 3],
    [1488448505, 2.24],
    [1488448506, 1.95],
  ])
    barrel(out, features.get(id), 11.56, h, d);
  const cross = features.get(1488448507);
  extrude(mesh, 'wall', cross.ring, y(11.55), y(14.87), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const main = features.get(1285916123);
  const rr = main.radius;
  lathe(
    out,
    'wall',
    main.center,
    profile(0, [
      [14.76, rr * 1.015],
      [16.29, rr * 1.015],
      [16.51, rr * 1.042],
      [16.85, rr],
    ]),
    d ? [16, 26, 38][d - 1] : 10,
    C.stone,
  );
  cup(out, main.center, rr, 16.82, 5.22, d, true);
  for (const g of site.roofFeatures.filter((f) => f.id >= 1285916129 && f.id <= 1285916154))
    cup(out, g.center, g.radius, 11.55, 0.93, d);
  const annex = features.get(1488448508);
  extrude(mesh, 'wall', annex.ring, y(11.56), y(13.87), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
}

function minaret(out, mesh, id, d, secondary = false) {
  const shape = features.get(id),
    center = shape.center;
  const n = [5, 12, 18, 24][d],
    radius = secondary ? 2.03 : 1.97;
  const offset = secondary ? -0.2 : 0;
  const base = secondary ? 13.5 : 0.05;
  extrude(
    mesh,
    'wall',
    shape.ring,
    secondary ? y(11.55) : site.foundation,
    y(secondary ? 16.22 : 12.34),
    C.stone,
  );
  const above = secondary ? 16.15 : 12.29;
  const shaft = secondary
    ? [
        [above, radius],
        [above + 4.7, radius * 0.95],
        [above + 5.03, radius],
      ]
    : [
        [above, radius * 1.37],
        [13.14, radius * 1.4],
        [13.42, radius],
        [20.46, radius * 0.94],
        [20.85, radius * 1.13],
      ];
  const platform = secondary ? [21.16, 22.24, 23.1] : [20.82, 22.1, 23.03];
  lathe(out, 'wall', center, profile(offset, shaft), n, C.stone, {
    capTop: false,
    capBottom: true,
  });
  lathe(
    out,
    'trim',
    center,
    profile(offset, [
      [platform[0], radius * 1.04],
      [platform[1], radius * 1.31],
      [platform[2], radius * 1.18],
    ]),
    n,
    C.light,
  );
  const h0 = platform[2] - 0.06,
    h1 = h0 + (secondary ? 2.38 : 4.25);
  lathe(
    out,
    'wall',
    center,
    profile(offset, [
      [h0, radius * 0.86],
      [h1 - 0.45, radius * 0.86],
      [h1, radius * 0.94],
    ]),
    n,
    C.stone,
  );
  const cap = secondary ? h1 + 2.79 : h1 + 4.21;
  lathe(
    out,
    'dome',
    center,
    profile(offset, [
      [h1 - 0.08, radius * 0.94],
      [h1 + 0.57, radius * 0.96],
      [h1 + 1.53, radius * 0.79],
      [cap - 0.68, radius * 0.39],
      [cap, 0],
    ]),
    n,
    secondary ? C.gold : C.green,
  );
  if (!d) return;
  const decorate = (h, r) =>
    lathe(
      out,
      'tile',
      center,
      profile(offset, [
        [h, r],
        [h + 0.24, r],
      ]),
      n,
      C.blue,
      { capTop: false },
    );
  decorate(h1 - 0.02, radius * 0.952);
  if (d > 1) decorate(platform[1] - 0.18, radius * 1.277);
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * Math.PI) / 2,
      n = [Math.cos(a), Math.sin(a)];
    const f = facade(
      center.map((x, j) => x + n[j] * radius * 0.95),
      [n[1], -n[0]],
    );
    opening(out, f, 0, y(above + 1.39), 0.74, secondary ? 2.1 : 4.98, {
      head: 'round',
      glass: C.shade,
      frame: C.light,
      frameWidth: d > 1 ? 0.124 : 0,
      sill: d > 1,
    });
  }
  if (!secondary)
    for (const F of courtyardWalls(shape.ring)) {
      if (F.length > 3.3)
        opening(out, F, F.length * 0.5, y(base + 5.7), 0.84, 3.25, {
          head: 'round',
          glass: C.blue,
          frame: C.trim,
          frameWidth: d > 1 ? 0.11 : 0,
          sill: d > 1,
          transoms: d > 1 ? 3 : 0,
        });
    }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  shell(out, mesh, d);
  entry(out, d);
  forecourt(out, d);
  roof(out, mesh, d);
  minaret(out, mesh, 1267569908, d);
  minaret(out, mesh, 1267569909, d);
  minaret(out, mesh, 1488448509, d, true);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
