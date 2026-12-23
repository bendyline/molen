/**
 * Snow vehicles built with fleet-geometry's cycle tools: a pair of alpine skis with poles, a
 * snowboard and a trail snowmobile. Each entry has the frame cycleGeometry() reads (the rider's
 * contacts and the pivot the hands turn about) and a builder handed the tools of fleetModel's
 * cycle branch. They ride on runners, not wheels: the vehicle solver's `runners` slides them on
 * the weather's lying snow. Dimensions follow common machines of each class; no maker's styling,
 * name or emblem is copied.
 */
import * as T from 'three';
import { smoothSurface } from './surface-normals.mjs';
import { detailKit } from './vehicle-detail.mjs';
import { panelTools } from './vehicle-interiors.mjs';

/**
 * A thin panel from a grid of points (rows of equal length): the outer skin, the inner skin
 * `thickness` behind it, and an edge wherever the grid ends or `skip(row, column)` leaves a cell
 * open. `inside` is a point on the panel's inner side; without a thickness only the outer skin is
 * drawn. Folds sharper than `crease` degrees stay hard. `k` holds fleet-geometry's cycle tools.
 */
export function sheet(
  k,
  parent,
  rows,
  m,
  name,
  { thickness = 0, inside, crease = 25, skip = () => false } = {},
) {
  const columns = rows[0].length;
  const points = rows.flat().map((p) => new T.Vector3(...p));
  const same = (a, b) => points[a].distanceToSquared(points[b]) < 1e-10;
  const faces = [];
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < columns - 1; i++) {
      if (skip(j, i)) continue;
      const a = j * columns + i;
      for (const face of [
        [a, a + 1, a + columns + 1],
        [a, a + columns + 1, a + columns],
      ])
        if (!same(face[0], face[1]) && !same(face[1], face[2]) && !same(face[2], face[0]))
          faces.push(face);
    }
  const ab = new T.Vector3(),
    ac = new T.Vector3();
  const across = ([a, b, c]) =>
    ab.subVectors(points[b], points[a]).cross(ac.subVectors(points[c], points[a])).clone();
  if (inside) {
    const from = new T.Vector3(...inside);
    let out = 0;
    for (const face of faces) out += across(face).dot(ac.subVectors(points[face[0]], from));
    if (out < 0) for (const face of faces) face.reverse();
  }
  const key = (i) =>
    points[i]
      .toArray()
      .map((v) => Math.round(v * 1e5))
      .join(',');
  const normals = new Map();
  for (const face of faces) {
    const n = across(face);
    for (const i of face) normals.set(key(i), (normals.get(key(i)) ?? new T.Vector3()).add(n));
  }
  const back = points.map((p, i) => {
    const n = normals.get(key(i));
    return n ? p.clone().addScaledVector(n.clone().normalize(), -thickness) : p;
  });
  const positions = [];
  const triangle = (...corners) => {
    for (const p of corners) positions.push(p.x, p.y, p.z);
  };
  const edges = new Set(faces.flatMap((f) => f.map((a, i) => `${key(a)}|${key(f[(i + 1) % 3])}`)));
  for (const face of faces) {
    const [a, b, c] = face;
    triangle(points[a], points[b], points[c]);
    if (!thickness) continue;
    triangle(back[a], back[c], back[b]);
    for (let i = 0; i < 3; i++) {
      const from = face[i],
        to = face[(i + 1) % 3];
      if (edges.has(`${key(to)}|${key(from)}`)) continue;
      triangle(points[from], back[from], points[to]);
      triangle(points[to], back[from], back[to]);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  return k.mesh(parent, smoothSurface(geometry, crease), m, name);
}

/**
 * A closed body symmetrical about the middle with hard folds: stations [z, ...half-points [x, y]]
 * run from the lower edge up over the creases to the middle line or the top edge. Faces that meet
 * at less than `crease` degrees shade as one surface.
 */
export function foldedShell(k, parent, stations, m, name, crease = 20) {
  const shell = k.ringLoft(
    parent,
    stations.map(([z, ...half]) => [
      ...half.map(([x, y]) => [x, y, z]),
      ...half
        .filter(([x]) => x > 0)
        .reverse()
        .map(([x, y]) => [-x, y, z]),
    ]),
    m,
    name,
  );
  shell.geometry = smoothSurface(shell.geometry, crease);
  return shell;
}

/**
 * Plank sections [z, half-width, bottom, top, x] for a ski or a board: a sidecut between the
 * contact points (narrowest at the waist), a flat base, a core that is thickest underfoot, and
 * rounded ends that turn up. Stations crowd toward the ends, where the curves are.
 */
function plankSections({
  length,
  tip,
  tail,
  waist,
  shovel,
  heel,
  thick,
  core,
  tipRise,
  tailRise,
  waistAt = 0,
  x = 0,
  steps = 26,
}) {
  const half = length / 2;
  const front = half - tip;
  const back = -(half - tail);
  const sections = [];
  for (let i = 0; i <= steps; i++) {
    const z = -half * Math.cos((Math.PI * i) / steps);
    let w;
    let rise = 0;
    if (z > front) {
      const t = (z - front) / tip;
      w = shovel * Math.sqrt(Math.max(0, 1 - 0.93 * t * t));
      rise = tipRise * t * t;
    } else if (z < back) {
      const t = (back - z) / tail;
      w = heel * Math.sqrt(Math.max(0, 1 - 0.93 * t * t));
      rise = tailRise * t * t;
    } else if (z >= waistAt) {
      const t = (z - waistAt) / (front - waistAt);
      w = waist + (shovel - waist) * t * t;
    } else {
      const t = (waistAt - z) / (waistAt - back);
      w = waist + (heel - waist) * t * t;
    }
    const under = Math.max(0, 1 - Math.pow((z - waistAt) / (half * 0.55), 2));
    sections.push([z, Math.max(0.01, w), rise, rise + thick + (core - thick) * under, x]);
  }
  return sections;
}

/** A plank: the dark base and sidewalls, and a painted topsheet let into its upper face. */
function plank(k, parent, sections, name, topsheet) {
  k.shell(parent, sections, k.materials.dark, name, { e: 6, n: 12 });
  k.shell(
    parent,
    sections.map(([z, w, , t, x]) => [z, Math.max(0.008, w - 0.004), t - 0.0008, t + 0.0016, x]),
    topsheet,
    `${name}-topsheet`,
    { e: 6, n: 12 },
  );
}

/** The top of a plank at z, from its sections. */
function topAt(sections, z) {
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1];
    const b = sections[i];
    if (z <= b[0]) {
      const t = (z - a[0]) / (b[0] - a[0] || 1);
      return a[3] + (b[3] - a[3]) * t;
    }
  }
  return sections.at(-1)[3];
}

