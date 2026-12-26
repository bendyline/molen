/** The four concrete shafts, tiered observation petals between them and existing Limete viaduct. */
import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  body: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.84 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.58 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.91 },
};

const concrete = rgb('aaa69b');
const foundation = rgb('9f9787');
const wingTop = rgb('c2b8a3');
const soffit = rgb('8a8478');
const ochre = rgb('c7a169');
const rails = rgb('caae77');
const crownYellow = rgb('d2aa58');
const shade = rgb('444942');
const deck = rgb('5d5b51');
const metal = rgb('888a79');

function profile(out, slot, center, rows, sides, tint, cap = true) {
  loft(out, slot, rows.map(([y, r]) => radialRing(y, r, r, sides, center)), tint, { cap });
}

function face(out, slot, points, tint, direction) {
  let n = normalFor(...points.slice(0, 3));
  if (direction && n.reduce((sum, value, i) => sum + value * direction[i], 0) < 0) {
    points = [...points].reverse();
    n = normalFor(...points.slice(0, 3));
  }
  quad(out, slot, points, n, tint);
}

// Shaft centres, beam pitch and crown measured in the open photographs, scaled to 150 m.
const SPREAD = 3.85;
const SHAFT_TOP = 110.7;
const BEAMS = [9.4, 26.1, 42.8, 59.5, 76.2];

function shaft(out, detail) {
  for (const x of [-SPREAD, SPREAD]) for (const z of [-SPREAD, SPREAD])
    profile(out, 'body', [x, z], [[4.48, 2.5], [88, 2.2], [SHAFT_TOP, 2.15]], detail.shaft, concrete);
  // Deep tie beams between neighbouring shafts; the sky shows through the bays between them.
  for (const y of BEAMS) for (const s of [-1, 1]) {
    box(out, 'body', [-SPREAD, y - 2.5, s * SPREAD - .55], [SPREAD, y + 2.5, s * SPREAD + .55], soffit);
    box(out, 'body', [s * SPREAD - .55, y - 2.5, -SPREAD], [s * SPREAD + .55, y + 2.5, SPREAD], soffit);
  }
}

// [centre distance, lower radius, rim radius, bottom height] of the three petal tiers.
const PETALS = [[6.4, 1.55, 2.35, 89.2], [7.2, 2.5, 3.35, 95.4], [8.3, 2.95, 4.0, 101.6]];
const CUP = 4;

function crown(out, detail) {
  profile(out, 'body', [0, 0], [[88, 3.7], [109.2, 3.7]], detail.level ? 12 : 6, soffit);
  // One stack of petals in front of each gap between the shafts.
  for (let k = 0; k < 4; k++) {
    const x = [1, 0, -1, 0][k], z = [0, 1, 0, -1][k];
    PETALS.forEach(([d, low, rim, y], i) => {
      const at = [x * d, z * d];
      if (detail.level) profile(out, 'body', at, [[y - (i ? .35 : 1.2), low * .6], [y, low], [y + CUP, rim]], detail.cup, crownYellow);
      else profile(out, 'body', at, [[y, low], [y + CUP, rim]], detail.cup, crownYellow);
      if (i === 2) return;
      const [dNext, lowNext] = PETALS[i + 1];
      const m = (d + dNext) / 2 - .1;
      profile(out, 'shade', [x * m, z * m], [[y + CUP - .05, lowNext * .86], [y + CUP + 2.2, lowNext * .86]], detail.cup, shade, false);
      if (detail.level > 1) for (let j = 0; j < detail.cup; j += 2) {
        const a = (2 * Math.PI * j) / detail.cup, r = lowNext * .86 + .05;
        const u = x * m + Math.cos(a) * r, v = z * m + Math.sin(a) * r;
        tube(out, 'metal', [u, y + CUP, v], [u, y + CUP + 2.1, v], .07, rails, 4);
      }
    });
  }
  // A thick mast of even width rises from a cluster of four shorter tubes on steel legs.
  profile(out, 'metal', [0, 0], [[109, 1.15], [150, 1.15]], detail.level ? Math.min(detail.cup, 14) : 5, crownYellow);
  for (const [x, z] of [[1.95, 0], [0, 1.95], [-1.95, 0], [0, -1.95]]) {
    profile(out, 'metal', [x, z], [[detail.level ? 116.6 : 110, .85], [127.6, .85]], detail.level ? Math.min(detail.cup, 12) : 4, crownYellow);
    if (detail.level) for (const s of [-.45, .45]) tube(out, 'metal', [x + (z ? s : 0), 109, z + (x ? s : 0)], [x + (z ? s : 0), 116.8, z + (x ? s : 0)], .16, metal, 4);
  }
}

