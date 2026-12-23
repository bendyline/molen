/**
 * Deterministic master for a 27 m two-section light-rail vehicle. No network, textures or private
 * tools. Front faces +Z; the rail head is y = 0. The rear section is the front one turned half
 * round, so a consist can run either way; its trailing cab has a desk and a seat but no controls.
 * `node models/generate.mjs` rewrites models/source.glb (hand edits are preserved);
 * `--out <path>` writes a review candidate instead.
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
import { joinedPath } from '../../../../../../packages/worldgen/scripts/joined-path.mjs';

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
// Off-white, never pure white on a large surface (medium-fi palette).
const paint = mat('rail-livery-body', '#e8e6de', 0.1, 0.45);
const livery = mat('rail-livery-stripe', '#1d6f8f', 0.1, 0.45);
const doorGlass = mat('door-glass', '#1d2a31', 0.1, 0.15, {
  transparent: true,
  opacity: 0.72,
  depthWrite: false,
});
// Clear glass: the driver's windscreen and cab side windows.
const glass = mat('vehicle-glass', '#26343c', 0.1, 0.12, {
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
});
const trim = mat('trim-charcoal', '#22272b', 0.05, 0.7, { side: T.DoubleSide });
const pleats = mat('articulation-bellows', '#454c50', 0, 0.85, { side: T.DoubleSide });
const rim = mat('wheel-rim', '#9aa2a6', 0.7, 0.35);
const lamp = mat('lamp-lens', '#fff4d6', 0, 0.3, { emissive: '#fff4d6', emissiveIntensity: 0.6 });
// The red lenses carry the name vehicle-lamps.ts lights at the rear end.
const tail = mat('rail-lens-red', '#c9302c', 0, 0.3, {
  emissive: '#8a1512',
  emissiveIntensity: 0.5,
});
const marker = mat('marker-lens', '#e8992e', 0, 0.3, {
  emissive: '#9a5300',
  emissiveIntensity: 0.5,
});
// The sign band is seen from the driver's seat too, so it renders both faces.
const signPanel = mat('destination-sign', '#12161a', 0, 0.5, { side: T.DoubleSide });
// Saloon and cab: linings, light strips, floor covering, seat shells and pads, desk moulding.
const lining = mat('tram-lining', '#c9cbc6', 0, 0.85);
const glow = mat('tram-cabin-light', '#f2f0e4', 0, 0.5, {
  emissive: '#f2f0e4',
  emissiveIntensity: 0.4,
});
const flooring = mat('tram-floor', '#5b5f60', 0, 0.9);
const seatShell = mat('tram-seat-shell', '#868d8f', 0.1, 0.6);
const seatPad = mat('tram-seat-pad', '#7c4a3e', 0, 0.95);
const desk = mat('tram-desk', '#878d8e', 0.02, 0.75);
const steel = mat('tram-grab-rail', '#b4babc', 0.6, 0.35);

const L = 27.0;
const W = 2.65;
const FLOOR = 0.95;
// Articulated light-rail section, heights in metres above the rail head: skirt, top of the
// livery skirt, windscreen base and head, window sill and head, roof edge and crown.
const SKIRT = 0.42,
  BELT = 0.92,
  NOSE_BELT = 1.24,
  SCREEN = 1.74,
  SCREEN_HEAD = 3.3,
  SILL = 1.8,
  HEAD = 3.02,
  EDGE = 3.42,
  CROWN = 3.6;
const CAB = L / 2, // nose face
  ART = 0.5, // section end at the articulation
  // Cab corners are quarter ellipses in plan, wide across the car and deep along it, so the
  // nose is round in plan and the windscreen wraps round the corners.
  RCX = 0.95,
  RCZ = 1.25,
  RA = 0.05,
  N = 6;
// Cab profile on the centreline as [height, setback behind CAB]: the nose stands furthest forward
// over the coupler, tucks under below and rolls back into a windscreen that leans about 0.45 m
// and rounds over into the roof. Every setback stays below the corner depth (RCZ), also at the
// roof's inset, so the nose stays convex up to the deck.
const PROFILE = [
  [0.32, 0.36],
  [0.48, 0.17],
  [0.64, 0.06],
  [0.84, 0],
  [1.04, 0],
  [NOSE_BELT, 0.035],
  [1.48, 0.11],
  [1.67, 0.2],
  [SCREEN, 0.24],
  [2.2, 0.38],
  [2.7, 0.51],
  [3.1, 0.63],
  [SCREEN_HEAD, 0.71],
  [EDGE, 0.77],
  [CROWN, 0.86],
];
// Destination sign behind the top of the windscreen.
const SIGN = [3.02, SCREEN_HEAD - 0.02],
  ROUTE = 'BENDY LIGHT RAIL';
const TRUCKS = [L / 2 - 4.2, 0, -L / 2 + 4.2];
const DOOR_W = 1.34;
const DOORS = [3.5, 9.5].map((z) => [z - DOOR_W / 2, z + DOOR_W / 2]); // each section and side
const BULKHEAD = CAB - 2.05; // wall between the cab and the saloon

const v3 = (p) => new T.Vector3(...p);
const merge = (list) => mergeVertices(mergeGeometries(list));
// Geometry gathered by material: one mesh each when emitted, so static parts share draws.
function bins() {
  const lists = new Map();
  const add = (material, geometry) => {
    if (!lists.has(material)) lists.set(material, []);
    lists.get(material).push(bare(geometry));
  };
  const emit = (parent, names = {}) => {
    for (const [material, list] of lists)
      parent.add(
        Object.assign(new T.Mesh(merge(list), material), {
          name: names[material.name] ?? `${parent.name}-${material.name}`,
        }),
      );
  };
  return { ...tools(add), emit };
}
const tools = (add) => ({
  add,
  box: (material, size, at) => add(material, new T.BoxGeometry(...size).translate(...at)),
  rod: (material, a, b, r, sides) => add(material, rodGeometry(a, b, r, sides)),
});
// The same bins, taking parts turned half round: the rear section.
const turned = (p) => tools((material, geometry) => p.add(material, geometry.rotateY(Math.PI)));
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
// Position and normal only, unindexed, so any part merges with any other.
function bare(geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  return g;
}
const mesh = (parent, name, material, geometry) => {
  const m = Object.assign(new T.Mesh(geometry, material), { name });
  parent.add(m);
  return m;
};

// Rounded plan outline of the front section at `inset` (negative stands proud). Cab corners
// first, then the articulation corners; cab-facing points lean back with height. The rear
// section is the front one turned half round, so it is only ever drawn at the front.
const COUNT = 4 * (N + 1);
const range = (a, b) => {
  const out = [a];
  for (let i = a; i !== b; ) {
    i = (i + 1) % COUNT;
    out.push(i);
  }
  return out;
};
const CAB_END = range(0, 2 * N + 1),
  AFT = range(2 * N + 1, 0),
  ALL = [...CAB_END, ...AFT.slice(1)];
// Linear between [at, value] knots, flat beyond the ends.
function along(knots, t) {
  if (t <= knots[0][0]) return knots[0][1];
  for (let k = 1; k < knots.length; k++) {
    const [[a, u], [b, v]] = [knots[k - 1], knots[k]];
    if (t <= b) return u + ((v - u) * (t - a)) / (b - a);
  }
  return knots.at(-1)[1];
}
const knots = (lo, hi) => PROFILE.map(([h]) => h).filter((h) => h >= lo && h <= hi);
function plan(inset, y) {
  const hw = W / 2 - inset,
    zc = CAB - inset,
    za = ART + inset;
  const rx = Math.max(RCX - inset, 0.02),
    rz = Math.max(RCZ - inset, 0.02),
    ra = Math.max(RA - inset, 0.01);
  const lean = along(PROFILE, y);
  const out = [];
  const arc = (cx, cz, r, s, a0) => {
    for (let i = 0; i <= N; i++) {
      const a = a0 + (i * Math.PI) / (2 * N);
      out.push([cx + r * Math.cos(a), cz + s * Math.sin(a)]);
    }
  };
  arc(hw - rx, zc - rz, rx, rz, 0);
  arc(-hw + rx, zc - rz, rx, rz, Math.PI / 2);
  arc(-hw + ra, za + ra, ra, ra, Math.PI);
  arc(hw - ra, za + ra, ra, ra, Math.PI * 1.5);
  return out.map(([x, z]) => [x, z > zc - rz ? z - (lean * (z - zc + rz)) / rz : z]);
}
// Cab surface z at (x, y), interpolated along the plan outline, so the sign, lamps, wipers and
// desk follow the raked, rounded face instead of a fixed plane.
function face(x, y, inset = 0) {
  const outline = plan(inset, y);
  const p = CAB_END.map((i) => outline[i]);
  for (let k = 1; k < p.length; k++) {
    const [xa, za] = p[k - 1],
      [xb, zb] = p[k];
    if (x <= xa && x >= xb) return xa - xb < 1e-9 ? za : za + ((zb - za) * (xa - x)) / (xa - xb);
  }
  return p[0][1];
}
// Point `proud` of the cab face at (x, y), along the surface normal.
function onFace(x, y, proud = 0) {
  const d = 0.02;
  const n = new T.Vector3(
    -(face(x + d, y) - face(x - d, y)) / (2 * d),
    -(face(x, y + d) - face(x, y - d)) / (2 * d),
    1,
  ).normalize();
  return new T.Vector3(x, y, face(x, y)).addScaledVector(n, proud).toArray();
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
// Bands between plan outlines over the listed outline points, through `rows` of [height, inset].
function wrap(indices, rows, out = []) {
  return quads(
    rows.map(([y, inset]) => {
      const outline = plan(inset, y);
      return indices.map((i) => [outline[i][0], y, outline[i][1]]);
    }),
    out,
  );
}
const skin = (indices, lo, hi, inset = 0, out = []) =>
  wrap(
    indices,
    knots(lo, hi).map((y) => [y, inset]),
    out,
  );
// Raised patch on the cab face from x0 to x1 between the edges lo(t) and hi(t), t running 0 to 1
// from x0; its edges sink into the skin, so it stays closed.
function facePatch(x0, x1, lo, hi, proud, n = 6) {
  const rows = [0, 1, 2, 3].map((r) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n,
        y = [lo(t), lo(t) + 0.012, hi(t) - 0.012, hi(t)][r];
      const flush = r % 3 === 0 || k % n === 0;
      return onFace(x0 + (x1 - x0) * t, y, flush ? -0.006 : proud);
    }),
  );
  return quads(rows);
}
// Triangles face away from the section's long axis (or from `centre`), so shells render from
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
    o.sub(centre ?? new T.Vector3(0, 2, Math.max(ART + 1.6, Math.min(CAB - 1.8, o.z))));
    for (const v of n.dot(o) < 0 !== inward ? [a, c, b] : [a, b, c]) p.push(v.x, v.y, v.z);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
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
// Rounded opening between z0 and z1; `rake` leans the forward (z1) edge back with height.
function opening(z0, z1, y0, y1, r = 0.12, rake = 0) {
  const fore = (y) => z1 - rake * (y - y0),
    k = r * 0.3;
  return [
    [z0 + r, y0],
    [fore(y0) - r, y0],
    [fore(y0) - k, y0 + k],
    [fore(y0 + r), y0 + r],
    [fore(y1 - r), y1 - r],
    [fore(y1) - k, y1 - k],
    [fore(y1) - r, y1],
    [z0 + r, y1],
    [z0 + k, y1 - k],
    [z0, y1 - r],
    [z0, y0 + r],
    [z0 + k, y0 + k],
  ];
}

// Side walls between the corner radii, split by the doors: a livery skirt that climbs to the nose
// ahead of the leading door, and the body panel over it with one long window band per bay.
function sideWalls(p, side) {
  const x = (side * W) / 2,
    z0 = ART + RA,
    z1 = CAB - RCZ;
  const spans = [
    [z0, DOORS[0][0]],
    [DOORS[0][1], DOORS[1][0]],
    [DOORS[1][1], z1],
  ];
  for (const [a, b] of spans) {
    const cab = b === z1;
    // Skirt line: level along the saloon, rising to the nose belt beside the cab.
    const line = cab
      ? [
          [b, NOSE_BELT],
          [b - 0.75, NOSE_BELT - 0.02],
          [b - 1.45, BELT],
          [a, BELT],
        ]
      : [
          [b, BELT],
          [a, BELT],
        ];
    p.add(livery, slab(side, x, 0.04, [[a, SKIRT], [b, SKIRT], ...line]));
    const windows = cab
      ? [
          [a + 0.12, BULKHEAD - 0.12],
          [BULKHEAD + 0.1, z1 - 0.06, 0.09],
        ]
      : [[a + 0.12, b - 0.12]];
    p.add(
      paint,
      slab(
        side,
        x,
        0.04,
        [...line.toReversed(), [b, HEAD + 0.08], [a, HEAD + 0.08]],
        windows.map(([w0, w1, rake]) => opening(w0, w1, SILL, HEAD, 0.12, rake)),
      ),
    );
    for (const [w0, w1, rake] of windows) {
      p.add(
        rake ? glass : doorGlass,
        slab(side, x - side * 0.022, 0.01, rect(w0 - 0.04, w1 + 0.04, SILL - 0.03, HEAD + 0.03)),
      );
      // Slim dark joints divide the band into panes, with the tip-in light's rail over some.
      const n = rake ? 1 : Math.max(1, Math.round((w1 - w0) / 1.5));
      for (let k = 1; k < n; k++) {
        const z = w0 + ((w1 - w0) * k) / n;
        p.add(trim, sheet(side, x - side * 0.018, rect(z - 0.03, z + 0.03, SILL, HEAD)));
      }
      if (!rake)
        p.add(
          trim,
          sheet(side, x - side * 0.019, rect(w0, w0 + (w1 - w0) / n, HEAD - 0.31, HEAD - 0.28)),
        );
    }
  }
  // Cantrail over the doors, closing the wall up to the roof band.
  for (const [d0, d1] of DOORS) {
    p.add(paint, slab(side, x, 0.04, rect(d0, d1, HEAD + 0.03, HEAD + 0.08)));
    p.add(livery, slab(side, x, 0.04, rect(d0, d1, SKIRT, FLOOR - 0.03)));
    doorway(p, side, x, d0, d1);
  }
  // Truck shrouds hang below the skirt line; joints and vents of the skirt panels.
  const truck = TRUCKS[0];
  p.add(
    livery,
    slab(side, x + side * 0.012, 0.05, [
      [truck - 1.62, 0.5],
      [truck - 1.42, 0.29],
      [truck + 1.42, 0.29],
      [truck + 1.62, 0.5],
      [truck + 1.62, 0.8],
      [truck + 1.52, 0.86],
      [truck - 1.52, 0.86],
      [truck - 1.62, 0.8],
    ]),
  );
  for (const z of [truck - 0.6, truck + 0.6])
    for (let i = 0; i < 3; i++)
      p.box(trim, [0.012, 0.025, 0.62], [x + side * 0.012, 0.6 + i * 0.07, z]);
  for (const z of [1.7, 5.0, 6.4])
    p.add(trim, sheet(side, x + side * 0.003, rect(z - 0.006, z + 0.006, SKIRT, BELT - 0.03)));
  for (const z of [1.2, 5.7]) p.box(trim, [0.012, 0.2, 0.7], [x + side * 0.002, 0.68, z]);
  // Amber side repeaters and the seam between the skirt and the body panel.
  p.box(marker, [0.02, 0.06, 0.14], [x + side * 0.006, 1.34, z1 - 0.18]);
}

// Sliding plug doors: two painted leaves with tall rounded windows in a dark frame, closing on a
// rubber seam, over a step plate.
function doorway(p, side, x, d0, d1) {
  const mid = (d0 + d1) / 2,
    y0 = FLOOR - 0.01,
    y1 = HEAD + 0.03,
    leaf = x - side * 0.014;
  for (const [a, b] of [
    [d0 + 0.045, mid - 0.018],
    [mid + 0.018, d1 - 0.045],
  ]) {
    const pane = opening(a + 0.09, b - 0.09, 1.2, HEAD - 0.08, 0.09);
    p.add(paint, slab(side, leaf, 0.03, rect(a, b, y0, y1 - 0.02), [pane]));
    p.add(
      doorGlass,
      slab(side, leaf - side * 0.01, 0.01, rect(a + 0.05, b - 0.05, 1.16, HEAD - 0.04)),
    );
  }
  p.add(
    trim,
    sheet(side, x - side * 0.026, rect(d0 - 0.01, d1 + 0.01, y0 - 0.03, y1 + 0.01), [
      rect(d0 + 0.045, mid - 0.018, y0, y1 - 0.02),
      rect(mid + 0.018, d1 - 0.045, y0, y1 - 0.02),
    ]),
  );
  p.box(trim, [0.06, 0.035, d1 - d0], [x + side * 0.008, FLOOR - 0.02, mid]);
  p.box(marker, [0.02, 0.06, 0.05], [leaf, 1.98, mid - 0.06]);
}

// One body section, drawn as the front one: rounded cab end, side walls and radiused roof.
function section(p, lens) {
  // Livery nose below the belt, dark apron tucked under it, body colour over it with the posts
  // either side of the windscreen and the brow above.
  p.add(livery, surface(skin(CAB_END, 0.48, NOSE_BELT)));
  p.add(trim, surface(skin(CAB_END, 0.32, 0.48, 0.03)));
  const shell = skin(CAB_END, NOSE_BELT, SCREEN);
  for (const k of [0, 2 * N]) skin([k, k + 1], SCREEN, SCREEN_HEAD, 0, shell);
  skin(CAB_END, SCREEN_HEAD, EDGE, 0, shell);
  wrap(
    AFT,
    [
      [HEAD + 0.08, 0],
      [EDGE, 0],
    ],
    shell,
  );
  // Roof edge: a quarter ellipse from the wall into the flat deck.
  wrap(
    ALL,
    [0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 6;
      return [EDGE + (CROWN - EDGE) * Math.sin(a), 0.3 * (1 - Math.cos(a))];
    }),
    shell,
  );
  const deck = plan(0.3, CROWN);
  for (const tri of T.ShapeUtils.triangulateShape(
    deck.map(([x, z]) => new T.Vector2(x, z)),
    [],
  ))
    shell.push(tri.map((i) => [deck[i][0], CROWN, deck[i][1]]));
  p.add(paint, surface(shell));
  // Wraparound windscreen behind a dark mask at its sides, over a gasket and under a header.
  p.add(glass, surface(skin(range(2, 2 * N - 1), SCREEN, SCREEN_HEAD)));
  const mask = [];
  for (const k of [1, 2 * N - 1]) skin([k, k + 1], SCREEN, SCREEN_HEAD, -0.003, mask);
  wrap(
    range(1, 2 * N),
    [
      [1.67, -0.005],
      [SCREEN + 0.03, -0.005],
    ],
    mask,
  );
  wrap(
    range(1, 2 * N),
    [
      [SCREEN_HEAD - 0.03, -0.005],
      [SCREEN_HEAD + 0.02, -0.005],
    ],
    mask,
  );
  p.add(trim, surface(mask));
  p.add(
    signPanel,
    surface(
      wrap(
        range(1, 2 * N),
        SIGN.map((y) => [y, 0.03]),
      ),
    ),
  );
  // Lamp clusters under the corners of the screen, swept up and round to the side: a dark
  // housing with the headlamp inboard, the amber indicator and the red lamp outboard.
  const ramp = (a, b) => (t) => a + (b - a) * t;
  for (const side of [-1, 1]) {
    const patch = (x0, x1, lo, hi, proud, n) =>
      surface(facePatch(side * x0, side * x1, ramp(...lo), ramp(...hi), proud, n));
    p.add(trim, patch(0.42, 1.185, [1.36, 1.305], [1.47, 1.62], 0.014, 8));
    p.add(lamp, patch(0.52, 0.86, [1.375, 1.35], [1.465, 1.53], 0.026, 5));
    p.add(marker, patch(0.88, 0.98, [1.355, 1.348], [1.52, 1.54], 0.026, 4));
    lens.add(tail, patch(1.0, 1.15, [1.35, 1.335], [1.55, 1.585], 0.026, 4));
    // High marker lamps behind the glass beside the destination.
    const at = onFace(side * 0.98, 3.16, -0.024);
    lens.add(tail, new T.BoxGeometry(0.1, 0.09, 0.02).rotateY(side * 0.5).translate(...at));
  }
  // Anticlimber ribs across the nose, coupler in its pocket, single long wiper.
  for (const y of [0.56, 0.63, 0.7])
    p.add(
      trim,
      surface(
        wrap(range(4, 2 * N - 3), [
          [y, -0.002],
          [y + 0.012, -0.035],
          [y + 0.034, -0.035],
          [y + 0.046, -0.002],
        ]),
      ),
    );
  p.box(trim, [0.56, 0.2, 0.3], [0, 0.4, 13.16]);
  p.box(rim, [0.3, 0.17, 0.16], [0, 0.4, 13.36]);
  p.box(trim, [0.13, 0.1, 0.02], [0.06, 0.4, 13.445]);
  p.rod(trim, onFace(0.02, 1.66, 0.03), onFace(0.3, 2.42, 0.035), 0.016, 5);
  p.rod(trim, onFace(0.16, 1.86, 0.02), onFace(0.46, 2.96, 0.02), 0.012, 4);
  for (const side of [-1, 1]) sideWalls(p, side);
  // End frame at the articulation, with an open gangway through it.
  const xy = (points) => points.map(([x, y]) => new T.Vector2(x, y));
  const frame = new T.Shape(
    xy([
      [-W / 2, 0.62],
      [W / 2, 0.62],
      [W / 2, EDGE],
      [-W / 2, EDGE],
    ]),
  );
  frame.holes.push(new T.Path(xy(opening(-0.66, 0.66, FLOOR, 2.95, 0.12))));
  p.add(paint, new T.ShapeGeometry(frame).rotateY(Math.PI).translate(0, 0, ART + 0.01));
  p.add(lining, new T.ShapeGeometry(frame).translate(0, 0, ART + 0.03));
  roofLine(p);
  // Underframe between the skirts, with equipment cases ahead of and behind the truck.
  p.box(trim, [W - 0.12, 0.1, 11.7], [0, FLOOR - 0.05, ART + 5.9]);
  for (const [z0, z1] of [
    [1.7, 7.2],
    [11.3, 12.3],
  ])
    p.box(trim, [2.1, 0.45, z1 - z0], [0, 0.66, (z0 + z1) / 2]);
}

// Roof unit lofted through rings of [half width, rear z, front z, height], corners rounded.
function pod(rings) {
  const loop = ([hw, z0, z1, y]) => {
    const r = 0.2,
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
  const grid = rings.map(loop),
    top = grid.at(-1),
    out = quads(grid);
  for (let i = 1; i < top.length - 2; i++) out.push([top[0], top[i], top[i + 1]]);
  return surface(out, new T.Vector3(0, rings[0][3] - 0.5, (rings[0][1] + rings[0][2]) / 2));
}
// Low screens along both roof edges hide the equipment between them; the air conditioner stands
// behind the brow with its condenser fans.
function roofLine(p) {
  const top = CROWN + 0.25;
  for (const side of [-1, 1])
    p.add(
      livery,
      slab(side, side * 1.09, 0.05, [
        [0.75, CROWN - 0.06],
        [9.25, CROWN - 0.06],
        [8.85, top],
        [0.95, top],
      ]),
    );
  p.add(
    paint,
    pod([
      [0.98, 9.05, 12.1, CROWN - 0.02],
      [0.95, 9.1, 11.75, CROWN + 0.18],
      [0.82, 9.2, 11.45, CROWN + 0.3],
    ]),
  );
  for (const z of [9.75, 10.5]) {
    p.add(trim, new T.CylinderGeometry(0.26, 0.26, 0.014, 14).translate(0, CROWN + 0.301, z));
    p.add(rim, new T.CylinderGeometry(0.07, 0.07, 0.016, 8).translate(0, CROWN + 0.303, z));
  }
  for (const side of [-1, 1]) p.box(trim, [0.02, 0.08, 1.4], [side * 0.968, CROWN + 0.09, 10.4]);
  // Roof headlamp on the brow.
  p.box(trim, [0.26, 0.09, 0.16], [0, CROWN + 0.03, 12.42]);
  p.box(lamp, [0.2, 0.06, 0.02], [0, CROWN + 0.035, 12.505]);
}

function bogie(parent, name, z, motor) {
  const g = new T.Group();
  g.name = name;
  g.position.set(0, 0, z);
  parent.add(g);
  const p = bins();
  // Transom between two side frames outboard of the wheels, axle boxes and springs.
  p.box(trim, [1.5, 0.2, 0.45], [0, 0.56, 0]);
  for (const x of [-0.86, 0.86]) {
    p.add(
      trim,
      slab(1, x + 0.07, 0.14, [
        [-1.25, 0.4],
        [1.25, 0.4],
        [1.25, 0.56],
        [0.5, 0.74],
        [-0.5, 0.74],
        [-1.25, 0.56],
      ]),
    );
    for (const dz of [-0.9, 0.9]) {
      p.box(rim, [0.18, 0.22, 0.3], [x, 0.36, dz]);
      p.box(rim, [0.12, 0.16, 0.16], [x, 0.62, dz]);
    }
  }
  if (motor) for (const dz of [-0.45, 0.45]) p.box(trim, [0.8, 0.34, 0.42], [0, 0.4, dz]);
  else p.box(trim, [1.7, 0.16, 0.9], [0, 0.72, 0]);
  for (const dz of [-0.9, 0.9]) p.rod(trim, [-0.8, 0.34, dz], [0.8, 0.34, dz], 0.06);
  p.emit(g);
  for (const dz of [-0.9, 0.9])
    for (const x of [-0.72, 0.72]) {
      const pivot = new T.Group();
      pivot.name = `${name}-wheel-${dz < 0 ? 'rear' : 'front'}-${x < 0 ? 'right' : 'left'}`;
      pivot.position.set(x, 0.34, dz);
      g.add(pivot);
      const spin = new T.Group();
      spin.name = `${pivot.name}-spin`;
      pivot.add(spin);
      // Tread, dished face with its hub, and the flange on the inner side.
      const out = Math.sign(x);
      const profile = [
        [0, 0.05],
        [0.1, 0.05],
        [0.12, 0.02],
        [0.27, 0.03],
        [0.29, 0.07],
        [0.34, 0.07],
        [0.34, -0.055],
        [0.365, -0.06],
        [0.36, -0.08],
      ];
      mesh(
        spin,
        'rail-wheel-tread',
        rim,
        mergeVertices(
          new T.LatheGeometry(
            profile.map(([r, a]) => new T.Vector2(r, -out * a))[out > 0 ? 'slice' : 'toReversed'](),
            16,
          )
            .rotateZ(Math.PI / 2)
            .deleteAttribute('uv'),
        ),
      );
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
// One-sided flat lettering of cap height `height`, centred on the origin and facing +Z.
function lettering(text, height) {
  const g = new T.ShapeGeometry(textShapes(text, { height }).shapes, height < 0.1 ? 1 : 2);
  g.deleteAttribute('uv');
  return g;
}

const DECK = FLOOR + 0.05,
  CEILING = 3.24,
  INSIDE = W / 2 - 0.05;

// Saloon of one section: seats in facing bays, draught screens and poles at the doors, ceiling
// with its light strips and the next-stop display on the cab wall.
function saloon(d) {
  const add = (material, geometry) => d.add(geometry, material);
  const fore = BULKHEAD - 0.02,
    aft = ART + 0.03;
  d.box([2 * INSIDE, 0.02, fore - aft], [0, DECK - 0.01, (fore + aft) / 2], flooring);
  d.box([1.3, 0.02, aft], [0, DECK - 0.012, aft / 2], flooring);
  for (const [d0, d1] of DOORS)
    for (const side of [-1, 1])
      d.box(
        [0.1, 0.012, d1 - d0 - 0.1],
        [side * (INSIDE - 0.06), DECK + 0.002, (d0 + d1) / 2],
        d.amber,
      );
  // A double seat facing +Z on a cantilever: one shell, two cushions and two back pads, and a
  // steel handle over the aisle side.
  const seat = (x, z, yaw, handle = true) => {
    const wall = yaw === Math.PI ? -Math.sign(x) : Math.sign(x),
      put = (material, g) => add(material, g.rotateY(yaw).translate(x, DECK, z));
    const side = new T.Shape(
      [
        [-0.2, 0.36],
        [0.2, 0.39],
        [0.22, 0.45],
        [-0.16, 0.43],
        [-0.27, 0.94],
        [-0.33, 0.93],
      ].map(([u, y]) => new T.Vector2(-u, y)),
    );
    put(
      seatShell,
      new T.ExtrudeGeometry(side, { depth: 0.86, bevelEnabled: false })
        .rotateY(Math.PI / 2)
        .translate(-0.43, 0, 0),
    );
    put(seatShell, new T.BoxGeometry(0.4, 0.1, 0.26).translate(wall * 0.23, 0.32, 0));
    for (const u of [-0.215, 0.215]) {
      put(seatPad, new T.BoxGeometry(0.38, 0.03, 0.34).rotateX(-0.052).translate(u, 0.455, 0.02));
      put(seatPad, new T.BoxGeometry(0.37, 0.4, 0.03).rotateX(-0.212).translate(u, 0.7, -0.205));
    }
    if (!handle) return;
    const { positions, indices } = joinedPath(
      [
        [0.02, 0.88],
        [0.05, 1.03],
        [0.38, 1.03],
        [0.41, 0.88],
      ].map(([u, y]) => [-wall * u, y, -0.3]),
      0.014,
      4,
    );
    const grip = new T.BufferGeometry();
    grip.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    grip.setIndex(indices);
    put(steel, grip.toNonIndexed());
  };
  for (const side of [-1, 1]) {
    const x = side * (INSIDE - 0.44);
    for (const z of [1.15, 2.0]) seat(x, z, 0);
    // Two bays of facing seats, back to back between the doors.
    for (const [z, yaw] of [
      [4.72, 0],
      [6.13, Math.PI],
      [6.87, 0],
      [8.28, Math.PI],
    ])
      seat(x, z, yaw);
    // Folding seats along the wall behind the cab.
    seat(side * (INSIDE - 0.35), 10.78, (-side * Math.PI) / 2, false);
    // Draught screens beside the doors: a steel post and a glass pane.
    for (const z of [
      DOORS[0][0] - 0.1,
      DOORS[0][1] + 0.06,
      DOORS[1][0] - 0.06,
      DOORS[1][1] + 0.1,
    ]) {
      d.rod(
        [side * (INSIDE - 0.8), DECK, z],
        [side * (INSIDE - 0.8), CEILING - 0.03, z],
        0.017,
        steel,
      );
      d.box([0.76, 0.75, 0.012], [side * (INSIDE - 0.41), DECK + 0.62, z], seatShell);
    }
    d.rod([side * 0.44, 2.95, 0.9], [side * 0.44, 2.95, 11.2], 0.015, steel);
    for (const z of [1.6, 3.2, 5.4, 6.5, 7.6, 9.4])
      d.box([0.025, 0.2, 0.08], [side * 0.44, 2.85, z], d.dark);
  }
  // Lining where the livery climbs beside the cab.
  for (const side of [-1, 1])
    add(
      lining,
      sheet(-side, side * (W / 2 - 0.045), rect(DOORS[1][1], CAB - RCZ, DECK, NOSE_BELT + 0.02)),
    );
  // Ceiling: a flat centre, a light strip each side and coves down to the window heads.
  const strip = (x0, y0, x1, y1, material) => {
    const at = (x, y) => [
      [x, y, ART + 0.03],
      [x, y, BULKHEAD - 0.02],
    ];
    add(material, surface(quads([at(x0, y0), at(x1, y1)]), undefined, true));
  };
  strip(-0.55, CEILING, 0.55, CEILING, lining);
  for (const side of [-1, 1]) {
    strip(side * 0.55, CEILING, side * 0.74, CEILING - 0.03, glow);
    strip(side * 0.74, CEILING - 0.03, side * (W / 2 - 0.02), HEAD + 0.04, lining);
  }
  // Cab wall with its door, and the next-stop display over it.
  const wall = [
    [-INSIDE - 0.03, FLOOR],
    [INSIDE + 0.03, FLOOR],
    [INSIDE + 0.03, HEAD + 0.05],
    [0.7, CEILING + 0.02],
    [-0.7, CEILING + 0.02],
    [-INSIDE - 0.03, HEAD + 0.05],
  ].map(([x, y]) => new T.Vector2(x, y));
  add(
    lining,
    new T.ShapeGeometry(new T.Shape(wall)).rotateY(Math.PI).translate(0, 0, BULKHEAD - 0.03),
  );
  d.box([0.74, 1.95, 0.02], [-0.35, DECK + 0.98, BULKHEAD - 0.036], seatShell);
  d.box([0.46, 0.7, 0.02], [-0.35, DECK + 1.45, BULKHEAD - 0.044], d.dark);
  d.box([0.03, 0.14, 0.04], [-0.04, DECK + 0.95, BULKHEAD - 0.06], d.metal);
  d.box([1.1, 0.17, 0.08], [0.1, CEILING - 0.13, BULKHEAD - 0.1], d.dark);
  d.add(lettering('NEXT STOP HARBOR', 0.07).rotateY(Math.PI), d.amber, [
    0.1,
    CEILING - 0.13,
    BULKHEAD - 0.144,
  ]);
}

const DRIVER = 0.55,
  PLATFORM = 1.26;
// Cab at the front of a section: a moulded desk that wraps the driver, following the nose. The
// driving end carries the full set of controls; the trailing cab only its desk and seat.
function cabin(d, full) {
  const cab = panelTools(d);
  // Raised floor filling the nose, and the wall lining beside it.
  const outline = plan(0.06, PLATFORM);
  const deck = [...CAB_END.map((i) => outline[i]), [-INSIDE, BULKHEAD], [INSIDE, BULKHEAD]].map(
    ([x, z]) => new T.Vector2(x, -z),
  );
  d.add(new T.ShapeGeometry(new T.Shape(deck)).rotateX(-Math.PI / 2), flooring, [0, PLATFORM, 0]);
  for (const k of [0, 2 * N - 2])
    d.add(
      surface(
        wrap(range(k, k + 3), [
          [PLATFORM, 0.04],
          [SCREEN, 0.04],
        ]),
        undefined,
        true,
      ),
      lining,
    );
  // Dark wall behind the driver, so the windscreen reads dark from outside.
  d.box([2.5, CEILING - PLATFORM, 0.03], [0, (CEILING + PLATFORM) / 2, BULKHEAD], d.dark);
  // Desk: kick panel sloping in to the knees, a rolled edge and a top falling to the screen.
  const xs = [-1.16, -0.9, -0.5, -0.1, 0.3, 0.7, 0.98, 1.16];
  const row = (y, z) => xs.map((x) => [x, y, Math.min(z, face(x, y) - 0.07)]);
  d.add(
    surface(
      quads([
        row(PLATFORM, 13.02),
        row(1.74, 12.8),
        row(1.84, 12.74),
        row(1.9, 12.77),
        row(1.91, 12.86),
        row(1.73, 14),
        row(1.5, 14),
      ]),
      new T.Vector3(0, 1.5, 13.2),
    ),
    desk,
  );
  // Side consoles beside the seat, joined to the desk.
  const console = (x0, x1, z0, z1) => {
    d.box(
      [x1 - x0, 1.85 - PLATFORM, z1 - z0],
      [(x0 + x1) / 2, (1.85 + PLATFORM) / 2, (z1 + z0) / 2],
      desk,
    );
    d.box([x1 - x0 - 0.03, 0.012, z1 - z0 - 0.05], [(x0 + x1) / 2, 1.856, (z1 + z0) / 2], d.dark);
  };
  console(0.94, 1.17, 11.95, 12.62);
  console(0.02, 0.24, 12.08, 12.78);
  // Driver's seat: pedestal, bolstered cushion and back, headrest, armrest.
  const sz = 12.05;
  d.add(new T.CylinderGeometry(0.09, 0.16, 0.34, 10), d.dark, [DRIVER, PLATFORM + 0.17, sz]);
  d.add(padGeometry([0.5, 0.48, 0.12], 0.08, 0.03), d.dark, [DRIVER, 1.68, sz]).rotation.x =
    -Math.PI / 2 - 0.05;
  const back = new T.Group();
  back.position.set(DRIVER, 1.72, sz - 0.25);
  back.rotation.x = -0.12;
  d.root.add(back);
  d.add(padGeometry([0.47, 0.66, 0.11], 0.09, 0.03), d.dark, [0, 0.34, 0], back);
  if (!full) return;
  d.add(padGeometry([0.34, 0.42, 0.03], 0.05, 0.01), seatPad, [0, 0.34, 0.055], back);
  d.add(padGeometry([0.27, 0.16, 0.09], 0.05, 0.025), d.dark, [0, 0.77, 0.01], back);
  d.box([0.05, 0.04, 0.3], [DRIVER + 0.29, 1.93, sz - 0.02], d.dark);

  // Desk panels, each tipped to the driver: speed and traction on the main screen ahead, the
  // vehicle monitor to its right, the annunciators and radio to its left.
  placed(d, [DRIVER, 1.985, 12.9], 0, 0.62, () => {
    d.add(padGeometry([0.36, 0.25, 0.07], 0.03, 0.012), d.dark, [0, 0, 0.04]);
    cab.display(0, 0.018, 0, 0.29, 0.17, 'driver');
    cab.buttons(0, -0.092, 0, 7, 0.036);
  });
  // The monitor stands nearly upright on the centre line, where hosts lay their live map.
  d.box([0.12, 0.14, 0.05], [0.05, 1.89, 13.02], d.dark);
  placed(d, [0.05, 2.03, 12.95], 0, 0.28, () => {
    d.add(padGeometry([0.36, 0.25, 0.07], 0.03, 0.012), d.dark, [0, 0, 0.04]);
    cab.display(0, 0.018, 0, 0.29, 0.17, 'route');
    cab.buttons(0, -0.092, 0, 7, 0.036);
  });
  placed(d, [0.94, 1.985, 12.8], 0.5, 0.66, () => {
    d.add(padGeometry([0.32, 0.25, 0.07], 0.03, 0.012), desk, [0, 0, 0.04]);
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 6; k++)
        d.box(
          [0.026, 0.018, 0.006],
          [(k - 2.5) * 0.034, 0.07 - r * 0.027, 0],
          [d.red, d.amber, d.green, d.ivory][(k * 2 + r) % 4],
        );
    cab.gauge(-0.075, -0.045, 0.003, 0.043);
    cab.knob(0.03, -0.035, 0, 0.018);
    cab.knob(0.09, -0.035, 0, 0.018);
    cab.buttons(0.06, -0.082, 0, 3, 0.036);
  });
  // Emergency push button on its yellow plate, between the screens.
  placed(d, [0.345, 1.95, 12.8], -0.2, 0.62, () => {
    d.box([0.07, 0.07, 0.008], [0, 0, 0], d.amber);
    d.add(
      new T.CylinderGeometry(0.024, 0.02, 0.026, 12).rotateX(Math.PI / 2),
      d.red,
      [0, 0, -0.016],
    );
  });
  // Door controls on the left console: two rows of lit push buttons and a selector.
  for (let r = 0; r < 4; r++)
    for (const c of [-1, 0, 1]) {
      d.box(
        [0.044, 0.018, 0.04],
        [1.06 + c * 0.058, 1.868, 12.32 + r * 0.056],
        [d.green, d.dark, d.red][c + 1],
      );
      if (!c) d.box([0.018, 0.003, 0.006], [1.06, 1.879, 12.32 + r * 0.056], d.ivory);
    }
  d.add(new T.CylinderGeometry(0.03, 0.034, 0.024, 12), d.metal, [1.06, 1.872, 12.2]);
  d.box([0.01, 0.02, 0.05], [1.06, 1.89, 12.2], d.dark);
  // Quadrant of the master controller: slotted plate with its notches, red at the emergency end.
  d.box([0.13, 0.012, 0.24], [0.14, 1.866, 12.42], d.metal);
  d.box([0.03, 0.006, 0.2], [0.155, 1.873, 12.42], d.dark);
  for (let i = -3; i <= 3; i++)
    d.box(
      [i ? 0.02 : 0.034, 0.003, 0.005],
      [0.105, 1.873, 12.42 + i * 0.028],
      i === -3 ? d.red : d.dark,
    );
  cab.knob(0.09, 1.95, 12.752, 0.016);
  // Rear-view camera monitors on the posts either side of the screen, turned to the driver.
  for (const [x, y, z, yaw] of [
    [1.06, 2.3, 12.62, 0.72],
    [-0.62, 2.22, 12.98, -0.85],
  ])
    placed(d, [x, y, z], yaw, 0.12, () => {
      d.add(padGeometry([0.23, 0.33, 0.045], 0.02, 0.01), d.dark, [0, 0, 0.026]);
      cab.display(0, 0, 0, 0.18, 0.27, 'camera');
      d.rod([0, -0.16, 0.03], [0, -0.36, 0.06], 0.014, d.dark);
    });
  // Handset on a coiled lead in its cradle, treadle foot switch, sun blind over the screen.
  d.box([0.06, 0.18, 0.05], [0.74, 1.72, 12.76], d.dark);
  d.path(
    [
      [0.74, 1.63, 12.74],
      [0.745, 1.5, 12.72],
      [0.79, 1.45, 12.73],
      [0.83, 1.52, 12.76],
      [0.83, 1.62, 12.8],
    ],
    0.006,
    d.dark,
  );
  d.box([0.34, 0.03, 0.26], [DRIVER, PLATFORM + 0.06, 12.72], d.dark).rotation.x = -0.3;
  d.rod(
    [1.0, SIGN[0] - 0.03, face(1.0, 2.98) - 0.09],
    [0.12, SIGN[0] - 0.03, face(0.3, 2.98) - 0.12],
    0.022,
    d.dark,
  );
  // Cabinet and second-man shelf on the right of the cab.
  d.box([0.62, 1.86 - PLATFORM, 0.42], [-0.88, (1.86 + PLATFORM) / 2, 11.72], desk);
  for (const y of [1.45, 1.66]) d.box([0.5, 0.012, 0.01], [-0.88, y, 11.935], d.dark);
  // Cab ceiling, from the wall to the destination box.
  d.add(
    surface(
      quads([
        [-1.2, -0.6, 0, 0.6, 1.2].map((x) => [x, CEILING, BULKHEAD]),
        [-1.2, -0.6, 0, 0.6, 1.2].map((x) => [x, CEILING, 12.3]),
        [-1.2, -0.6, 0, 0.6, 1.2].map((x) => [x, SIGN[0] - 0.01, face(x, SIGN[0]) - 0.05]),
      ]),
      undefined,
      true,
    ),
    lining,
  );
}

function pantograph(body) {
  // Single-arm pantograph on insulators over the front section's equipment well.
  const g = new T.Group();
  g.name = 'pantograph';
  g.position.set(0, CROWN + 0.04, L / 4 - 0.5);
  body.add(g);
  const p = bins();
  for (const x of [-0.42, 0.42]) {
    p.box(trim, [0.07, 0.06, 1.5], [x, 0.13, 0]);
    for (const z of [-0.6, 0.6])
      p.add(rim, new T.CylinderGeometry(0.05, 0.065, 0.14, 8).translate(x, 0.04, z));
  }
  for (const z of [-0.6, 0.6]) p.box(trim, [0.9, 0.06, 0.08], [0, 0.13, z]);
  // Lower arm and its thrust rod, knee, upper frame that narrows to the knee, head with two
  // contact strips and down-turned horns.
  p.rod(trim, [0, 0.18, -0.52], [0, 0.58, 0.66], 0.045, 8);
  p.rod(rim, [0.1, 0.16, -0.36], [0.06, 0.5, 0.62], 0.014);
  p.rod(rim, [-0.13, 0.59, 0.66], [0.13, 0.59, 0.66], 0.03, 8);
  for (const x of [-1, 1]) p.rod(rim, [x * 0.1, 0.59, 0.66], [x * 0.34, 0.97, -0.25], 0.018);
  p.rod(rim, [-0.36, 0.97, -0.25], [0.36, 0.97, -0.25], 0.016);
  for (const z of [-0.41, -0.09]) {
    p.box(rim, [1.24, 0.03, 0.05], [0, 1.025, z]);
    for (const x of [-1, 1]) p.rod(rim, [x * 0.62, 1.025, z], [x * 0.86, 0.92, z], 0.016);
  }
  for (const x of [-0.34, 0.34]) p.rod(rim, [x, 0.98, -0.41], [x, 0.98, -0.09], 0.014);
  p.emit(g);
}

function articulation(p) {
  // Pleated bellows between the end frames, all round the gangway, on a skirted turntable.
  const rings = Array.from({ length: 15 }, (_, i) => {
    const fold = i % 2 ? 0 : 0.075,
      hw = 1.25 - fold,
      y0 = 0.72 + fold / 2,
      y1 = 3.5 - fold,
      c = 0.16,
      z = -ART + (i * 2 * ART) / 14;
    const loop = [
      [hw, y0],
      [hw, y1 - c],
      [hw - c, y1],
      [-hw + c, y1],
      [-hw, y1 - c],
      [-hw, y0],
    ];
    return [...loop, loop[0]].map(([x, y]) => [x, y, z]);
  });
  const g = surface(quads(rings), new T.Vector3(0, 2.1, 0));
  p.add(pleats, g);
  p.box(trim, [1.36, 0.06, 1.1], [0, FLOOR + 0.015, 0]);
  p.box(trim, [2.3, 0.22, 0.86], [0, 0.66, 0]);
}

function lightRail() {
  const g = new T.Group();
  g.name = 'light-rail-car';
  const body = new T.Group();
  body.name = 'body';
  g.add(body);
  const p = bins();
  // Red lenses stay apart at each end, so the trailing pair lights as tail and brake lamps.
  for (const end of [1, -1]) {
    const lens = bins();
    section(end > 0 ? p : turned(p), end > 0 ? lens : turned(lens));
    lens.emit(body, { 'rail-lens-red': 'tail-lamp' });
  }
  articulation(p);
  // Roof equipment between the screens: converter and line cases on the front section, braking
  // resistors with their fins and a second converter on the rear, cable trunking along both.
  for (const [x, z, w, l, h] of [
    [0, 2.35, 1.5, 2.1, 0.24],
    [0, 4.25, 1.1, 0.9, 0.18],
    [0, -2.4, 1.5, 2.2, 0.24],
    [0, -7.7, 1.3, 1.3, 0.2],
  ]) {
    p.box(rim, [w, h, l], [x, CROWN + h / 2, z]);
    p.box(trim, [w - 0.2, 0.012, l - 0.3], [x, CROWN + h + 0.003, z]);
  }
  p.box(trim, [1.45, 0.22, 2.8], [0, CROWN + 0.11, -5.3]);
  for (let i = 0; i < 9; i++) p.box(rim, [1.36, 0.02, 0.05], [0, CROWN + 0.225, -6.5 + i * 0.3]);
  for (const side of [-1, 1])
    p.box(trim, [0.12, 0.08, 7.6], [side * 0.92, CROWN + 0.03, side * 4.8]);
  // Rear-view camera pods on arms from the cab sides, ahead of the cab windows. The leading
  // right-hand one can be knocked off, so it keeps nodes of its own.
  for (const end of [1, -1])
    for (const side of [-1, 1]) {
      const at = (x, y, z) => [end * side * x, y, end * z];
      const arm = rodGeometry(at(W / 2 - 0.02, 2.95, 12.28), at(W / 2 + 0.19, 2.88, 12.56), 0.03);
      const pod = padGeometry([0.1, 0.16, 0.26], 0.03, 0.015).translate(
        ...at(W / 2 + 0.21, 2.82, 12.6),
      );
      if (end > 0 && side < 0) {
        mesh(body, 'mirror-arm', trim, merge([bare(arm)]));
        mesh(body, 'mirror', trim, merge([bare(pod)]));
      } else {
        p.add(trim, arm);
        p.add(trim, pod);
      }
    }
  pantograph(body);
  for (const [name, z, motor] of [
    ['bogie-front', TRUCKS[0], true],
    ['bogie-middle', TRUCKS[1], false],
    ['bogie-rear', TRUCKS[2], true],
  ])
    bogie(g, name, z, motor);

  const d = detailKit(g);
  for (const end of [1, -1])
    placed(d, [0, 0, 0], end > 0 ? 0 : Math.PI, 0, () => {
      saloon(d);
      cabin(d, end > 0);
      // Destination lettering on the curved, leaning screen; the house name over the windows.
      const sign = lettering(ROUTE, 0.13),
        at = sign.getAttribute('position'),
        middle = (SIGN[0] + SIGN[1]) / 2;
      for (let i = 0; i < at.count; i++) {
        const y = middle + at.getY(i);
        at.setXYZ(i, at.getX(i), y, face(at.getX(i), y, 0.022));
      }
      d.add(sign, d.amber);
      for (const side of [-1, 1])
        d.add(lettering('BENDY', 0.2).rotateY((side * Math.PI) / 2), livery, [
          side * (W / 2 + 0.003),
          3.26,
          6.5,
        ]);
    });
  d.finish();
  p.emit(body, {
    'rail-livery-body': 'body-shell',
    'rail-livery-stripe': 'stripe',
    'trim-charcoal': 'fittings',
    'wheel-rim': 'bright-fittings',
    'door-glass': 'side-glass',
    'vehicle-glass': 'windscreen',
    'lamp-lens': 'headlamp',
    'marker-lens': 'marker-lamp',
    'destination-sign': 'destination-sign',
    'articulation-bellows': 'articulation',
    'tram-lining': 'end-frame-lining',
  });
  // Master controller: a cranked lever with a T-grip, turned fore and aft by the throttle.
  const lever = new T.Group();
  lever.name = 'traction-lever';
  lever.position.set(0.155, 1.86, 12.42);
  g.add(lever);
  const c = detailKit(lever, 'cab-control');
  c.rod([0, 0, 0], [0, 0.13, 0], 0.013);
  c.add(new T.CylinderGeometry(0.022, 0.022, 0.11, 10).rotateZ(Math.PI / 2), c.dark, [0, 0.145, 0]);
  c.box([0.03, 0.01, 0.02], [0, 0.17, 0], c.red);
  c.finish();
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
  await new GLTFExporter().parseAsync(lightRail(), { binary: true, onlyVisible: false }),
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
console.log(`light-rail-car: ${bytes.length} bytes, ${generatedHash}`);
