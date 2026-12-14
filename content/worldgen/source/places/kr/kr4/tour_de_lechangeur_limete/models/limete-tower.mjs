/** The four concrete shafts, tiered observation petals and existing Limete viaduct. */
import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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

function shaft(out, detail) {
  for (const x of [-3.33, 3.33]) {
    for (const z of [-3.33, 3.33]) {
      profile(out, 'body', [x, z], [[4.48, 2.67], [104.5, 2.28], [114.78, 2.24]], detail.shaft, concrete);
      if (detail.level > 1) {
        const sign = Math.sign(x);
        box(out, 'body', [x + sign * 2.18 - .075, 6.05, z - .37], [x + sign * 2.18 + .075, 111.4, z + .37], soffit);
      }
    }
  }
  for (const y of [26.8, 45.5, 62.5, 79.4, 93.42, 108.35]) {
    box(out, 'body', [-3.82, y, -1.84], [3.82, y + 2.0, 1.84], soffit);
    if (detail.level) box(out, 'body', [-1.86, y + .09, -3.83], [1.86, y + 1.95, 3.83], concrete);
  }
}

function crown(out, detail) {
  const origin = [0, 0];
  profile(out, 'body', origin, [[90.1, 2.75], [95.4, 4.23], [111.6, 3.98], [115.5, 3.38]], detail.shaft, concrete);
  for (const azimuth of [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4]) {
    const x = Math.cos(azimuth), z = Math.sin(azimuth);
    for (const [i, y] of [92.35, 100, 107.65].entries()) {
      const center = [x * (6.9 + .38 * i), z * (6.9 + .38 * i)];
      const radius = 3.84 + i * .42;
      profile(out, 'body', center, [[y - 2.09, radius * .57], [y, radius * .75], [y + 3.2, radius]], detail.cup, ochre, false);
      profile(out, 'shade', center, [[y + 3.18, radius * .89], [y + 5.29, radius * .89]], detail.cup, shade, false);
      profile(out, 'body', center, [[y + 5.23, radius], [y + 5.8, radius]], detail.cup, ochre, false);
      if (detail.level > 1) {
        for (let k = 0; k < detail.cup; k += 2) {
          const a = (2 * Math.PI * k) / detail.cup;
          const u = center[0] + Math.cos(a) * radius * .925, v = center[1] + Math.sin(a) * radius * .925;
          tube(out, 'metal', [u,y+3.35,v], [u,y+5.25,v], .052, rails, 4);
        }
      }
    }
  }
  profile(out, 'body', origin, [[113.4, 2.3], [117.7, 1.47], [127.5, 1.16]], detail.cup, concrete);
  profile(out, 'metal', origin, [[124.0, .97], [130.4, .76], [150, .51]], detail.cup, ochre);
  if (detail.level) {
    for (const [x, z] of [[.97,.97], [.97,-.97], [-.97,.97], [-.97,-.97]]) {
      tube(out, 'metal', [x,114.23,z], [x,129.2,z], .21, metal, 6);
      beam(out, 'metal', [x,115.0,z], [0,121.0,0], .17, .17, metal);
    }
  }
}

// The four short wings and the long visitor viaduct attach to the same raised stage.
const wings = [
  [[22.43,-23.07], [63.52,-65.57], 4.92, 15.75, [7.25,3.73,1.02,-.35,-.91], 1.1],
  [[23.58,22.09], [63.31,60.46], 5.9, 13.78, [7.25,4.96,-2.79,-4.44,-5.27], 4.6],
  [[-23.5,21.77], [-61.51,64.2], 4.92, 16.73, [7.25,3.28,1.67,-1.32,-3.67], 1.2],
  [[-23.18,-25.30], [-63.02,-61.94], 5.9, 16.73, [7.25,2.97,.93,-3.22,-6.47], 1.4],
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
      return [x, -1.52 + (-.65 + profile.at(-1)) * t - footingDip * 4*t*(1-t), z];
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
  [-.65,26.31,4.88,-1.89], [-2.07,49.43,4.80,-1.35], [2.26,71.56,4.64,-1.2],
  [-.90,108.02,3.94,-1.12], [-2.24,148.92,1.81,-4.52], [-3.80,195.16,-.71,-4.93],
  [-2.61,233.93,-3.18,-5.29], [0,271.18,-6.75,-7.07], [1.21,276.4,-6.98,-7.06],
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
          const arc = [pier(3.0,h-1.9), pier(1.23,h+.21), pier(.02,h+.67*rise), pier(-.48,top-.45)];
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
  profile(out,'base',[0,0],[[-5.22,36.5],[-.72,37.4],[1.15,36.6],[2.4,35.8]],detail.base,foundation);
  profile(out,'body',[0,0],[[2.35,35.8],[4.72,33.56],[4.9,33.46]],detail.base,concrete);
  profile(out,'roof',[0,0],[[4.86,33.35],[4.98,33.2]],detail.base,deck);
  if (detail.level) profile(out,'base',[0,0],[[4.94,11.16],[5.46,10.56]],detail.base,foundation);
  shaft(out,detail);
  crown(out,detail);
  wingsOfBase(out,detail);
  viaduct(out,detail);
}

export const buildSkyline = (out) => build(out,{ level:0, shaft:6, cup:4, base:12 });
export const buildDistrict = (out) => build(out,{ level:1, shaft:10, cup:9, base:24 });
export const buildStreet = (out) => build(out,{ level:2, shaft:14, cup:14, base:38 });
export const buildCloseup = (out) => build(out,{ level:3, shaft:19, cup:22, base:55 });
