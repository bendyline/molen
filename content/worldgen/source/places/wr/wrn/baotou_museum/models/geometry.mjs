import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { entrance, volumes } from './plan.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.91 },
  foundation: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.98 },
  slate: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  paleWave: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.58 },
  mullion: { slot: 'trim', graph: 'metal_copper', roughness: 0.76 },
};
const cladding = rgb('c2b39a');
const claddingShadow = rgb('b5a58c');
const roof = rgb('797874');
const blueRoof = rgb('788dc2');
const stair = rgb('a89f90');
const pale = rgb('c9bda7');
const shadow = rgb('bbb096');
const glass = rgb('729092');
const mullion = rgb('544b3b');
const structureBottom = -1.45;
const centerX = (entrance.x0 + entrance.x1) / 2;

const lerp = (a, b, t) => a + (b - a) * t;
const position = ([x, z], y) => [x, y, z];
function wallFace(out, slot, a, b, loA, loB, hiA, hiB, n, color) {
  const up = hiA - loA;
  const other = hiB - loB;
  if (Math.max(up, other) < 1e-6) return;
  const points = [position(a, loA), position(b, loB), position(b, hiB), position(a, hiA)];
  if (Math.min(up, other) < 1e-6) {
    const t = up < other ? [points[0], points[1], points[2]] : [points[0], points[1], points[3]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      t,
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  } else quad(out, slot, points, n, color);
}
function roofHeight(volume, [x, z]) {
  return volume.height + volume.slopeX * x + volume.slopeZ * z;
}
// Divide the main east roof where the repeated blue end patches give way
// to gray. Keep its existing pitch and share the exact cut edge.
function cutAt(ring, x, sign) {
  const next=[];
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],inside=(p)=>sign*(p[0]-x)>0;
    if(inside(a))next.push(a);
    if(inside(a)!==inside(b))next.push([x,lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]))]);
  }
  return [...next,next[0]];
}
function roofFace(out, volume, polygon, color) {
  const rings = polygon.map((ring) => ring.slice(0, -1));
  const points = rings.flat();
  const holes = [];
  let total = rings[0].length;
  for (const ring of rings.slice(1)) {
    holes.push(total);
    total += ring.length;
  }
  const ix = earcut(points.flat(), holes);
  for (let i = 0; i < ix.length; i += 3) {
    const p = ix.slice(i, i + 3).map((k) => position(points[k], roofHeight(volume, points[k])));
    let n = normalFor(...p);
    if (n[1] < 0) {
      [p[1], p[2]] = [p[2], p[1]];
      n = normalFor(...p);
    }
    if (n[1] > 1e-7)
      out.addTriangle(
        'slate',
        'palette:#ffffff',
        p,
        n,
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
  }
}
// Two broad course joints on each level, following the roof slope.
function courseBands(out,a,b,n,yA,yB,tier,minimum=0){
  if(n[2]<.45||tier<1||Math.hypot(b[0]-a[0],b[1]-a[1])<10)return;
  const lift=([x,z])=>[x+n[0]*.07,z+n[2]*.07];
  for(let i=1;i<6;i++){
    const start=yA*i/6,end=yB*i/6;
    if(Math.min(start,end)<Math.max(4.1,minimum))continue;
    wallFace(out,'paleWave',lift(a),lift(b),start,end,start+.19,end+.19,n,i%2?shadow:pale);
  }
}
function mainWall(out, volume, a, b, n, tier) {
  const yA = roofHeight(volume, a),
    yB = roofHeight(volume, b);
  const split = 4.05;
  wallFace(out, 'foundation', a, b, structureBottom, structureBottom, split, split, n, stair);
  wallFace(
    out,
    'limestone',
    a,
    b,
    split,
    split,
    yA,
    yB,
    n,
    n[2] < -0.5 ? claddingShadow : cladding,
  );
  courseBands(out, a, b, n, yA, yB, tier);
}
// The public name from OpenStreetMap, centered on the estimated west entrance.
const nameStrokes = [
  [
    [
      [1, 8],
      [2, 10],
    ],
    [
      [2, 9],
      [8, 9],
      [7, 5],
    ],
    [
      [3, 7],
      [6, 7],
      [6, 5],
      [3, 5],
      [3, 2],
      [8, 2],
      [9, 4],
    ],
  ],
  [
    [
      [3, 9],
      [4, 8],
    ],
    [
      [2, 7],
      [3, 6],
    ],
    [
      [1, 5],
      [8.7, 5],
    ],
    [
      [5, 10],
      [5.2, 5],
      [4, 2],
      [1.5, 0.5],
    ],
    [
      [5.2, 4],
      [8, 0.6],
    ],
  ],
  [
    [
      [1, 7],
      [4, 7],
    ],
    [
      [2.5, 10],
      [2.5, 1],
    ],
    [
      [4.6, 8.8],
      [9.5, 8.8],
    ],
    [
      [6.9, 10],
      [6.9, 4],
    ],
    [
      [5, 7.3],
      [9, 7.3],
      [9, 4.4],
      [5, 4.4],
      [5, 7.3],
    ],
    [
      [5, 5.9],
      [9, 5.9],
    ],
    [
      [4.6, 3.2],
      [9.6, 3.2],
    ],
    [
      [8.2, 4.4],
      [8.2, 1.1],
      [7.1, 1.1],
    ],
    [
      [5.5, 2.8],
      [6.2, 1.7],
    ],
  ],
  [
    [
      [1, 8.5],
      [0.8, 6.3],
      [3.6, 6.3],
    ],
    [
      [2.4, 10],
      [2.4, 1.1],
    ],
    [
      [0.5, 4.4],
      [4.3, 5.2],
    ],
    [
      [5.2, 9.8],
      [4.2, 6.7],
    ],
    [
      [4.8, 8],
      [9.3, 8],
      [8.6, 1.3],
      [7.2, 1.1],
    ],
    [
      [6.1, 7.9],
      [5.1, 4],
      [4.3, 3],
    ],
    [
      [7.7, 7.9],
      [6.5, 3.1],
      [5, 1.2],
    ],
  ],
  [
    [
      [1.9, 10],
      [0.6, 7.3],
    ],
    [
      [1.2, 8.4],
      [4, 8.4],
      [3.2, 7],
    ],
    [
      [2.6, 7.2],
      [2.6, 1.4],
      [4, 2.35],
    ],
    [
      [6.8, 10],
      [7.3, 9],
    ],
    [
      [4.7, 7.4],
      [4.7, 8.6],
      [9.5, 8.6],
      [9.5, 7.25],
    ],
    [
      [5.6, 7],
      [8.6, 7],
      [8.6, 4.8],
      [5.6, 4.8],
      [5.6, 7],
    ],
    [
      [5.6, 4.8],
      [5.6, 1.1],
      [9.2, 1.1],
      [9.2, 3.65],
      [5.6, 3.65],
    ],
  ],
];
function signage(out, z) {
  for (const [index, glyph] of nameStrokes.entries()) {
    const start = centerX - 4.73 + index * 1.91;
    for (const path of glyph)
      for (let i = 1; i < path.length; i++) {
        const [a, b] = path[i - 1],
          [c, d] = path[i];
        const length = Math.hypot(c - a, d - b);
        const dx = (-0.035 * (d - b)) / length,
          dy = (0.035 * (c - a)) / length;
        const x = start + 0.175 * a,
          y = 9.12 + 0.163 * b,
          tx = start + 0.175 * c,
          ty = 9.12 + 0.163 * d;
        quad(
          out,
          'mullion',
          [
            [x + dx, y + dy, z],
            [tx + dx, ty + dy, z],
            [tx - dx, ty - dy, z],
            [x - dx, y - dy, z],
          ],
          [0, 0, 1],
          mullion,
        );
      }
  }
}
function entranceWall(out, volume, a, b, n, tier) {
  const z = entrance.wall;
  const left = Math.min(a[0], b[0]),
    right = Math.max(a[0], b[0]);
  // Center the doors on the middle half of the mapped projecting bay.
  const half=(right-left)/4;
  const door = [centerX-half, centerX+half];
  const head = 8.58;
  const y = (x) => roofHeight(volume, [x, z]);
  const side = (from, to, low, highA, highB, slot = 'limestone') =>
    wallFace(
      out,
      slot,
      [from, z],
      [to, z],
      low,
      low,
      highA,
      highB,
      n,
      slot === 'foundation' ? stair : cladding,
    );
  side(left, right, structureBottom, entrance.yTop, entrance.yTop, 'foundation');
  for (const [x0, x1] of [
    [left, door[0]],
    [door[1], right],
  ])
    side(x0, x1, entrance.yTop, y(x0), y(x1));
  side(door[0], door[1], head, y(door[0]), y(door[1]));
  courseBands(out, [left, z], [right, z], n, y(left), y(right), tier, head);
  box(
    out,
    'foundation',
    [door[0] - 0.55, head, z - 0.6],
    [door[1] + 0.55, head + 0.29, z + 1.42],
    pale,
  );
  const recessed = z - 0.55;
  wallFace(
    out,
    'glazing',
    [door[0], recessed],
    [door[1], recessed],
    entrance.yTop,
    entrance.yTop,
    head,
    head,
    [0, 0, 1],
    glass,
  );
  // The landing runs on under the recessed doors.
  quad(
    out,
    'foundation',
    [
      [door[0], entrance.yTop, recessed],
      [door[0], entrance.yTop, z],
      [door[1], entrance.yTop, z],
      [door[1], entrance.yTop, recessed],
    ],
    [0, 1, 0],
    stair,
  );
  for (const x of door) {
    box(out, 'paleWave', [x - 0.075, entrance.yTop, z - 0.53], [x + 0.075, head, z + 0.035], pale);
  }
  if (tier > 0) {
    signage(out, z + 0.084);
    for (let i = 1; i < 9; i++) {
      const x = lerp(door[0], door[1], i / 9);
      box(
        out,
        'mullion',
        [x - 0.04, entrance.yTop, recessed],
        [x + 0.04, head, recessed + 0.07],
        mullion,
      );
    }
    box(out, 'mullion', [door[0], 6.87, recessed], [door[1], 6.93, recessed + 0.065], mullion);
  }
}
function mass(out, volume, tier) {
  for (const polygon of volume.shape) {
    if(volume.id==='main'){
      const [ring]=polygon;
      const rest=cutAt(ring,-10,1);
      roofFace(out,volume,[cutAt(ring,-10,-1)],blueRoof);
      roofFace(out,volume,[cutAt(rest,20,-1)],roof);
      roofFace(out,volume,[cutAt(rest,20,1)],blueRoof);
    }else roofFace(out,volume,polygon,volume.id==='entrance'?blueRoof:roof);
    for (const [index, ring] of polygon.entries()) {
      const signed = ring
        .slice(1)
        .reduce((s, p, i) => s + ring[i][0] * p[1] - ring[i][1] * p[0], 0);
      const direction = Math.sign(signed) * (index ? -1 : 1);
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1],
          b = ring[i];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          length = Math.hypot(dx, dz);
        if (length < 1e-6) continue;
        const n = [(direction * dz) / length, 0, (-direction * dx) / length];
        if (
          volume.id === 'entrance' &&
          n[2] > 0.99 &&
          Math.abs(a[1] - entrance.wall) < 0.001 &&
          Math.abs(b[1] - entrance.wall) < 0.001
        )
          entranceWall(out, volume, a, b, n, tier);
        else mainWall(out, volume, a, b, n, tier);
      }
    }
  }
}
function slabStrip(out, from, to, z0, z1, y0, y1, slot = 'foundation', color = stair) {
  quad(
    out,
    slot,
    [
      [from, y0(from), z0],
      [from, y1(from), z1],
      [to, y1(to), z1],
      [to, y0(to), z0],
    ],
    [0, 1, 0],
    color,
  );
  for (const [x, sgn] of [
    [from, -1],
    [to, 1],
  ])
    quad(
      out,
      slot,
      [
        [x, structureBottom, z0],
        [x, structureBottom, z1],
        [x, y1(x), z1],
        [x, y0(x), z0],
      ],
      [sgn, 0, 0],
      color,
    );
}
function approach(out, tier) {
  const { x0, x1, stairX0, stairX1, foot, first, top, wall, yTop, steps, toeNorth, toeSouth } =
    entrance;
  const toe = (x) => lerp(toeNorth, toeSouth, (x - x0) / (x1 - x0));
  const atStep = (x, t) => lerp(toe(x) + 0.075, yTop, t);
  slabStrip(out, x0, x1, foot, first, toe, (x) => atStep(x, 0));
  // The lowest step closes the stair toward the avenue.
  wallFace(
    out,
    'foundation',
    [x0, foot],
    [x1, foot],
    structureBottom,
    structureBottom,
    toe(x0),
    toe(x1),
    [0, 0, 1],
    stair,
  );
  slabStrip(
    out,
    x0,
    x1,
    top,
    wall,
    () => yTop,
    () => yTop,
  );
  for (const [from, to] of [
    [x0, stairX0],
    [stairX1, x1],
  ]) {
    slabStrip(
      out,
      from,
      to,
      first,
      top,
      (x) => atStep(x, 0),
      () => yTop,
      'foundation',
      pale,
    );
    const border = from === x0 ? from : to - 0.19;
    if (tier > 0) {
      const start = (x) => atStep(x, 0) + 0.18;
      slabStrip(out, border, border + 0.19, first, top, start, () => yTop + 0.18, 'paleWave', pale);
    }
  }
  const segments = tier === 0 ? 5 : tier === 1 ? 12 : steps;
  for (let i = 0; i < segments; i++) {
    const z0 = lerp(first, top, i / segments);
    const z1 = lerp(first, top, (i + 1) / segments);
    const bot = (x) => atStep(x, i / segments);
    const y = (x) => atStep(x, (i + 1) / segments);
    wallFace(
      out,
      'foundation',
      [stairX0, z0],
      [stairX1, z0],
      bot(stairX0),
      bot(stairX1),
      y(stairX0),
      y(stairX1),
      [0, 0, 1],
      shadow,
    );
    slabStrip(out, stairX0, stairX1, z0, z1, y, y, 'foundation', stair);
  }
}
function model(out, tier) {
  for (const volume of volumes) mass(out, volume, tier);
  approach(out, tier);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
