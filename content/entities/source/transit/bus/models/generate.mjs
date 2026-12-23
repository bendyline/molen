/**
 * Deterministic master for a 12 m low-floor city bus. No network, textures or private tools.
 * Front faces +Z, the kerb-side doors are on the right (-X), wheels sit on y = 0.
 * Run `node models/generate.mjs` to rewrite models/source.glb (hand edits are preserved: a
 * master matching neither source.json's pin nor this output is left alone), or
 * `node models/generate.mjs --out /tmp/bus-candidate.glb` to review a candidate.
 */
import '../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { textShapes } from '../../../../../../packages/entities/scripts/lettering-outlines.mjs';
import { detailKit } from '../../../../../../packages/entities/scripts/vehicle-detail.mjs';
import { panelTools } from '../../../../../../packages/entities/scripts/vehicle-interiors.mjs';

// GLTFExporter uses FileReader only to pack its binary buffer in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.();
    });
  }
};
const root = dirname(fileURLToPath(import.meta.url));
const mat = (name, color, metalness = 0, roughness = 0.6, extra = {}) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness, ...extra });
// Off-white, never pure white on a large surface (medium-fi palette). Liveries recolor this
// material by node (source/liveries.json), so the body keeps its node names and material.
const paint = mat('vehicle-paint-and-trim', '#e8e6de', 0.15, 0.42);
// The skirt and tail band, a quiet slate that sits beside any body colour.
const band = mat('bus-livery-band', '#4b5a62', 0.1, 0.5);
const tint = mat('tinted-glass', '#1c2830', 0.15, 0.15, {
  transparent: true,
  opacity: 0.62,
  depthWrite: false,
});
// Clear glass: the windscreen, the driver's window, the door leaves and the cab partition.
const glass = mat('vehicle-glass', '#26343c', 0.1, 0.12, {
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
});
// Wheel housings are seen from inside their arches, so the trim renders both faces.
const trim = mat('trim-charcoal', '#22272b', 0.05, 0.7, { side: T.DoubleSide });
const rubber = mat('rubber', '#141718', 0, 0.92);
const rim = mat('wheel-rim', '#9aa2a6', 0.7, 0.35);
const lamp = mat('lamp-lens', '#fff4d6', 0, 0.3, { emissive: '#fff4d6', emissiveIntensity: 0.6 });
// The red and white rear lenses carry the names vehicle-lamps.ts lights.
const tail = mat('bus-lens-red', '#c9302c', 0, 0.3, {
  emissive: '#8a1512',
  emissiveIntensity: 0.5,
});
const reversing = mat('bus-lens-reverse', '#f4f1e6', 0, 0.3);
// The sign band is seen from the driver's seat too, so it renders both faces.
const sign = mat('destination-sign', '#12161a', 0, 0.5, { side: T.DoubleSide });
const marker = mat('marker-lens', '#e8992e', 0, 0.3, {
  emissive: '#9a5300',
  emissiveIntensity: 0.5,
});
// Cabin: moulded dash, wall and ceiling lining, floor covering, seat shells and pads, grab poles.
const dash = mat('bus-dash', '#5d656a', 0.02, 0.8);
const lining = mat('bus-lining', '#c3c6c0', 0, 0.85);
const glow = mat('bus-cabin-light', '#f2f0e4', 0, 0.5, {
  emissive: '#f2f0e4',
  emissiveIntensity: 0.4,
});
const flooring = mat('bus-floor', '#4a5054', 0, 0.9);
const shell = mat('bus-seat-shell', '#466179', 0, 0.65);
const fabric = mat('bus-seat-pad', '#2f4356', 0, 0.95);
const pole = mat('bus-pole', '#dba62c', 0.1, 0.45);

const L = 12.0; // length
const W = 2.55; // width
const H = 3.2; // height over the roof units
const WHEEL_R = 0.5;
// Axles of a 12 m low-floor city bus: 2.7 m front overhang (the front door sits ahead of the
// axle), a 5.9 m wheelbase and 3.4 m rear overhang over the engine.
const FRONT_AXLE = L / 2 - 2.7;
const REAR_AXLE = FRONT_AXLE - 5.9;
// Section heights above the road: skirt, interior floor, windscreen base, side window sill, engine
// bay top, side window head, roof edge and roof deck.
const SKIRT = 0.27,
  FLOOR = 0.36,
  SCREEN = 1.08,
  SILL = 1.17,
  ENGINE = 1.72,
  WIN = 2.42,
  EDGE = 2.86,
  CROWN = 2.97;
const ARCH = WHEEL_R + 0.07; // wheel opening radius
// Plan-view corners: the front ones are quarter ellipses (RFX across, RF along), so the whole
// windscreen curves; the rear ones are circles.
const RFX = 0.85,
  RF = 0.5,
  RR = 0.36,
  N = 6; // segments per corner
// Setback of the front on the centreline by height: the apron tucks under, the panel below the
// windscreen stands furthest forward and the screen leans back into the roof.
const NOSE = [
  [0.2, 0.1],
  [SKIRT, 0.08],
  [0.56, 0],
  [0.98, 0],
  [SCREEN, 0.03],
  [EDGE, 0.24],
  [CROWN, 0.26],
];
const CAP = 0.12; // the rear cap leans in this far between the engine bay and the roof
// Destination sign behind the top of the windscreen (a dark header band), and its lettering.
const HEADER = 2.47,
  SIGN_Y = 2.655,
  ROUTE = '12 BENDY BUS';
// Kerb-side door openings (z0, z1): a double door ahead of the front axle and one mid-body.
const DOORS = [
  [L / 2 - 1.9, L / 2 - 0.7],
  [-1.0, 0.2],
];
// The side windows end over the rear overhang in an edge that slants back with height; the tail
// behind it is closed. TAIL is that edge at the sill, SLANT its lean.
const TAIL = -4.2,
  SLANT = -0.24;

// Cabin levels: floor covering, driver's platform, raised rear deck and ceiling.
const AISLE = FLOOR + 0.055,
  PLATFORM = 0.68,
  DECK = 0.76,
  CEILING = 2.8;

const v3 = (p) => new T.Vector3(...p);
// Geometry gathered by material: one mesh each when emitted, so static parts share draws.
function bins() {
  const lists = new Map();
  const add = (material, geometry) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (!lists.has(material)) lists.set(material, []);
    lists.get(material).push(g);
  };
  const box = (material, size, at) => add(material, new T.BoxGeometry(...size).translate(...at));
  const emit = (parent, names = {}) => {
    for (const [material, list] of lists)
      parent.add(
        Object.assign(new T.Mesh(merge(list), material), {
          name: names[material.name] ?? `body-${material.name}`,
        }),
      );
  };
  return { add, box, emit };
}
const merge = (list) => mergeVertices(mergeGeometries(list));
// A named part of its own: the livery slots and the mirrors bind to these nodes.
function part(parent, name, material, list) {
  const mesh = Object.assign(new T.Mesh(merge(list), material), { name });
  parent.add(mesh);
  return mesh;
}
function rodGeometry(a, b, r, sides = 6) {
  const from = v3(a),
    to = v3(b);
  return new T.CylinderGeometry(r, r, from.distanceTo(to), sides)
    .applyQuaternion(
      new T.Quaternion().setFromUnitVectors(v3([0, 1, 0]), to.clone().sub(from).normalize()),
    )
    .translate(...from.lerp(to, 0.5).toArray())
    .toNonIndexed();
}

// Rounded-rectangle plan outline at `inset` from the body sides (negative stands proud), as
// [x, z] points: front-left corner, front-right corner, rear-right corner, rear-left corner
// (N + 1 points each). Points on the front corners follow the nose setback; the rear corners
// lean in above the engine bay, rounding the rear cap.
const COUNT = 4 * (N + 1);
const FRONT = range(0, 2 * N + 1),
  REAR = range(2 * N + 2, 4 * N + 3),
  // Right side, rear, left side: everything but the windscreen.
  AFT = range(2 * N + 1, 0);
