import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
};
const trim = rgb('d4cabb');
const dark = rgb('494947');
const stone = rgb('a8a194');
const glass = rgb('494b48');
const wood = rgb('625343');

function elevation(out, site) {
  const G = site.grade;
  return (slot, F, a, b, y, h, d, e, color) => fbox(out, slot, F, a, b, G + y, G + h, d, e, color);
}

function arched(out, site, level, F, u, y, width, height, isDoor = false) {
  opening(out, F, u, site.grade + y, width, height, {
    head: 'round',
    glassSlot: isDoor ? 'wood' : 'glass',
    glass: isDoor ? wood : glass,
    frame: trim,
    frameWidth: level ? 0.12 : 0,
    frameDepth: 0.13,
    mullions: level > 1 && !isDoor && height > 2 ? 1 : 0,
    transoms: level > 2 && !isDoor && height > 2 ? 2 : 0,
    sill: !isDoor,
  });
}

function facing(ringCenter, [a, b]) {
  const F = wallFace(a, b);
  const [x, z] = F.normal;
  return (ringCenter[0] - a[0]) * x + (ringCenter[1] - a[1]) * z < 0 ? F : wallFace(b, a);
}

function nave(out, site, level, parish) {
  const { grade: G, outline, dimensions, roof } = site;
  const wall = rgb(site.wall);
  const baseY = G + dimensions.eave - 0.28;
  const box = elevation(out, site);
  extrude(out, 'stone', outline, site.foundation, G + 0.49, stone, { top: false, bottom: true });
  extrude(out, 'wall', outline, G + 0.49, baseY, wall, { top: false });
  const ring = outwardRing(outline);
  const nativeOrder = ring[0] === outline[0];
  for (const line of roof.skirts) {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = nativeOrder ? [line[i], line[i + 1]] : [line[i + 1], line[i]];
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.0001) continue;
      quad4(
        out,
        'wall',
        [a[0], baseY, a[2]],
        [b[0], baseY, b[2]],
        [b[0], G + b[1], b[2]],
        [a[0], G + a[1], a[2]],
        wall,
      );
    }
  }
  for (const face of roof.faces) {
    const outline = face.map(([x, , z]) => [x, z]);
    const y = ([x, z]) => {
      const p = face.find(([a, , b]) => a === x && b === z);
      if (!p) throw Error('Unexpected new roof vertex');
      return G + p[1];
    };
    if (
      !out.addCap(
        'metal',
        surfaces.metal.graph,
        outline,
        [],
        y,
        [0, 1, 0],
        (p) => p,
        rgb(site.metal),
      )
    )
      throw Error('Could not triangulate the nave roof');
  }
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length > (level === 0 ? 5 : 0.72))
      box(
        'trim',
        F,
        0,
        F.length,
        dimensions.eave - 0.29,
        dimensions.eave - 0.08,
        -0.051,
        0.176,
        trim,
      );
  }
  for (const edge of site.sideWalls) {
    const F = facing([0, 0], edge);
    const count = Math.max(1, Math.round(F.length / (parish ? 5.2 : 5.1)));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * F.length;
      if (parish) {
        arched(out, site, level, F, u, 5.41, 2.06, 1.12);
      } else {
        arched(out, site, level, F, u, 4.28, 1.58, 3.69);
        if (level > 0) box('trim', F, u - 1.49, u - 1.23, 0.53, 10.72, -0.04, 0.19, trim);
      }
    }
  }
}

function evangelicalFront(out, site, level) {
  const {
    grade: G,
    dimensions: { eave, ridge },
  } = site;
  const front = wallFace(...site.frontage);
  const offset = site.outline[6].map((n, i) => n - front.origin[i]);
  const knee = offset[0] * front.along[0] + offset[1] * front.along[1];
  const projection = offset[0] * front.normal[0] + offset[1] * front.normal[1];
  const F = {
    ...front,
    P(u, y, d = 0) {
      const along = u < knee ? u / knee : (front.length - u) / (front.length - knee);
      return front.P(u, y, d + projection * Math.max(0, along));
    },
  };
  const box = elevation(out, site);
  const half = F.length / 2;
  const rim = [
    [0, eave - 0.08],
    [0.26, eave + 0.55],
    [2.07, eave + 1.38],
    [4.0, eave + 2.42],
    [5.53, eave + 3.92],
    [half - 2.28, ridge + 0.07],
    [half + 2.28, ridge + 0.07],
    [F.length - 5.53, eave + 3.92],
    [F.length - 4, eave + 2.42],
    [F.length - 2.07, eave + 1.38],
    [F.length - 0.26, eave + 0.55],
    [F.length, eave - 0.08],
  ];
  const P = ([u, y], d) => F.P(u, G + y, d);
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    quad4(
      out,
      'wall',
      P([a[0], eave - 0.24], 0.17),
      P([b[0], eave - 0.24], 0.17),
      P(b, 0.17),
      P(a, 0.17),
      rgb(site.wall),
    );
    quad4(out, 'trim', P(a, 0.17), P(b, 0.17), P(b, -0.37), P(a, -0.37), trim);
  }
  box('trim', F, -0.18, F.length + 0.18, 10.16, 10.5, -0.085, 0.38, trim);
  box('trim', F, -0.24, F.length + 0.24, 11.38, 11.77, -0.065, 0.41, trim);
  for (const u of [0.65, half * 0.56, half * 1.44, F.length - 0.65]) {
    box('wall', F, u - 0.39, u + 0.39, 0.57, 9.93, -0.049, 0.21, rgb('c6b899'));
    if (level > 0) {
      box('trim', F, u - 0.56, u + 0.56, 0.54, 0.92, -0.035, 0.34, trim);
      box('trim', F, u - 0.56, u + 0.56, 9.71, 10.03, -0.045, 0.35, trim);
    }
  }
  for (const u of [half * 0.49, half, half * 1.51])
    arched(out, site, level, F, u, 4.15, 1.16, 3.46);
  arched(out, site, level, F, half, 0.35, 1.88, 2.77, true);
  box('stone', F, half - 1.27, half + 1.27, 3.08, 3.28, -0.04, 0.69, stone);
  const upper = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.17) };
  arched(out, site, level, upper, half, 13.24, 0.94, 1.66);
}