// The four short wings and the long visitor viaduct attach to the same raised stage.
const wings = [
  [[24.58,-29.11], [63.45,-68.57], 7.8, 14.84, [7.25,3.73,1.02,-.35,-.91], 1.1],
  [[26.49,21.71], [65.01,59.69], 7.23, 14.81, [7.25,4.96,-2.79,-4.44,-5.27], 4.6],
  [[-26.1,22.06], [-62.68,62.52], 7.01, 15.78, [7.25,3.28,1.67,-1.32,-3.67], 1.2],
  [[-26.48,-27.27], [-64.82,-65.37], 6.12, 15.15, [7.25,2.97,.93,-3.22,-6.47], 1.4],
];
const wingStations = [0,.25,.55,.82,1];

function wingElevation(t, profile) {
  const index = wingStations.findIndex(station => station >= t);
  if (index === 0) return profile[0];
  const weight = (t - wingStations[index - 1]) / (wingStations[index] - wingStations[index - 1]);
  return profile[index - 1] + (profile[index] - profile[index - 1]) * weight;
}

function wingsOfBase(out, detail) {
  const slices = detail.level === 0 ? 1 : detail.level === 1 ? 7 : 14;
  for (const [[ix, iz], [ox, oz], startWidth, endWidth, profile, footingDip] of wings) {
    const length = Math.hypot(ox - ix, oz - iz), dx = (ox - ix) / length, dz = (oz - iz) / length;
    function edge(t, side, offset = 0) {
      const half = (startWidth + (endWidth - startWidth) * t) / 2;
      const y = wingElevation(t, profile) + offset;
      return [ix + (ox - ix) * t - side * dz * half, y, iz + (oz - iz) * t + side * dx * half];
    }
    const toe = (t, side) => {
      const [x, , z] = edge(t, side);
      return [x, -2.3 + (-3.0 + profile.at(-1)) * t - footingDip * 4*t*(1-t), z];
    };
    for (let i = 0; i < slices; i++) {
      const a = i / slices, b = (i + 1) / slices;
      face(out, 'base', [edge(a,-1), edge(b,-1), edge(b,1), edge(a,1)], wingTop, [0,1,0]);
      for (const side of [-1,1]) {
        face(out, 'body', [edge(a,side), edge(b,side), toe(b,side), toe(a,side)], ochre, [-side*dz,0,side*dx]);
        if (detail.level) beam(out, 'body', edge(a,side,.31), edge(b,side,.31), .4, .45, rails);
      }
    }
    face(out,'body',[edge(1,-1),edge(1,1),toe(1,1),toe(1,-1)],ochre,[dx,0,dz]);
  }
}

// [local x, local z, deck height, ground contact under the centerline].
const stations = [
  [-0.85,22.99,4.88,-1.89], [-0.85,46.11,4.80,-1.35], [-0.85,68.23,4.64,-1.2],
  [-0.85,104.7,3.94,-1.12], [-0.85,145.6,1.81,-4.52], [-0.85,191.84,-.71,-4.93],
  [-0.85,230.61,-3.18,-5.29], [-0.85,267.86,-6.75,-7.07], [-0.85,273.08,-6.98,-7.06],
];