function range(a, b) {
  const out = [a];
  for (let i = a; i !== b; ) {
    i = (i + 1) % COUNT;
    out.push(i);
  }
  return out;
}
// Linear between [at, value] knots, flat beyond the ends.
function along(knots, t) {
  if (t <= knots[0][0]) return knots[0][1];
  for (let k = 1; k < knots.length; k++) {
    const [[a, u], [b, v]] = [knots[k - 1], knots[k]];
    if (t <= b) return u + ((v - u) * (t - a)) / (b - a);
  }
  return knots.at(-1)[1];
}
function plan(inset, y) {
  const hw = W / 2 - inset,
    zf = L / 2 - inset,
    zr = -L / 2 + inset;
  const rfx = Math.max(RFX - inset, 0.02),
    rf = Math.max(RF - inset, 0.02),
    rr = Math.max(RR - inset, 0.02);
  const lean = along(NOSE, y),
    cap = CAP * Math.min(1, Math.max(0, (y - ENGINE) / (EDGE - ENGINE)));
  const out = [];
  const arc = (cx, cz, rx, rz, a0) => {
    for (let i = 0; i <= N; i++) {
      const a = a0 + (i * Math.PI) / (2 * N);
      out.push([cx + rx * Math.cos(a), cz + rz * Math.sin(a)]);
    }
  };
  arc(hw - rfx, zf - rf, rfx, rf, 0);
  arc(-hw + rfx, zf - rf, rfx, rf, Math.PI / 2);
  arc(-hw + rr, zr + rr, rr, rr, Math.PI);
  arc(hw - rr, zr + rr, rr, rr, Math.PI * 1.5);
  return out.map(([x, z]) => [
    x,
    z > zf - rf
      ? z - (lean * (z - zf + rf)) / rf
      : z < zr + rr
        ? z + (cap * (zr + rr - z)) / rr
        : z,
  ]);
}
// Rear surface z at height y on the centreline (the rear cap leans in above the engine bay).
const rearFace = (y) => plan(0, y)[3 * N + 2][1];
// Front surface z at (x, y), interpolated along the plan outline, so the lettering, wipers and
// dash follow the curved, raked front.
function face(x, y, inset = 0) {
  const outline = plan(inset, y);
  const p = FRONT.map((i) => outline[i]);
  for (let k = 1; k < p.length; k++) {
    const [xa, za] = p[k - 1],
      [xb, zb] = p[k];
    if (x <= xa && x >= xb) return xa - xb < 1e-9 ? za : za + ((zb - za) * (xa - x)) / (xa - xb);
  }
  return p[0][1];
}
// Raised patch on the front corner of `side`, from arc length s0 to s1 (measured from the
// centreline across the flat face and round the plan radius) between the edges lo(t) and hi(t),
// t running 0 to 1. Its ends run out flush, so it stays closed.
function cornerPatch(side, s0, s1, lo, hi, proud, n = 8) {
  const flat = W / 2 - RFX;
  const at = (s) => {
    if (s <= flat) return [s, L / 2, 0, 1];
    // Round the elliptical corner at roughly constant speed.
    const a = Math.PI / 2 - (2 * (s - flat)) / (RFX + RF);
    const m = Math.hypot(Math.cos(a) / RFX, Math.sin(a) / RF);
    return [
      flat + RFX * Math.cos(a),
      L / 2 - RF + RF * Math.sin(a),
      Math.cos(a) / RFX / m,
      Math.sin(a) / RF / m,
    ];
  };
  const grid = [0, 1, 2, 3].map((r) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n,
        [x, z, nx, nz] = at(s0 + (s1 - s0) * t),
        out = (r === 1 || r === 2 ? proud : 0) * Math.min(1, k, n - k),
        y = [lo(t), lo(t) + 0.012, hi(t) - 0.012, hi(t)][r];
      return [side * (x + nx * out), y, z + nz * out - along(NOSE, y) * ((z - L / 2 + RF) / RF)];
    }),
  );
  return quads(grid);
}
// Triangles of a grid of points, row by row.
function quads(grid, out = []) {
  for (let r = 1; r < grid.length; r++)
    for (let k = 1; k < grid[r].length; k++) {
      const [p, q, s, t] = [grid[r - 1][k - 1], grid[r - 1][k], grid[r][k], grid[r][k - 1]];
      out.push([p, q, s], [p, s, t]);
    }
  return out;
}

// Triangles face away from the body's long axis (or from `centre`), so shells render from
// outside; `inward` turns them to be seen from within.
function surface(triangles, centre, inward = false) {
  const p = [];
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    n = new T.Vector3(),
    o = new T.Vector3();
  for (const t of triangles) {
    a.fromArray(t[0]);
    b.fromArray(t[1]);
    c.fromArray(t[2]);
    n.subVectors(b, a).cross(o.subVectors(c, a));
    if (n.lengthSq() < 1e-12) continue;
    o.copy(a)
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3);
    o.sub(centre ?? new T.Vector3(0, 1.4, Math.max(-L / 2 + 1.6, Math.min(L / 2 - 1.6, o.z))));
    for (const v of n.dot(o) < 0 !== inward ? [a, c, b] : [a, b, c]) p.push(v.x, v.y, v.z);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
// Stacked bands between plan outlines, over the listed outline points: `rows` of [height, inset].
function wrap(indices, rows, out = []) {
  return quads(
    rows.map(([y, inset]) => {
      const outline = plan(inset, y);
      return indices.map((i) => [outline[i][0], y, outline[i][1]]);
    }),
    out,
  );
}
// A bumper section standing proud of the outline, closed back to the body at both ends.
function moulding(indices, rows) {
  const out = wrap(indices, rows);
  for (const i of [indices[0], indices.at(-1)])
    quads(
      [0, 1].map((k) =>
        rows.map(([y, inset]) => {
          const [x, z] = plan(inset * k, y)[i];
          return [x, y, z];
        }),
      ),
      out,
    );
  return out;
}

// Flat sheet on a body side (`side` +1 left, -1 right) from [z, y] outlines, facing outward at x.
const zy = (side, points) => points.map(([z, y]) => new T.Vector2(-side * z, y));
function shapeOf(side, points, holes = []) {
  const shape = new T.Shape(zy(side, points));
  for (const hole of holes) shape.holes.push(new T.Path(zy(side, hole)));
  return shape;
}
const sheet = (side, x, points, holes) =>
  new T.ShapeGeometry(shapeOf(side, points, holes))
    .rotateY((side * Math.PI) / 2)
    .translate(x, 0, 0);
// The same with thickness, its outer face at x.
const slab = (side, x, depth, points, holes) =>
  new T.ExtrudeGeometry(shapeOf(side, points, holes), { depth, bevelEnabled: false })
    .rotateY((side * Math.PI) / 2)
    .translate(x - side * depth, 0, 0);
const rect = (z0, z1, y0, y1) => [
  [z0, y0],
  [z1, y0],
  [z1, y1],
  [z0, y1],
];
// Rectangle with cut corners; `slant` leans the aft (z0) edge back with height.
function opening(z0, z1, y0, y1, c = 0.05, slant = 0) {
  const aft = (y) => z0 + slant * (y - y0);
  if (c === 0)
    return [
      [aft(y0), y0],
      [z1, y0],
      [z1, y1],
      [aft(y1), y1],
    ];
  return [
    [aft(y0) + c, y0],
    [z1 - c, y0],
    [z1, y0 + c],
    [z1, y1 - c],
    [z1 - c, y1],
    [aft(y1) + c, y1],
    [aft(y1 - c), y1 - c],
    [aft(y0 + c), y0 + c],
  ];
}

// Painted lower side between two z limits, with round-topped wheel openings. Behind the last
// window the panel rises to the window head.
function lowerSide(side, z0, z1) {
  const pts = [[z0, SKIRT]];
  for (const axle of [REAR_AXLE, FRONT_AXLE]) {
    if (axle - ARCH <= z0 || axle + ARCH >= z1) continue;
    pts.push([axle - ARCH, SKIRT], [axle - ARCH, WHEEL_R]);
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - (i * Math.PI) / 16;
      pts.push([axle + ARCH * Math.cos(a), WHEEL_R + ARCH * Math.sin(a)]);
    }
    pts.push([axle + ARCH, WHEEL_R], [axle + ARCH, SKIRT]);
  }
  pts.push([z1, SKIRT], [z1, SILL]);
  if (z0 < TAIL) pts.push([TAIL, SILL], [TAIL + SLANT * (WIN - SILL), WIN], [z0, WIN]);
  else pts.push([z0, SILL]);
  return slab(side, (side * W) / 2, 0.04, pts);
}
// Rubber lip round a wheel opening: a flat face with a turned-in edge, run down to the skirt.
function archLip(side, axle) {
  const stations = [[0, SKIRT - WHEEL_R]];
  for (let i = 0; i <= 14; i++) stations.push([(i * Math.PI) / 14, 0]);
  stations.push([Math.PI, SKIRT - WHEEL_R]);
  const x = (side * W) / 2;
  const grid = [
    [ARCH - 0.012, -0.04],
    [ARCH - 0.012, 0.024],
    [ARCH + 0.034, 0.024],
    [ARCH + 0.042, 0],
  ].map(([r, out]) =>
    stations.map(([a, down]) => [
      x + side * out,
      WHEEL_R + r * Math.sin(a) + down,
      axle + r * Math.cos(a),
    ]),
  );
  return surface(quads(grid), new T.Vector3(0, 0.55, axle));
}

