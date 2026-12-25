/**
 * Shantou Bay Bridge: the suspension unit between its two concrete portals and the short approaches
 * to the anchorages. Portals, cables, railings and lamps follow open photographs of 2009 to 2013; the
 * spans and the road's profile follow the published engineering texts.
 */
import {
  beam,
  beamPath,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.36 },
  road: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Dark motorway pavement',
    roughness: 0.95,
  },
};
const paint = rgb('bdd7d7');
const pale = rgb('e2e3dc');
const stone = rgb('b1b5b3');
const girder = rgb('a0adb0');
const dark = rgb('51565c');
const wire = rgb('9fc6cb');
const steel = rgb('a9aeae');
const rail = rgb('a8393a');
const lines = rgb('d9d9ce');
const sign = rgb('b8322f');
export const endStation = 479.56;
const pierStations = [380, 404.5, 429.5, 454.5];
const yokeCrest = 97.4;
const cableSag = 51.28;
const deckRows = [
  [0, 49.25],
  [105.76, 49.17],
  [226, 49.02],
  [380, 46.65],
  [404.5, 46.03],
  [429.5, 45.37],
  [454.5, 44.87],
  [479.56, 44.53],
];

export function deckY(z) {
  const station = Math.abs(z);
  for (let i = 1; i < deckRows.length; i++) {
    const [a, y] = deckRows[i - 1];
    const [b, v] = deckRows[i];
    if (station <= b) return y + ((v - y) * (station - a)) / (b - a);
  }
  return deckRows.at(-1)[1];
}

/** White railings with a red top rail along the edges, crash barriers, and the lamps on the median. */
function railings(out, detail, z) {
  const line = (x, up, slot, width, depth, color) =>
    beamPath(
      out,
      slot,
      z.map((v) => [x, deckY(v) + up, v]),
      width,
      depth,
      color,
    );
  if (!detail) return;
  for (const side of [-1, 1]) {
    line(side * 12.62, 1.15, 'metal', 0.14, 0.14, rail);
    if (detail === 1) continue;
    line(side * 12.62, 0.32, 'metal', 0.1, 0.12, pale);
    line(side * 10.95, 0.78, 'metal', 0.12, 0.3, steel);
    line(side * 0.42, 0.78, 'metal', 0.12, 0.3, steel);
  }
  if (detail < 2) return;
  const step = [0, 0, 6, 3][detail];
  for (let v = -477; v <= 477; v += step)
    for (const side of [-1, 1])
      beam(
        out,
        'metal',
        [side * 12.62, deckY(v), v],
        [side * 12.62, deckY(v) + 1.1, v],
        0.12,
        0.16,
        pale,
      );
  if (detail > 2)
    for (let v = -474; v <= 474; v += 12)
      for (const x of [-10.95, 0, 10.95])
        beam(out, 'metal', [x, deckY(v), v], [x, deckY(v) + 0.72, v], 0.16, 0.16, steel);
  // Lamps with two arms.
  for (let v = -465; v <= 465; v += 30) {
    const y = deckY(v);
    beam(out, 'metal', [0, y, v], [0, y + 10.6, v], 0.24, 0.24, pale);
    beam(out, 'metal', [-2, y + 10.75, v], [2, y + 10.75, v], 0.13, 0.13, pale);
    if (detail > 2)
      for (const side of [-1, 1])
        box(
          out,
          'metal',
          [side * 2.3 - 0.45, y + 10.6, v - 0.17],
          [side * 2.3 + 0.45, y + 10.85, v + 0.17],
          steel,
        );
  }
}