/**
 * An alpine binding on a ski at x, the boot's middle at z: a riser plate, the toe piece with its
 * wings, the anti-friction pad, the heel piece with its step-in lever, and the two brake arms
 * that drop beside the ski when the boot is out.
 */
function skiBinding(k, parent, x, z, top) {
  const { dark, metal, paint } = k.materials;
  k.box(parent, [0.066, 0.014, 0.6], [x, top + 0.005, z], dark, 'binding-plate');
  const y = top + 0.012;
  // Toe piece: a housing on a turntable, wings that hold the boot's toe lug.
  k.box(parent, [0.07, 0.034, 0.075], [x, y + 0.017, z + 0.215], paint, 'toe-piece');
  k.box(parent, [0.05, 0.02, 0.05], [x, y + 0.044, z + 0.225], dark);
  for (const side of [-1, 1])
    k.box(parent, [0.014, 0.022, 0.05], [x + side * 0.034, y + 0.03, z + 0.17], metal);
  k.box(parent, [0.056, 0.004, 0.045], [x, y + 0.002, z + 0.14], metal, 'anti-friction-pad');
  // Heel piece: the housing on its track, the cup and the lever the pole tip opens.
  k.box(parent, [0.062, 0.008, 0.2], [x, y + 0.004, z - 0.23], metal, 'heel-track');
  k.box(parent, [0.066, 0.05, 0.085], [x, y + 0.033, z - 0.25], paint, 'heel-piece');
  k.box(parent, [0.05, 0.03, 0.03], [x, y + 0.03, z - 0.195], dark);
  const lever = k.box(parent, [0.04, 0.012, 0.085], [x, y + 0.062, z - 0.297], dark, 'heel-lever');
  lever.rotation.x = -0.5;
  // Brake: the pedal under the heel and an arm down each side to a rubber tip.
  k.box(parent, [0.05, 0.006, 0.05], [x, y + 0.006, z - 0.15], metal);
  for (const side of [-1, 1]) {
    const from = [x + side * 0.03, y + 0.006, z - 0.14];
    const to = [x + side * 0.062, top - 0.03, z - 0.33];
    k.rod(parent, from, to, 0.0035, metal, 5);
    k.box(parent, [0.012, 0.016, 0.03], to, dark);
  }
}

/**
 * A ski pole hanging from its grip at the group's origin: planted upright at a stand, and tilted
 * back about the hand by the speed animation once under way. Grip with a pommel and a strap
 * loop, a tapered shaft, a basket and a carbide tip.
 */
function skiPole(k, parent, name, at, height, shaft) {
  const { dark, metal } = k.materials;
  const g = new T.Group();
  g.name = name;
  g.position.set(...at);
  parent.add(g);
  // Planted: the tip a few centimeters into the snow below the hand.
  const length = height + 0.035;
  k.mesh(g, new T.CylinderGeometry(0.0065, 0.0045, length, 8), shaft, `${name}-shaft`).position.y =
    -length / 2;
  k.mesh(g, new T.CylinderGeometry(0.015, 0.0125, 0.125, 10), dark, `${name}-grip`).position.y =
    0.02;
  k.mesh(g, new T.CylinderGeometry(0.019, 0.016, 0.014, 10), dark).position.y = 0.089;
  // The strap: a flat loop out of the top of the grip.
  const strap = k.mesh(g, new T.TorusGeometry(0.036, 0.004, 4, 12), dark, `${name}-strap`);
  strap.position.set(0, 0.062, -0.03);
  strap.rotation.y = Math.PI / 2;
  strap.scale.set(1, 1.5, 0.5);
  k.mesh(g, new T.CylinderGeometry(0.043, 0.043, 0.005, 12), dark, `${name}-basket`).position.y =
    -length + 0.085;
  k.mesh(g, new T.CylinderGeometry(0.011, 0.02, 0.022, 8), dark).position.y = -length + 0.098;
  k.mesh(g, new T.CylinderGeometry(0.004, 0.0015, 0.05, 6), metal).position.y = -length + 0.025;
  return g;
}