function wheel(parent, name, x, z) {
  const group = new T.Group();
  group.name = name;
  group.position.set(x, WHEEL_R, z);
  parent.add(group);
  // The first child spins about X (createVehicleVisual rotates children[0].rotation.x).
  const spinner = new T.Group();
  spinner.name = `${name}-spin`;
  group.add(spinner);
  const p = bins();
  // Profiles are [radius, offset along the axle], swept round the axle (lathe Y turned to X).
  const lathe = (points) =>
    new T.LatheGeometry(
      points.map(([r, a]) => new T.Vector2(r, a)),
      20,
    ).rotateZ(-Math.PI / 2);
  // Tyre: tread, rounded shoulders and sidewalls down to the bead.
  p.add(
    rubber,
    lathe([
      [0.29, -0.15],
      [0.43, -0.16],
      [0.48, -0.15],
      [WHEEL_R, -0.12],
      [WHEEL_R, 0.12],
      [0.48, 0.15],
      [0.43, 0.16],
      [0.29, 0.15],
    ]),
  );
  // 22.5 in steel disc wheel: rim flange, dished disc and a hub boss standing out of the dish.
  // The rear wheel is the outer one of a dual pair, so its disc sits deep inside the tyre.
  const dish = z < 0 ? 0.08 : 0.025,
    floor = 0.15 - dish,
    boss = floor + 0.06;
  const half = [
    [0.29, 0.15],
    [0.27, 0.14],
    [0.255, floor],
    [0.14, floor],
    [0.12, boss],
    [0, boss],
  ];
  p.add(rim, lathe([...half.map(([r, a]) => [r, -a]).reverse(), ...half]));
  // Wheel nuts and cap on the boss, hand holes in the dish (outer face only).
  const out = Math.sign(x);
  const stud = (r, depth, sides, at, a, d, material) =>
    p.add(
      material,
      new T.CylinderGeometry(r, r, depth, sides)
        .rotateZ(Math.PI / 2)
        .translate(out * at, Math.cos(a) * d, Math.sin(a) * d),
    );
  stud(0.06, 0.03, 12, boss + 0.015, 0, 0, rim);
  for (let k = 0; k < 10; k++) stud(0.014, 0.024, 5, boss + 0.012, (k * Math.PI) / 5, 0.09, rim);
  for (let k = 0; k < 8; k++) stud(0.032, 0.006, 8, floor + 0.003, (k * Math.PI) / 4, 0.2, trim);
  p.emit(spinner, {
    rubber: 'wheel-mesh',
    'wheel-rim': 'wheel-hub',
    'trim-charcoal': 'wheel-holes',
  });
}

// Roof unit lofted through rings of [half width, rear z, front z, height], corners rounded.
function pod(rings, out = []) {
  const loop = ([hw, z0, z1, y]) => {
    const r = 0.22,
      points = [];
    for (const [cx, cz, a0] of [
      [hw - r, z1 - r, 0],
      [-hw + r, z1 - r, Math.PI / 2],
      [-hw + r, z0 + r, Math.PI],
      [hw - r, z0 + r, Math.PI * 1.5],
    ])
      for (let i = 0; i <= 2; i++) {
        const a = a0 + (i * Math.PI) / 4;
        points.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]);
      }
    return [...points, points[0]];
  };
  const grid = rings.map(loop);
  quads(grid, out);
  const top = grid.at(-1);
  for (let i = 1; i < top.length - 2; i++) out.push([top[0], top[i], top[i + 1]]);
  return out;
}

// Painted shell: the livery's named parts, in the order its slots number them.
function shellwork(body) {
  // Straight sides run between the corner radii; the kerb side is split by its door openings.
  const za = -L / 2 + RR,
    zb = L / 2 - RF;
  const spansOf = (side) => {
    const spans = [[za, zb]];
    if (side < 0)
      for (const [d0, d1] of DOORS) {
        const s = spans.findIndex(([a, b]) => a < d0 && d1 < b);
        spans.splice(s, 1, [spans[s][0], d0], [d1, spans[s][1]]);
      }
    return spans;
  };
  const p = bins();
  for (const side of [1, -1]) {
    const x = (side * W) / 2,
      spans = spansOf(side);
    part(
      body,
      'lower-side',
      paint,
      spans.map(([a, b]) => lowerSide(side, a, b)),
    );
    // Sill rubbing band under the windows.
    part(
      body,
      'belt-side',
      paint,
      spans.map(([a, b]) => {
        const aft = Math.max(a, TAIL - 0.02);
        return new T.BoxGeometry(0.03, 0.07, b - aft).translate(
          x + side * 0.004,
          SILL,
          (aft + b) / 2,
        );
      }),
    );
    // Body-colour window posts, [aft z, forward z]; the last one leans with the tail.
    const posts =
      side > 0
        ? [5.44, 4.1, 2.92, 1.74, 0.55, -0.64, -1.83, -3.01, TAIL].map((z) => [
            z - 0.035,
            z + 0.035,
          ])
        : [
            [DOORS[0][1], zb],
            [3.98, DOORS[0][0]],
            ...[2.8, 1.5].map((z) => [z - 0.035, z + 0.035]),
            [DOORS[1][1], 0.27],
            [-1.07, DOORS[1][0]],
            ...[-2.1, -3.15, TAIL].map((z) => [z - 0.035, z + 0.035]),
          ];
    posts.forEach(([a, b], i) => {
      const lean = i === posts.length - 1 ? SLANT * (WIN - SILL) : 0;
      part(body, 'pillar', paint, [
        slab(side, x + side * 0.004, 0.03, [
          [a, SILL],
          [b, SILL],
          [b + lean, WIN],
          [a + lean, WIN],
        ]),
      ]);
    });
    // Windows between the posts: a dark frame with cut corners and the rail of the tip-in pane
    // over the glazing. The driver's window and the door's side light are clear.
    for (let i = 1; i < posts.length; i++) {
      const z1 = posts[i - 1][0],
        z0 = posts[i][1];
      if (side < 0 && DOORS.some(([d0]) => d0 === z0)) continue;
      const slant = i === posts.length - 1 ? SLANT : 0,
        driver = side > 0 && i === 1,
        y0 = SILL + 0.03,
        rail = driver ? 1.86 : 2.06;
      const holes = [
        opening(z0 + 0.03, z1 - 0.03, y0 + 0.03, rail - 0.02, 0.045, slant),
        opening(
          z0 + 0.03 + slant * (rail + 0.02 - y0),
          z1 - 0.03,
          rail + 0.02,
          WIN - 0.035,
          0.03,
          slant,
        ),
      ];
      p.add(trim, sheet(side, x - side * 0.002, opening(z0, z1, y0, WIN, 0, slant), holes));
      if (driver)
        p.box(trim, [0.02, WIN - rail, 0.035], [x - side * 0.006, (WIN + rail) / 2, (z0 + z1) / 2]);
      const pane = driver ? glass : tint;
      p.add(pane, slab(side, x - side * 0.008, 0.012, opening(z0, z1, y0, WIN, 0, slant)));
    }
    // Wheel housings close the arches from the cabin; lips trim the openings.
    for (const axle of [FRONT_AXLE, REAR_AXLE]) {
      p.add(
        trim,
        new T.CylinderGeometry(ARCH - 0.015, ARCH - 0.015, 0.5, 14, 1, true, 0, Math.PI)
          .rotateZ(Math.PI / 2)
          .translate(x - side * 0.28, WHEEL_R, axle),
      );
      p.add(
        trim,
        new T.CircleGeometry(ARCH - 0.015, 14, 0, Math.PI)
          .rotateY(Math.PI / 2)
          .translate(x - side * 0.53, WHEEL_R, axle),
      );
      p.add(trim, archLip(side, axle));
    }
    // Skirt band between the arches, and the band that climbs the tail beside the last window.
    for (const [a, b] of spans) {
      const cuts = [a];
      for (const axle of [REAR_AXLE, FRONT_AXLE])
        if (axle > a && axle < b) cuts.push(axle - ARCH - 0.03, axle + ARCH + 0.03);
      cuts.push(b);
      for (let k = 0; k < cuts.length; k += 2)
        p.add(band, sheet(side, x + side * 0.004, rect(cuts[k], cuts[k + 1], SKIRT, 0.5)));
    }
    const lean = (y) => SLANT * (y - 0.5);
    p.add(
      band,
      sheet(side, x + side * 0.004, [
        [-4.56, 0.5],
        [-4.08, 0.5],
        [-4.08 + lean(EDGE), EDGE],
        [-4.56 + lean(EDGE), EDGE],
      ]),
    );
    // Panel joints of the skirt doors, side marker lamps and reflectors.
    for (const z of side > 0 ? [4.55, 2.2, 1.05, -0.1, -1.25, -5.55] : [2.2, 1.05, -1.5, -5.4])
      p.add(trim, sheet(side, x + side * 0.003, rect(z - 0.006, z + 0.006, 0.52, SILL - 0.05)));
    for (const z of [2.3, -1.4, -5.45])
      p.box(marker, [0.02, 0.05, 0.12], [x + side * 0.008, 0.62, z]);
  }
  // Ends: the nose with its crease and the tail up to the window head (the 'lower-end' slots).
  part(body, 'lower-end', paint, [
    surface(
      wrap(
        FRONT,
        [SKIRT, 0.56, 0.98, SCREEN].map((y) => [y, 0]),
      ),
    ),
  ]);
  part(body, 'lower-end', paint, [
    surface(
      wrap(
        REAR,
        [SKIRT, ENGINE, WIN].map((y) => [y, 0]),
      ),
    ),
  ]);
  // Upper band and radiused roof, with the posts either side of the windscreen and the brow over
  // it. The roof deck is one flat polygon inside the radius.
  const roof = wrap(AFT, [
    [WIN, 0],
    [EDGE, 0],
  ]);
  const screen = [
    [SCREEN, 0],
    [EDGE, 0],
  ];
  wrap(range(0, 1), screen, roof);
  wrap(range(2 * N, 2 * N + 1), screen, roof);
  wrap(
    [...FRONT, ...AFT.slice(1)],
    [0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 6;
      return [EDGE + (CROWN - EDGE) * Math.sin(a), 0.3 * (1 - Math.cos(a))];
    }),
    roof,
  );
  const deck = plan(0.3, CROWN);
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(
    deck.map(([x, z]) => new T.Vector2(x, z)),
    [],
  ))
    roof.push([i, j, k].map((n) => [deck[n][0], CROWN, deck[n][1]]));
  part(body, 'roof', paint, [surface(roof)]);
  // Roof line: a long fairing from behind the brow over the front half and the air conditioner
  // over the engine, with a step between them.
  part(body, 'roof-pod', paint, [
    surface(
      pod([
        [1.02, -0.75, 5.32, CROWN - 0.03],
        [0.98, -0.65, 4.95, 3.12],
        [0.9, -0.55, 4.7, H - 0.02],
      ]),
      new T.Vector3(0, 2.6, 2.2),
    ),
    surface(
      pod([
        [0.92, -5.1, -1.75, CROWN - 0.03],
        [0.9, -5.06, -1.82, 3.12],
        [0.8, -4.95, -1.95, H],
      ]),
      new T.Vector3(0, 2.6, -3.4),
    ),
  ]);
  frontEnd(p);
  rearEnd(p);
  roofFittings(p);
  doorway(p);
  return p;
}