function mainDeck(out, detail) {
  const z = detail
    ? [
        -endStation,
        -454.5,
        -429.5,
        -404.5,
        -380,
        -226,
        -105.76,
        0,
        105.76,
        226,
        380,
        404.5,
        429.5,
        454.5,
        endStation,
      ]
    : [-endStation, -380, -226, 0, 226, 380, endStation];
  // Flat box girder with a nose along each side.
  loft(
    out,
    'concrete',
    z.map((v) =>
      [
        [-12.7, -0.11],
        [-13.12, -1.15],
        [-8.6, -3.13],
        [8.6, -3.13],
        [13.12, -1.15],
        [12.7, -0.11],
      ].map(([x, y]) => [x, deckY(v) + y, v]),
    ),
    girder,
  );
  beamPath(
    out,
    'road',
    z.map((v) => [0, deckY(v) + 0.02, v]),
    24.2,
    0.27,
    dark,
  );
  railings(out, detail, z);
  if (detail >= 2) {
    for (const x of [-9.6, -5.3, -1.3, 1.3, 5.3, 9.6])
      beamPath(
        out,
        'road',
        z.map((v) => [x, deckY(v) + 0.16, v]),
        0.15,
        0.025,
        lines,
      );
  }
  for (const s of [-1, 1]) {
    for (const z of pierStations) {
      const v = s * z;
      for (const x of [-7.0, 7.0])
        box(
          out,
          'concrete',
          [x - 1.62, -0.62, v - 1.54],
          [x + 1.62, deckY(v) - 2.0, v + 1.54],
          stone,
        );
      if (detail)
        box(
          out,
          'concrete',
          [-11.3, deckY(v) - 4.31, v - 1.71],
          [11.3, deckY(v) - 2.01, v + 1.71],
          pale,
        );
    }
    const b = s * endStation;
    const z0 = b - 2.3;
    const z1 = b + 2.3;
    box(out, 'concrete', [-13.1, s < 0 ? 29 : 18.5, z0], [13.1, deckY(b) - 3.12, z1], stone);
  }
}

/** Inner face of the legs, and where their rounded outer side begins and ends, from the axis. */
const LEG = { inner: 11.4, turn: 12.75, outer: 15.1, half: 3 };

/** A cross beam between the legs with its own upper and lower line over x. */
function crossBeam(out, z, stations, top, bottom, half) {
  const at = (x, y, side) => [x, y, z + side * half];
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    const [ta, tb, la, lb] = [top(a), top(b), bottom(a), bottom(b)];
    quad(
      out,
      'concrete',
      [at(a, la, 1), at(b, lb, 1), at(b, tb, 1), at(a, ta, 1)],
      [0, 0, 1],
      paint,
    );
    quad(
      out,
      'concrete',
      [at(b, lb, -1), at(a, la, -1), at(a, ta, -1), at(b, tb, -1)],
      [0, 0, -1],
      paint,
    );
    const slope = (dy, sign) => {
      const length = Math.hypot(b - a, dy);
      return [(-dy / length) * sign, ((b - a) / length) * sign, 0];
    };
    quad(
      out,
      'concrete',
      [at(a, ta, 1), at(b, tb, 1), at(b, tb, -1), at(a, ta, -1)],
      slope(tb - ta, 1),
      paint,
    );
    quad(
      out,
      'concrete',
      [at(a, la, -1), at(b, lb, -1), at(b, lb, 1), at(a, la, 1)],
      slope(lb - la, -1),
      paint,
    );
  }
}

/**
 * One portal. The legs are flat toward the road and round on the outside; the top beam has a hollow
 * upper line and an arched soffit, and the corners of both openings are rounded.
 */