/** A pair of all-mountain skis side by side with alpine bindings, and two poles planted beside. */
function buildSkis(k) {
  const { G, root, body, materials, material } = k;
  const stance = G.footrests[0][0];
  const bootZ = G.footrests[0][2];
  for (const [name, side] of [
    ['ski-left', 1],
    ['ski-right', -1],
  ]) {
    const sections = plankSections({
      length: k.s.length,
      tip: 0.2,
      tail: 0.075,
      waist: 0.042,
      shovel: 0.059,
      heel: 0.052,
      thick: 0.007,
      core: 0.019,
      tipRise: 0.062,
      tailRise: 0.012,
      waistAt: bootZ,
      x: side * stance,
    });
    plank(k, body, sections, name, materials.paint);
    // Steel edges catch the light along the base.
    for (const edge of [-1, 1])
      k.box(
        body,
        [0.0022, 0.0022, k.s.length * 0.82],
        [side * stance + edge * 0.0405, 0.0011, bootZ + 0.02],
        materials.metal,
      );
    skiBinding(k, body, side * stance, bootZ, topAt(sections, bootZ));
  }
  // The hands turn about this pivot with the steering, and the poles go with them.
  const handlebar = new T.Group();
  handlebar.name = 'handlebar';
  handlebar.position.set(...G.pivot);
  root.add(handlebar);
  const shaft = material('pole-shafts', '#c9ccd1', 0.55, 0.42);
  for (const [name, grip] of [
    ['pole-left', G.grips[0]],
    ['pole-right', G.grips[1]],
  ])
    skiPole(
      k,
      handlebar,
      name,
      [grip[0] - G.pivot[0], grip[1] - G.pivot[1], grip[2] - G.pivot[2]],
      grip[1],
      shaft,
    );
}

/**
 * A strap binding on a board at z, turned `angle` about the vertical: a disc and baseplate with
 * side rails, a heel cup and a tall highback on the heel side (+x; the rider's toes point to
 * the board's right), and an ankle and a toe strap arched over the boot.
 */
function boardBinding(k, parent, z, top, angle, accent) {
  const { dark, metal } = k.materials;
  const g = new T.Group();
  g.name = z > 0 ? 'binding-front' : 'binding-rear';
  g.position.set(0, top, z);
  g.rotation.y = angle;
  parent.add(g);
  k.mesh(g, new T.CylinderGeometry(0.052, 0.052, 0.006, 16), metal, 'mounting-disc').position.y =
    0.011;
  k.box(g, [0.255, 0.008, 0.118], [0, 0.004, 0], dark, 'baseplate');
  k.box(g, [0.09, 0.006, 0.1], [-0.075, 0.011, 0], accent, 'toe-ramp');
  for (const side of [-1, 1]) {
    k.box(g, [0.2, 0.05, 0.008], [0.015, 0.033, side * 0.061], dark, 'side-rail');
    // Strap ladders rising from the rails.
    k.box(g, [0.022, 0.07, 0.006], [0.03, 0.09, side * 0.066], dark);
    k.box(g, [0.018, 0.045, 0.006], [-0.085, 0.05, side * 0.066], dark);
  }
  // Heel cup: a hoop round the back of the boot.
  for (const side of [-1, 1])
    k.rod(g, [0.085, 0.045, side * 0.061], [0.13, 0.06, side * 0.035], 0.008, metal, 6);
  k.rod(g, [0.13, 0.06, -0.035], [0.13, 0.06, 0.035], 0.008, metal, 6);
  // Highback: three stations up the calf, leaning forward.
  const highback = new T.Group();
  highback.position.set(0.128, 0.06, 0);
  highback.rotation.z = 0.24;
  g.add(highback);
  k.box(highback, [0.012, 0.09, 0.118], [0, 0.045, 0], accent, 'highback');
  k.box(highback, [0.012, 0.09, 0.104], [0.002, 0.13, 0], accent);
  k.box(highback, [0.012, 0.06, 0.08], [0.004, 0.2, 0], accent);
  // Straps: padded arches over the instep and the toe.
  const arch = (x, y, width, thick, depth, name) => {
    k.box(g, [width, thick, depth], [x, y, 0], accent, name);
    for (const side of [-1, 1]) {
      const wing = k.box(
        g,
        [width, thick, 0.03],
        [x, y - 0.012, side * (depth / 2 + 0.008)],
        accent,
      );
      wing.rotation.x = side * 0.9;
    }
  };
  arch(0.03, 0.128, 0.058, 0.014, 0.1, 'ankle-strap');
  arch(-0.085, 0.075, 0.04, 0.012, 0.096, 'toe-strap');
  k.box(g, [0.02, 0.012, 0.03], [0.03, 0.126, 0.068], metal, 'ankle-buckle');
  k.box(g, [0.016, 0.01, 0.026], [-0.085, 0.073, 0.066], metal, 'toe-buckle');
}

/** A twin-tip all-mountain snowboard with two strap bindings in a duck stance. */
function buildSnowboard(k) {
  const { G, body, materials, material } = k;
  const sections = plankSections({
    length: k.s.length,
    tip: 0.2,
    tail: 0.2,
    waist: 0.125,
    shovel: 0.147,
    heel: 0.147,
    thick: 0.007,
    core: 0.011,
    tipRise: 0.058,
    tailRise: 0.058,
    steps: 32,
  });
  plank(k, body, sections, 'board', materials.paint);
  for (const edge of [-1, 1])
    k.box(body, [0.0022, 0.0022, k.s.length * 0.7], [edge * 0.124, 0.0011, 0], materials.metal);
  const accent = material('binding-straps', '#23272b', 0.05, 0.6);
  const [front, rear] = G.footrests;
  boardBinding(k, body, front[2], topAt(sections, front[2]), (15 * Math.PI) / 180, accent);
  boardBinding(k, body, rear[2], topAt(sections, rear[2]), (-9 * Math.PI) / 180, accent);
  // Stomp pad between the bindings, where the free foot rests while skating.
  k.box(
    body,
    [0.1, 0.004, 0.09],
    [-0.01, topAt(sections, -0.02) + 0.003, -0.03],
    materials.dark,
    'stomp-pad',
  );
}

