/**
 * Suzzallo Library, University of Washington: the 1926 Collegiate Gothic west wing on Red
 * Square (eleven tall pointed reading-room windows between buttresses carrying terra-cotta
 * figures and pinnacles, three portals, slate gable with copper cresting, end oriels), the
 * angled 1935 south wing in the same dress and the 1963 concrete-and-glass east wing, all on the
 * mapped footprint in footprint.json (+Z faces Red Square, +X runs south along the west front).
 */

import { readFileSync } from 'node:fs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
  ribbon,
  spire,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const col = {
  brick: rgb('b08c6a'),
  brickDark: rgb('9c7656'),
  stone: rgb('d3c7a9'),
  stoneShade: rgb('bdb197'),
  slate: rgb('596265'),
  copper: rgb('6d9b86'),
  stained: rgb('4b505c'),
  stainedWarm: rgb('5d5662'),
  door: rgb('3d302a'),
  figure: rgb('dacdb2'),
  concrete: rgb('bcb7ac'),
  deck: rgb('9b988f'),
  glass: rgb('46555e'),
};
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9, metallic: 0 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.85, metallic: 0 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85, metallic: 0 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.5, metallic: 0.35 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.2 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.05 },
};

// Mapped west wing (footprint.json, feature 35185476291734): front line z = 47.13 from
// x = -34.14 to 32.22, rear line z = 28.0. Heights: reading-room windows 36 ft, eaves behind
// the parapet at 25.2 m, slate ridge at 33.5 m.
const W = { x0: -34.14, x1: 32.22, zBack: 28.0, zFront: 47.13, eave: 25.2, ridge: 33.5 };
const base = -1.5;
const westLanding = 3.433;
const westPortalHeight = 5.1;
const northRampJoin = -8.05;

// USGS pins the terrace, midway break and plaza toe. OSM maps fourteen steps.
const westStair = [
  { z: 47.07, y: westLanding },
  { z: 49.07, y: westLanding },
  ...Array.from({ length: 7 }, (_, i) => ({ z: 49.07 + 0.62 * (i + 1), y: westLanding - 0.139 * (i + 1) })),
  { z: 54.65, y: 2.46 },
  ...Array.from({ length: 7 }, (_, i) => ({ z: 54.65 + 0.625 * (i + 1), y: 2.46 - 0.098 * (i + 1) })),
  { z: 59.32, y: 1.774 },
];

function redSquareStair(out, detail) {
  const profile = detail ? westStair : [0, 1, 4, 8, 9, 13, 16, 17].map((i) => westStair[i]);
  const edge = (z) => 8.55 + (Math.max(49.07, z) - 49.07) * 0.12;
  const point = (side, z, y) => [
    side === -1 && z < 49.83 ? northRampJoin : -0.96 + side * edge(z), y, z,
  ];
  const foundation = 0.8;
  for (let i = 1; i < profile.length; i++) {
    const back = profile[i - 1];
    const front = profile[i];
    const l = point(-1, front.z, back.y);
    const r = point(1, front.z, back.y);
    const a = point(-1, back.z, back.y);
    const b = point(1, back.z, back.y);
    if (detail && back.y - front.y > 0.12) {
      // Ease the seven taller noses below the walking capsule's vertical step
      // limit while preserving the documented staircase's stations and treads.
      const run = 0.12;
      const eased = front.y + 0.06;
      const fraction = run / (front.z - back.z);
      const leftNose = [l[0] + (a[0] - l[0]) * fraction, back.y, front.z - run];
      const rightNose = [r[0] + (b[0] - r[0]) * fraction, back.y, front.z - run];
      const leftBevel = point(-1, front.z, eased);
      const rightBevel = point(1, front.z, eased);
      const leftFoot = point(-1, front.z, foundation);
      const rightFoot = point(1, front.z, foundation);
      quad4(out, 'stone', leftNose, rightNose, b, a, col.stone);
      quad4(out, 'stone', leftBevel, rightBevel, rightNose, leftNose, col.stone);
      quad4(out, 'stone', point(-1, front.z, front.y), point(1, front.z, front.y), rightBevel, leftBevel, col.stoneShade);
      quad4(out, 'stone', a, point(-1, back.z, foundation), leftFoot, leftBevel, col.stoneShade);
      tri(out, 'stone', a, leftBevel, leftNose, col.stoneShade);
      quad4(out, 'stone', rightBevel, rightFoot, point(1, back.z, foundation), b, col.stoneShade);
      tri(out, 'stone', rightBevel, b, rightNose, col.stoneShade);
      continue;
    }
    quad4(out, 'stone', l, r, b, a, col.stone);
    if (front.y < back.y) {
      quad4(out, 'stone', point(-1, front.z, front.y), point(1, front.z, front.y), r, l, col.stoneShade);
    }
    quad4(out, 'stone', a, point(-1, back.z, foundation), point(-1, front.z, foundation), l, col.stoneShade);
    quad4(out, 'stone', r, point(1, front.z, foundation), point(1, back.z, foundation), b, col.stoneShade);
  }
  const toe = profile.at(-1);
  quad4(out, 'stone',
    point(-1, toe.z, foundation), point(1, toe.z, foundation),
    point(1, toe.z, toe.y), point(-1, toe.z, toe.y), col.stoneShade,
  );
  if (detail) redSquareRails(out);
}