function portal(out, z, detail) {
  box(out, 'concrete', [-17.4, -0.72, z - 4.65], [17.4, 3.25, z + 4.65], stone);
  const turns = [2, 3, 5, 8][detail];
  const section = (side, y, grow = 0) => {
    const round = Array.from({ length: turns + 1 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.PI * i) / turns;
      return [
        LEG.turn + (LEG.outer - LEG.turn + grow) * Math.cos(angle),
        (LEG.half + grow) * Math.sin(angle),
      ];
    });
    const ring = [[LEG.inner, -LEG.half - grow], ...round, [LEG.inner, LEG.half + grow]];
    return (side > 0 ? ring : ring.reverse()).map(([x, d]) => [side * x, y, z + d]).reverse();
  };
  for (const side of [-1, 1]) {
    loft(out, 'concrete', [section(side, 2.25), section(side, 98)], paint);
    if (detail > 1)
      for (const y of [66.6, 71.6, 88.2])
        loft(out, 'concrete', [section(side, y, 0.17), section(side, y + 0.7, 0.17)], paint);
  }
  const end = LEG.inner + 0.05;
  const fillet = [1, 2, 3, 5][detail];
  /** Stations across the opening, close together in the rounded corners. */
  const stations = (radius, middle) => {
    const half = Array.from(
      { length: fillet + 1 },
      (_, i) => end - radius * (1 - Math.sin((Math.PI / 2) * (1 - i / fillet))),
    );
    const flat = Array.from(
      { length: middle - 1 },
      (_, i) => (end - radius) * (1 - (2 * (i + 1)) / middle),
    );
    const list = [...half, ...flat, ...half.map((v) => -v).reverse()];
    return list.sort((a, b) => a - b);
  };
  /** Extra depth of a rounded corner at x. */
  const corner = (x, radius) => {
    const into = Math.max(0, Math.abs(x) - (end - radius));
    return radius - Math.sqrt(Math.max(0, radius * radius - into * into));
  };
  const middle = [2, 4, 8, 12][detail];
  const arch = (x) => 90.4 - 2.6 * Math.min(1, Math.abs(x) / (end - 2)) ** 2;
  crossBeam(
    out,
    z,
    stations(2, middle),
    (x) => 97.2 + 0.8 * (x / end) ** 2,
    (x) => arch(x) - corner(x, 2),
    2.8,
  );
  crossBeam(
    out,
    z,
    stations(1.7, 2),
    (x) => 71.7 + corner(x, 1.7) * 0.5,
    (x) => 67 - corner(x, 1.7),
    2.8,
  );
  crossBeam(
    out,
    z,
    stations(1.7, 2),
    () => 45.6,
    (x) => 40.4 - corner(x, 1.7),
    2.8,
  );
}

const stroke = (text) => text.split(' ').map((p) => p.split(',').map(Number));
const NAME = [
  // 汕
  [
    '.06,.9 .2,.76',
    '.03,.6 .17,.48',
    '.04,.08 .2,.36',
    '.32,.6 .32,.14 .92,.14 .92,.62',
    '.62,.95 .62,.14',
  ],
  // 頭
  [
    '.04,.92 .42,.92',
    '.1,.78 .38,.78 .38,.56 .1,.56 .1,.78',
    '.14,.46 .2,.28',
    '.36,.46 .29,.28',
    '.02,.16 .46,.22',
    '.52,.93 .98,.93',
    '.58,.78 .92,.78 .92,.28 .58,.28 .58,.78',
    '.58,.53 .92,.53',
    '.66,.26 .5,.03',
    '.83,.26 .98,.03',
  ],
  // 海
  [
    '.06,.9 .2,.78',
    '.03,.6 .17,.5',
    '.04,.08 .2,.36',
    '.46,.96 .34,.74',
    '.42,.84 .95,.84',
    '.46,.68 .4,.2 .94,.2',
    '.46,.68 .88,.68 .84,.03 .7,.06',
    '.3,.44 .98,.44',
  ],
  // 灣
  [
    '.06,.9 .18,.78',
    '.03,.6 .15,.5',
    '.04,.08 .18,.36',
    '.36,.95 .28,.8 .4,.76 .28,.58',
    '.9,.95 .82,.8 .96,.76 .84,.58',
    '.5,.94 .74,.94',
    '.5,.82 .74,.82',
    '.52,.7 .72,.7 .72,.56 .52,.56 .52,.7',
    '.32,.46 .9,.46 .9,.32 .36,.32 .36,.18 .94,.18 .88,.01 .74,.04',
  ],
  // 大
  ['.04,.62 .96,.62', '.5,.95 .47,.58 .3,.24 .05,.02', '.5,.58 .7,.24 .96,.02'],
  // 橋
  [
    '.02,.7 .4,.7',
    '.2,.95 .2,.03',
    '.2,.68 .04,.32',
    '.2,.68 .38,.46',
    '.9,.95 .52,.86',
    '.42,.74 .98,.74',
    '.7,.9 .66,.72 .46,.52',
    '.72,.74 .96,.52',
    '.58,.6 .82,.6 .82,.46 .58,.46 .58,.6',
    '.46,.02 .46,.36 .96,.36 .96,.02 .86,.05',
    '.6,.25 .8,.25 .8,.11 .6,.11 .6,.25',
  ],
];
/** The bridge's name in red on the top beam, on the side the traffic comes from. */
function towerName(out, z, detail) {
  const side = Math.sign(z);
  const face = z + side * 2.86;
  // Seen from outside, the writing runs from left to right.
  const at = (u, y) => [side * u, y, face];
  for (const [i, glyph] of NAME.entries()) {
    const left = -9.9 + i * 2.55;
    if (detail < 2) {
      const plate = [
        at(left + 0.3, 93.1),
        at(left + 1.8, 93.1),
        at(left + 1.8, 95),
        at(left + 0.3, 95),
      ];
      quad(out, 'metal', plate, [0, 0, side], sign);
      continue;
    }
    for (const line of glyph) {
      const points = stroke(line).map(([u, v]) => at(left + 2.1 * u, 92.8 + 2.5 * v));
      const closed = line.split(' ')[0] === line.split(' ').at(-1);
      beamPath(out, 'metal', closed ? points.slice(0, -1) : points, 0.24, 0.14, sign, closed);
    }
  }
}

