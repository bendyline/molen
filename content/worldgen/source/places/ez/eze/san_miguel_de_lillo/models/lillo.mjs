import { ShapeUtils, Vector2 } from 'three';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './lillo-fit.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const [west, north, east, south] = site.body;
const ash = rgb('c0ac87'),
  wall = rgb('aa987a'),
  shadow = rgb('7c6e58'),
  tile = rgb('a26d54');
const wood = rgb('4c382b'),
  black = rgb('2b2926'),
  pale = rgb('d3c29c');
const rearNave = 3.05,
  porch = -3.83,
  inner = 2.47;
const xz = (u, v) => site.east.map((a, i) => a * u + site.south[i] * v);
const at = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, y, z];
};
const face = (a, b, c, d) => wallFace(xz(a, b), xz(c, d));
const aperture = (u, base, spring, width, rise, type) => ({ u, base, spring, width, rise, type });

function woodDetail(out, F, cut, lod) {
  const { u, base, spring, width, rise } = cut;
  const pieces = lod === 3 ? 9 : 6;
  const faceDepth = -0.304;
  fbox(
    out,
    'timber',
    F,
    u - 0.042,
    u + 0.042,
    base,
    spring + rise - 0.025,
    faceDepth,
    faceDepth + 0.035,
    shadow,
  );
  for (let j = 1; j < pieces; j++) {
    const x = u + (j / pieces - 0.5) * width;
    fbox(
      out,
      'timber',
      F,
      x - 0.017,
      x + 0.017,
      base + 0.03,
      spring + 0.08,
      faceDepth,
      faceDepth + 0.016,
      black,
    );
  }
  for (const y of [base + 0.49, base + 1.17, spring - 0.11]) {
    fbox(
      out,
      'timber',
      F,
      u - width * 0.47,
      u + width * 0.47,
      y,
      y + 0.037,
      faceDepth,
      faceDepth + 0.025,
      shadow,
    );
  }
  for (const sign of [-1, 1]) {
    beam(
      out,
      'timber',
      F.P(u, spring - 0.05, faceDepth + 0.024),
      F.P(u + sign * width * 0.42, spring + rise * 0.34, faceDepth + 0.024),
      0.038,
      0.039,
      shadow,
    );
  }
}

function tracery(out, F, opening, lod) {
  const { u, base, spring, width, rise } = opening;
  const seat = -0.115;
  const crown = spring + rise * 0.13;
  fbox(out, 'ashlar', F, u - 0.038, u + 0.038, base, spring, seat - 0.044, seat + 0.044, pale);
  const half = width * 0.48;
  fbox(
    out,
    'ashlar',
    F,
    u - half,
    u + half,
    spring - 0.029,
    spring + 0.032,
    seat - 0.03,
    seat + 0.029,
    pale,
  );
  if (lod === 1) return;
  const radius = Math.min(width * 0.34, rise * 0.57);
  const points = Array.from({ length: 10 }, (_, i) => {
    const t = (i * Math.PI) / 5;
    return [u + Math.cos(t) * radius, crown + Math.sin(t) * radius * 0.79];
  });
  for (let j = 0; j < points.length; j++) {
    const self = points[j],
      next = points[(j + 2) % points.length];
    beam(out, 'ashlar', F.P(...self, seat), F.P(...next, seat), 0.038, 0.04, pale);
  }
}