function clock(out, site, level, F, u, y) {
  const Y = site.grade + y;
  const P = (x, h, d = 0.11) => F.P(u + x, Y + h, d);
  const circle = (r, n, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return P(r * Math.cos(a), r * Math.sin(a), d);
    });
  const n = level === 0 ? 8 : 16;
  fan(out, 'trim', circle(1.02, n, 0.08), trim);
  fan(out, 'glass', circle(0.83, n, 0.103), rgb('686760'));
  if (level > 0) {
    tri(out, 'trim', P(-0.065, 0.0), P(0.048, -0.048), P(0.34, 0.43), trim);
    tri(out, 'trim', P(0.045, 0.051), P(0.066, -0.04), P(-0.08, -0.61), trim);
  }
  if (level > 1) {
    for (let i = 0; i < 12; i++) {
      const angle = (2 * Math.PI * i) / 12;
      const a = 0.68 * Math.cos(angle);
      const h = 0.68 * Math.sin(angle);
      quad4(
        out,
        'trim',
        P(a - 0.028, h - 0.031),
        P(a + 0.028, h - 0.031),
        P(a + 0.028, h + 0.031),
        P(a - 0.028, h + 0.031),
        trim,
      );
    }
  }
}

function bellTower(out, site, level, parish) {
  const { grade: G, towerRing, towerCenter, dimensions } = site;
  const { ridge, towerTop, towerWidth, crown, towerDepth } = dimensions;
  const box = elevation(out, site);
  const ring = outwardRing(towerRing);
  const lower = parish ? dimensions.eave - 0.28 : ridge - 3.22;
  extrude(out, 'wall', ring, G + lower, G + towerTop, rgb(site.wall), {
    topSlot: 'metal',
    topColor: dark,
  });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      u = F.length / 2;
    for (const [height, depth] of [
      [towerTop - 0.23, 0.32],
      [towerTop - 0.56, 0.21],
      [towerTop - 5.23, 0.21],
    ]) {
      box('trim', F, -0.16, F.length + 0.16, height - 0.22, height, -0.073, depth, trim);
    }
    if (parish) {
      clock(out, site, level, F, u, towerTop - 1.56);
      arched(out, site, level, F, u, towerTop - 4.71, 0.94, 1.61);
      for (const h of [8.93, 12.89, 16.33]) {
        if (i === 1 && h < ridge - 1) continue;
        box('glass', F, u - 0.24, u + 0.24, h, h + 0.73, -0.01, 0.047, glass);
      }
      if (level > 0) {
        const y = towerTop - 4.82;
        box('stone', F, -0.19, F.length + 0.19, y, y + 0.17, -0.031, 0.55, stone);
        box('metal', F, -0.22, F.length + 0.22, y + 0.61, y + 0.66, 0.49, 0.55, dark);
        for (let j = 0; j <= 7; j++) {
          const a = (F.length * j) / 7;
          box('metal', F, a - 0.025, a + 0.025, y + 0.15, y + 0.63, 0.5, 0.55, dark);
        }
      }
    } else {
      arched(out, site, level, F, u, towerTop - 4.31, 1.13, 2.46);
      for (const x of [0.18, F.length - 0.18])
        box('trim', F, x - 0.13, x + 0.13, ridge + 0.14, towerTop - 0.58, -0.009, 0.105, trim);
    }
  }
  if (parish) {
    const F = wallFace(...site.frontage);
    arched(out, site, level, F, F.length * 0.5, 0.14, 1.72, 3.13, true);
  }
  const profile = parish
    ? [
        [0, 1],
        [0.12, 1.03],
        [0.29, 0.62],
        [0.42, 0.37],
        [0.62, 0.29],
        [0.8, 0.12],
        [0.91, 0.05],
      ]
    : [
        [0, 1],
        [0.12, 0.69],
        [0.31, 0.54],
        [0.49, 0.49],
        [0.58, 0.63],
        [0.72, 0.43],
        [0.82, 0.19],
        [0.91, 0.05],
      ];
  const roof = (
    level === 0 ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1) : profile
  ).map(([h, r]) => [
    G + towerTop + (crown - towerTop) * h,
    r * towerWidth * 0.72,
    r * towerDepth * 0.72,
  ]);
  const F = wallFace(...site.frontage);
  const angle = Math.atan2(F.along[1], F.along[0]) + Math.PI / 4;
  lathe(out, 'metal', towerCenter, roof, 4, dark, { rotation: angle });
  const finial = facade(towerCenter, F.along);
  box('metal', finial, -0.037, 0.037, crown - 0.53, crown + 0.12, -0.037, 0.037, dark);
  box('metal', finial, -0.23, 0.23, crown - 0.19, crown - 0.12, -0.035, 0.035, dark);
}

export function buildTownChurch(sink, site, level, parish) {
  const out = withFootprintCaps(sink);
  nave(out, site, level, parish);
  if (!parish) evangelicalFront(out, site, level);
  bellTower(out, site, level, parish);
}