function redSquareRamp(out, detail) {
  // The short rise on the north side of the landing follows the mapped concrete
  // path and independent USGS control levels. The rest of the path is native.
  const profile = [[-15.6,2.48],[-12.7,2.63],[-10.3,2.72],[northRampJoin - 0.006,westLanding]];
  const nearWall = 47.87;
  const outer = 49.80;
  const foundation = 0.8;
  for (let i = 1; i < profile.length; i++) {
    const [x0,y0] = profile[i-1];
    const [x1,y1] = profile[i];
    quad4(out, 'stone', [x0,y0,outer], [x1,y1,outer], [x1,y1,nearWall], [x0,y0,nearWall], col.stone);
    quad4(out, 'stone', [x0,foundation,outer], [x1,foundation,outer], [x1,y1,outer], [x0,y0,outer], col.stoneShade);
    quad4(out, 'stone', [x1,foundation,nearWall], [x0,foundation,nearWall], [x0,y0,nearWall], [x1,y1,nearWall], col.stoneShade);
    if (!detail) continue;
    const edge = outer - 0.04;
    const inner = edge - 0.19;
    const y = 0.6;
    quad4(out, 'stone', [x0,y0,edge], [x1,y1,edge], [x1,y1+y,edge], [x0,y0+y,edge], col.stoneShade);
    quad4(out, 'stone', [x0,y0+y,edge], [x1,y1+y,edge], [x1,y1+y,inner], [x0,y0+y,inner], col.stone);
    quad4(out, 'stone', [x1,y1,inner], [x0,y0,inner], [x0,y0+y,inner], [x1,y1+y,inner], col.stone);
  }
  const [toe,y] = profile[0];
  quad4(out, 'stone', [toe,y,outer], [toe,y,nearWall], [toe,foundation,nearWall], [toe,foundation,outer], col.stoneShade);
  if (detail) {
    const [end, top] = profile.at(-1);
    quad4(out, 'stone', [toe,y,outer-0.23], [toe,y+0.6,outer-0.23], [toe,y+0.6,outer-0.04], [toe,y,outer-0.04], col.stoneShade);
    quad4(out, 'stone', [end,top,outer-0.04], [end,top+0.6,outer-0.04], [end,top+0.6,outer-0.23], [end,top,outer-0.23], col.stoneShade);
  }
}

