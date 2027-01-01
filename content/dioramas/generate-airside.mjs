// Writes the data-only scenes of an airliner being turned round at its stand: airside-turnaround/
// (a narrow-body, its bags sent up a belt loader) and airside-turnaround-wide/ (a wide-body, its
// containers lifted to the hold). Like the construction scenes they carry no scripts.
//
// A scene holds the people and machines at work, never the aircraft: the host parks one of its
// own (boardable or not) and plays the scene in that aircraft's frame. Local +Z is the way the
// aircraft faces and local -X its right side, so places below are given as meters right of the
// centre line and back from the nose (`P`); the origin is a point beside the forward fuselage
// (`ORIGIN`), which the README of each scene gives. The ground is the host's apron, at y = 0.
//
// - Two trains take turns: a closed track passes the loader, one train stands there being worked
//   while the other waits its turn round the far side. Everything a train pulls follows the same
//   track, a fixed distance behind.
// - A bag goes from the cart to the belt in the handler's hands (a box on the `hand.r` socket that
//   is shown while he turns), then up the belt as another box, and is hidden inside the fuselage.
// - A container goes into the hold and comes out again onto the same dolly, which is a turnround's
//   unloading and loading in one, and leaves nothing to appear or vanish in sight.
//
// Edit this file, then run `node content/dioramas/generate-airside.mjs` from the repository root.
import {
  arc,
  cue,
  DEG,
  drive,
  driveAngle,
  driveLocal,
  driveProfile,
  driveYaw,
  elev,
  keyed,
  line,
  makeScene,
  q4,
  qX,
  qZ,
  resetPeople,
  route,
  setVisible,
  standing,
  TICK_RATE,
  v3,
  walkers,
  workerFigure,
  write,
  Y,
  yaw,
} from './scene-kit.mjs';

const C = {
  white: '#f0f1ef',
  dark: '#34383c',
  rubber: '#26292b',
  steel: '#9aa1a6',
  grey: '#b9bec1',
  yellow: '#e3b32f',
  orange: '#e2672a',
  blue: '#3b6ea5',
  glass: '#6f8797',
  red: '#b8382e',
  metal: '#c9ced2',
};
const BAGS = ['#2f3b4c', '#6b3a34', '#3e4a3c', '#1f2022', '#7a6a4d', '#4d5a6b'];
const VESTS = ['#d6dd4a', '#e8782a', '#d6dd4a', '#e8782a', '#d6dd4a'];
/** Headings as `yaw` has them, in the aircraft's frame. */
const AHEAD = 0;
const LEFT = 90; // toward the aircraft, from its right side

// --- machines: a pivot at the ground, +Z the machine's own front ---
function wheels(s, id, parent, x, zs, radius, width) {
  zs.forEach((z, i) => {
    for (const side of [-1, 1])
      s.cyl(
        `${id}-wheel-${i}${side < 0 ? 'l' : 'r'}`,
        [side * x, radius, z],
        [radius * 2, width, radius * 2],
        C.rubber,
        { parent, rot: qZ(Math.PI / 2), shadows: false },
      );
  });
}
/** A driver's cab: a body with a band of glass round it. */
function cab(s, id, parent, [x0, y0, z0], [x1, y1, z1], color = C.white) {
  const middle = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
  const size = [x1 - x0, y1 - y0, z1 - z0];
  s.box(`${id}-cab`, middle, size, color, { parent });
  const band = (y1 - y0) * 0.4;
  s.box(
    `${id}-glass`,
    [middle[0], y1 - 0.14 - band / 2, middle[2]],
    [size[0] + 0.03, band, size[2] + 0.03],
    C.glass,
    { parent, shadows: false },
  );
}

function tractor(s, id) {
  const root = s.node(id);
  const o = { parent: id };
  s.box(`${id}-body`, [0, 0.68, 0.05], [1.44, 0.64, 3.1], C.white, o);
  s.box(`${id}-skirt`, [0, 0.42, 0.05], [1.48, 0.18, 3.14], C.dark, { ...o, shadows: false });
  s.box(`${id}-rear`, [0, 1.48, -0.6], [1.4, 0.96, 0.08], C.glass, o);
  s.box(`${id}-screen`, [0, 1.48, 0.62], [1.4, 0.96, 0.08], C.glass, o);
  s.box(`${id}-roof`, [0, 2.0, -0.15], [1.5, 0.1, 1.85], C.white, o);
  s.box(`${id}-seat`, [0, 1.1, -0.2], [1.0, 0.3, 0.6], C.dark, { ...o, shadows: false });
  s.box(`${id}-beacon`, [0, 2.12, -0.4], [0.16, 0.14, 0.16], C.orange, { ...o, shadows: false });
  wheels(s, id, id, 0.66, [-0.95, 1.05], 0.34, 0.24);
  return root;
}