/** Belt cross-sections along a closed path in the y-z plane, `width` across. */
function beltRings(path, width, thick) {
  const rings = [];
  const n = path.length;
  for (let i = 0; i <= n; i++) {
    const [z, y] = path[i % n];
    const [z0, y0] = path[(i - 1 + n) % n];
    const [z1, y1] = path[(i + 1) % n];
    // Outward normal of a path that runs clockwise seen from +x (forward along the top).
    const tz = z1 - z0;
    const ty = y1 - y0;
    const length = Math.hypot(tz, ty) || 1;
    const nz = -ty / length;
    const ny = tz / length;
    const half = width / 2;
    rings.push([
      [-half, y, z],
      [half, y, z],
      [half, y + ny * thick, z + nz * thick],
      [-half, y + ny * thick, z + nz * thick],
    ]);
  }
  return rings;
}

/**
 * A trail snowmobile: a rubber track on a slide-rail suspension under a tunnel, a long seat, a
 * cowl with a windscreen and headlamp over the engine, handlebars, and two steered skis on
 * wishbones with coil-over shocks.
 */
function buildSnowmobile(k) {
  const { s, G, root, body, materials, material } = k;
  const { paint, dark, metal, glass, red } = materials;
  const wb = s.wheelbase;
  const skiZ = wb / 2;
  const trackZ = -wb / 2;
  const seat = material('seat-vinyl', '#1d2023', 0, 0.82);
  // Track: a lugged belt round the drive sprocket (front, high), the rail and the rear idlers.
  const belt = [];
  const rearZ = trackZ - 0.55;
  const frontZ = trackZ + 0.72;
  const idler = 0.15;
  const driver = 0.11;
  const arc = (cz, cy, r, from, to, steps) => {
    for (let i = 0; i <= steps; i++) {
      const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
      belt.push([cz + r * Math.sin(a), cy + r * Math.cos(a)]);
    }
  };
  // Clockwise seen from +x: forward along the top, down round the sprocket, back along the snow.
  arc(rearZ, idler + 0.01, idler, 180, 360, 8);
  arc(frontZ, 0.3, driver, 0, 135, 6);
  belt.push([trackZ + 0.42, 0.012], [trackZ - 0.2, 0.01]);
  k.ringLoft(body, beltRings(belt, 0.38, 0.014), dark, 'track');
  // Lugs across the belt, about a hand apart, all the way round.
  let run = 0;
  for (let i = 0; i < belt.length; i++) {
    const [z0, y0] = belt[i];
    const [z1, y1] = belt[(i + 1) % belt.length];
    const span = Math.hypot(z1 - z0, y1 - y0);
    for (let d = (0.064 - (run % 0.064)) % 0.064; d < span; d += 0.064) {
      const t = d / span;
      const lug = k.box(body, [0.37, 0.022, 0.012], [0, 0, 0], dark);
      const nz = -(y1 - y0) / span;
      const ny = (z1 - z0) / span;
      lug.position.set(0, y0 + (y1 - y0) * t + ny * 0.02, z0 + (z1 - z0) * t + nz * 0.02);
      lug.rotation.x = Math.atan2(nz, ny);
    }
    run += span;
  }
  // Slide rails with their bogie wheels and the rear idlers, seen through the track's sides.
  for (const side of [-1, 1]) {
    k.box(body, [0.03, 0.05, 1.02], [side * 0.14, 0.07, trackZ - 0.06], metal, 'slide-rail');
    for (const z of [trackZ + 0.3, trackZ - 0.05, trackZ - 0.36])
      k.cylinderX(body, [side * 0.165, 0.075, z], 0.062, 0.03, dark, 12);
    k.cylinderX(body, [side * 0.14, idler + 0.01, rearZ], idler - 0.016, 0.04, dark, 14);
    k.rod(
      body,
      [side * 0.14, 0.09, trackZ + 0.34],
      [side * 0.14, 0.36, trackZ + 0.5],
      0.014,
      metal,
    );
    k.rod(
      body,
      [side * 0.14, 0.09, trackZ - 0.3],
      [side * 0.14, 0.38, trackZ - 0.05],
      0.014,
      metal,
    );
  }
  k.cylinderX(body, [0, 0.3, frontZ], driver - 0.016, 0.32, metal, 12);
  // Tunnel over the track, its running boards and the snow flap behind.
  const tunnelTop = 0.45;
  const tunnelEnd = rearZ - 0.17;
  k.shell(
    body,
    [
      [tunnelEnd, 0.215, 0.38, tunnelTop - 0.01],
      [rearZ + 0.1, 0.225, 0.36, tunnelTop],
      [frontZ - 0.05, 0.235, 0.36, tunnelTop],
      [frontZ + 0.1, 0.24, 0.3, tunnelTop + 0.02],
    ],
    metal,
    'tunnel',
    { e: 7, n: 12 },
  );
  for (const side of [-1, 1]) {
    k.box(body, [0.012, 0.16, 1.15], [side * 0.228, 0.3, trackZ + 0.02], metal, 'tunnel-side');
    k.box(body, [0.15, 0.014, 1.26], [side * 0.31, 0.255, trackZ + 0.42], dark, 'running-board');
    for (let i = 0; i < 12; i++)
      k.box(body, [0.13, 0.008, 0.012], [side * 0.31, 0.266, trackZ - 0.15 + i * 0.105], metal);
    // Toe hold at the front of the footwell, and the board's outer support.
    k.box(body, [0.15, 0.11, 0.014], [side * 0.31, 0.31, trackZ + 1.05], dark, 'toe-hold');
    k.rod(
      body,
      [side * 0.385, 0.26, trackZ - 0.2],
      [side * 0.228, 0.36, trackZ - 0.42],
      0.01,
      metal,
    );
  }
  // The flap hangs from the tunnel's end behind the track.
  k.box(body, [0.42, 0.26, 0.012], [0, 0.29, tunnelEnd - 0.012], dark, 'snow-flap').rotation.x =
    0.1;
  // Seat: the rider's narrow saddle, a step up to the passenger's broader one, a light welt along
  // each side, and the passenger's backrest on a hoop from the rack.
  const seatLine = [
    [trackZ - 0.42, 0.13, tunnelTop, 0.66],
    [trackZ - 0.38, 0.18, tunnelTop, 0.725],
    [trackZ - 0.1, 0.195, tunnelTop, 0.73],
    [trackZ + 0.1, 0.19, tunnelTop, 0.745],
    [trackZ + 0.17, 0.18, tunnelTop, 0.7],
    [trackZ + 0.5, 0.16, tunnelTop, 0.7],
    [trackZ + 0.68, 0.13, tunnelTop, 0.735],
    [trackZ + 0.74, 0.1, tunnelTop + 0.05, 0.75],
  ];
  k.shell(body, seatLine, seat, 'seat', { e: 4, n: 14, top: 0.16 });
  for (const side of [-1, 1])
    k.tube(
      body,
      seatLine.slice(1, 7).map(([z, w, y0, y1]) => [side * (w + 0.001), y0 + (y1 - y0) * 0.45, z]),
      0.007,
      metal,
      5,
      'seat-welt',
    );
  const backrest = k.box(body, [0.3, 0.22, 0.06], [0, 0.94, trackZ - 0.47], seat, 'backrest');
  backrest.rotation.x = -0.14;
  k.tube(
    body,
    [
      [0.13, tunnelTop - 0.01, trackZ - 0.5],
      [0.13, 0.72, trackZ - 0.47],
      [0.12, 1.0, trackZ - 0.505],
      [-0.12, 1.0, trackZ - 0.505],
      [-0.13, 0.72, trackZ - 0.47],
      [-0.13, tunnelTop - 0.01, trackZ - 0.5],
    ],
    0.012,
    dark,
    6,
    'backrest-hoop',
  );
  // Rear rack: a hoop off the tunnel's end with two slats, the tail lamp slung under its bar.
  k.tube(
    body,
    [
      [0.2, tunnelTop - 0.01, rearZ + 0.1],
      [0.21, 0.55, rearZ + 0.02],
      [0.19, 0.57, tunnelEnd - 0.02],
      [-0.19, 0.57, tunnelEnd - 0.02],
      [-0.21, 0.55, rearZ + 0.02],
      [-0.2, tunnelTop - 0.01, rearZ + 0.1],
    ],
    0.013,
    metal,
    8,
    'grab-bar',
  );
  for (const x of [-0.07, 0.07])
    k.rod(body, [x, tunnelTop, rearZ + 0.12], [x, 0.568, tunnelEnd - 0.02], 0.009, metal, 6);
  k.box(body, [0.22, 0.05, 0.03], [0, 0.545, tunnelEnd - 0.022], red, 'tail-lamp');
  // Hood: a folded wedge over the engine. Each station [z, then half-points (x, y) from the lower
  // edge over the side crease, the shoulder and the ridge to the middle] keeps its creases hard.
  // Behind the bars it narrows to a waist, so the rider's knees fall beside it.
  const hood = [
    [1.05, [0.13, 0.405], [0.165, 0.425], [0.15, 0.52], [0.06, 0.54], [0, 0.535]],
    [0.94, [0.2, 0.42], [0.245, 0.47], [0.2, 0.585], [0.085, 0.62], [0, 0.61]],
    [0.72, [0.26, 0.48], [0.32, 0.545], [0.25, 0.69], [0.125, 0.745], [0, 0.73]],
    [0.5, [0.3, 0.5], [0.355, 0.575], [0.26, 0.775], [0.15, 0.835], [0, 0.82]],
    [0.3, [0.26, 0.5], [0.305, 0.6], [0.225, 0.8], [0.13, 0.855], [0, 0.845]],
    [0.08, [0.18, 0.48], [0.205, 0.6], [0.17, 0.76], [0.11, 0.8], [0, 0.795]],
    [-0.08, [0.13, 0.46], [0.15, 0.58], [0.13, 0.715], [0.08, 0.745], [0, 0.74]],
  ];
  foldedShell(k, body, hood, paint, 'hood', 12);
  // The hood's surface at (x, z), for what stands on it.
  const hoodY = (x, z) => {
    const j = Math.max(
      1,
      hood.findIndex((station) => station[0] <= z),
    );
    const at = (station) => {
      const line = station.slice(2).reverse();
      const i = Math.max(
        1,
        line.findIndex((p) => p[0] >= Math.abs(x)),
      );
      const [a, b] = [line[i - 1], line[i]];
      return a[1] + ((b[1] - a[1]) * (Math.abs(x) - a[0])) / (b[0] - a[0]);
    };
    const t = (hood[j - 1][0] - z) / (hood[j - 1][0] - hood[j][0]);
    return at(hood[j - 1]) + (at(hood[j]) - at(hood[j - 1])) * t;
  };
  // Chassis: the dark bulkhead the front suspension bolts to, open to view ahead of the side
  // panels, and the belly pan sweeping up to the nose.
  k.shell(
    body,
    [
      [1.04, 0.13, 0.31, 0.42],
      [0.94, 0.17, 0.24, 0.46],
      [0.66, 0.2, 0.18, 0.56],
      [0.4, 0.27, 0.17, 0.62],
      [0.2, 0.235, 0.2, 0.62],
      [0.02, 0.19, 0.3, 0.6],
      [-0.08, 0.14, 0.4, 0.6],
    ],
    dark,
    'bulkhead',
    { e: 6, n: 12 },
  );
  // Side panels: a painted upper facet meeting a dark, slotted lower one along a sharp crease.
  for (const side of [-1, 1]) {
    const rows = [
      [
        [0.3, 0.63, 0.6],
        [0.325, 0.645, 0.4],
        [0.235, 0.64, 0.2],
      ],
      [
        [0.345, 0.5, 0.64],
        [0.37, 0.505, 0.42],
        [0.28, 0.51, 0.22],
      ],
      [
        [0.32, 0.36, 0.58],
        [0.35, 0.36, 0.43],
        [0.3, 0.37, 0.315],
      ],
      [
        [0.25, 0.23, 0.52],
        [0.285, 0.23, 0.43],
        [0.26, 0.24, 0.335],
      ],
    ].map((row) => row.map(([x, y, z]) => [side * x, y, z]));
    const skin = { thickness: 0.014, inside: [0, 0.45, 0.4], crease: 8 };
    sheet(k, body, rows.slice(0, 2), paint, 'side-panel', skin);
    sheet(k, body, rows.slice(1), dark, 'side-panel-lower', skin);
    for (let i = 0; i < 3; i++) {
      const u = 0.25 + i * 0.25;
      const slot = [0, 1, 2].map((a) => rows[1][0][a] + (rows[2][1][a] - rows[1][0][a]) * u);
      k.box(body, [0.012, 0.014, 0.13], [slot[0] + side * 0.012, slot[1], 0.51], metal);
    }
    // Louvres let into the hood's flank above the crease.
    for (let i = 0; i < 3; i++) {
      const z = 0.44 - i * 0.07;
      const slot = k.box(body, [0.012, 0.075, 0.03], [0, 0, 0], dark, 'hood-louvre');
      const x = 0.285 - i * 0.016;
      slot.position.set(side * x, hoodY(x, z) + 0.002, z);
      slot.rotation.set(0.25, 0, side * 0.42);
    }
  }
  // Headlamp: a wide lens across the blunt nose in a dark surround, split by the hood's keel.
  // The lit lamp is an emissive copy just ahead, shown by the `headlights` actuator.
  const [, lampY, lampZ] = G.lamps[0];
  const lens = (grow, depth) =>
    [-1, 1].map((side) =>
      new T.ExtrudeGeometry(
        new T.Shape(
          [
            [0.012 - grow, 0.036 + grow],
            [0.118 + grow, 0.028 + grow],
            [0.132 + grow, -0.012],
            [0.1 + grow, -0.03 - grow],
            [0.012 - grow, -0.03 - grow],
          ].map(([x, y]) => new T.Vector2(side * x, y)),
        ),
        { depth, bevelEnabled: false },
      ).translate(0, lampY + 0.028, lampZ + 0.012),
    );
  for (const half of lens(0.009, 0.012)) k.mesh(body, half, dark, 'headlamp-surround');
  for (const half of lens(0, 0.02)) k.mesh(body, half, k.materials.light, 'headlamp');
  const lit = new T.Group();
  lit.name = 'headlights-lit';
  root.add(lit);
  const glow = material('headlight-emission', '#f2d999', 0, 0.4);
  glow.emissive.set('#fff1cf');
  glow.emissiveIntensity = 2;
  for (const half of lens(-0.002, 0.022)) k.mesh(lit, half, glow, 'headlight-glow');
  // Front bumper: a hoop round the nose on two struts.
  k.tube(
    body,
    [
      [0.17, 0.33, 0.84],
      [0.21, 0.345, 0.98],
      [0.13, 0.36, 1.11],
      [-0.13, 0.36, 1.11],
      [-0.21, 0.345, 0.98],
      [-0.17, 0.33, 0.84],
    ],
    0.014,
    dark,
    8,
    'front-bumper',
  );
  for (const x of [-0.09, 0.09]) k.rod(body, [x, 0.36, 1.0], [x, 0.36, 1.11], 0.011, dark, 6);
  // Windshield: a tinted sheet curved round the bars, swept back and narrowing to its top, with
  // an opaque band and a rubber gasket where it stands on the hood.
  glass.transparent = true;
  glass.opacity = 0.42;
  glass.depthWrite = false;
  glass.side = T.DoubleSide;
  const across = [-1, -0.62, -0.25, 0.25, 0.62, 1];
  const screenRow = (v) =>
    across.map((u) => {
      const bend = 1 - Math.sqrt(1 - 0.75 * u * u);
      const foot = [u * 0.235, 0, 0.66 - 0.3 * bend];
      foot[1] = hoodY(foot[0], foot[2]) - 0.006;
      const head = [u * 0.165, 1.1 - 0.13 * u * u, 0.44 - 0.2 * bend];
      // A little belly: the sheet stands steeper at its foot than at its top.
      const t = v + 0.1 * Math.sin(Math.PI * v);
      return [
        foot[0] + (head[0] - foot[0]) * v,
        foot[1] + (head[1] - foot[1]) * t,
        foot[2] + (head[2] - foot[2]) * v,
      ];
    });
  sheet(k, body, [0, 0.2].map(screenRow), dark, 'windscreen-base', {
    thickness: 0.006,
    inside: [0, 0.8, 0.3],
  });
  sheet(k, body, [0.2, 0.6, 1].map(screenRow), glass, 'windscreen', {
    inside: [0, 0.9, 0.3],
    crease: 40,
  });
  k.tube(body, screenRow(0), 0.009, dark, 5, 'windscreen-gasket');
  k.tube(body, screenRow(1), 0.005, dark, 5, 'windscreen-edge');
  // Console behind it: a dark pod rising from the hood, its face tilted up to the rider.
  const podTilt = 0.42;
  k.shell(
    body,
    [
      [0.56, 0.1, 0.78, 0.845],
      [0.53, 0.13, 0.79, 0.925],
      [0.41, 0.125, 0.8, 0.875],
      [0.385, 0.1, 0.8, 0.85],
    ],
    dark,
    'gauge-pod',
    { e: 5, n: 12 },
  );
  // A trail sled's analog pair on the pod's face, read past the bar pad: speedometer on the
  // rider's left, tachometer on the right, each with its small LCD window.
  const gauges = new T.Group();
  gauges.name = 'gauge-faces';
  gauges.position.set(0, 0.9095, 0.47);
  gauges.rotation.x = Math.PI / 2 - podTilt;
  body.add(gauges);
  const faces = detailKit(gauges, 'instrument-face');
  const dials = panelTools(faces);
  dials.gauge(0.053, 0, 0, 0.04);
  dials.gauge(-0.053, 0, 0, 0.04);
  faces.finish();
  // Handlebars: a raked column, a riser block, bars with a brace and hooked ends.
  const handlebar = new T.Group();
  handlebar.name = 'handlebar';
  handlebar.position.set(...G.pivot);
  root.add(handlebar);
  const bars = k.steered(handlebar, G.barTilt);
  const [gx, gy, gz] = G.grip;
  k.tube(
    bars,
    [G.barAxisAt(G.headTop - 0.3), G.barAxisAt(G.headTop + 0.04)],
    0.019,
    dark,
    10,
    'steering-post',
  );
  k.box(bars, [0.11, 0.045, 0.06], [0, G.pivot[1] + 0.05, G.pivot[2] - 0.02], dark, 'riser-block');
  k.tube(
    bars,
    [
      [gx + 0.02, gy, gz],
      [gx - 0.1, gy, gz + 0.012],
      [0.07, G.pivot[1] + 0.06, G.pivot[2] - 0.02],
      [-0.07, G.pivot[1] + 0.06, G.pivot[2] - 0.02],
      [-gx + 0.1, gy, gz + 0.012],
      [-gx - 0.02, gy, gz],
    ],
    0.012,
    metal,
    8,
    'handlebars',
  );
  for (const side of [-1, 1]) {
    k.cylinderX(bars, [side * (gx - 0.03), gy, gz], 0.018, 0.13, dark, 10);
    // Brake lever on the left, thumb throttle on the right, a hand guard on each.
    if (side > 0)
      k.rod(
        bars,
        [side * (gx - 0.11), gy + 0.004, gz + 0.03],
        [side * (gx + 0.01), gy, gz + 0.055],
        0.005,
        metal,
        5,
      );
    else {
      // The thumb throttle: a short lever from the right housing, its paddle under the thumb
      // inboard of the grip; the red engine-stop switch on the housing above it.
      k.rod(
        bars,
        [side * (gx - 0.115), gy - 0.004, gz + 0.012],
        [side * (gx - 0.085), gy - 0.012, gz - 0.035],
        0.005,
        metal,
        5,
      );
      k.box(bars, [0.024, 0.006, 0.03], [side * (gx - 0.082), gy - 0.013, gz - 0.045], dark);
      k.box(bars, [0.016, 0.016, 0.016], [side * (gx - 0.125), gy + 0.026, gz + 0.004], red);
    }
    k.box(
      bars,
      [0.11, 0.07, 0.012],
      [side * (gx - 0.03), gy + 0.01, gz + 0.085],
      dark,
      'hand-guard',
    );
    k.rod(
      bars,
      [side * (gx - 0.12), gy + 0.006, gz + 0.01],
      [side * (gx - 0.075), gy + 0.01, gz + 0.085],
      0.007,
      dark,
      5,
    );
    k.box(bars, [0.035, 0.03, 0.04], [side * (gx - 0.12), gy + 0.004, gz + 0.004], dark);
  }
  // Skis on spindles that turn with the bars; wishbones and a coil-over shock to each.
  const half = s.wheelTrack / 2;
  const spring = material('shock-springs', '#e0b322', 0.2, 0.5);
  for (const [name, side] of [
    ['ski-left', 1],
    ['ski-right', -1],
  ]) {
    const ski = new T.Group();
    ski.name = name;
    ski.position.set(side * half, 0, skiZ);
    root.add(ski);
    const sections = plankSections({
      length: 1.06,
      tip: 0.26,
      tail: 0.07,
      waist: 0.062,
      shovel: 0.07,
      heel: 0.062,
      thick: 0.016,
      core: 0.03,
      tipRise: 0.15,
      tailRise: 0.015,
      steps: 20,
    }).map(([z, w, b, t]) => [z + 0.1, w, b, t]);
    k.shell(ski, sections, dark, `${name}-plank`, { e: 5, n: 10 });
    // Keel with its carbide runner, the saddle and spindle, and the loop at the tip.
    k.box(ski, [0.014, 0.014, 0.6], [0, -0.004, 0.02], metal, 'wear-bar');
    k.box(ski, [0.09, 0.07, 0.16], [0, 0.065, 0], dark, 'ski-saddle');
    k.rod(ski, [0, 0.06, 0], [0, 0.34, -0.03], 0.02, metal);
    k.tube(
      ski,
      [
        [0, 0.02, 0.34],
        [0, 0.15, 0.4],
        [0, 0.21, 0.55],
        [0, 0.15, 0.61],
      ],
      0.011,
      dark,
      6,
      'ski-loop',
    );
    // Wishbones and the shock run from the chassis to the spindle and do not turn.
    const hub = [side * half, 0.2, skiZ - 0.02];
    for (const [y, z] of [
      [0.22, 0.14],
      [0.22, -0.18],
      [0.36, 0.1],
      [0.36, -0.14],
    ])
      k.rod(
        body,
        [side * 0.22, y + 0.04, skiZ + z],
        [hub[0] - side * 0.008, y - 0.01, hub[2]],
        0.011,
        metal,
        6,
      );
    const top = [side * 0.21, 0.6, skiZ - 0.02];
    const foot = [side * (half - 0.08), 0.24, skiZ - 0.02];
    k.rod(body, top, foot, 0.013, metal, 6);
    const mid = [0, 1, 2].map((i) => top[i] + (foot[i] - top[i]) * 0.48);
    const low = [0, 1, 2].map((i) => top[i] + (foot[i] - top[i]) * 0.92);
    k.rod(body, top, mid, 0.026, dark, 10);
    k.rod(body, mid, low, 0.034, spring, 10);
  }
}