function redSquareRails(out) {
  const rails = facade([0, 0], [1, 0]);
  const metal = rgb('504a43');
  const railHeight = 0.91;
  // Four thin rails mark the two divisions between the three portal approaches.
  for (const x of [-4.1, -3.35, 1.43, 2.18]) {
    const stations = [49.21, 50.68, 52.28, 53.72, 55.23, 56.87, 58.68];
    const post = stations.map((z) => [z, westStair[westStair.findIndex((p) => p.z >= z) - 1].y]);
    for (const [z, y] of post) {
      fbox(out, 'door', rails, x - 0.027, x + 0.027, y - 0.02, y + railHeight - 0.002, z - 0.027, z + 0.027, metal);
    }
    for (let i = 1; i < post.length; i++) {
      const [start, ay] = post[i - 1];
      const [end, by] = post[i];
      const a = [x - 0.037, ay + railHeight, start];
      const b = [x - 0.037, by + railHeight, end];
      const c = [x + 0.037, by + railHeight, end];
      const d = [x + 0.037, ay + railHeight, start];
      const low = ([x, y, z]) => [x, y - 0.052, z];
      quad4(out, 'door', a, b, c, d, metal);
      quad4(out, 'door', a, low(a), low(b), b, metal);
      quad4(out, 'door', c, low(c), low(d), d, metal);
      quad4(out, 'door', low(d), low(c), low(b), low(a), metal);
    }
  }
}

function figure(out, F, u, y, d) {
  fbox(out, 'stone', F, u - 0.42, u + 0.42, y - 0.25, y, d - 0.35, d + 0.15, col.stoneShade);
  fbox(out, 'stone', F, u - 0.27, u + 0.27, y, y + 1.45, d - 0.25, d + 0.05, col.figure);
  fbox(out, 'stone', F, u - 0.14, u + 0.14, y + 1.45, y + 1.78, d - 0.2, d, col.figure);
}

function buttress(out, F, u, { statue = true, top = W.eave } = {}) {
  fbox(out, 'stone', F, u - 0.78, u + 0.78, base, 10.6, 0, 1.75, col.stoneShade);
  fbox(out, 'brick', F, u - 0.78, u + 0.78, 10.6, 12, 0, 1.75, col.brickDark);
  fbox(out, 'stone', F, u - 0.86, u + 0.86, 12, 12.45, 0, 1.85, col.stone);
  fbox(out, 'brick', F, u - 0.62, u + 0.62, 12.45, top - 3.2, 0, 1.2, col.brickDark);
  // Niche with a terra-cotta figure, a canopy and a pinnacle.
  fbox(out, 'stone', F, u - 0.7, u + 0.7, top - 3.2, top + 0.6, 0, 0.75, col.stone);
  if (statue) figure(out, F, u, top - 2.75, 1.15);
  fbox(out, 'stone', F, u - 0.72, u + 0.72, top + 0.6, top + 1.15, 0, 1.35, col.stone);
  const [x, , z] = F.P(u, 0, 0.62);
  spire(out, 'stone', [x, z], 0.68, 4, top + 1.15, 4.2, col.stone, { rotation: Math.PI / 4 });
}