function frontEnd(p) {
  const zf = L / 2;
  // Windscreen behind a dark mask at its sides, a gasket below and a header above the sign.
  p.add(
    glass,
    surface(
      wrap(range(2, 2 * N - 1), [
        [SCREEN, 0],
        [EDGE, 0],
      ]),
    ),
  );
  const mask = [];
  for (const k of [1, 2 * N - 1])
    wrap(
      range(k, k + 1),
      [
        [SCREEN, -0.003],
        [EDGE, -0.003],
      ],
      mask,
    );
  wrap(
    range(1, 2 * N),
    [
      [SCREEN - 0.05, -0.005],
      [SCREEN + 0.025, -0.005],
    ],
    mask,
  );
  wrap(
    range(1, 2 * N),
    [
      [EDGE - 0.03, -0.005],
      [EDGE + 0.012, -0.004],
    ],
    mask,
  );
  p.add(trim, surface(mask));
  p.add(
    sign,
    surface(
      wrap(range(1, 2 * N), [
        [HEADER, 0.03],
        [EDGE - 0.01, 0.03],
      ]),
    ),
  );
  // Centre joint of the two-piece screen.
  p.add(trim, rodGeometry([0, SCREEN, face(0, SCREEN)], [0, HEADER, face(0, HEADER)], 0.014, 4));
  // Clearance lamps along the brow.
  for (const x of [-0.98, -0.26, 0, 0.26, 0.98])
    p.box(marker, [0.09, 0.03, 0.05], [x, EDGE + 0.045, face(x, EDGE + 0.045, 0.03)]);
  // Headlamp clusters swept round the lower corners: a dark housing rising toward the side,
  // carrying the main lamp, a light strip under it and the amber indicator at the outer end.
  const ramp = (a, b) => (t) => a + (b - a) * t;
  for (const side of [-1, 1]) {
    p.add(trim, surface(cornerPatch(side, 0.44, 1.42, ramp(0.7, 0.64), ramp(0.84, 1.0), 0.014)));
    p.add(
      lamp,
      surface(cornerPatch(side, 0.62, 1.08, ramp(0.735, 0.715), ramp(0.835, 0.905), 0.026, 6)),
    );
    p.add(
      lamp,
      surface(cornerPatch(side, 0.56, 1.36, ramp(0.7, 0.655), ramp(0.725, 0.685), 0.024, 6)),
    );
    p.add(
      marker,
      surface(cornerPatch(side, 1.13, 1.36, ramp(0.72, 0.71), ramp(0.915, 0.96), 0.026, 4)),
    );
    p.add(
      lamp,
      surface(cornerPatch(side, 0.66, 0.84, ramp(0.36, 0.36), ramp(0.44, 0.44), 0.05, 4)),
    );
  }
  // Wraparound bumper with a rounded lip and an air intake over it.
  p.add(
    trim,
    surface(
      moulding(FRONT, [
        [0.235, 0.02],
        [0.26, -0.03],
        [0.47, -0.04],
        [0.545, -0.028],
        [0.565, 0],
      ]),
    ),
  );
  // Wipers parked along the foot of the screen.
  const onScreen = (x, y) => [x, y, face(x, y) + 0.022];
  for (const side of [-1, 1]) {
    p.add(trim, rodGeometry(onScreen(side * 0.72, 1.06), onScreen(side * 0.42, 1.19), 0.012, 4));
    p.add(trim, rodGeometry(onScreen(side * 0.08, 1.155), onScreen(side * 0.8, 1.235), 0.011, 4));
  }
  // Folded bike rack on the bumper: side frames, two wheel trays and the hinge arms.
  for (const x of [-0.4, 0.4]) {
    p.add(rim, rodGeometry([x, 0.52, zf + 0.07], [x, 0.96, zf + 0.13], 0.016));
    p.add(rim, rodGeometry([x * 0.7, 0.5, zf + 0.02], [x * 0.7, 0.55, zf + 0.09], 0.02));
  }
  for (const [y, z] of [
    [0.62, 0.09],
    [0.8, 0.11],
    [0.96, 0.13],
  ])
    p.add(rim, rodGeometry([-0.44, y, zf + z], [0.44, y, zf + z], 0.014));
}