function baggageCart(s, id, turn) {
  const root = s.node(id);
  const o = { parent: id };
  s.box(`${id}-floor`, [0, 0.49, 0], [1.56, 0.14, 3.1], C.grey, o);
  s.box(`${id}-roof`, [0, 2.06, 0], [1.62, 0.08, 3.2], C.white, o);
  s.box(`${id}-front`, [0, 1.28, 1.52], [1.52, 1.44, 0.05], C.white, o);
  s.box(`${id}-back`, [0, 1.28, -1.52], [1.52, 1.44, 0.05], C.white, o);
  s.box(`${id}-post`, [-0.74, 1.28, 0], [0.06, 1.44, 0.06], C.steel, { ...o, shadows: false });
  // Bags two deep behind the open side.
  for (let i = 0; i < 4; i++)
    s.box(
      `${id}-bag-${i}`,
      [i % 2 ? 0.34 : -0.34, 0.56 + (0.42 + (i % 3) * 0.12) / 2, i < 2 ? -0.72 : 0.72],
      [0.62, 0.42 + (i % 3) * 0.12, 1.3],
      BAGS[(i + turn) % BAGS.length],
      { ...o, shadows: false },
    );
  s.box(`${id}-bar`, [0, 0.42, 1.95], [0.1, 0.08, 0.8], C.dark, { ...o, shadows: false });
  wheels(s, id, id, 0.66, [-1.05, 1.05], 0.24, 0.16);
  return root;
}

function dolly(s, id) {
  const root = s.node(id);
  const o = { parent: id };
  s.box(`${id}-deck`, [0, 0.45, 0], [2.3, 0.12, 3.5], C.grey, o);
  s.box(`${id}-bar`, [0, 0.4, 2.15], [0.1, 0.08, 0.9], C.dark, { ...o, shadows: false });
  wheels(s, id, id, 0.95, [-1.2, 1.2], 0.22, 0.18);
  return root;
}

function container(s, id) {
  const root = s.node(id);
  const o = { parent: id };
  // Straight on one side, its foot cut away on the other, where a belly curves.
  s.box(`${id}-box`, [0.1, 0.8, 0], [2.0, 1.6, 1.52], C.metal, o);
  s.box(`${id}-shoulder`, [-1.04, 1.05, 0], [0.3, 1.1, 1.52], C.metal, o);
  s.box(`${id}-door`, [0.05, 0.8, 0.77], [1.7, 1.3, 0.04], C.steel, { ...o, shadows: false });
  s.box(`${id}-label`, [0.45, 1.15, 0.795], [0.5, 0.3, 0.02], C.blue, { ...o, shadows: false });
  return root;
}

function hydrantDispenser(s, id, pos, heading) {
  s.node(id, { pos, rot: yaw(heading) });
  const o = { parent: id };
  s.box(`${id}-frame`, [0, 0.65, -0.05], [2.1, 0.3, 6.1], C.dark, o);
  cab(s, id, id, [-1.05, 0.7, 1.2], [1.05, 2.35, 3.0]);
  s.box(`${id}-meter`, [0, 1.35, -0.3], [2.0, 1.1, 2.2], C.white, o);
  s.box(`${id}-stripe`, [0, 1.1, -0.3], [2.03, 0.18, 2.22], C.red, { ...o, shadows: false });
  s.cyl(`${id}-reel`, [0, 1.25, -2.2], [0.9, 1.7, 0.9], C.dark, { ...o, rot: qZ(Math.PI / 2) });
  s.box(`${id}-lift`, [0, 2.45, -2.0], [1.9, 0.1, 1.8], C.steel, o);
  for (const x of [-0.5, 0.5])
    s.box(`${id}-arm-${x < 0 ? 'l' : 'r'}`, [x, 1.7, -2.2], [0.08, 0.08, 1.9], C.steel, {
      ...o,
      rot: elev(50),
      shadows: false,
    });
  s.box(`${id}-beacon`, [0, 2.45, 2.2], [0.16, 0.14, 0.16], C.orange, { ...o, shadows: false });
  wheels(s, id, id, 0.95, [-2.2, 2.1], 0.44, 0.3);
}