function westWing(out) {
  const { x0, x1, zBack, zFront, eave, ridge } = W;
  const length = x1 - x0;
  // The west reading-room brickwork sits on the Red Square entrance's sandstone storey.
  const main = facade([x0, zFront], [1, 0]);
  fbox(out, 'stone', main, 0, length, base, 10.6, zBack - zFront, 0, col.stoneShade);
  fbox(out, 'brick', main, 0, length, 10.6, eave, zBack - zFront, 0, col.brick);
  fbox(
    out,
    'stone',
    facade([x0, zFront], [1, 0]),
    -0.1,
    length + 0.1,
    base,
    1.2,
    -(zFront - zBack) - 0.12,
    0.14,
    col.stoneShade,
  );
  const F = facade([x0, zFront], [1, 0]);
  const mid = length / 2;
  // Eleven reading-room bays between twelve buttresses.
  for (let k = 0; k < 12; k++) buttress(out, F, mid + (k - 5.5) * 5.5);
  for (let j = 0; j < 11; j++) {
    const u = mid + (j - 5) * 5.5;
    opening(out, F, u, 11.0, 3.9, 12.2, {
      head: 'pointed',
      rise: 3.1,
      glass: j % 2 ? col.stained : col.stainedWarm,
      frame: col.stone,
      frameSlot: 'stone',
      frameWidth: 0.32,
      frameDepth: 0.22,
      mullions: 2,
      transoms: 2,
      mullionColor: col.stone,
    });
    // University coats of arms under the sills.
    fbox(out, 'stone', F, u - 0.5, u + 0.5, 9.3, 10.4, 0, 0.16, col.stone);
    if (j >= 4 && j <= 6) {
      // Three west portals with Thought, Inspiration and Mastery above.
      opening(out, F, u, westLanding, 2.7, westPortalHeight, {
        head: 'pointed',
        rise: 1.9,
        glass: col.door,
        glassSlot: 'door',
        frame: col.stone,
        frameSlot: 'stone',
        frameWidth: 0.55,
        frameDepth: 0.45,
        sill: false,
      });
      tri(out, 'stone', F.P(u - 2.2, 8.9, 0.39), F.P(u + 2.2, 8.9, 0.39), F.P(u, 10.7, 0.39), col.stone);
      fbox(out, 'stone', F, u - 0.58, u + 0.58, 8.61, 8.83, 0.4, 0.78, col.stone);
      figure(out, F, u, 8.83, 0.67);
    } else {
      for (const du of [-1.05, 1.05]) {
        opening(out, F, u + du, 2.2, 1.25, 3.3, {
          head: 'tudor',
          glass: col.glass,
          frame: col.stone,
          frameSlot: 'stone',
          frameWidth: 0.16,
          mullions: 0,
        });
        opening(out, F, u + du, 6.4, 1.25, 1.9, {
          glass: col.glass,
          frame: col.stone,
          frameSlot: 'stone',
          frameWidth: 0.14,
        });
      }
    }
  }
  // String course and pierced parapet.
  fbox(out, 'stone', F, 0, length, 10.6, 11.0, 0, 0.22, col.stone);
  fbox(out, 'stone', F, -0.2, length + 0.2, eave - 0.55, eave, -0.25, 0.3, col.stone);
  for (let u = 0.6; u < length - 0.4; u += 1.25)
    fbox(out, 'stone', F, u - 0.3, u + 0.3, eave, eave + 0.95, -0.2, 0.18, col.stone);
  // Rear (courtyard) face: plain windows where the court leaves it open.
  const R = facade([x1, zBack], [-1, 0]);
  for (let u = 3; u < 26; u += 4.6) {
    opening(out, R, u, 3.0, 1.8, 3.2, {
      glass: col.glass,
      frame: col.stone,
      frameSlot: 'stone',
      frameWidth: 0.16,
    });
    opening(out, R, u, 13.0, 2.4, 8.5, {
      head: 'pointed',
      glass: col.stained,
      frame: col.stone,
      frameSlot: 'stone',
      frameWidth: 0.2,
      mullions: 1,
    });
  }
  // Slate gable with copper cresting along the ridge.
  const zMid = (zBack + zFront) / 2;
  gableRoof(out, 'slate', [x0, zMid], [x1, zMid], zFront - zBack - 0.6, eave, ridge, col.slate, {
    overhang: 0.2,
    endSlot: 'brick',
    endColor: col.brick,
  });
  fbox(
    out,
    'copper',
    facade([x0, zMid], [1, 0]),
    0.3,
    length - 0.3,
    ridge - 0.05,
    ridge + 0.75,
    -0.09,
    0.09,
    col.copper,
  );
  for (const x of [x0 + 0.3, x1 - 0.3]) {
    // Gable-end finials.
    spire(out, 'copper', [x, zMid], 0.35, 4, ridge + 0.6, 2.6, col.copper, {
      rotation: Math.PI / 4,
    });
  }
  // End pinnacles on the front corners.
  for (const u of [-0.2, length + 0.2]) {
    fbox(out, 'stone', F, u - 0.85, u + 0.85, base, eave + 1.2, -1.2, 0.7, col.stone);
    const [x, , z] = F.P(u, 0, -0.25);
    spire(out, 'stone', [x, z], 0.95, 4, eave + 1.2, 5.2, col.stone, { rotation: Math.PI / 4 });
  }
}

