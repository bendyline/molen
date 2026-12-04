// Writes two data-only park ride dioramas (scene.json, bounds.json and source.json each), in the
// frames of the reusable attraction models they ride over:
//
// - miniature-train/: a 7¼-inch-gauge park train (a locomotive and three sit-astride carriages)
//   running round the oval of `attraction_miniature_railway` (straights of 22 m along X at
//   Z = ±8.5, semicircular ends of radius 8.5 m centred at X = ±11), never stopping. Each car follows
//   the same closed `path` from its own place on the oval, every car the same length of track in the
//   same ticks, so they keep their spacing; `face: 'travel'` turns each to its direction of travel.
//   On the front straight (beside the station's platform, +Z) the train runs toward -X, so every
//   car's right side (+X) faces the platform: riders board from it and get off onto it.
// - tethered-balloon/: a gas balloon's ring gondola rising 150 m above the landing pad of
//   `attraction_balloon_base` on its tether and coming back down, by `cues` that start one `path`
//   leg at a time: up, a hold at the top for the view, down, and a hold on the pad for boarding.
//   The envelope and tether are the gondola's children; the tether hangs 150 m below it, out of
//   sight in the ground while the balloon is down.
//
// - stage-show/: the evening show on the stage of `attraction_amphitheater` (14 × 8 m, its top at
//   1.1 m, its front at Z = -5.5, facing +Z): a band of three at the back of the stage and four
//   dancers crossing it in turn.
//
// Rides follow docs-src/guide/rides.md: `mountable` seats, entries and exits in the mount's frame.
// Moving parts are not walk collision. Edit this file, then run
// `node content/dioramas/generate-park-rides.mjs` from the repository root.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const TAU = Math.PI * 2;
const TICK_RATE = 30;
const skins = ['#d7a880', '#9b6548', '#e3bd9e', '#704a38'];

const r = (x, d = 4) => {
  const v = Number(x.toFixed(d));
  return Object.is(v, -0) ? 0 : v;
};
const v3 = (p, d = 4) => p.map((x) => r(x, d));
const q4 = (q) => q.map((x) => r(x, 6));
const quatY = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const IDENT = [0, 0, 0, 1];

function primitive(size, color, ref = 'box') {
  return {
    kind: 'primitive',
    ref,
    primitive: { size: v3(size) },
    materialRef: `palette:${color}`,
    shadows: { cast: true, receive: true },
  };
}

/** A primitive entity; with `parent`, pos/rot are parent-relative and `world` the initial pose. */
function shape(list, id, pos, size, color, opts = {}) {
  const rot = opts.rot ?? IDENT;
  const components = {};
  if (opts.parent) {
    const world = opts.world ?? { pos, rot };
    components.transform = { pos: v3(world.pos), rot: q4(world.rot) };
    components.parent = { id: opts.parent };
    components.localTransform = { pos: v3(pos), rot: q4(rot) };
  } else {
    components.transform = { pos: v3(pos), rot: q4(rot) };
  }
  components.renderable = primitive(size, color, opts.ref ?? 'box');
  Object.assign(components, opts.extra ?? {});
  list.push({ id, components });
}

function personComponents(id, color, height, opts = {}) {
  return {
    renderable: { kind: 'figure', ref: 'procedural', lod: 1, shadows: { cast: true } },
    figure: {
      preset: opts.preset ?? 'human.adult',
      facing: 'manual',
      height,
      speedSource: 'transform',
      palette: { top: color, bottom: '#53677b', skin: skins[id.length % 4], shoes: '#42494b' },
    },
    figureIntent: { mode: 'sit' },
  };
}

/** A seated figure riding a mount (`parent`), at `local` in its frame. */
function rider(list, id, parent, local, world, color, height, preset) {
  list.push({
    id,
    components: {
      transform: { pos: v3(world), rot: IDENT },
      parent: { id: parent },
      localTransform: { pos: v3(local), rot: IDENT },
      ...personComponents(id, color, height, { preset }),
    },
  });
}