function facade(out, F, lo, hi, layout, lod, finish = wall, gable = false) {
  const outer = gable
    ? [
        [0, lo],
        [F.length, lo],
        [F.length * 0.5, hi],
      ]
    : [
        [0, lo],
        [F.length, lo],
        [F.length, hi],
        [0, hi],
      ];
  const rings = layout.map(({ u, base, spring, width, rise }) => {
    const h = width * 0.5;
    return [
      [u - h, base],
      ...roundArch(h, [3, 5, 9, 13][lod]).map(([x, y]) => [u + x, spring + (y * rise) / h]),
      [u + h, base],
    ];
  });
  const points = outer.concat(rings.flat());
  const vec = ([x, y]) => new Vector2(x, y);
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    outer.map(vec),
    rings.map((r) => r.map(vec)),
  )) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const positive = (q[0] - p[0]) * (r[1] - p[1]) > (r[0] - p[0]) * (q[1] - p[1]);
    tri(out, 'rubble', F.P(...p), F.P(...(positive ? q : r)), F.P(...(positive ? r : q)), finish);
  }
  rings.forEach((ring, i) => {
    const cut = layout[i];
    const fill = cut.type === 'door' ? 'timber' : cut.type === 'blind' ? 'rubble' : 'dark';
    const color = cut.type === 'door' ? wood : cut.type === 'blind' ? shadow : black;
    const depth = cut.type === 'door' ? -0.31 : -0.29;
    const center = [cut.u, (cut.base + cut.spring) * 0.5];
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        b = ring[(j + 1) % ring.length];
      quad4(out, 'ashlar', F.P(...a), F.P(...a, depth), F.P(...b, depth), F.P(...b), shadow);
      tri(out, fill, F.P(...b, depth), F.P(...a, depth), F.P(...center, depth), color);
    }
    if (lod === 0) return;
    const lip = ring.slice(1, -1);
    const offset = (p) => [
      cut.u + (p[0] - cut.u) * (1 + 0.2 / cut.width),
      cut.spring + (p[1] - cut.spring) * (1 + 0.11 / cut.rise),
    ];
    for (let j = 1; j < lip.length; j++) {
      const a = lip[j - 1],
        b = lip[j];
      quad4(
        out,
        'ashlar',
        F.P(...b, 0.035),
        F.P(...a, 0.035),
        F.P(...offset(a), 0.035),
        F.P(...offset(b), 0.035),
        ash,
      );
    }
    if (cut.type === 'tracery') tracery(out, F, cut, lod);
    if (cut.type === 'door' && lod > 1) woodDetail(out, F, cut, lod);
  });
}

function mainBuilding(out, lod) {
  const porchFace = face(porch, -inner, porch, inner),
    mid = porchFace.length * 0.5;
  const entrance = aperture(mid, 0.07, 2.42, 2.37, 1.14, 'door');
  facade(
    out,
    porchFace,
    -2.21,
    9.44,
    [
      entrance,
      ...(lod === 0
        ? []
        : [
            aperture(mid, 3.83, 5.16, 0.93, 0.53, 'blind'),
            aperture(mid, 5.72, 6.71, 0.83, 0.46, 'tracery'),
          ]),
    ],
    lod,
  );
  for (const [a, b] of [
    [-inner, 1],
    [inner, -1],
  ]) {
    const F = b === 1 ? face(west, a, porch, a) : face(porch, a, west, a);
    facade(out, F, -2.21, 9.44, [], lod);
  }
  const top = 10.95;
  gableRoof(out, 'roof', xz(porch, 0), xz(west + 0.18, 0), inner * 2, 9.44, top, tile, {
    overhang: 0.19,
    endSlot: 'rubble',
    endColor: wall,
  });
  const upper = face(west, -inner, west, inner);
  facade(out, upper, 9.37, 10.98, [], lod);
  const rose = aperture(upper.length * 0.5, 11.12, 11.44, 0.58, 0.27, 'tracery');
  facade(out, upper, 10.98, 12.63, lod > 0 ? [rose] : [], lod, wall, true);
  for (const [v, turn] of [
    [-inner, -1],
    [inner, 1],
  ]) {
    const F = turn === 1 ? face(west, v, rearNave, v) : face(rearNave, v, west, v);
    const lights =
      lod > 0
        ? [
            aperture(F.length * 0.3, 8.1, 8.58, 0.35, 0.18, 'tracery'),
            aperture(F.length * 0.7, 8.1, 8.58, 0.35, 0.18, 'tracery'),
          ]
        : [];
    facade(out, F, 6.9, 10.98, lights, lod);
  }
  facade(
    out,
    face(rearNave, inner, rearNave, -inner),
    7.37,
    10.98,
    lod === 0 ? [] : [aperture(inner, 8.49, 9.21, 0.58, 0.29, 'tracery')],
    lod,
  );
  gableRoof(out, 'roof', xz(west, 0), xz(rearNave, 0), 2 * inner, 10.98, 12.63, tile, {
    overhang: 0.23,
    endSlot: 'rubble',
    endColor: wall,
    ends: [false, true],
  });
}