/** Half-octagon reading-room oriel on the wing end at x = wallX, bulging toward `sign`. */
function oriel(out, wallX, sign, detail = true) {
  const ring = [
    [wallX, 32.25],
    [wallX + sign * 1.19, 32.23],
    [wallX + sign * 5.16, 35.17],
    [wallX + sign * 5.29, 40.3],
    [wallX + sign * 1.09, 43.24],
    [wallX, 43.26],
  ];
  const r = sign < 0 ? ring : ring.slice().reverse();
  extrude(out, 'brick', r, base, W.eave - 0.4, col.brick, {
    topSlot: 'stone',
    topColor: col.stone,
  });
  const apex = [wallX + sign * 1.6, W.eave + 5.2, 37.75];
  for (let i = 0; i + 1 < r.length; i++) {
    const a = r[i],
      b = r[i + 1];
    const edge = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Skip the wall-side edge; the outward test keeps the roof facets facing out.
    if (Math.abs(a[0] - wallX) < 0.01 && Math.abs(b[0] - wallX) < 0.01) continue;
    const outward = edge.P(len / 2, 0, 1);
    const mid = edge.P(len / 2, 0, 0);
    const facesOut = (outward[0] - mid[0]) * sign > -0.5;
    if (!facesOut) continue;
    if (detail && len > 3)
      opening(out, edge, len / 2, 11.0, Math.min(2.6, len - 1.2), 11.5, {
        head: 'pointed',
        rise: 2.1,
        glass: col.stained,
        frame: col.stone,
        frameSlot: 'stone',
        frameWidth: 0.26,
        mullions: 1,
        transoms: 2,
      });
    tri(out, 'slate', [a[0], W.eave - 0.4, a[1]], [b[0], W.eave - 0.4, b[1]], apex, col.slate);
  }
  spire(out, 'copper', [apex[0], apex[2]], 0.3, 4, apex[1] - 0.2, 2.4, col.copper);
}

function southWing(out) {
  // Mapped diagonal 1935 wing: centreline from the east entrance to Red Square's south end.
  const A = [14.1, -11.25],
    B = [47.3, 38.2],
    width = 13.5,
    eave = 21.5,
    ridge = 28.6;
  const S = facade(A, [B[0] - A[0], B[1] - A[1]]);
  const length = Math.hypot(B[0] - A[0], B[1] - A[1]);
  fbox(out, 'brick', S, 0, length, base, eave, -width / 2, width / 2, col.brick);
  fbox(
    out,
    'stone',
    S,
    -0.12,
    length + 0.12,
    base,
    1.1,
    -width / 2 - 0.12,
    width / 2 + 0.12,
    col.stoneShade,
  );
  fbox(
    out,
    'stone',
    S,
    -0.2,
    length + 0.2,
    eave - 0.5,
    eave,
    -width / 2 - 0.25,
    width / 2 + 0.25,
    col.stone,
  );
  const along = [(B[0] - A[0]) / length, (B[1] - A[1]) / length];
  const inner = facade(
    S.P(0, 0, width / 2).filter((_, i) => i !== 1),
    along,
  );
  const outer = facade(
    S.P(length, 0, -width / 2).filter((_, i) => i !== 1),
    [-along[0], -along[1]],
  );
  for (const [F, buttressed] of [
    [inner, false],
    [outer, true],
  ]) {
    for (let k = 0; k < 9; k++) {
      const u = 5.2 + k * 6.15;
      if (u > length - 4) break;
      opening(out, F, u, 9.6, 3.0, 9.4, {
        head: 'pointed',
        rise: 2.3,
        glass: col.stained,
        frame: col.stone,
        frameSlot: 'stone',
        frameWidth: 0.26,
        mullions: 1,
        transoms: 1,
      });
      for (const du of [-0.8, 0.8])
        opening(out, F, u + du, 2.4, 1.1, 3.6, {
          head: 'tudor',
          glass: col.glass,
          frame: col.stone,
          frameSlot: 'stone',
          frameWidth: 0.14,
        });
      if (buttressed && k < 8) {
        const b = u + 3.07;
        fbox(out, 'brick', F, b - 0.6, b + 0.6, base, 17.5, 0, 1.3, col.brickDark);
        fbox(out, 'stone', F, b - 0.68, b + 0.68, 17.5, 18.0, 0, 1.4, col.stone);
        const [x, , z] = F.P(b, 0, 0.55);
        spire(out, 'stone', [x, z], 0.55, 4, 18.0, 3.4, col.stone, { rotation: Math.PI / 4 });
      }
    }
  }
  gableRoof(out, 'slate', A, B, width - 0.4, eave, ridge, col.slate, {
    overhang: 0.2,
    endSlot: 'brick',
    endColor: col.brick,
  });
  fbox(
    out,
    'copper',
    facade(A, along),
    0.4,
    length - 0.4,
    ridge - 0.05,
    ridge + 0.6,
    -0.08,
    0.08,
    col.copper,
  );
  // Gabled end toward Red Square's south end, with one tall window. Walking from the +d side
  // to the -d side keeps the facade normal pointing along the wing (outward).
  const end = facade(
    S.P(length, 0, width / 2).filter((_, i) => i !== 1),
    [along[1], -along[0]],
  );
  opening(out, end, width / 2, 9.0, 3.4, 10.5, {
    head: 'pointed',
    rise: 2.6,
    glass: col.stained,
    frame: col.stone,
    frameSlot: 'stone',
    frameWidth: 0.3,
    mullions: 2,
    transoms: 2,
  });
}