// Flat sheet on the tail from [x, y] outlines, following the lean of the rear cap, `proud` of it.
function tailSheet(proud, points, holes = []) {
  const path = (list) => list.map(([x, y]) => new T.Vector2(-x, y));
  const shape = new T.Shape(path(points));
  for (const hole of holes) shape.holes.push(new T.Path(path(hole)));
  const g = new T.ShapeGeometry(shape).rotateY(Math.PI);
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) at.setZ(i, rearFace(at.getY(i)) - proud);
  g.computeVertexNormals();
  return g;
}
function rearEnd(p) {
  const zr = -L / 2;
  // Rear window in a dark frame over the engine bay.
  const half = 0.76;
  p.add(
    trim,
    tailSheet(0.004, opening(-half - 0.05, half + 0.05, ENGINE + 0.04, WIN - 0.02, 0.09), [
      opening(-half, half, ENGINE + 0.09, WIN - 0.07, 0.06),
    ]),
  );
  p.add(tint, tailSheet(0.002, opening(-half, half, ENGINE + 0.09, WIN - 0.07, 0.06)));
  // Engine door: its joint, a louvred grille across the upper half, latches and a number plate.
  p.add(
    trim,
    tailSheet(0.004, opening(-0.66, 0.66, 0.62, 1.68, 0.05), [
      opening(-0.645, 0.645, 0.635, 1.665, 0.045),
    ]),
  );
  p.add(trim, tailSheet(0.006, opening(-0.56, 0.56, 1.16, 1.6, 0.03)));
  for (let i = 0; i < 7; i++) p.box(rim, [1.06, 0.016, 0.022], [0, 1.2 + i * 0.06, zr - 0.012]);
  for (const x of [-0.5, 0.5]) p.box(trim, [0.07, 0.1, 0.02], [x, 0.98, zr - 0.006]);
  p.box(trim, [0.36, 0.19, 0.02], [0, 0.84, zr - 0.006]);
  p.box(rim, [0.31, 0.14, 0.006], [0, 0.84, zr - 0.018]);
  // Corner lamp columns: stop and tail lamps, indicator and reversing lamp in a dark housing.
  for (const side of [-1, 1]) {
    const x = side * (W / 2 - RR - 0.08);
    p.add(trim, tailSheet(0.014, opening(x - 0.135, x + 0.135, 0.63, 1.58, 0.06)));
    for (const [y, r, material] of [
      [1.44, 0.095, tail],
      [1.22, 0.095, tail],
      [1.0, 0.095, marker],
      [0.79, 0.07, reversing],
    ])
      p.add(
        material,
        new T.CylinderGeometry(r * 0.9, r, 0.03, 14)
          .rotateX(-Math.PI / 2)
          .translate(x, y, zr - 0.025),
      );
    // Clearance and high-level lamps in the corners of the cap.
    p.box(tail, [0.1, 0.04, 0.02], [side * 0.82, EDGE - 0.07, rearFace(EDGE - 0.07) - 0.006]);
    p.box(marker, [0.14, 0.05, 0.02], [side * 0.82, 2.52, rearFace(2.52) - 0.006]);
  }
  p.box(tail, [0.44, 0.035, 0.02], [0, 2.47, rearFace(2.47) - 0.006]);
  // Route number box and the engine air intake beside it.
  p.box(sign, [0.46, 0.2, 0.02], [-0.42, 2.66, rearFace(2.66) - 0.006]);
  for (let i = 0; i < 5; i++)
    p.box(trim, [0.62, 0.018, 0.02], [0.32, 2.58 + i * 0.04, rearFace(2.58 + i * 0.04) - 0.002]);
  p.add(
    trim,
    surface(
      moulding(REAR, [
        [0.235, 0.02],
        [0.26, -0.03],
        [0.5, -0.045],
        [0.57, -0.035],
        [0.59, 0],
      ]),
    ),
  );
}

function roofFittings(p) {
  // Condenser fans and intake grilles of the air conditioner, a hatch in the step, vents in the
  // sides of the long fairing.
  for (const z of [-2.75, -3.45, -4.15]) {
    p.add(trim, new T.CylinderGeometry(0.25, 0.25, 0.014, 14).translate(0, H + 0.001, z));
    p.add(rim, new T.CylinderGeometry(0.07, 0.07, 0.016, 8).translate(0, H + 0.003, z));
  }
  p.box(trim, [0.7, 0.05, 0.6], [0, CROWN + 0.015, -1.25]);
  for (const side of [-1, 1]) {
    for (const z of [-4.35, -3.45, -2.55]) p.box(trim, [0.02, 0.09, 0.7], [side * 0.908, 3.05, z]);
    for (const z of [0.4, 3.6]) p.box(trim, [0.02, 0.07, 0.5], [side * 0.996, 3.055, z]);
  }
  // Radiator grille in the left side of the tail with its louvres; service flaps on the right.
  const x = W / 2;
  p.box(trim, [0.02, 0.66, 0.74], [x + 0.006, 0.9, -5.18]);
  for (let i = 0; i < 7; i++) p.box(rim, [0.02, 0.022, 0.68], [x + 0.014, 0.63 + i * 0.09, -5.18]);
  for (const [z0, z1, y0, y1] of [
    [-5.4, -4.8, 0.6, 1.08],
    [-1.95 + 0.1, -1.55, 0.72, 0.98],
  ])
    p.add(
      trim,
      sheet(-1, -x - 0.005, rect(z0, z1, y0, y1), [
        rect(z0 + 0.012, z1 - 0.012, y0 + 0.012, y1 - 0.012),
      ]),
    );
  // Route box over the window behind the front door.
  p.box(sign, [0.02, 0.17, 0.98], [-x - 0.004, 2.56, 3.42]);
}

// Kerb-side doors: two glazed leaves each, dark-framed with cut corners, closing on a seam, over
// a sill plate.
function doorway(p) {
  const x = -W / 2 + 0.012;
  for (const [d0, d1] of DOORS) {
    const mid = (d0 + d1) / 2;
    for (const [a, b] of [
      [d0 + 0.012, mid - 0.006],
      [mid + 0.006, d1 - 0.012],
    ]) {
      const y0 = FLOOR + 0.015,
        y1 = WIN - 0.012;
      p.add(
        trim,
        slab(-1, x, 0.035, rect(a, b, y0, y1), [
          opening(a + 0.055, b - 0.055, y0 + 0.09, y1 - 0.06, 0.05),
        ]),
      );
      p.add(glass, slab(-1, x + 0.012, 0.012, rect(a + 0.03, b - 0.03, y0 + 0.05, y1 - 0.04)));
    }
    p.box(trim, [0.05, FLOOR - SKIRT + 0.02, d1 - d0], [-W / 2 + 0.025, (FLOOR + SKIRT) / 2, mid]);
  }
}
// Group whatever `build` adds to the kit and set it at `at`, turned by `yaw` then tipped by `tip`
// (radians): panels are drawn square and then faced to the driver.
function placed(d, at, yaw, tip, build) {
  const first = d.root.children.length;
  build();
  const group = new T.Group();
  group.position.fromArray(at);
  group.rotation.set(tip, yaw, 0, 'YXZ');
  for (const child of d.root.children.slice(first)) group.add(child);
  d.root.add(group);
}
// A pad with cut corners and softened edges, `size` [x, y, z], facing Z.
function padGeometry([w, h, t], c = 0.05, soft = 0.015) {
  const [x, y] = [w / 2 - soft, h / 2 - soft];
  const outline = [
    [-x + c, -y],
    [x - c, -y],
    [x, -y + c],
    [x, y - c],
    [x - c, y],
    [-x + c, y],
    [-x, y - c],
    [-x, -y + c],
  ];
  return new T.ExtrudeGeometry(new T.Shape(outline.map((p) => new T.Vector2(...p))), {
    depth: t - 2 * soft,
    bevelEnabled: true,
    bevelThickness: soft,
    bevelSize: soft,
    bevelSegments: 1,
  }).translate(0, 0, -t / 2 + soft);
}

// Two joined saloon seats facing +Z: moulded shells with cloth pads, a cantilever bracket to the
// wall or a plinth, and a grab handle over the aisle seat (`aisle` is the side it stands on).
function seatPair(aisle, handle = true) {
  const shells = [],
    pads = [],
    grips = [];
  for (const x of [-0.21, 0.21]) {
    const side = new T.Shape(
      [
        [-0.2, 0.37],
        [0.2, 0.4],
        [0.23, 0.44],
        [0.2, 0.465],
        [-0.16, 0.44],
        [-0.27, 0.93],
        [-0.31, 0.95],
        [-0.33, 0.92],
      ].map(([z, y]) => new T.Vector2(-z, y)),
    );
    shells.push(
      new T.ExtrudeGeometry(side, { depth: 0.4, bevelEnabled: false })
        .rotateY(Math.PI / 2)
        .translate(x - 0.2, 0, 0),
    );
    // Cushion and back pads lie on the shell.
    pads.push(
      new T.BoxGeometry(0.34, 0.02, 0.32).rotateX(-0.069).translate(x, 0.462, 0.02),
      new T.BoxGeometry(0.32, 0.36, 0.02).rotateX(-0.221).translate(x, 0.71, -0.209),
    );
  }
  shells.push(new T.BoxGeometry(0.3, 0.08, 0.3).translate(-aisle * 0.24, 0.34, 0));
  if (handle) {
    const x = aisle * 0.21;
    grips.push(
      rodGeometry([x - 0.15, 0.9, -0.3], [x - 0.12, 1.03, -0.32], 0.014, 4),
      rodGeometry([x - 0.125, 1.025, -0.32], [x + 0.125, 1.025, -0.32], 0.014, 4),
      rodGeometry([x + 0.12, 1.03, -0.32], [x + 0.15, 0.9, -0.3], 0.014, 4),
    );
  }
  return [
    [shell, shells],
    [fabric, pads],
    [pole, grips],
  ].filter(([, list]) => list.length);
}