/**
 * Marks on the snowmobile: the house name on the painted facet of each side panel, laid along its
 * lean and sweep, and a model number on the tunnel.
 */
function snowmobileDetail(root, s) {
  const d = detailKit(root, 'sled-marks');
  for (const side of [-1, 1]) {
    // Corners of the facet: along its lower edge from the front, and its upper front corner.
    const [front, rear, above] = [
      [0.345, 0.5, 0.64],
      [0.37, 0.505, 0.42],
      [0.3, 0.63, 0.6],
    ].map(([x, y, z]) => new T.Vector3(side * x, y, z));
    const along = (side > 0 ? rear.clone().sub(front) : front.clone().sub(rear)).normalize();
    const normal = along.clone().cross(above.clone().sub(front)).normalize();
    const at = front
      .clone()
      .lerp(rear, 0.5)
      .addScaledVector(above.clone().sub(front), 0.13)
      .addScaledVector(normal, 0.004);
    const name = d.text('BENDY', at.toArray(), 0.048, 0, d.ivory);
    name.quaternion.setFromRotationMatrix(
      new T.Matrix4().makeBasis(along, normal.clone().cross(along), normal),
    );
    d.text(
      'MLN 600',
      [side * 0.2355, 0.31, -s.wheelbase / 2 - 0.1],
      0.04,
      (side * Math.PI) / 2,
      d.dark,
    );
  }
  d.finish();
}