/** The 1963 east wing: concrete with ribbon glazing; flat roof and a mechanical penthouse. */
function eastWing(out, frame) {
  const ring = frame.features.find((f) => f.id === '35185476291733').pieces[0].outline;
  extrude(out, 'concrete', ring, base, 17.6, col.concrete, { topSlot: 'deck', topColor: col.deck });
  for (const [y0, y1] of [
    [3.6, 6.4],
    [7.8, 10.6],
    [12.0, 14.8],
  ])
    ribbon(out, 'glass', ring, y0, y1, col.glass, { offset: 0.05, inset: 0.6 });
  extrude(
    out,
    'concrete',
    [
      [-22, -38],
      [4, -38],
      [4, -24],
      [-22, -24],
    ],
    17.6,
    21.4,
    col.concrete,
    { topSlot: 'deck', topColor: col.deck },
  );
  const lobby = frame.features.find((f) => f.id === '35185476291732').pieces[0].outline;
  extrude(out, 'glass', lobby, base, 4.6, col.glass, { topSlot: 'deck', topColor: col.deck });
}

const frame = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));

const LAYERS = { over: ['stone', 'glass', 'door', 'slate', 'copper'], grade: base };

export const buildMaster = layered((out) => {
  westWing(out);
  redSquareStair(out, true);
  redSquareRamp(out, true);
  oriel(out, W.x0, -1);
  oriel(out, W.x1, 1);
  southWing(out);
  eastWing(out, frame);
}, LAYERS);

/** Draw a pointed pane and a wider pale surround without hidden frame thickness. */
function distantArch(out, wall, u, y, width, height, rise, color, slot = 'glass') {
  const pane = (part, tint, d, halfWidth, sill, peak) => {
    const spring = peak - rise;
    const a = wall.P(u - halfWidth, sill, d);
    const b = wall.P(u + halfWidth, sill, d);
    const c = wall.P(u + halfWidth, spring, d);
    const top = wall.P(u, peak, d);
    const e = wall.P(u - halfWidth, spring, d);
    tri(out, part, a, b, c, tint);
    tri(out, part, a, c, e, tint);
    tri(out, part, e, c, top, tint);
  };
  pane('stone', col.stone, 0.08, width / 2 + 0.2, y - 0.16, y + height + 0.22);
  pane(slot, color, 0.15, width / 2, y, y + height);
}