function saloon(d) {
  const add = (material, geometry) => d.add(geometry, material);
  const seat = (x, y, z, yaw, aisle, handle) => {
    for (const [material, list] of seatPair(aisle, handle))
      for (const g of list) add(material, g.rotateY(yaw).translate(x, y, z));
  };
  const inside = W / 2 - 0.05;
  // Floor covering, the driver's platform, the raised rear deck with its step, yellow nosings.
  const rearWall = -4.95;
  d.box([2 * inside, 0.02, 5.72 + 1.72], [0, AISLE - 0.01, 2], flooring);
  d.box([1.16, PLATFORM - AISLE, 1.62], [0.65, (PLATFORM + AISLE) / 2, 4.76], flooring);
  d.box([2 * inside, 0.18, 0.3], [0, AISLE + 0.09, -1.87], flooring);
  d.box([2 * inside, DECK - AISLE, 3], [0, (DECK + AISLE) / 2, rearWall + 1.5], flooring);
  d.box([0.76, 0.012, 0.05], [0, AISLE + 0.182, -1.74], pole);
  d.box([0.76, 0.012, 0.05], [0, DECK + 0.002, -1.98], pole);
  for (const [d0, d1] of DOORS)
    d.box([0.07, 0.012, d1 - d0 - 0.06], [-W / 2 + 0.1, AISLE + 0.002, (d0 + d1) / 2], pole);
  // Wheel housings boxed in and lined; the wall lining below the windows.
  for (const side of [-1, 1]) {
    for (const axle of [FRONT_AXLE, REAR_AXLE]) {
      // Open to the wheel, so only the cabin sees the box.
      const [x0, x1] = [side * (inside - 0.52), side * inside],
        [z0, z1] = [axle - 0.6, axle + 0.6];
      const section = [
        [z0, AISLE],
        [z0, 1.1],
        [z1, 1.1],
        [z1, AISLE],
      ];
      const hood = quads([x0, x1].map((x) => section.map(([z, y]) => [x, y, z])));
      const [a, b, c, e] = section.map(([z, y]) => [x0, y, z]);
      hood.push([a, b, c], [a, c, e]);
      add(lining, surface(hood, new T.Vector3(x1, 0.5, axle)));
    }
    for (const [a, b] of side > 0
      ? [[rearWall, 5.5]]
      : [
          [rearWall, DOORS[1][0] - 0.05],
          [DOORS[1][1] + 0.05, DOORS[0][0] - 0.05],
        ])
      add(lining, sheet(-side, side * inside, rect(a, b, AISLE, SILL - 0.02)));
  }
  // Bulkhead over the engine with a shelf under the rear window.
  d.box(
    [2 * inside, ENGINE - DECK + 0.06, 0.03],
    [0, (ENGINE + 0.06 + DECK) / 2, rearWall],
    lining,
  );
  d.box([1.9, 0.02, 0.86], [0, ENGINE + 0.03, rearWall - 0.42], lining);
  // Lining of the tail round the rear window.
  const corners = [2 * N + 2, 3 * N + 3].flatMap((i) =>
    wrap(range(i, i + N), [
      [ENGINE, 0.03],
      [CEILING, 0.03],
    ]),
  );
  add(lining, surface(corners, undefined, true));
  const within = W / 2 - RR + 0.02,
    pane = [0.76, ENGINE + 0.09, WIN - 0.07];
  for (const [x0, x1, y0, y1] of [
    [-within, -pane[0], ENGINE, CEILING],
    [pane[0], within, ENGINE, CEILING],
    [-pane[0], pane[0], ENGINE, pane[1]],
    [-pane[0], pane[0], pane[2], CEILING],
  ]) {
    const at = (x, y) => [x, y, rearFace(y) + 0.03];
    add(
      lining,
      surface(
        quads([
          [at(x0, y0), at(x1, y0)],
          [at(x0, y1), at(x1, y1)],
        ]),
        undefined,
        true,
      ),
    );
  }
  // Ceiling: a flat centre, coves down to the window heads and a light strip along each cove.
  const aft = -5.6,
    fore = 5.3;
  const strip = (x0, y0, x1, y1, material) => {
    const grid = [
      [
        [x0, y0, aft],
        [x0, y0, fore],
      ],
      [
        [x1, y1, aft],
        [x1, y1, fore],
      ],
    ];
    add(material, surface(quads(grid), undefined, true));
  };
  strip(-0.62, CEILING, 0.62, CEILING, lining);
  for (const side of [-1, 1]) {
    strip(side * 0.62, CEILING, side * 0.8, CEILING - 0.05, glow);
    strip(side * 0.8, CEILING - 0.05, side * (W / 2 - 0.012), WIN, lining);
  }
  // Panel closing the ceiling down to the destination box over the windscreen.
  const brow = [CEILING, HEADER - 0.01].map((y, k) =>
    [-1.05, -0.5, 0, 0.5, 1.05].map((x) => [x, y, k ? face(x, y) - 0.05 : fore - 0.02]),
  );
  add(lining, surface(quads(brow), new T.Vector3(0, 3.4, 6.4)));

  // Forward-facing pairs: over the front wheel housings, along the low floor and on the rear
  // deck, two folding seats across the wheelchair bay and a bench over the engine.
  const across = 0.83;
  for (const side of [-1, 1]) {
    const low = side > 0 ? [1.05, 0.27, -0.51, -1.29] : [1.5, 0.72, -1.27];
    for (const z of low) seat(side * across, AISLE, z, 0, -side);
    seat(side * across, 0.62, 2.98, 0, -side);
    for (const z of [-2.35, -3.12, -3.9]) seat(side * across, DECK, z, 0, -side);
    // Bench over the engine, with a single seat in the middle.
    seat(side * across, DECK, -4.6, 0, -side, false);
  }
  seat(0.98, AISLE, 1.95, -Math.PI / 2, 1, false);
  // Grab poles at the seat ends and the doors, ceiling rails with their hangers, strap loops.
  for (const [x, y, z] of [
    [0.4, AISLE, 2.45],
    [0.4, AISLE, 0.77],
    [0.4, AISLE, -0.79],
    [0.4, DECK, -2.6],
    [-0.4, AISLE, 2.45],
    [-0.4, AISLE, 1.24],
    [-0.4, DECK, -2.6],
    [-0.92, AISLE, 0.32],
    [-0.92, AISLE, -1.12],
    [-0.92, AISLE, 3.98],
  ]) {
    d.rod([x, y, z], [x, Math.abs(x) > 0.8 ? 2.62 : CEILING - 0.01, z], 0.017, pole);
    if (Math.abs(x) < 0.8) d.box([0.05, 0.08, 0.05], [x, 1.52, z - 0.02], d.red);
  }
  for (const side of [-1, 1]) {
    d.rod([side * 0.4, 2.3, -4.4], [side * 0.4, 2.3, side > 0 ? 3.9 : 2.45], 0.016, pole);
    for (const z of [2, 1.5, 0, -0.4, -1.4, -3.3])
      d.box([0.03, 0.2, 0.09], [side * 0.4, 2.2, z], d.dark);
  }
  // Next-stop sign hung from the ceiling behind the front door, read from the seats.
  d.box([1.0, 0.17, 0.07], [-0.12, CEILING - 0.1, 3.9], d.dark);
  d.add(lettering('NEXT STOP MARKET SQ', 0.062).rotateY(Math.PI), d.amber, [
    -0.12,
    CEILING - 0.1,
    3.862,
  ]);
}