/** A hose laid through points, sagging nowhere: thin rods end to end. */
function hose(s, id, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const flat = Math.hypot(d[0], d[2]);
    const length = Math.hypot(flat, d[1]);
    const turn = Math.atan2(d[0], d[2]) / DEG;
    const middle = a.map((x, k) => x + d[k] / 2);
    s.node(`${id}-${i}`, { pos: middle, rot: yaw(turn) });
    s.box(`${id}-${i}-rod`, [0, 0, 0], [0.09, 0.09, length + 0.05], C.rubber, {
      parent: `${id}-${i}`,
      rot: elev(Math.atan2(d[1], flat) / DEG),
      shadows: false,
    });
  }
}

// --- the track the trains share ---
/**
 * A closed track beside the loader: up the lane next to it the way the aircraft faces, round to
 * the outer lane, back down it and round again. Places as [right, back].
 */
function circuit(P, inner, outer, front, rear) {
  const radius = (outer - inner) / 2;
  const middle = (inner + outer) / 2;
  const pieces = [
    line(P(inner, rear), P(inner, front)),
    // About a centre ahead of the lanes: from its left (+X) round over the front to its right.
    arc(P(middle, front), radius, 90, -180, -90),
    line(P(outer, front), P(outer, rear)),
    arc(P(middle, rear), radius, -90, -180, -90),
  ];
  const track = route(pieces);
  return {
    length: track.len,
    /** Distance along the track to a place on the inner lane, `back` meters from the nose. */
    innerAt: (back) => rear - back,
    outerAt: (back) => rear - front + Math.PI * radius + (back - front),
    at: (d) => track.at(((d % track.len) + track.len) % track.len),
  };
}

/**
 * How far round the track a train has come at each tick: `stops` in the order it makes them, each
 * `{ at: distance, leave: tick }`, over a loop in which it goes round once.
 */
function progress(stops, loop, cruise) {
  const legs = stops.map((stop, i) => {
    const next = stops[(i + 1) % stops.length];
    const to = i + 1 < stops.length ? next.at : next.at + stops.round;
    return { start: stop.leave, from: stop.at, profile: driveProfile(to - stop.at, cruise) };
  });
  for (const [i, leg] of legs.entries()) {
    const until = i + 1 < legs.length ? legs[i + 1].start : legs[0].start + loop;
    if (leg.start + leg.profile.ticks > until) throw new Error(`a train is late for stop ${i + 1}`);
  }
  return (tick) => {
    const t = (((tick - legs[0].start) % loop) + loop) % loop;
    let k = legs.length - 1;
    while (legs[k].start - legs[0].start > t) k--;
    return legs[k].from + legs[k].profile.at(t - (legs[k].start - legs[0].start));
  };
}

/** Drive a root node along the track, `behind` meters after the train's head. */
function follow(n, track, along, behind, loop) {
  const pose = (t) => track.at(along(t) - behind);
  const place = (t) => [pose(t).p[0], 0, pose(t).p[1]];
  n.pos = place(0);
  n.rot = yaw(pose(0).h);
  drive(n, loop, 'transform', 'pos', place);
  driveYaw(n, loop, 'transform', (t) => pose(t).h);
}

/** Bend and straighten a figure's back at given ticks: [tick, degrees] keys over the loop. */
function bend(n, loop, keys) {
  const angle = (a) => q4(qX(a * DEG));
  n.components.figureIntent.overrides = { spine: angle(keys[0][1]) };
  for (let i = 1; i < keys.length; i++) {
    const [t0, a] = keys[i - 1];
    const [t1, b] = keys[i];
    if (a === b) continue;
    cue(n, loop, t0, {
      tween: {
        component: 'figureIntent',
        path: 'overrides.spine',
        from: angle(a),
        to: angle(b),
        ticks: t1 - t0,
        easing: 'quadInOut',
      },
    });
  }
}

