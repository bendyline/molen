/**
 * Stade TP Mazembe, Kamalondo, Lubumbashi: a low single-tier bowl close to a synthetic football
 * pitch, with a deeper main stand on one long side and four tall lamp masts. The outlines come from
 * OpenStreetMap; masts, gates, boxes and turf from the club's published text. No openly licensed
 * photograph is known, so heights, roof and colors are generic. Local -X is the main stand.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  band,
  face,
  pitch,
  ribbon,
  rod,
  seats,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_corrugated', metallic: 0.1, roughness: 0.66 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  seat: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const pale = rgb('cfccc1');
const gray = rgb('a9a79d');
const dim = rgb('777a77');
const deep = rgb('4a4f50');
const steel = rgb('c3c8c7');
const sheet = rgb('b7bcba');
const white = ['d9d9d2', 'd0d1ca'].map(rgb);
const black = ['3f4344', '484c4d'].map(rgb);
const pane = ['3d4e55', '475a61'].map(rgb);

const FOOT = -3.6;
const RIM = 8.8;
const INNER = [39.2, 58.7, 3.5];
const OUTER = [57.9, 77.9, 20];
const MAIN = { x0: -68.4, x1: -57.6, z0: -42.1, z1: 46.2 };

// Cells once round: five in every corner, twelve on a long side, eight on a short one. s = 0 lies on
// the east side at its south end; the count runs north, west, south, east.
const PARTS = [12, 5, 8, 5, 12, 5, 8, 5];
const CELLS = 60;
const START = [0, 12, 17, 25, 30, 42, 47, 55];
const ring = ([hx, hz, r], y) => (s) => {
  const m = (((s % 1) + 1) % 1) * CELLS;
  let part = 7;
  while (START[part] > m + 1e-9) part--;
  const t = (m - START[part]) / PARTS[part];
  const [ex, ez] = [hx - r, hz - r];
  const quarter = (cx, cz, from) => {
    const a = from + (t * Math.PI) / 2;
    return [cx + r * Math.cos(a), y, cz - r * Math.sin(a)];
  };
  switch (part) {
    case 0:
      return [hx, y, ez - 2 * ez * t];
    case 1:
      return quarter(ex, -ez, 0);
    case 2:
      return [ex - 2 * ex * t, y, -hz];
    case 3:
      return quarter(-ex, -ez, Math.PI / 2);
    case 4:
      return [-hx, y, -ez + 2 * ez * t];
    case 5:
      return quarter(-ex, ez, Math.PI);
    case 6:
      return [-ex + 2 * ex * t, y, hz];
    default:
      return quarter(ex, ez, 1.5 * Math.PI);
  }
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rake = (t) => ring(mix(INNER, [56.6, 76.6, 19], t), 1.5 + (RIM - 1.1 - 1.5) * t);
const main = (cell) => cell > 30.5 && cell < 41.5;

function bowl(out, n) {
  const every = [2, 1, 1][n];
  const cuts = [];
  for (let i = 0; i < CELLS; i += every) {
    cuts.push(i / CELLS);
    if (n === 2) cuts.push((i + 0.12) / CELLS);
  }
  cuts.push(1);
  const rows = [1, 2, 11][n];
  seats(out, {
    cuts,
    rows,
    rake,
    slot: 'seat',
    stepped: n === 2,
    floor: gray,
    aisle: (i) => (n === 2 && i % 2 === 0 ? pale : undefined),
    color: (i, row, s) => (Math.floor(s * 30) % 2 ? white : black)[row % 2],
  });
  const round = cuts.filter((_, i) => n < 2 || i % 2 === 0);
  band(out, 'concrete', round, ring(INNER, 0.1), ring(INNER, 2.4), pale, 'in');
  if (n === 2)
    band(out, 'concrete', round, ring(INNER, 2.4), ring(mix(INNER, OUTER, 0.012), 2.4), pale, 'up');
  // Rim wall and outer wall.
  const inside = [56.6, 76.6, 19];
  if (n > 0) band(out, 'wall', round, ring(inside, RIM - 1.2), ring(inside, RIM), pale, 'in');
  band(out, 'wall', round, ring(inside, n ? RIM : RIM - 1.1), ring(OUTER, RIM), pale, 'up');
  band(out, 'wall', round, ring(OUTER, FOOT), ring(OUTER, RIM), n === 2 ? gray : pale, 'out');
  if (n === 0) return;
  // Piers, a level band and twelve gates.
  const proud = (d) => [OUTER[0] + d, OUTER[1] + d, OUTER[2] + d];
  const gates = [2, 5, 8, 14, 19, 22, 27, 45, 49, 52, 57, 11];
  for (let i = 0; i < CELLS; i++) {
    if (main(i + 0.5) || i === 30 || i === 41) continue;
    const at = (a, b) => [(i + a) / CELLS, (i + b) / CELLS];
    if (n === 2) {
      const [a, b] = at(-0.06, 0.06);
      const [p, q] = [ring(proud(0.5), FOOT), ring(proud(0.5), RIM - 0.6)];
      const [u, v] = [ring(OUTER, FOOT), ring(OUTER, RIM - 0.6)];
      band(out, 'wall', [a, b], p, q, pale, 'out');
      for (const [s, other] of [
        [a, b],
        [b, a],
      ]) {
        const look = p(s).map((value, k) => value - p(other)[k]);
        face(out, 'wall', [u(s), p(s), q(s), v(s)], pale, look);
      }
    }
    if (gates.includes(i))
      band(out, 'glass', at(0.22, 0.78), ring(proud(0.06), -0.3), ring(proud(0.06), 3.4), deep, 'out');
    else if (n === 2)
      band(out, 'glass', at(0.2, 0.8), ring(proud(0.06), 5), ring(proud(0.06), 6.4), pane[i % 2], 'out');
  }
}

function mainStand(out, n) {
  const { x0, x1, z0, z1 } = MAIN;
  const top = 12.4;
  abox(out, 'wall', [x0, FOOT, z0], [x1, top, z1], pale, { bottom: false });
  // The fifteen boxes behind glass above the seats.
  const step = (z1 - z0 - 4) / 15;
  if (n > 0)
    for (let i = 0; i < 15; i++) {
      const [a, b] = [z0 + 2 + i * step + 0.4, z0 + 2 + (i + 1) * step - 0.4];
      const glaze = (x, y0, y1, side, tint) =>
        face(out, 'glass', [[x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a]], tint, [side, 0, 0]);
      glaze(x1 + 0.06, RIM + 0.3, 11.9, 1, pane[i % 2]);
      for (const y of n === 2 ? [0.8, 4.6, 8.4] : [4.6, 8.4]) glaze(x0 - 0.06, y, y + 2.3, -1, pane[(i + 1) % 2]);
    }
  // Cantilever roof: a thin sheet that rises toward the pitch, on frames at the back.
  const slab = (x, y) => [
    [x, y, z0 - 1.5],
    [x, y, z1 + 1.5],
  ];
  const [back, front] = [slab(x0 - 0.8, 14.6), slab(-43, 16.4)];
  const drop = (p) => [p[0], p[1] - 0.45, p[2]];
  face(out, 'roof', [back[0], back[1], front[1], front[0]], sheet, [0, 1, 0]);
  face(out, 'roof', [back[0], back[1], front[1], front[0]].map(drop), sheet, [0, -1, 0]);
  face(out, 'metal', [front[0], front[1], drop(front[1]), drop(front[0])], steel, [1, 0, 0]);
  face(out, 'metal', [back[0], back[1], drop(back[1]), drop(back[0])], steel, [-1, 0, 0]);
  for (const [k, look] of [
    [0, -1],
    [1, 1],
  ])
    face(out, 'metal', [back[k], front[k], drop(front[k]), drop(back[k])], steel, [0, 0, look]);
  const frames = [3, 5, 9][n];
  for (let i = 0; i < frames; i++) {
    const z = z0 + 1 + ((z1 - z0 - 2) * i) / (frames - 1);
    strut(out, 'metal', [x1 + 0.4, top - 0.3, z], [-52, 15.2, z], 0.4, 0.5, steel);
    strut(out, 'metal', [x0 + 0.5, top - 0.3, z], [x0 + 0.5, 14.4, z], 0.4, 0.4, steel);
  }
}

/** A tall lattice mast in every corner with a panel of lamps turned to the pitch. */
function masts(out, n) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, z] = [sx * 59.5, sz * 79.5];
      const height = 41;
      const taper = (y) => 1.3 - (0.75 * (y + 1)) / height;
      if (n < 2) strut(out, 'metal', [x, FOOT, z], [x, height, z], 1.2, 1.2, steel);
      else {
        const corner = (k, y) => {
          const a = (k * 2 * Math.PI) / 3;
          return [x + taper(y) * Math.cos(a), y, z + taper(y) * Math.sin(a)];
        };
        for (let k = 0; k < 3; k++) rod(out, 'metal', corner(k, FOOT), corner(k, height), 0.34, steel);
        const bays = 9;
        for (let i = 0; i < bays; i++)
          for (let k = 0; k < 3; k++) {
            const [y0, y1] = [(i * height) / bays, ((i + 1) * height) / bays];
            rod(out, 'metal', corner(k, y0), corner((k + 1) % 3, y1), 0.16, steel);
          }
      }
      const long = Math.hypot(x, z);
      const look = [-x / long, 0, -z / long];
      const side = [look[2], 0, -look[0]];
      const tilt = 0.32;
      const at = (u, v, d) => [
        x + side[0] * u + look[0] * (d + 0.9 - v * tilt * 0.3),
        height + v,
        z + side[2] * u + look[2] * (d + 0.9 - v * tilt * 0.3),
      ];
      const [w, h] = [3.6, 2.6];
      const plate = (d) => [at(-w, -h, d), at(w, -h, d), at(w, h, d), at(-w, h, d)];
      face(out, 'metal', plate(0.25), n === 2 ? dim : steel, look);
      face(out, 'metal', plate(0), dim, look.map((v) => -v));
      for (let k = 0; k < 4; k++) {
        const [p, q] = [plate(0), plate(0.25)];
        const m = (k + 1) % 4;
        const away = p[k].map((v, i) => v + p[m][i] - 2 * [x + look[0] * 0.9, height, z + look[2] * 0.9][i]);
        face(out, 'metal', [p[k], p[m], q[m], q[k]], dim, away);
      }
      if (n === 2)
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 4; j++) {
            const [u, v] = [-3 + i * 1.2, -2 + j * 1.3];
            ribbon(out, 'glass', at(u - 0.42, v, 0.29), at(u + 0.42, v, 0.29), 0.85, white[0], look);
          }
    }
}

function ground(out, n) {
  const round = [24, 60, 60][n];
  // Paved strip between the turf and the front wall.
  band(out, 'concrete', n === 0 ? round : 60, ring([36, 55.4, 3], 0.12), ring(INNER, 0.12), gray, 'up');
  pitch(out, n, {
    y: 0.2,
    half: [34, 52.5],
    apron: [36.2, 55.6],
    grass: [rgb('5f8247'), rgb('678b4d')],
    surround: rgb('5a7b44'),
    depth: 0.1,
    marks: 'metal',
    frames: 'metal',
  });
}

function build(out, n) {
  ground(out, n);
  bowl(out, n);
  mainStand(out, n);
  masts(out, n);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
