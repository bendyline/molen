import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(readFileSync(new URL('../overlook-plan.json', import.meta.url)));
const wood = rgb('a89c84');
const rail = rgb('8c816c');
const pole = rgb('edece2');
const lava = ['5e5d54', '514f49', '706b59', '635e54'].map(rgb);
const moss = ['898851', '747549', '8a874f', '7d7b49'].map(rgb);
const flag = ['215394', 'f8f8ec', 'cb2839'].map(rgb);

export const surfaces = {
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  rock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.95 },
  pole: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.15 },
  flag: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Icelandic flag cloth',
    roughness: 0.92,
    doubleSided: true,
  },
};

function face(out, slot, points, color) {
  const method = points.length === 4 ? 'addQuad' : 'addTriangle';
  const normal = normalFor(...points);
  out[method](slot, 'palette:#ffffff', points, normal, [], color);
}

function board(station, side, up = 0) {
  const [x, z] = station[side];
  return [x, station.y + up, z];
}

function timberWalk(out, tier) {
  const path = tier === 0 ? plan.skyline : tier === 1 ? plan.coarse : plan.treads;
  const thickness = -0.15;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i],
      b = path[i + 1];
    const left = board(a, 'left'),
      right = board(a, 'right'),
      next = board(b, 'right'),
      far = board(b, 'left');
    const shade = tier < 2 ? 1 : 0.96 + 0.04 * Math.sin(i * 1.45);
    const colors = wood.map((x) => x * shade);
    face(out, 'wood', [left, right, next, far], colors);
    if (tier > 0) {
      face(
        out,
        'wood',
        [board(b, 'left', thickness), board(a, 'left', thickness), left, far],
        rail,
      );
      face(
        out,
        'wood',
        [board(a, 'right', thickness), board(b, 'right', thickness), next, right],
        rail,
      );
    }
  }
  const start = path[0],
    end = path.at(-1);
  face(
    out,
    'wood',
    [
      board(start, 'left', thickness),
      board(start, 'right', thickness),
      board(start, 'right'),
      board(start, 'left'),
    ],
    rail,
  );
  face(
    out,
    'wood',
    [
      board(end, 'right', thickness),
      board(end, 'left', thickness),
      board(end, 'left'),
      board(end, 'right'),
    ],
    rail,
  );
  for (const side of ['left', 'right']) {
    const stations = tier === 0 ? plan.wayStations : tier === 1 ? plan.skyline : plan.coarse;
    beamPath(
      out,
      'wood',
      stations.map((p) => board(p, side, 1.025)),
      0.114,
      0.084,
      wood,
    );
    if (tier > 0)
      beamPath(
        out,
        'wood',
        stations.map((p) => board(p, side, 0.54)),
        0.077,
        0.071,
        rail,
      );
    const spacing = tier === 0 ? 19 : tier === 1 ? 3 : 1;
    for (let i = 0; i < plan.coarse.length; i += spacing) {
      const p = plan.coarse[i],
        x = board(p, side, 1.05),
        y = board(p, side, -0.42);
      tube(out, 'wood', y, x, tier > 1 ? 0.078 : 0.085, rail, 4);
    }
  }
  if (tier === 3)
    for (let i = 3; i < plan.treads.length - 2; i += 5) {
      const station = plan.treads[i],
        [x, z] = station.center;
      tube(out, 'wood', [x, station.y - 0.64, z], [x, station.y - 0.12, z], 0.12, rail, 4);
    }
}

function outcrop(out, tier) {
  const sides = [5, 7, 10, 13][tier];
  const shapes = tier === 0 ? plan.rocks.filter((_, i) => i % 2 === 0) : plan.rocks;
  for (const [
    i,
    {
      center: [x, y, z],
      radius: [rx, rz],
      height,
    },
  ] of shapes.entries()) {
    const phase = i * 1.71;
    const ring = (a, b, s) =>
      Array.from({ length: sides }, (_, v) => {
        const t = phase - (v / sides) * Math.PI * 2;
        const r = s * (0.96 + 0.12 * Math.sin(7 * v + phase) + 0.08 * Math.sin(3 * v - phase));
        return [x + rx * r * Math.cos(t) + b, y + a, z + rz * r * Math.sin(t) + b * 0.25];
      });
    const rings = [
      ring(-0.42, 0, 0.96),
      ring(height * 0.48, 0.05, 1),
      ring(height * 0.87, 0.13, 0.71),
    ];
    loft(out, 'rock', rings, lava[i % lava.length], { cap: false });
    const crown = [x + 0.22, y + height, z + 0.04],
      lip = rings.at(-1);
    for (let side = 0; side < sides; side++) {
      const j = (side + 1) % sides;
      face(
        out,
        'rock',
        [lip[side], lip[j], crown],
        (side + i) % 5 === 1 ? lava[i % lava.length] : moss[(i + side) % moss.length],
      );
    }
  }
}

function flagpole(out, tier) {
  const [x, z] = plan.flag,
    height = 8.76;
  tube(out, 'pole', [x, -0.24, z], [x, height, z], 0.068, pole, tier >= 2 ? 10 : 5);
  tube(out, 'pole', [x, height - 0.025, z], [x, height + 0.1, z], 0.09, pole, 6);
  if (tier >= 2)
    tube(out, 'pole', [x - 0.094, 0.42, z], [x - 0.094, height - 0.14, z], 0.009, pole, 4);
  const columns = [0, 7, 8, 10, 11, 25],
    rows = [0, 7, 8, 10, 11, 18];
  const at = (u, v) => {
    const s = u / 25,
      t = v / 18;
    const east = 2.45 * s,
      ripple = Math.sin(s * 10 + t * 1.1) * s * 0.29;
    return [
      x + east * 0.82,
      height - 0.19 - 1.76 * t - 0.31 * s + Math.sin(s * 5 + t * 0.8) * s * 0.13,
      z + east * 0.57 + ripple,
    ];
  };
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 5; col++) {
      const color =
        row === 2 || col === 2
          ? flag[2]
          : row === 1 || row === 3 || col === 1 || col === 3
            ? flag[1]
            : flag[0];
      const u0 = columns[col],
        u1 = columns[col + 1],
        v0 = rows[row],
        v1 = rows[row + 1];
      const cuts = Math.max(1, Math.ceil((u1 - u0) / [7, 4.5, 3, 2][tier]));
      for (let i = 0; i < cuts; i++) {
        const a = u0 + ((u1 - u0) * i) / cuts,
          b = u0 + ((u1 - u0) * (i + 1)) / cuts;
        face(out, 'flag', [at(a, v0), at(a, v1), at(b, v1), at(b, v0)], color);
      }
    }
}

function build(out, tier) {
  timberWalk(out, tier);
  outcrop(out, tier);
  flagpole(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