const scene = (name, title, camera, entities) => ({
  format: 'molen/scene@3',
  name: title,
  seed: `${name}-1`,
  tickRate: TICK_RATE,
  camera,
  entities,
});

// =====================================================================================
// airside-turnaround: a narrow-body. Bags from two trains up a belt loader to the forward hold.
// =====================================================================================
{
  resetPeople();
  const s = makeScene();
  const ORIGIN = { right: 10, back: 9 };
  const P = (right, back) => [ORIGIN.right - right, ORIGIN.back - back];
  const at = (right, y, back) => [P(right, back)[0], y, P(right, back)[1]];

  // --- trains: two carts each, worked one cart after the other ---
  const LANE = 12.5;
  const track = circuit(P, LANE, 19.3, 3.4, 14);
  const [CART1, CART2] = [3.45, 7.35];
  const HANDLER = 9.5; // back from the nose, where he and the belt's foot are
  const first = track.innerAt(HANDLER) + CART1;
  const second = track.innerAt(HANDLER) + CART2;
  const queue = track.outerAt(12);
  const BAG = 120; // ticks a bag takes the handler
  const PER_CART = 5;
  const load1 = 20;
  const creep = load1 + PER_CART * BAG + 10;
  const load2 = creep + driveProfile(second - first, 1.6).ticks + 20;
  const leave = load2 + PER_CART * BAG + 10;
  const HALF = leave + driveProfile(track.length + first - queue, 2.4).ticks;
  const LOOP = HALF * 2;
  const stops = [
    { at: first, leave: creep },
    { at: second, leave },
    { at: queue, leave: leave + HALF },
  ];
  stops.round = track.length;
  const along = progress(stops, LOOP, 2.4);
  for (const k of [0, 1]) {
    const turn = (t) => along(t - k * HALF);
    follow(tractor(s, `tractor-${k}`), track, turn, 0, LOOP);
    follow(baggageCart(s, `cart-${k}a`, k), track, turn, CART1, LOOP);
    follow(baggageCart(s, `cart-${k}b`, k + 3), track, turn, CART2, LOOP);
  }

  // --- the belt loader, its belt a frame of its own the bags ride in ---
  const loader = 'loader';
  s.node(loader, { pos: at(6.3, 0, 9.2), rot: yaw(LEFT) });
  s.box('loader-body', [0, 0.68, -0.25], [1.9, 0.55, 6.3], C.white, { parent: loader });
  s.box('loader-skirt', [0, 0.46, -0.25], [1.94, 0.17, 6.34], C.dark, {
    parent: loader,
    shadows: false,
  });
  s.box('loader-seat', [-0.6, 1.15, 0.45], [0.6, 0.4, 1.3], C.dark, { parent: loader });
  s.box('loader-strut', [0.28, 1.45, 1.6], [0.5, 1.1, 0.1], C.steel, { parent: loader });
  wheels(s, 'loader', loader, 0.88, [-2.2, 2.0], 0.36, 0.26);
  const PITCH = 13.4;
  s.node('belt', { parent: loader, pos: [0.28, 1.75, 0.35], rot: elev(PITCH) });
  s.box('belt-frame', [0, 0, 0], [0.86, 0.2, 7.8], C.white, { parent: 'belt' });
  s.box('belt-top', [0, 0.12, 0], [0.64, 0.06, 7.7], C.rubber, { parent: 'belt', shadows: false });
  s.box('belt-rail', [0.45, 0.45, 0.6], [0.04, 0.05, 6.4], C.yellow, {
    parent: 'belt',
    shadows: false,
  });
  for (const z of [-2.4, 0.6, 3.6])
    s.box(`belt-post-${z}`, [0.45, 0.25, z], [0.04, 0.4, 0.04], C.yellow, {
      parent: 'belt',
      shadows: false,
    });
  // The hold: its opening on the skin, its door swung up above.
  s.node('hold', { pos: at(1.9, 2.78, 9.48), rot: yaw(-LEFT) });
  s.box('hold-opening', [0, 0, 0], [1.35, 0.95, 0.06], C.dark, {
    parent: 'hold',
    rot: qX(20 * DEG),
    shadows: false,
  });
  s.box('hold-door', [0, 0.72, 0.42], [1.35, 0.05, 0.9], C.white, {
    parent: 'hold',
    rot: elev(28),
  });

  // --- bags: when each leaves the cart, for both trains' carts ---
  const picks = [0, HALF].flatMap((base) =>
    [load1, load2].flatMap((from) =>
      Array.from({ length: PER_CART }, (_, i) => base + from + i * BAG),
    ),
  );
  const PLACED = 62; // ticks after the pick that a bag lies on the belt
  const RIDE = 430;
  // Boxes enough that one is always free by the time the next bag is placed.
  const riders = [];
  for (const pick of picks) {
    const start = pick + PLACED;
    let k = riders.findIndex(
      (trips) => trips[trips.length - 1] + RIDE + 5 <= start && start + RIDE + 5 <= trips[0] + LOOP,
    );
    if (k < 0) k = riders.push([]) - 1;
    riders[k].push(start);
  }
  riders.forEach((trips, k) => {
    const height = 0.28 + (k % 3) * 0.05;
    const from = [0, 0.15 + height / 2, -3.5];
    const n = s.box(`bag-${k}`, from, [0.42, height, 0.64], BAGS[k % BAGS.length], {
      parent: 'belt',
    });
    n.renderable.visible = false;
    for (const start of trips) {
      setVisible(n, LOOP, start, true);
      cue(n, LOOP, start, {
        tween: {
          component: 'localTransform',
          path: 'pos',
          from: v3(from),
          to: v3([0, 0.15 + height / 2, 5.0]),
          ticks: RIDE,
        },
      });
      setVisible(n, LOOP, start + RIDE, false);
    }
  });

  // --- the handler between cart and belt ---
  const handler = s.node('handler', {
    pos: at(10.75, Y, HANDLER),
    components: workerFigure(VESTS[0], 1.8, {
      facing: 'manual',
      intent: { ik: { 'hand.r': [-0.2, 0.98, 0.42], 'hand.l': [0.2, 0.98, 0.42] } },
    }),
  });
  // To the cart (-90) for each pick, then round by the front to the belt (90) and back.
  const looks = picks.flatMap((t) => [
    [t, -90],
    [t + 18, -90],
    [t + 52, 90],
    [t + 74, 90],
    [t + 110, -90],
  ]);
  const heading = keyed([[0, -90], ...looks, [LOOP, -90]]);
  handler.rot = yaw(heading(0));
  driveYaw(handler, LOOP, 'transform', heading);
  bend(
    handler,
    LOOP,
    [
      [0, 4],
      ...picks.flatMap((t) => [
        [t, 4],
        [t + 10, 30],
        [t + 28, 6],
        [t + 50, 6],
        [t + 62, 26],
        [t + 78, 4],
      ]),
      [LOOP, 4],
    ].filter((key, i, all) => i === 0 || key[0] > all[i - 1][0]),
  );
  const carried = s.box('handler-bag', [-0.02, 0.98, 0.5], [0.6, 0.32, 0.42], BAGS[1], {
    parent: 'handler',
    components: {
      figureAttachment: { socket: 'hand.r', offset: { pos: [0.2, -0.12, 0.08], rot: q4(qX(0)) } },
    },
  });
  carried.renderable.visible = false;
  for (const t of picks) {
    setVisible(carried, LOOP, t + 12, true);
    setVisible(carried, LOOP, t + PLACED, false);
  }

  // --- the others: at the loader's controls, at the fuel panel, walking round ---
  standing(s, 'operator', at(5.4, Y, 7.7), at(6.0, 0, 9.4), VESTS[1], 1.74, {
    intent: {
      lookAt: { pos: at(3.4, 2.4, 9.48) },
      ik: { 'hand.r': [-0.12, 1.12, 0.42] },
    },
  });
  hydrantDispenser(s, 'dispenser', at(9.2, 0, 22), AHEAD);
  hose(s, 'hose', [
    at(9.2, 1.3, 19.4),
    at(9.0, 1.1, 18.9),
    at(8.6, 2.3, 18.7),
    at(8.5, 3.35, 18.8),
  ]);
  hose(s, 'inlet', [at(10.3, 0.7, 23.4), at(11.4, 0.14, 24), at(12.2, 0.14, 25.4)]);
  s.cyl('hydrant', at(12.2, 0.12, 25.5), [0.5, 0.22, 0.5], C.red);
  standing(s, 'fueller', at(8.2, Y, 19.9), at(9.2, 0, 21), VESTS[2], 1.77, {
    intent: { lookAt: { pos: at(8.5, 3.3, 18.8) }, ik: { 'hand.r': [-0.14, 1.2, 0.4] } },
  });
  const round = walkers(
    s,
    'agent',
    [
      [...P(3.6, -1.6), 150],
      [...P(4.4, 5.2), 210],
      [...P(9.4, 5.6), 30],
      [...P(9.6, -0.6), 90],
    ],
    1,
    1.15,
    () =>
      workerFigure(VESTS[4], 1.7, {
        intent: { ik: { 'hand.l': [0.12, 1.12, 0.3] } },
      }),
  );
  s.box('agent-board', [0.06, 1.14, 0.32], [0.24, 0.02, 0.32], C.white, {
    parent: 'agent',
    components: {
      figureAttachment: {
        socket: 'hand.l',
        offset: { pos: [-0.06, 0.04, 0.06], rot: q4(qX(-50 * DEG)) },
      },
    },
    shadows: false,
  });

  write(
    'airside-turnaround',
    scene(
      'airside-turnaround',
      'Airliner turnround: bags by belt loader',
      { mode: 'fixed', position: [-9, 7, 17], lookAt: [2, 1, 0] },
      s.entities(),
    ),
    { min: [-13, -0.5, -18], max: [10, 5, 14] },
  );
  console.log(`  loop ${LOOP}, ${riders.length} belt bags, agent ${round.period}`);
}