function driverCab(d, body) {
  const cab = panelTools(d);
  // Moulded dash across the bus: a kick panel sloping in to the knees, a rolled edge and a shelf
  // falling to the foot of the windscreen.
  const xs = [-1.12, -0.85, -0.5, -0.15, 0.15, 0.55, 0.9, 1.14];
  const row = (y, z) => xs.map((x) => [x, y, typeof z === 'function' ? z(x) : z]);
  const front = (y) => (x) => face(x, y) - 0.05;
  const moulded = surface(
    quads([
      row(AISLE, 5.46),
      row(1.12, 5.2),
      row(1.3, 5.14),
      row(1.39, 5.18),
      row(1.41, 5.26),
      row(1.2, front(1.2)),
      row(1.02, front(1.02)),
    ]),
    new T.Vector3(0, 0.9, 5.7),
  );
  d.add(moulded, dash);
  const ends = [-1, 1].map((side) => {
    const x = side > 0 ? xs.at(-1) : xs[0];
    const outline = [
      [5.46, AISLE],
      [5.2, 1.12],
      [5.14, 1.3],
      [5.18, 1.39],
      [5.26, 1.41],
      [face(x, 1.2) - 0.05, 1.2],
      [face(x, 1.02) - 0.05, 1.02],
    ];
    return sheet(side, x, outline);
  });
  for (const end of ends) d.add(end, dash);

  // Instrument binnacle: a hooded surround, the driver display, an air-pressure gauge either side
  // and a row of tell-tales. It leans back to face the driver.
  const wx = 0.55;
  placed(d, [wx, 1.535, 5.21], 0, 0.36, () => {
    const outer = [
      [-0.29, -0.13],
      [0.29, -0.13],
      [0.34, -0.03],
      [0.31, 0.1],
      [0.24, 0.135],
      [-0.24, 0.135],
      [-0.31, 0.1],
      [-0.34, -0.03],
    ];
    const shape = new T.Shape(outer.map((p) => new T.Vector2(...p)));
    shape.holes.push(new T.Path(outer.map(([x, y]) => new T.Vector2(x * 0.93, y * 0.9))));
    d.add(
      new T.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: false }).translate(0, 0, -0.07),
      dash,
    );
    d.add(
      new T.ShapeGeometry(new T.Shape(outer.map((p) => new T.Vector2(...p)))).rotateY(Math.PI),
      d.dark,
      [0, 0, 0.012],
    );
    cab.display(0, 0.004, 0, 0.26, 0.125, 'driver');
    for (const x of [-0.215, 0.215]) cab.gauge(x, 0.018, 0.004, 0.052);
    const telltales = [d.red, d.amber, d.green, d.amber, d.red, d.green, d.amber];
    for (const [i, colour] of telltales.entries())
      d.box([0.018, 0.01, 0.004], [(i - 3) * 0.032, 0.092, 0.006], colour);
    for (const x of [-0.25, 0.25]) cab.knob(x, -0.075, 0.004, 0.013);
  });
  // Wing panel on the driver's right, turned to the seat: route computer, door and lighting
  // switches, gear selector.
  placed(d, [0.045, 1.52, 5.13], -0.62, 0.42, () => {
    d.add(padGeometry([0.38, 0.27, 0.06], 0.04, 0.012), dash, [0, 0, 0.036]);
    cab.display(0.055, 0.05, 0, 0.2, 0.12, 'route');
    for (let r = 0; r < 3; r++) cab.buttons(0.055, -0.045 - r * 0.028, 0, 5, 0.042);
    ['R', 'N', 'D'].forEach((label, i) => {
      d.box([0.042, 0.036, 0.012], [-0.125, 0.012 + i * 0.044, 0.001], d.dark);
      d.add(lettering(label, 0.018).rotateY(Math.PI), i === 2 ? d.green : d.ivory, [
        -0.125,
        0.012 + i * 0.044,
        -0.006,
      ]);
    });
    d.add(
      new T.CylinderGeometry(0.022, 0.022, 0.02, 12).rotateX(Math.PI / 2),
      d.red,
      [-0.125, -0.075, -0.002],
    );
  });
  // Parking brake: the yellow diamond knob on the dash to the left of the wheel.
  d.rod([0.965, 1.33, 5.16], [0.965, 1.36, 5.08], 0.008);
  d.box([0.05, 0.05, 0.018], [0.965, 1.362, 5.075], pole).rotation.set(0.35, 0, Math.PI / 4);
  cab.vent(0.965, 1.23, 5.155, 'round', 0.1);
  cab.vent(-0.35, 1.23, 5.155, 'rect', 0.16);
  // Left-hand console under the window: door lever and rocker switches.
  d.box([0.2, 1.24 - PLATFORM, 0.86], [1.115, (1.24 + PLATFORM) / 2, 4.72], dash);
  d.box([0.17, 0.012, 0.78], [1.11, 1.246, 4.72], d.dark);
  for (let r = 0; r < 5; r++)
    for (const c of [-1, 1]) {
      d.box([0.05, 0.014, 0.034], [1.11 + c * 0.033, 1.257, 4.62 + r * 0.048], d.dark).rotation.x =
        0.12;
      d.box(
        [0.02, 0.004, 0.006],
        [1.11 + c * 0.033, 1.266, 4.624 + r * 0.048],
        r % 2 ? d.ivory : d.amber,
      );
    }
  d.rod([1.11, 1.25, 4.96], [1.09, 1.36, 4.93], 0.009);
  d.add(new T.SphereGeometry(0.024, 8, 6), d.red, [1.088, 1.375, 4.926]);
  // Steering column from the platform to the wheel, with its stalk.
  d.rod([wx, 1.57, 4.99], [wx, 0.95, 5.4], 0.045, d.dark);
  d.add(padGeometry([0.15, 0.13, 0.2], 0.03, 0.02), d.dark, [wx, 1.46, 5.08]).rotation.x = 0.93;
  d.rod([wx + 0.06, 1.5, 5.05], [wx + 0.27, 1.53, 5.0], 0.008, d.dark);
  // Treadle pedals on the toe board.
  for (const [x, w] of [
    [0.66, 0.13],
    [0.42, 0.11],
  ]) {
    d.box([w, 0.22, 0.02], [x, 0.8, 5.22], d.dark).rotation.x = 0.85;
    for (let i = -2; i <= 2; i++)
      d.box([w * 0.8, 0.006, 0.006], [x, 0.808 + i * 0.026, 5.213 + i * 0.03], d.metal);
  }

  // Driver's seat: air-suspended base, bolstered cushion and back, headrest and armrest.
  const sz = 4.62;
  d.box([0.34, 0.06, 0.42], [wx, PLATFORM + 0.03, sz], d.dark);
  for (let i = 0; i < 3; i++)
    d.box(
      [0.3 - (i % 2) * 0.05, 0.07, 0.34 - (i % 2) * 0.05],
      [wx, PLATFORM + 0.095 + i * 0.07, sz],
      d.dark,
    );
  d.add(padGeometry([0.5, 0.5, 0.13], 0.08, 0.03), fabric, [wx, 1.03, sz]).rotation.x =
    -Math.PI / 2 - 0.06;
  const back = new T.Group();
  back.position.set(wx, 1.06, sz - 0.25);
  back.rotation.x = -0.14;
  d.root.add(back);
  d.add(padGeometry([0.48, 0.68, 0.12], 0.09, 0.03), fabric, [0, 0.36, 0], back);
  for (const s of [-1, 1])
    d.add(padGeometry([0.08, 0.5, 0.1], 0.02, 0.02), shell, [s * 0.225, 0.32, 0.05], back);
  d.add(padGeometry([0.27, 0.17, 0.1], 0.05, 0.025), fabric, [0, 0.8, 0.01], back);
  d.box([0.05, 0.04, 0.32], [wx - 0.29, 1.3, sz - 0.06], d.dark);

  // Cab enclosure: a solid lower partition behind the seat with glass over it, and a waist-high
  // gate beside the aisle.
  const pz = 3.98;
  d.box([1.14, 1.5 - PLATFORM, 0.03], [0.66, (1.5 + PLATFORM) / 2, pz], lining);
  for (const x of [0.105, 1.215]) d.box([0.035, 1.62, 0.04], [x, PLATFORM + 0.81, pz], d.dark);
  for (const y of [1.5, 2.3]) d.box([1.14, 0.035, 0.04], [0.66, y, pz], d.dark);
  body.box(glass, [1.08, 0.78, 0.012], [0.66, 1.9, pz]);
  d.box([0.03, 1.28 - AISLE, 0.72], [0.09, (1.28 + AISLE) / 2, 4.36], lining);
  d.rod([0.09, 1.3, 4.0], [0.09, 1.3, 4.72], 0.02, pole);

  // Fare box by the front door: pedestal, slanted head with its screen, coin cup and card pad.
  d.box([0.24, 0.62, 0.28], [-0.07, AISLE + 0.31, 4.97], d.metal);
  d.box([0.26, 0.03, 0.3], [-0.07, AISLE + 0.63, 4.97], d.dark);
  d.box([0.22, 0.2, 0.24], [-0.07, AISLE + 0.74, 4.98], dash);
  placed(d, [-0.07, AISLE + 0.86, 4.93], Math.PI / 2, 0.75, () => {
    d.box([0.24, 0.18, 0.05], [0, 0, 0.03], d.dark);
    cab.display(0.035, 0.03, 0, 0.12, 0.075, 'fare');
    d.add(new T.CircleGeometry(0.026, 12).rotateY(Math.PI), d.green, [-0.075, 0.035, -0.001]);
    d.box([0.1, 0.014, 0.008], [0.03, -0.05, 0], d.metal);
  });
  // Yellow rail guarding the dash beside the door.
  d.path(
    [
      [-0.36, AISLE, 5.12],
      [-0.36, 1.34, 5.12],
      [-0.42, 1.4, 5.12],
      [-1.0, 1.4, 5.12],
      [-1.06, 1.34, 5.12],
      [-1.06, AISLE, 5.12],
    ],
    0.017,
    pole,
  );
  // Convex saloon mirror and roller blind over the windscreen.
  d.rod([-0.2, 2.5, 5.62], [-0.2, 2.34, 5.5], 0.01, d.dark);
  d.add(padGeometry([0.3, 0.17, 0.04], 0.05, 0.012), d.dark, [-0.2, 2.28, 5.49]);
  d.box([0.25, 0.12, 0.006], [-0.2, 2.28, 5.466], d.metal);
  d.rod([0.98, 2.44, 5.42], [0.18, 2.44, 5.62], 0.022, d.dark);
  // Handset in its cradle on the pillar side of the wing panel.
  d.box([0.05, 0.15, 0.04], [-0.24, 1.44, 5.15], d.dark);
  d.box([0.036, 0.05, 0.02], [-0.24, 1.47, 5.122], d.metal);
}