function suspension(out, detail) {
  const mainY = (z) => cableSag + (yokeCrest - cableSag) * Math.pow(z / 226, 2);
  const sideY = (z) => {
    const station = Math.abs(z);
    if (station <= 380) return 47.9 + (yokeCrest - 47.9) * Math.pow((380 - station) / 154, 1.22);
    return 31.35 + (47.9 - 31.35) * Math.pow((endStation - station) / (endStation - 380), 1.51);
  };
  const n = [4, 18, 28, 40][detail];
  const samples = (count, a, b, profile, x) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const z = a + ((b - a) * i) / count;
      return [x, profile(z), z];
    });
  for (const x of [-12.6, 12.6]) {
    const radius = [0.46, 0.34, 0.3, 0.285][detail];
    tubePath(out, 'metal', samples(n, -226, 226, mainY, x), radius, wire, detail >= 2 ? 6 : 4);
    for (const side of [-1, 1])
      tubePath(
        out,
        'metal',
        samples(n / 2, side * 226, side * endStation, sideY, x),
        radius,
        wire,
        detail >= 2 ? 6 : 4,
      );
    // Hangers every 6 m, each of four thin ropes; drawn as two ropes up close.
    const step = [60, 18, 12, 6][detail];
    const hanger = (z, top) => {
      const ropes = detail > 2 ? [-0.27, 0.27] : [0];
      for (const d of ropes) {
        const width = [0.4, 0.26, 0.2, 0.11][detail];
        beam(out, 'metal', [x, deckY(z), z + d], [x, top, z + d], width, width, wire);
      }
      if (detail > 2)
        beam(out, 'metal', [x, top - 0.55, z - 0.42], [x, top - 0.55, z + 0.42], 0.72, 0.5, wire);
    };
    for (let z = detail ? -210 : -180; z <= 210; z += step)
      if (mainY(z) - deckY(z) > 1.2) hanger(z, mainY(z));
    if (detail)
      for (const side of [-1, 1])
        for (let d = 12; d < 148; d += [0, 24, 12, 6][detail]) {
          const z = side * (226 + d);
          hanger(z, sideY(z));
        }
  }
}

// The construction section is drawn along Z. Earth road profiles run along local +X.
function buildBridge(mesh, detail) {
  const orient = ([x, y, z]) => [z, y, -x];
  const out = {
    addQuad(surface, ref, points, normal, uv, color) {
      mesh.addQuad(surface, ref, points.map(orient), orient(normal), uv, color);
    },
    addTriangle(surface, ref, points, normal, uv, color) {
      mesh.addTriangle(surface, ref, points.map(orient), orient(normal), uv, color);
    },
    addConvexPolygon(surface, ref, points, normal, uv, color) {
      mesh.addConvexPolygon(surface, ref, points.map(orient), orient(normal), uv, color);
    },
  };
  mainDeck(out, detail);
  for (const z of [-226, 226]) {
    portal(out, z, detail);
    if (detail) towerName(out, z, detail);
  }
  suspension(out, detail);
}
export const buildSkyline = (out) => buildBridge(out, 0);
export const buildDistrict = (out) => buildBridge(out, 1);
export const buildStreet = (out) => buildBridge(out, 2);
export const buildCloseup = (out) => buildBridge(out, 3);