// =====================================================================================
// airside-turnaround-wide: a wide-body. Containers from two dolly trains up to the forward hold,
// catering at the door ahead of it.
// =====================================================================================
{
  resetPeople();
  const s = makeScene();
  const ORIGIN = { right: 12, back: 14 };
  const P = (right, back) => [ORIGIN.right - right, ORIGIN.back - back];
  const at = (right, y, back) => [P(right, back)[0], y, P(right, back)[1]];

  const LOADER = { right: 7.9, back: 14 };
  const LANE = 14.3;
  const track = circuit(P, LANE, 22.3, 5, 19.4);
  const [DOLLY1, DOLLY2] = [3.9, 8.4];
  const DECK = 0.52;
  const SILL = 2.86;

  // One container's way, by ticks from the start of its turn: across to the platform, up, into
  // the hold, and out again onto the same dolly.
  const WAY = [
    [0, [LANE, DECK]],
    [120, [9.8, DECK]],
    [140, [9.8, DECK]],
    [260, [9.8, SILL]],
    [275, [9.8, SILL]],
    [475, [0.6, SILL]],
    [545, [0.6, SILL]],
    [745, [9.8, SILL]],
    [760, [9.8, SILL]],
    [880, [9.8, DECK]],
    [900, [9.8, DECK]],
    [1020, [LANE, DECK]],
  ];
  const TURN = 1020;
  const way = keyed(WAY);

  const first = track.innerAt(LOADER.back) + DOLLY1;
  const second = track.innerAt(LOADER.back) + DOLLY2;
  const queue = track.outerAt(18);
  const load1 = 20;
  const creep = load1 + TURN + 20;
  const load2 = creep + driveProfile(second - first, 1.6).ticks + 20;
  const leave = load2 + TURN + 20;
  const HALF = leave + driveProfile(track.length + first - queue, 2.4).ticks;
  const LOOP = HALF * 2;
  const stops = [
    { at: first, leave: creep },
    { at: second, leave },
    { at: queue, leave: leave + HALF },
  ];
  stops.round = track.length;
  const along = progress(stops, LOOP, 2.4);
  for (const k of [0, 1]) {
    const turn = (t) => along(t - k * HALF);
    follow(tractor(s, `tractor-${k}`), track, turn, 0, LOOP);
    for (const [j, behind, load] of [
      ['a', DOLLY1, load1],
      ['b', DOLLY2, load2],
    ]) {
      follow(dolly(s, `dolly-${k}${j}`), track, turn, behind, LOOP);
      const n = container(s, `container-${k}${j}`);
      const begin = load + k * HALF;
      const since = (t) => (((t - begin) % LOOP) + LOOP) % LOOP;
      const ride = (t) => track.at(turn(t) - behind);
      const place = (t) => {
        if (since(t) < TURN) {
          const [right, y] = way(since(t));
          return at(right, y, LOADER.back);
        }
        const { p } = ride(t);
        return [p[0], DECK, p[1]];
      };
      n.pos = place(0);
      n.rot = yaw(ride(0).h);
      drive(n, LOOP, 'transform', 'pos', place);
      driveYaw(n, LOOP, 'transform', (t) => ride(t).h);
    }
  }

  // --- the container loader: a bridge at the sill, a platform that goes up and down behind it ---
  const loader = 'loader';
  s.node(loader, { pos: at(LOADER.right, 0, LOADER.back), rot: yaw(LEFT) });
  s.box('loader-frame', [0, 0.3, 0.2], [3.0, 0.3, 8.4], C.dark, { parent: loader });
  s.box('loader-bridge', [0, SILL - 0.18, 3.0], [3.3, 0.32, 3.2], C.white, { parent: loader });
  s.box('loader-base', [0, 1.45, 3.1], [2.6, 2.1, 0.5], C.dark, { parent: loader });
  s.box('loader-rail', [1.62, SILL + 0.5, 3.0], [0.06, 0.9, 3.2], C.yellow, { parent: loader });
  cab(s, 'loader', loader, [-2.4, 2.45, 2.4], [-1.68, 4.3, 3.6]);
  wheels(s, 'loader', loader, 1.45, [-3.2, 3.2], 0.3, 0.34);
  // The platform's height: what its container needs, else waiting below.
  const starts = [load1, load2, load1 + HALF, load2 + HALF];
  const height = (t) => {
    for (const start of starts) {
      const u = (((t - start) % LOOP) + LOOP) % LOOP;
      if (u < TURN) return way(u)[1];
    }
    return DECK;
  };
  const platform = s.node('platform', { parent: loader, pos: [0, height(0), -1.65] });
  driveLocal(platform, LOOP, 'pos[1]', height);
  s.box('platform-deck', [0, -0.13, 0], [3.3, 0.22, 5.7], C.white, { parent: 'platform' });
  s.box('platform-rollers', [0, -0.01, 0], [2.6, 0.03, 5.5], C.steel, {
    parent: 'platform',
    shadows: false,
  });
  // Scissors under it: two bars whose ends slide as it rises.
  const REACH = 5.0;
  for (const [id, sign] of [
    ['scissor-a', 1],
    ['scissor-b', -1],
  ]) {
    const angle = (t) => sign * (Math.asin(Math.min(0.9, (height(t) - 0.3) / REACH)) / DEG);
    const pivot = s.node(id, { parent: loader, pos: [0, 0.35, -1.65] });
    driveAngle(pivot, LOOP, angle);
    driveLocal(pivot, LOOP, 'pos[1]', (t) => 0.32 + (height(t) - 0.42) / 2);
    for (const x of [-1.3, 1.3])
      s.box(`${id}-${x < 0 ? 'l' : 'r'}`, [x, 0, 0], [0.14, 0.14, REACH], C.steel, { parent: id });
  }
  s.node('hold', { pos: at(2.62, SILL + 0.85, LOADER.back), rot: yaw(-LEFT) });
  s.box('hold-opening', [0, 0, 0], [2.7, 1.72, 0.06], C.dark, {
    parent: 'hold',
    rot: qX(27 * DEG),
    shadows: false,
  });
  s.box('hold-door', [0, 1.12, 1.05], [2.7, 0.07, 1.8], C.white, { parent: 'hold', rot: elev(30) });

  // --- catering: the box lifted to the door, back down to its chassis once a loop ---
  const catering = 'catering';
  s.node(catering, { pos: at(7.9, 0, 6.9), rot: yaw(LEFT) });
  s.box('catering-frame', [0, 0.7, 0], [2.2, 0.3, 7.8], C.dark, { parent: catering });
  cab(s, 'catering', catering, [-1.15, 0.75, 2.0], [1.15, 2.6, 3.9]);
  wheels(s, 'catering', catering, 1.0, [-2.7, 2.9], 0.5, 0.36);
  const [DOWN, UP] = [1.0, 4.35];
  const lift = keyed([
    [0, UP],
    [Math.round(LOOP * 0.055) * 10, UP],
    [Math.round(LOOP * 0.055) * 10 + 300, DOWN],
    [Math.round(LOOP * 0.055) * 10 + 900, DOWN],
    [Math.round(LOOP * 0.055) * 10 + 1200, UP],
    [LOOP, UP],
  ]);
  const box = s.node('galley', { parent: catering, pos: [0, lift(0), -0.95] });
  driveLocal(box, LOOP, 'pos[1]', lift);
  s.box('galley-box', [0, 1.13, 0], [2.44, 2.26, 5.9], C.white, { parent: 'galley' });
  s.box('galley-band', [0, 0.75, -0.1], [2.47, 0.8, 4.9], C.blue, {
    parent: 'galley',
    shadows: false,
  });
  s.box('galley-plate', [0, 0.02, 4.1], [2.0, 0.1, 2.4], C.steel, { parent: 'galley' });
  for (const x of [-0.98, 0.98])
    s.box(`galley-rail-${x < 0 ? 'l' : 'r'}`, [x, 0.55, 4.05], [0.05, 0.9, 2.2], C.yellow, {
      parent: 'galley',
      shadows: false,
    });
  const BARS = 5.2;
  for (const [id, sign] of [
    ['bars-a', 1],
    ['bars-b', -1],
  ]) {
    const angle = (t) => sign * (Math.asin(Math.min(0.92, (lift(t) - 0.85) / BARS)) / DEG);
    const pivot = s.node(id, { parent: catering, pos: [0, 0.85, -0.95] });
    driveAngle(pivot, LOOP, angle);
    driveLocal(pivot, LOOP, 'pos[1]', (t) => 0.85 + (lift(t) - 0.85) / 2);
    for (const x of [-0.85, 0.85])
      s.box(`${id}-${x < 0 ? 'l' : 'r'}`, [x, 0, 0], [0.13, 0.13, BARS], C.steel, { parent: id });
  }

  // --- fuel under the wing, and the people ---
  hydrantDispenser(s, 'dispenser', at(12.4, 0, 28.5), AHEAD);
  hose(s, 'hose', [
    at(12.4, 1.3, 25.9),
    at(12.0, 1.1, 25.3),
    at(11.7, 2.8, 25.5),
    at(11.6, 4.35, 25.7),
  ]);
  hose(s, 'inlet', [at(13.5, 0.7, 29.8), at(14.8, 0.14, 30.4), at(15.6, 0.14, 31.8)]);
  s.cyl('hydrant', at(15.6, 0.12, 31.9), [0.5, 0.22, 0.5], C.red);
  standing(s, 'fueller', at(11.2, Y, 26.4), at(12.4, 0, 27.6), VESTS[2], 1.79, {
    intent: { lookAt: { pos: at(11.6, 4.3, 25.7) }, ik: { 'hand.r': [-0.14, 1.2, 0.4] } },
  });
  standing(s, 'handler', at(12.2, Y, 16.6), at(12.6, 0, 14), VESTS[0], 1.82, {
    intent: {
      lookAt: { entity: 'container-0a-box' },
      ik: { 'hand.r': [-0.3, 1.5, 0.4] },
    },
  });
  standing(s, 'operator', at(10.6, Y, 11.4), at(10, 0, 14), VESTS[1], 1.73, {
    intent: { lookAt: { entity: 'platform-deck' }, ik: { 'hand.r': [-0.12, 1.12, 0.42] } },
  });
  walkers(
    s,
    'agent',
    [
      [...P(4.2, -1.4), 160],
      [...P(4.6, 4.2), 60],
      [...P(11.6, 4.0), 200],
      [...P(12.2, 9.4), 180],
      [...P(12.2, -0.4), 40],
    ],
    1,
    1.2,
    () => workerFigure(VESTS[3], 1.7),
  );

  write(
    'airside-turnaround-wide',
    scene(
      'airside-turnaround-wide',
      'Airliner turnround: containers and catering',
      { mode: 'fixed', position: [-14, 10, 20], lookAt: [3, 1.5, 0] },
      s.entities(),
    ),
    { min: [-15, -0.5, -19], max: [12, 8, 17] },
  );
  console.log(`  loop ${LOOP}`);
}