// One-sided flat lettering of cap height `height`, centred on the origin and facing +Z.
function lettering(text, height) {
  const g = new T.ShapeGeometry(textShapes(text, { height }).shapes, 2);
  g.deleteAttribute('uv');
  return g;
}
// Route boxes: the front one's lettering is laid on the curved, leaning screen. The house name
// stands on the panels over the windows.
function signs(d) {
  const front = lettering(ROUTE, 0.15);
  const at = front.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const y = SIGN_Y + at.getY(i);
    at.setXYZ(i, at.getX(i), y, face(at.getX(i), y, 0.022));
  }
  d.add(front, d.amber);
  d.add(lettering('12', 0.14).rotateY(Math.PI), d.amber, [-0.42, 2.66, rearFace(2.66) - 0.022]);
  d.add(lettering(ROUTE, 0.085).rotateY(-Math.PI / 2), d.amber, [-W / 2 - 0.017, 2.56, 3.42]);
  for (const side of [-1, 1])
    d.add(lettering('BENDY', 0.2).rotateY((side * Math.PI) / 2), band, [
      side * (W / 2 + 0.004),
      2.63,
      side > 0 ? 3.3 : 1.9,
    ]);
}

function mirrors(g, p) {
  // Mirrors on arms from the body sides behind the front corners, reaching ahead of the screen
  // pillars; the kerb-side one can be knocked off, so it keeps nodes of its own.
  for (const side of [-1, 1]) {
    const arm = rodGeometry(
      [side * (W / 2 - 0.02), 2.62, L / 2 - RF - 0.06],
      [side * (W / 2 + 0.22), 2.33, L / 2 + 0.13],
      0.04,
    );
    const head = padGeometry([0.2, 0.4, 0.09], 0.05, 0.02).translate(
      side * (W / 2 + 0.24),
      2.13,
      L / 2 + 0.13,
    );
    const glassFace = new T.BoxGeometry(0.15, 0.33, 0.006).translate(
      side * (W / 2 + 0.24),
      2.13,
      L / 2 + 0.083,
    );
    if (side > 0) {
      p.add(trim, arm);
      p.add(trim, head);
      p.add(rim, glassFace);
    } else {
      part(g, 'mirror-arm', trim, [arm]);
      part(part(g, 'mirror', trim, [head]), 'mirror-glass', rim, [glassFace.toNonIndexed()]);
    }
  }
}

function steeringWheel(parent) {
  const control = new T.Group();
  control.name = 'steering-wheel';
  control.position.set(0.55, 1.61, 4.96);
  // The wheel lies back square to its raked column, about 37 degrees from flat; the steering
  // binding turns it about its own axis.
  control.rotation.x = Math.atan2(0.75, 0.56);
  parent.add(control);
  const c = detailKit(control, 'cab-control');
  c.add(new T.TorusGeometry(0.23, 0.0165, 6, 28), c.dark);
  for (const s of [-1, 1]) {
    c.box([0.17, 0.034, 0.014], [s * 0.135, 0.012, 0.004], c.dark);
    c.box([0.03, 0.17, 0.014], [s * 0.066, -0.135, 0.004], c.dark).rotation.z = s * 0.34;
    c.box([0.046, 0.022, 0.006], [s * 0.115, 0.012, -0.006], c.metal);
  }
  // The broad padded hub of a bus wheel.
  c.add(
    new T.CylinderGeometry(0.062, 0.074, 0.05, 14).rotateX(Math.PI / 2),
    c.dark,
    [0, 0, -0.008],
  );
  c.finish();
}

function bus() {
  const g = new T.Group();
  g.name = 'bus';
  const body = new T.Group();
  body.name = 'body';
  g.add(body);
  // Underfloor, narrowed between the wheel housings so it never shows through the dished wheels.
  const stations = [
    -L / 2 + 0.4,
    REAR_AXLE - ARCH,
    REAR_AXLE + ARCH,
    FRONT_AXLE - ARCH,
    FRONT_AXLE + ARCH,
    L / 2 - 0.4,
  ];
  const p = shellwork(body);
  for (let k = 1; k < stations.length; k++)
    p.box(
      trim,
      [k % 2 ? W - 0.1 : W - 1.16, 0.08, stations[k] - stations[k - 1]],
      [0, FLOOR - 0.01, (stations[k] + stations[k - 1]) / 2],
    );
  mirrors(body, p);
  const d = detailKit(g);
  signs(d);
  saloon(d);
  driverCab(d, p);
  d.finish();
  p.emit(body, {
    'trim-charcoal': 'fittings',
    'bus-livery-band': 'livery-band',
    'tinted-glass': 'window-band',
    'vehicle-glass': 'windscreen',
    'wheel-rim': 'bright-fittings',
    'lamp-lens': 'headlamp',
    'bus-lens-red': 'tail-lamp',
    'bus-lens-reverse': 'reversing-lamp',
    'marker-lens': 'marker-lamp',
    'destination-sign': 'sign',
  });
  // Wheels: left is +X when facing +Z.
  wheel(g, 'wheel-front-left', W / 2 - 0.2, FRONT_AXLE);
  wheel(g, 'wheel-front-right', -W / 2 + 0.2, FRONT_AXLE);
  wheel(g, 'wheel-rear-left', W / 2 - 0.2, REAR_AXLE);
  wheel(g, 'wheel-rear-right', -W / 2 + 0.2, REAR_AXLE);
  steeringWheel(g);
  return g;
}

// source.json pins the master this generator last wrote. A master that matches neither the pin
// nor this run's output was edited by hand, and regenerating would discard that work.
const sourcePath = resolve(root, '../source.json');
const sourceText = await readFile(sourcePath, 'utf8');
const pinned = JSON.parse(sourceText).files.models.find(
  (m) => m.path === 'models/source.glb',
)?.sha256;
const bytes = Buffer.from(
  await new GLTFExporter().parseAsync(bus(), { binary: true, onlyVisible: false }),
);
const path = resolve(root, 'source.glb');
const current = await readFile(path).catch(() => undefined);
const hash = (buffer) => `sha256:${createHash('sha256').update(buffer).digest('hex')}`;
const generatedHash = hash(bytes);
const outIndex = process.argv.indexOf('--out');
if (outIndex !== -1) {
  const candidate = resolve(process.argv[outIndex + 1] ?? '');
  if (candidate === path || candidate === sourcePath)
    throw new Error('--out must be separate from the source master and its source.json');
  await mkdir(dirname(candidate), { recursive: true });
  await writeFile(candidate, bytes);
  console.log(`Candidate: ${candidate} ${generatedHash}`);
  process.exit(0);
}
if (current && pinned && hash(current) !== pinned && !current.equals(bytes))
  throw new Error(`Preserving artist edits in ${path}; move the master before regenerating.`);
if (!current?.equals(bytes)) await writeFile(path, bytes);
if (pinned !== generatedHash)
  await writeFile(sourcePath, sourceText.replace(pinned ?? 'sha256:pending', generatedHash));
console.log(`bus: ${bytes.length} bytes, ${generatedHash}`);