function aisles(out, lod) {
  const station = -0.36;
  for (const [outer, direction] of [
    [north, -1],
    [south, 1],
  ]) {
    const inside = direction * inner,
      min = Math.min(inside, outer),
      max = Math.max(inside, outer);
    const westFace = face(west, min, west, max);
    const rose = aperture(westFace.length * 0.53, 3.83, 4.86, 0.8, 0.41, 'tracery');
    facade(out, westFace, -2.16, 6.12, [rose], lod, wall);
    const p0 = at(west, 6.12, outer),
      p1 = at(west, 6.12, inside),
      p2 = at(west, 7.64, inside);
    if (direction === 1) tri(out, 'rubble', p2, p1, p0, wall);
    else tri(out, 'rubble', p1, p2, p0, wall);
    const faces =
      direction === 1
        ? [face(west, outer, station, outer), face(station, outer, rearNave, outer)]
        : [face(station, outer, west, outer), face(rearNave, outer, station, outer)];
    facade(out, faces[0], -2.16, 6.12, [], lod);
    facade(
      out,
      faces[1],
      -2.16,
      8.61,
      lod > 0
        ? [
            aperture(faces[1].length * 0.54, 3.67, 4.86, 0.75, 0.4, 'tracery'),
            aperture(faces[1].length * 0.54, 6.3, 7.15, 0.53, 0.25, 'tracery'),
          ]
        : [],
      lod,
    );
    const ridgeX = (station + rearNave) * 0.5;
    gableRoof(out, 'roof', xz(ridgeX, min), xz(ridgeX, max), rearNave - station, 8.61, 9.68, tile, {
      overhang: 0.19,
      endSlot: 'rubble',
      endColor: wall,
    });
    for (const [u, xDirection] of [
      [station, -1],
      [rearNave, 1],
    ]) {
      const back = xDirection === 1 ? face(u, max, u, min) : face(u, min, u, max);
      facade(out, back, -2.16, 8.61, [], lod);
    }
    const roof = [
      at(west - 0.16, 6.04, outer + direction * 0.18),
      at(station, 6.04, outer + direction * 0.18),
      at(station, 7.65, inside),
      at(west - 0.16, 7.65, inside),
    ];
    quad4(out, 'roof', ...(direction === 1 ? roof : roof.toReversed()), tile);
    for (const F of [westFace, ...faces]) {
      const cut = F === westFace ? 0.38 : F.length - 0.24;
      fbox(
        out,
        'ashlar',
        F,
        cut - 0.14,
        cut + 0.14,
        -1.75,
        F === faces[1] ? 6.93 : 5.91,
        -0.02,
        0.21,
        ash,
      );
    }
  }
}

function chapel(out, lod) {
  const z = 2.95;
  const e = 7.99 + Math.max(0, east - 8.1);
  for (const [F, head] of [
    [face(rearNave, z, e, z), false],
    [face(e, -z, rearNave, -z), false],
    [face(e, z, e, -z), true],
  ]) {
    const lights =
      lod === 0
        ? []
        : [aperture(F.length * 0.5, 4.96, 5.87, head ? 0.6 : 0.42, head ? 0.35 : 0.22, 'tracery')];
    facade(out, F, -2.18, 7.38, lights, lod);
    for (const u of [0.21, F.length - 0.21])
      fbox(out, 'ashlar', F, u - 0.13, u + 0.13, -1.7, 6.89, -0.05, 0.16, ash);
  }
  gableRoof(out, 'roof', xz(rearNave, 0), xz(e, 0), z * 2, 7.38, 8.92, tile, {
    overhang: 0.19,
    endSlot: 'rubble',
    endColor: wall,
  });
}

function build(out, lod) {
  const foundation = outwardRing(site.native.outline);
  extrude(out, 'rubble', foundation, -2.64, -1.84, shadow, { bottom: false, top: false });
  mainBuilding(out, lod);
  aisles(out, lod);
  chapel(out, lod);
  const foot = face(porch, -1.3, porch, 1.3);
  fbox(out, 'ashlar', foot, 0, foot.length, -0.24, 0.075, -0.48, 0.48, ash);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