function inline(v) {
  if (Array.isArray(v)) return `[${v.map(inline).join(', ')}]`;
  if (v !== null && typeof v === 'object')
    return `{ ${Object.entries(v)
      .map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`)
      .join(', ')} }`.replace('{  }', '{}');
  return JSON.stringify(v);
}
// Keeps anything fitting in 100 columns on one line, as Biome formats it: the comma after an
// element or entry counts toward the 100 (`tail`).
function pretty(v, indent = 0, prefix = '', tail = 0) {
  const one = inline(v);
  if (indent + prefix.length + one.length + tail <= 100 || v === null || typeof v !== 'object')
    return one;
  const pad = ' '.repeat(indent + 2);
  const close = ' '.repeat(indent);
  const comma = (i, n) => (i < n - 1 ? 1 : 0);
  if (Array.isArray(v))
    return `[\n${v.map((x, i) => pad + pretty(x, indent + 2, '', comma(i, v.length))).join(',\n')}\n${close}]`;
  const entries = Object.entries(v);
  const rows = entries.map(([k, x], i) => {
    const key = `${JSON.stringify(k)}: `;
    return pad + key + pretty(x, indent + 2, key, comma(i, entries.length));
  });
  return `{\n${rows.join(',\n')}\n${close}}`;
}

function write(name, title, scene, bounds) {
  const dir = resolve(root, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'scene.json'), `${pretty(scene)}\n`);
  writeFileSync(
    resolve(dir, 'bounds.json'),
    `{\n  "min": ${inline(bounds.min)},\n  "max": ${inline(bounds.max)}\n}\n`,
  );
  const source = {
    format: 'molen/source-bundle@1',
    id: `molen.dioramas.${name}`,
    kind: 'diorama',
    title,
    files: {
      definitions: ['scene.json', 'bounds.json'],
      models: [],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [],
    },
  };
  writeFileSync(resolve(dir, 'source.json'), `${pretty(source)}\n`);
  console.log(`${name}: ${scene.entities.length} entities`);
}

// --- The miniature train ---

const STRAIGHT = 22;
const RADIUS = 8.5;
const RAIL_TOP = 0.16;
const TRAIN_SPEED = 2.6; // m/s
const OVAL_SAMPLES = 160;

/** The oval's centreline as a dense ring, starting at (11, 8.5) and running toward -X there. */
function ovalRing() {
  const half = STRAIGHT / 2;
  const pts = [];
  const step = 0.5;
  for (let x = half; x > -half; x -= step) pts.push([x, RADIUS]);
  for (let k = 0; k < 32; k++) {
    const a = Math.PI / 2 + (k / 32) * Math.PI;
    pts.push([-half + Math.cos(a) * RADIUS, Math.sin(a) * RADIUS]);
  }
  for (let x = -half; x < half; x += step) pts.push([x, -RADIUS]);
  for (let k = 0; k < 32; k++) {
    const a = -Math.PI / 2 + (k / 32) * Math.PI;
    pts.push([half + Math.cos(a) * RADIUS, Math.sin(a) * RADIUS]);
  }
  return pts;
}

/** `n` points evenly spaced along the closed ring by arc length. */
function resample(ring, n) {
  const seg = ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const total = seg.reduce((a, b) => a + b, 0);
  const out = [];
  let i = 0;
  let acc = 0;
  for (let k = 0; k < n; k++) {
    const want = (k / n) * total;
    while (acc + seg[i] < want) acc += seg[i++];
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    const f = seg[i] > 0 ? (want - acc) / seg[i] : 0;
    out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
  }
  return { points: out, total };
}

/** A carriage's seats (sitting astride, one behind another) and where riders step on and off. */
const CAR_SEATS = [
  { id: 'front', role: 'passenger', position: [0, 0.55, 0.45] },
  { id: 'back', role: 'passenger', position: [0, 0.55, -0.45] },
];
/** On the platform side (+X, the train's right): 1.3 m out, at the platform's top (0.35 m). */
const CAR_DOOR = [1.3, 0.35 - RAIL_TOP, 0];

function miniatureTrain(list) {
  const { points, total } = resample(ovalRing(), OVAL_SAMPLES);
  const ticks = Math.round((total / TRAIN_SPEED) * TICK_RATE);
  const spacing = 2.3; // metres between car centres
  const perPoint = total / OVAL_SAMPLES;
  // The loco leads; carriages follow behind it (further back along the loop).
  const cars = ['loco', 'car-1', 'car-2', 'car-3'];
  const start = Math.round((STRAIGHT / 2 - 2) / perPoint); // on the front straight, by the station
  cars.forEach((id, k) => {
    const index = (start - Math.round((k * spacing) / perPoint) + OVAL_SAMPLES) % OVAL_SAMPLES;
    const order = [];
    for (let j = 1; j < OVAL_SAMPLES; j++) order.push(points[(index + j) % OVAL_SAMPLES]);
    const [sx, sz] = points[index];
    const pos = [sx, RAIL_TOP, sz];
    const path = {
      points: order.map(([x, z]) => v3([x, RAIL_TOP, z])),
      ticks,
      loop: 'loop',
      face: 'travel',
    };
    // Its initial heading: toward its next point.
    const [nx, nz] = order[0];
    const rot = quatY(Math.atan2(nx - sx, nz - sz));
    const child = (local) => {
      const c = Math.cos(Math.atan2(nx - sx, nz - sz));
      const s = Math.sin(Math.atan2(nx - sx, nz - sz));
      return {
        pos: [
          sx + local[0] * c + local[2] * s,
          RAIL_TOP + local[1],
          sz - local[0] * s + local[2] * c,
        ],
        rot,
      };
    };
    if (id === 'loco') {
      // A little steam-outline locomotive: boiler, cab, chimney, buffer beam; the driver astride.
      shape(list, 'loco', pos, [0.62, 0.32, 1.7], '#2f5d46', { rot, extra: { path } });
      const parts = [
        ['loco-boiler', [0, 0.36, 0.25], [0.5, 0.42, 1.1], '#2f5d46', 'cylinder'],
        ['loco-cab', [0, 0.5, -0.55], [0.62, 0.7, 0.55], '#2f5d46'],
        ['loco-roof', [0, 0.88, -0.55], [0.72, 0.05, 0.7], '#1d1d1d'],
        ['loco-chimney', [0, 0.72, 0.68], [0.14, 0.3, 0.14], '#1d1d1d', 'cylinder'],
        ['loco-buffer', [0, 0.12, 0.88], [0.66, 0.14, 0.06], '#c8423a'],
      ];
      for (const [pid, local, size, color, ref] of parts)
        shape(list, pid, local, size, color, {
          parent: 'loco',
          world: child(local),
          ref,
          rot:
            ref === 'cylinder' && pid === 'loco-boiler'
              ? [Math.SQRT1_2, 0, 0, Math.SQRT1_2]
              : IDENT,
        });
      rider(list, 'driver', 'loco', [0, 0.55, -0.95], child([0, 0.55, -0.95]).pos, '#1f3f6b', 1.5);
      return;
    }
    shape(list, id, pos, [0.6, 0.3, 1.9], ['#c8423a', '#2f6db5', '#f2c230'][k % 3], {
      rot,
      extra: {
        path,
        mountable: {
          title: 'Miniature railway',
          seats: CAR_SEATS,
          entries: [CAR_DOOR],
          exits: [CAR_DOOR],
          reach: 3,
        },
      },
    });
    shape(list, `${id}-bench`, [0, 0.32, 0], [0.26, 0.12, 1.6], '#8a6a46', {
      parent: id,
      world: child([0, 0.32, 0]),
    });
    // Some carriages carry a rider already, on their back seat.
    if (k !== 2)
      rider(
        list,
        `${id}-rider`,
        id,
        [0, 0.55, -0.45],
        child([0, 0.55, -0.45]).pos,
        ['#ef7a5f', '#3fb2a8', '#92a577'][k % 3],
        k === 1 ? 1.2 : 1.6,
        k === 1 ? 'human.child' : undefined,
      );
  });
  return { ticks, total };
}

// --- The tethered balloon ---

const ASCENT = 90 * TICK_RATE;
const HOLD_TOP = 40 * TICK_RATE;
const HOLD_PAD = 45 * TICK_RATE;
const HEIGHT = 150;
const PAD_TOP = 0.6;
const GONDOLA_R = 2.6;

/** Seats round the ring gondola, riders facing out; boarding from the pad on the gate side (+Z). */
function gondolaSeats() {
  const seats = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    seats.push({
      id: `seat-${k}`,
      role: 'passenger',
      position: v3([Math.sin(a) * (GONDOLA_R - 0.5), 0.6, Math.cos(a) * (GONDOLA_R - 0.5)]),
    });
  }
  return seats;
}
const GONDOLA_DOOR = [0, 0, GONDOLA_R + 0.9];

function tetheredBalloon(list) {
  const base = [0, PAD_TOP, 0];
  const cues = {
    loop: ASCENT + HOLD_TOP + ASCENT + HOLD_PAD,
    cues: [
      {
        tick: 0,
        do: [
          {
            path: {
              target: '#gondola',
              points: [[0, PAD_TOP + HEIGHT, 0]],
              ticks: ASCENT,
              easing: 'smooth',
            },
          },
        ],
      },
      {
        tick: ASCENT + HOLD_TOP,
        do: [{ path: { target: '#gondola', points: [base], ticks: ASCENT, easing: 'smooth' } }],
      },
    ],
  };
  // The ring gondola: a floor ring and a rail, seats round it, the riders' backs to the middle.
  shape(list, 'gondola', base, [GONDOLA_R * 2, 0.25, GONDOLA_R * 2], '#1f3f6b', {
    ref: 'cylinder',
    extra: {
      cues,
      mountable: {
        title: 'Tethered balloon',
        seats: gondolaSeats(),
        entries: [GONDOLA_DOOR],
        exits: [GONDOLA_DOOR],
        reach: 3.2,
      },
    },
  });
  const child = (local) => ({
    pos: [base[0] + local[0], base[1] + local[1], base[2] + local[2]],
    rot: IDENT,
  });
  const parts = [
    [
      'gondola-rail',
      [0, 1.05, 0],
      [GONDOLA_R * 2 + 0.1, 0.08, GONDOLA_R * 2 + 0.1],
      '#f2f2ee',
      'cylinder',
    ],
    ['gondola-core', [0, 0.6, 0], [1.2, 1.0, 1.2], '#f2f2ee', 'cylinder'],
    ['envelope', [0, 14, 0], [18, 18, 18], '#f2c230', 'sphere'],
    ['envelope-band', [0, 14, 0], [18.3, 1.4, 18.3], '#f2f2ee', 'cylinder'],
    ['envelope-skirt', [0, 5.6, 0], [3, 2.4, 3], '#f2c230', 'cylinder'],
    ['tether', [0, -HEIGHT / 2, 0], [0.06, HEIGHT, 0.06], '#2b2b2b'],
  ];
  for (const [pid, local, size, color, ref] of parts)
    shape(list, pid, local, size, color, { parent: 'gondola', world: child(local), ref });
  // Struts from the ring to the envelope's skirt.
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + TAU / 8;
    const local = [Math.sin(a) * 1.6, 3.2, Math.cos(a) * 1.6];
    shape(list, `strut-${k}`, local, [0.06, 4.3, 0.06], '#4a5056', {
      parent: 'gondola',
      world: child(local),
    });
  }
  // Riders already aboard on the far side, leaving the gate side's seats free.
  for (const k of [3, 4, 5]) {
    const a = (k / 8) * TAU;
    const local = [Math.sin(a) * (GONDOLA_R - 0.5), 0.6, Math.cos(a) * (GONDOLA_R - 0.5)];
    rider(
      list,
      `aeronaut-${k}`,
      'gondola',
      local,
      child(local).pos,
      ['#c8423a', '#3fb2a8', '#efe7d0'][k % 3],
      k === 4 ? 1.3 : 1.7,
      k === 4 ? 'human.child' : undefined,
    );
  }
}

// --- The stage show ---

// In attraction_amphitheater's frame: the deck is 1.1 m up, its front edge at Z = -5.5; the lawn
// terraces are rings round the focus (0, -4), row k's seat 0.4 (k + 1) m up from radius 5 + k, in
// four bays (degrees from +Z) between the aisles and the central gate.
const STAGE_TOP = 1.1;
const STAGE_FRONT = -5.5;
const FOCUS_Z = -4;
const SEAT_BAYS = [
  [-88, -62],
  [-46, -8],
  [8, 46],
  [62, 88],
];
const AUDIENCE = 22;

/** The audience on the terraces, seated on a row's front edge facing the stage (a fixed draw). */
function audience(list) {
  let seed = 0x2f6a1c3d;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const clothes = ['#c8423a', '#3fb2a8', '#efe7d0', '#f2c230', '#5b7fb5', '#8a4fb5', '#6f9a4a'];
  const taken = [];
  for (let k = 0; k < AUDIENCE * 4 && taken.length < AUDIENCE; k++) {
    // Most in the middle bays, the nearer rows fuller.
    const bay = SEAT_BAYS[rand() < 0.75 ? 1 + Math.floor(rand() * 2) : rand() < 0.5 ? 0 : 3];
    const row = Math.min(6, Math.floor(rand() * rand() * 7));
    const deg = bay[0] + rand() * (bay[1] - bay[0]);
    const a = (deg * Math.PI) / 180;
    const r = 5 + row + 0.3;
    const x = r * Math.sin(a);
    const z = FOCUS_Z + r * Math.cos(a);
    if (taken.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 0.75)) continue;
    taken.push([x, z]);
    const n = taken.length - 1;
    // Facing the stage: +Z turned toward the focus.
    const yaw = Math.atan2(-x, FOCUS_Z - 5 - z);
    const child = rand() < 0.2;
    list.push({
      id: `audience-${n}`,
      components: {
        transform: {
          pos: v3([x, 0.4 * (row + 1) + 0.05, z]),
          rot: q4([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]),
        },
        ...personComponents(
          `audience-${n}`,
          clothes[n % clothes.length],
          child ? 1.3 : 1.55 + rand() * 0.3,
          {
            preset: child ? 'human.child' : 'human.adult',
          },
        ),
      },
    });
  }
}

function stageShow(list) {
  const costume = ['#c8423a', '#f2c230', '#3fb2a8', '#8a4fb5'];
  // The band: guitar, keys and a singer at the back of the stage, facing the audience (+Z).
  for (const [k, x] of [-3.5, 0, 3.5].entries()) {
    const id = `band-${k}`;
    list.push({
      id,
      components: {
        transform: { pos: v3([x, STAGE_TOP, STAGE_FRONT - 6]), rot: IDENT },
        renderable: { kind: 'figure', ref: 'procedural', lod: 1, shadows: { cast: true } },
        figure: {
          preset: 'human.adult',
          facing: 'manual',
          height: 1.75,
          palette: { top: '#1d1d1d', bottom: '#2b2b2b', skin: skins[k % 4], shoes: '#1d1d1d' },
        },
      },
    });
  }
  // Dancers cross the stage and back, each starting on its own beat.
  for (let k = 0; k < 4; k++) {
    const id = `dancer-${k}`;
    const z = STAGE_FRONT - 1.6 - (k % 2) * 1.8;
    const from = k % 2 === 0 ? -5 : 5;
    list.push({
      id,
      components: {
        transform: { pos: v3([from, STAGE_TOP, z]), rot: IDENT },
        renderable: { kind: 'figure', ref: 'procedural', lod: 1, shadows: { cast: true } },
        figure: {
          preset: 'human.adult',
          speedSource: 'transform',
          height: 1.7,
          palette: {
            top: costume[k],
            bottom: costume[(k + 2) % 4],
            skin: skins[(k + 1) % 4],
            shoes: '#efe7d0',
          },
        },
        path: { points: [v3([-from, STAGE_TOP, z])], speed: 1.4, loop: 'pingpong', delay: k * 45 },
      },
    });
  }
  // Footlights along the stage's front edge.
  for (let k = 0; k < 6; k++)
    shape(
      list,
      `footlight-${k}`,
      [-5 + k * 2, STAGE_TOP + 0.08, STAGE_FRONT - 0.2],
      [0.3, 0.16, 0.2],
      '#ffe2a8',
    );
  audience(list);
}

{
  const list = [];
  stageShow(list);
  write(
    'stage-show',
    'Stage show',
    {
      format: 'molen/scene@3',
      name: 'Stage show',
      seed: 'stage-show-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [0, 4, 14], lookAt: [0, 1.8, -9] },
      entities: list,
    },
    { min: [-12, 0, -14], max: [12, 4, 8] },
  );
}
{
  const list = [];
  const { ticks, total } = miniatureTrain(list);
  console.log(
    `miniature train: ${total.toFixed(1)} m loop, ${(ticks / TICK_RATE).toFixed(1)} s a lap`,
  );
  write(
    'miniature-train',
    'Miniature train',
    {
      format: 'molen/scene@3',
      name: 'Miniature train',
      seed: 'miniature-train-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [16, 9, 22], lookAt: [0, 0.5, 0] },
      entities: list,
    },
    { min: [-21, -1, -11], max: [21, 3, 11] },
  );
}
{
  const list = [];
  tetheredBalloon(list);
  write(
    'tethered-balloon',
    'Tethered balloon',
    {
      format: 'molen/scene@3',
      name: 'Tethered balloon',
      seed: 'tethered-balloon-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [30, 18, 40], lookAt: [0, 12, 0] },
      entities: list,
    },
    { min: [-10, -1, -10], max: [10, 175, 10] },
  );
}