function viaduct(out, detail) {
  const directions = stations.map(([x,z], i) => {
    const [a,b] = stations[Math.max(0, i - 1)], [c,d] = stations[Math.min(stations.length - 1, i + 1)];
    const length = Math.hypot(c - a, d - b);
    return [(d - b) / length, -(c - a) / length];
  });
  for (let i = 1; i < stations.length; i++) {
    const [x0,z0,y0,g0] = stations[i-1], [x1,z1,y1,g1] = stations[i];
    const length = Math.hypot(x1 - x0, z1 - z0), across = [(z1-z0)/length, -(x1-x0)/length];
    const perpendicular = (t, axis) => directions[i - 1][axis] + (directions[i][axis] - directions[i - 1][axis]) * t;
    const at = (t, width = 0, height = 0) => [x0 + (x1-x0)*t + width*perpendicular(t,0), y0 + (y1-y0)*t + height, z0 + (z1-z0)*t + width*perpendicular(t,1)];
    face(out,'roof',[at(0,-4.55),at(1,-4.55),at(1,4.55),at(0,4.55)],deck,[0,1,0]);
    face(out,'base',[at(0,-4.55,-.58),at(0,4.55,-.58),at(1,4.55,-.58),at(1,-4.55,-.58)],soffit,[0,-1,0]);
    const sections = Math.ceil(length / (detail.level > 1 ? 11.7 : 26));
    for (const s of [-1,1]) {
      const outer = s * 4.55;
      const direction = [s*across[0],0,s*across[1]];
      face(out,'body',[at(0,outer,-.63),at(1,outer,-.63),at(1,outer,.28),at(0,outer,.28)], ochre,direction);
      if (detail.level) beam(out,'body',at(0,outer,.79),at(1,outer,.79),.48,.32,rails);
      for (let j = 0; j < sections; j++) {
        const t = (j + .5) / sections;
        const h = (1-t) * g0 + t*g1, top = (1-t)*y0+t*y1, rise = top-h;
        if (detail.level && rise > 1.05) {
          const bridge = at(t, outer, -.49);
          const pier = (spread, y) => [bridge[0] + direction[0]*spread, y, bridge[2] + direction[2]*spread];
          const arc = [pier(3.0,h-3.4), pier(1.23,h+.21), pier(.02,h+.67*rise), pier(-.48,top-.45)];
          for (let k = 1; k < arc.length; k++) beam(out,'body',arc[k-1],arc[k],1.37,.87,ochre);
        }
        if (detail.level > 1) {
          const rail = at(t,outer,.8), atDeck = at(t,outer,.13);
          beam(out,'body',atDeck,rail,.32,.25,rails);
          if (j % 2 === 0 && i < 8) tube(out,'metal',rail,[rail[0],rail[1]+5.8,rail[2]],.054,metal,5);
        }
      }
    }
  }
}

function build(out, detail) {
  profile(out,'base',[0,0],[[-5.22,36.89],[-.72,37.79],[1.15,36.99],[2.4,36.19]],detail.base,foundation);
  profile(out,'body',[0,0],[[2.35,36.19],[4.72,33.95],[4.9,33.85]],detail.base,concrete);
  profile(out,'roof',[0,0],[[4.86,33.74],[4.98,33.59]],detail.base,deck);
  if (detail.level) profile(out,'base',[0,0],[[4.94,11.16],[5.46,10.56]],detail.base,foundation);
  shaft(out,detail);
  crown(out,detail);
  wingsOfBase(out,detail);
  viaduct(out,detail);
}

export const buildSkyline = outward((out) => build(out,{ level:0, shaft:6, cup:4, base:12 }), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out,{ level:1, shaft:8, cup:8, base:22 }), { grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out,{ level:2, shaft:14, cup:14, base:38 }), { grade: -7 });
export const buildCloseup = outward((out) => build(out,{ level:3, shaft:19, cup:22, base:55 }), { grade: -7 });