function distantWest(out, district) {
  const { x0, x1, zBack, zFront, eave, ridge } = W;
  const len = x1 - x0;
  const f = facade([x0, zFront], [1, 0]);
  const zMid = (zBack + zFront) / 2;
  fbox(out, 'stone', f, 0, len, base, 10.6, zBack - zFront, 0, col.stoneShade);
  fbox(out, 'brick', f, 0, len, 10.6, eave, zBack - zFront, 0, col.brick);
  fbox(out, 'stone', f, -0.1, len + 0.1, base, 1.2, zBack - zFront - 0.12, 0.14, col.stoneShade);
  fbox(out, 'stone', f, -0.2, len + 0.2, eave - 0.55, eave, 0.035, 0.35, col.stone);
  fbox(out, 'stone', f, 0, len, 10.6, 11, 0.035, 0.22, col.stone);
  for (let k = 0; k < 12; k++) {
    const u = len / 2 + (k - 5.5) * 5.5;
    fbox(out, 'stone', f, u - 0.69, u + 0.69, base, 10.6, 0.04, 1.4, col.stoneShade);
    fbox(out, 'brick', f, u - 0.69, u + 0.69, 10.6, 22, 0.04, 1.4, col.brickDark);
    fbox(out, 'stone', f, u - 0.72, u + 0.72, 22, eave + 0.8, 0.06, 1, col.stone);
    const [x, , z] = f.P(u, 0, 0.62);
    spire(out, 'stone', [x, z], 0.68, 4, eave + 0.8, 4.55, col.stone, { rotation: Math.PI / 4 });
    if (district) figure(out, f, u, 22.45, 1.18);
  }
  for (let k = 0; k < 11; k++) {
    const u = len / 2 + (k - 5) * 5.5;
    distantArch(out, f, u, 11, 3.9, 12.2, 3.1, k % 2 ? col.stained : col.stainedWarm);
    if (k >= 4 && k <= 6) distantArch(out, f, u, westLanding, 2.7, westPortalHeight, 1.9, col.door, 'door');
    else if (district) {
      for (const du of [-1.05, 1.05])
        opening(out, f, u + du, 2.2, 1.25, 3.3, {glass: col.glass, frameWidth: 0, d: 0.08});
    }
  }
  gableRoof(out, 'slate', [x0, zMid], [x1, zMid], zFront - zBack - 0.6, eave, ridge, col.slate, {
    overhang: 0.2, endSlot: 'brick', endColor: col.brick,
  });
  fbox(out, 'copper', facade([x0,zMid],[1,0]), 0.3, len - 0.3, ridge - 0.05, ridge + 0.75, -0.09, 0.09, col.copper);
  oriel(out, x0, -1, district);
  oriel(out, x1, 1, district);
}

function distantSouth(out, district) {
  const a = [14.1, -11.25], b = [47.3, 38.2];
  const width = 13.5, eave = 21.5, ridge = 28.6;
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const s = facade(a, [dx,dz]);
  fbox(out, 'brick', s, 0, len, base, eave, -width / 2, width / 2, col.brick);
  fbox(out, 'stone', s, -0.2, len + 0.2, eave - 0.5, eave + 0.08, -width / 2 - 0.25, width / 2 + 0.25, col.stone);
  fbox(out, 'stone', s, -0.12, len + 0.12, base, 1.1, -width / 2 - 0.12, width / 2 + 0.12, col.stoneShade);
  const walls = [
    facade(s.P(0,0,width/2).filter((_,i)=>i!==1), [dx,dz]),
    facade(s.P(len,0,-width/2).filter((_,i)=>i!==1), [-dx,-dz]),
  ];
  for (const wall of walls) for (let u = 5.2; u <= len - 4; u += 6.15) {
    if (district) distantArch(out, wall, u, 9.6, 3, 9.4, 2.3, col.stained);
    else opening(out, wall, u, 9.6, 3, 9.4, { glass: col.stained, frameWidth: 0, d: 0.12 });
  }
  gableRoof(out, 'slate', a, b, width - 0.4, eave, ridge, col.slate,
    { overhang: 0.2, endSlot: 'brick', endColor: col.brick });
  const end = facade(s.P(len, 0, width / 2).filter((_, i) => i !== 1), [dz, -dx]);
  distantArch(out, end, width / 2, 9, 3.4, 10.5, 2.6, col.stained);
  if (district) fbox(out, 'copper', s, 0.4, len - 0.4, ridge - 0.05, ridge + 0.6, -0.08, 0.08, col.copper);
}

const reduced = (district) => layered((out) => {
  distantWest(out, district);
  redSquareStair(out, district);
  redSquareRamp(out, district);
  distantSouth(out, district);
  eastWing(out, frame);
}, LAYERS);

export const buildSkyline = reduced(false);
export const buildDistrict = reduced(true);