/** Marks on the board: the house name across the nose, read from above. */
function snowboardDetail(root, s) {
  const d = detailKit(root, 'board-marks');
  const g = d.text('BENDY', [0, 0.0096, s.length / 2 - 0.3], 0.06, 0, d.ivory);
  g.rotation.set(-Math.PI / 2, 0, 0);
  d.finish();
}

export const SNOW_VEHICLES = {
  skis: {
    frame: {
      // No steering head: `offset` only places the pivot the hands and poles turn about, between
      // the grips (the frame's pivot is at wheelbase / 2 - offset).
      head: 90,
      offset: 0.35,
      headTop: 1.03,
      headBottom: 0.9,
      grip: [0.3, 1.03, 0.2],
      // Hips over the boots in a ready stance, knees a little bent.
      seat: { top: 0.89, z: -0.03 },
      peg: [0.13, 0.08, -0.05],
      // Ankles a ski boot's height above the binding plates.
      footrests: [
        [0.13, 0.17, -0.05],
        [-0.13, 0.17, -0.05],
      ],
      tire: [0.02, 0.02],
      eye: [0.7, 0.08],
      lamps: [],
    },
    build: buildSkis,
  },
  snowboard: {
    frame: {
      head: 90,
      offset: 0,
      headTop: 0.1,
      headBottom: 0.05,
      // Sideways, left foot forward: free hands out beside the hips for balance.
      grip: [-0.18, 1.01, 0.27],
      grips: [
        [-0.18, 1.01, 0.27],
        [-0.15, 0.99, -0.3],
      ],
      seat: { top: 0.9, z: 0 },
      peg: [0, 0.06, 0.26],
      // Ankles in the bindings, a shoulder's width and a half apart.
      footrests: [
        [0, 0.16, 0.26],
        [0, 0.16, -0.26],
      ],
      tire: [0.02, 0.02],
      eye: [0.66, 0.06],
      lamps: [],
    },
    build: buildSnowboard,
    detail: snowboardDetail,
  },
  snowmobile: {
    frame: {
      head: 62,
      offset: 0,
      headTop: 0.95,
      headBottom: 0.6,
      grip: [0.31, 1.0, 0.27],
      seat: { top: 0.7, z: -0.3 },
      // Boots on the running boards, toes under the holds.
      peg: [0.31, 0.27, 0.15],
      tire: [0.1, 0.1],
      eye: [0.66, 0.1],
      // Headlamp lens centre (spec.headlamps): in the nose of the cowl.
      lamps: [[0, 0.44, 1.03]],
    },
    build: buildSnowmobile,
    detail: snowmobileDetail,
  },
};
