/**
 * Deterministic Bendy Small Airliner, with an operator cabin and polygonal close-view fittings.
 * Local shared procedural finishes. Nose +Z; origin at ground level with gear down.
 * `node models/generate.mjs` rewrites models/source.glb and the generated parts of
 * entity.types.json (hand edits to the master are preserved); `--out <path>` writes a review
 * candidate instead.
 *
 * An invented type. The exterior composes the shared transport kit with Bendy's own station tables:
 * the kit's u runs aft from the nose tip and h is height above the barrel keel. The flight deck is
 * `airliner-cockpit.mjs` with the other types' builders, on the shared flight-deck kit.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildAirlinerCockpit } from '../../../../../../packages/entities/scripts/aircraft/airliner-cockpit.mjs';
import { completeCockpitControls } from '../../../../../../packages/entities/scripts/aircraft/cockpit-controls.mjs';
import {
  embedCockpitTextures,
  finishAircraftCockpit,
  writeCockpitTextures,
} from '../../../../../../packages/entities/scripts/aircraft/cockpit-surfaces.mjs';
import { finishGauges } from '../../../../../../packages/entities/scripts/aircraft/gauge-atlas.mjs';
import { declareDisplays } from '../../../../../../packages/entities/scripts/aircraft/glass-screens.mjs';
import {
  bodySurface,
  buildTransport,
  canoe,
  pchip,
} from '../../../../../../packages/entities/scripts/aircraft/transport-kit.mjs';
import {
  addRivetRows,
  detailKit,
} from '../../../../../../packages/entities/scripts/vehicle-detail.mjs';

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

const WHITE = '#f3f4f2';
const LIVERY = '#1f4f8c';
const R = 1.95; // barrel radius
const KEEL = 1.85; // barrel keel above the ground, gear down
const lerp = (a, b, t) => a + (b - a) * t;
const span = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => lerp(from, to, i / n));

const wingH = (x) => 0.95 + 0.0875 * (x - R);
const tailH = (x) => 2.92 + 0.09 * x;

/** Bendy's airframe, in the kit's tables. Invented: proportions sit between real small twinjets. */
export const airliner = {
  prefix: 'airliner',
  length: 39,
  width: 2 * R,
  bodyHeight: 2 * R,
  stance: [0, 8, KEEL],
  midFraction: 0.5,
  bellyAngle: 2,
  bellyColor: '#b9bfc4',
  wingColor: '#c9cdd0',
  controlColor: '#b9bfc4',
  tailColor: LIVERY,
  body: [
    // u, half-breadth, keel, crown. The crown's change of slope at u 1.6 is the windscreen break.
    [0, 0.02, 1.41, 1.45],
    [0.01, 0.09, 1.35, 1.51],
    [0.04, 0.18, 1.28, 1.58],
    [0.1, 0.28, 1.18, 1.66],
    [0.2, 0.39, 1.07, 1.75],
    [0.35, 0.51, 0.96, 1.83],
    [0.55, 0.64, 0.84, 1.92],
    [0.8, 0.78, 0.7, 2.02],
    [1.05, 0.9, 0.57, 2.11],
    [1.3, 1.02, 0.46, 2.2],
    [1.6, 1.14, 0.35, 2.3],
    [1.85, 1.25, 0.27, 2.56],
    [2.1, 1.35, 0.2, 2.8],
    [2.35, 1.44, 0.15, 3],
    [2.6, 1.52, 0.11, 3.16],
    [2.9, 1.6, 0.08, 3.31],
    [3.4, 1.71, 0.04, 3.5],
    [4, 1.81, 0.01, 3.66],
    [5, 1.91, 0, 3.82],
    [6, 1.945, 0, 3.89],
    [7, R, 0, 2 * R],
    [26, R, 0, 2 * R],
    [27.5, 1.94, 0.06, 2 * R],
    [29, 1.9, 0.22, 2 * R],
    [30.5, 1.82, 0.44, 2 * R],
    [32, 1.7, 0.72, 2 * R],
    [33.5, 1.54, 1.06, 3.89],
    [35, 1.32, 1.46, 3.86],
    [36.5, 1.02, 1.92, 3.8],
    [37.5, 0.74, 2.3, 3.7],
    [38.3, 0.46, 2.66, 3.56],
    [38.8, 0.22, 2.92, 3.42],
    [39, 0.12, 3.02, 3.32],
  ],
  cockpit: {
    uStart: 1.6,
    uEnd: 3.8,
    centerPost: 2.46,
    // The sill is a waterline, so the windscreen base sweeps round the nose in a plan-view arc.
    low: [
      [1.4, 2.3],
      [2.6, 2.3],
      [3.1, 2.33],
      [3.5, 2.42],
      [3.8, 2.54],
      [4.1, 2.6],
    ],
    top: [
      [2, 3.09],
      [2.55, 3.07],
      [3, 3.04],
      [3.5, 3.02],
      [3.8, 3],
      [4.1, 2.98],
    ],
    // A-pillar, then the frames either side of the sliding window.
    posts: [
      [2.2, 2.92],
      [2.9, 2.98],
      [3.38, 3.42],
    ],
  },
  // The bulkhead stands just ahead of the forward door.
  eye: { u: 3.4, x: 0.55, h: 2.8, floor: 1.6, bulkhead: 4.92 },
  cabinWidth: 2.6,
  windowTrim: '#7d8b97',
  flightDeck: (ctx) =>
    buildAirlinerCockpit({
      ...ctx,
      // Not the airframe's prefix: 'airliner-' names belong to its skin and control surfaces.
      prefix: 'Bendy',
      // Aft and front ends of the windows (uEnd and uStart above), and the left engine first.
      glass: [ctx.eye[2] + 3.4 - 3.8, ctx.eye[2] + 3.4 - 1.6],
      engineIds: ['left', 'right'],
    }),
  windows: {
    y: 2.68,
    w: 0.27,
    h: 0.42,
    pitch: 0.85,
    runs: [{ from: 6.7, count: 29 }],
  },
  doors: [
    { u0: 5, u1: 5.9, y0: 1.5, y1: 3.35, corner: 0.16 },
    { u0: 31.8, u1: 32.65, y0: 1.5, y1: 3.35, corner: 0.16 },
    { u0: 8, u1: 9.3, y0: 0.2, y1: 1.25, side: -1 },
    { u0: 26.2, u1: 27.4, y0: 0.3, y1: 1.3, side: -1 },
  ],
  seams: [1.25],
  wing: {
    rows: [
      // x, h, u leading edge, u trailing edge, half thickness
      [0.3, wingH(0.3), 12.77, 19.65, 0.4],
      [R, wingH(R), 13.6, 19.6, 0.36],
      [6.2, wingH(6.2), 15.72, 19.45, 0.22],
      [17.4, wingH(17.4), 21.32, 22.5, 0.06],
      [17.9, wingH(17.9), 22, 22.8, 0.025],
    ],
    surfaces: [
      { kind: 'flap', name: 'inner', from: 2.15, to: 6.1, chord: 0.3 },
      { kind: 'flap', from: 6.3, to: 11.6, chord: 0.3 },
      { kind: 'aileron', from: 11.8, to: 16.4, chord: 0.25 },
    ],
    pods: [
      { x: 7.4, rows: canoe(18.6, 2.6, 0.85) },
      { x: 10.4, rows: canoe(19.5, 2.5, 0.8) },
    ],
  },
  fin: {
    rows: [
      // h, u leading edge, u trailing edge, half thickness; the first rows are the dorsal fillet.
      [3.2, 28.2, 36.4, 0.4],
      [3.9, 28.9, 36.5, 0.36],
      [4.35, 30.6, 36.6, 0.24],
      [4.9, 31.9, 36.75, 0.19],
      [6.5, 33.2, 37.1, 0.16],
      [8.5, 34.8, 37.5, 0.115],
      [10.2, 36.2, 37.85, 0.07],
      [10.35, 36.5, 37.9, 0.03],
    ],
    rudder: { from: 4.5, to: 10.1, chord: 0.3 },
  },
  tailplane: {
    rows: [
      [0.3, tailH(0.3), 33.6, 37, 0.19],
      [1.4, tailH(1.4), 34.4, 37.2, 0.16],
      [6.1, tailH(6.1), 37.35, 38.55, 0.05],
      [6.5, tailH(6.5), 37.9, 38.7, 0.025],
    ],
    elevator: { from: 0.8, to: 6, chord: 0.33 },
  },
  fairings: [
    {
      name: 'wing-body-fairing',
      rows: [
        [10.6, 1, 0.25, 1.05],
        [12, 1.6, 0.05, 1.35],
        [14, 2.1, -0.05, 1.5],
        [16.5, 2.25, -0.09, 1.55],
        [18.5, 2.2, -0.08, 1.5],
        [20.3, 1.9, 0, 1.4],
        [22, 1.2, 0.25, 1.15],
        [23.3, 0.35, 0.55, 0.85],
      ],
    },
  ],
  engine: {
    kind: 'turbofan',
    x: 5.8,
    u: 13.3,
    h: 0.4,
    lip: [
      [0.45, 0.84, 0.84, 0.84],
      [0.12, 0.84, 0.84, 0.84],
      [0, 0.92, 0.92, 0.92],
      [0.06, 1, 1, 1],
      [0.2, 1.05, 1.05, 1.05],
    ],
    cowl: [
      [0.2, 1.05, 1.05, 1.05],
      [0.6, 1.09, 1.09, 1.09],
      [1.2, 1.11, 1.11, 1.11],
      [1.9, 1.08, 1.08, 1.08],
      [2.5, 0.98, 0.98, 0.98],
      [3, 0.84, 0.84, 0.84],
    ],
    duct: [
      [0.45, 0.84, 0.84, 0.84],
      [0.75, 0.84, 0.84, 0.84],
    ],
    fanAt: 0.7,
    fanRadius: 0.82,
    spinner: [0.27, 0.58],
    blades: 22,
    core: [
      [2.5, 0.66, -0.04],
      [3, 0.56, -0.06],
      [3.7, 0.42, -0.08],
      [4, 0.36, -0.08],
    ],
    plug: [
      [4, 0.2, -0.08],
      [4.3, 0.12, -0.08],
      [4.6, 0.012, -0.08],
    ],
    pylon: [
      [14, 0.03, 1.4, 1.52],
      [14.8, 0.1, 1.38, 1.55],
      [15.8, 0.14, 1.28, 1.52],
      [16.9, 0.14, 1.15, 1.46],
      [18, 0.1, 1.2, 1.42],
      [18.8, 0.03, 1.28, 1.36],
    ],
  },
  gear: {
    // Pivots, rake and fold angles put the stowed legs and wheels inside the nose, the wing and
    // the wing-body fairing; before, stowed tyres stood out of the nose and above the wing root.
    nose: { u: 3.95, r: 0.38, w: 0.21, spread: 0.44, top: 2.5, strut: 0.08, retract: 1.7 },
    main: {
      u: 18.3,
      x: 3.2,
      pivotX: 3.2,
      r: 0.55,
      w: 0.38,
      spread: 0.76,
      top: 2.9,
      hinge: 0.6,
      retract: 1.45,
      strut: 0.12,
    },
  },
};

/** Indexed quad strip over rows of points; double sided materials carry these. */
function gridGeometry(rows) {
  const n = rows[0].length,
    indices = [];
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + 1,
        c = a + n + 1,
        e = a + n;
      indices.push(a, b, c, a, c, e);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** The blue cheatline, on the skin: under the cabin windows, then sweeping down round the nose. */
function cheatline(body, M, zOf, material) {
  const ride = pchip([1.35, 3.3, 6.4, 33], [1.86, 1.96, 2.3, 2.3]),
    stations = [...span(1.35, 7, 24), ...span(8, 33, 25), ...span(33.5, 35.5, 4)];
  const taper = (u) => 0.11 * Math.min(1, (u - 1.3) / 1.6, (35.55 - u) / 2.5);
  for (const side of [-1, 1]) {
    const rows = stations.map((u) =>
      [1, 0.33, -0.33, -1].map((f) => {
        const y = ride(u) + f * taper(u),
          [x, h] = M.point(u, M.angle(u, y), side, 0.006);
        return [x, h, zOf(u)];
      }),
    );
    const mesh = new T.Mesh(gridGeometry(rows), material);
    mesh.name = side > 0 ? 'cheatline-left' : 'cheatline-right';
    body.add(mesh);
  }
}

/** Skin fittings the kit does not draw: door handles, wipers, pitot masts and wingtip lamps. */
function exteriorDetail(body, M, zOf) {
  // Operator titles are livery markings (content/entities/source/liveries.json), so other
  // operators' schemes carry none.
  const e = detailKit(body, 'airliner-exterior-detail');
  for (const side of [-1, 1]) {
    for (const u of [5.45, 32.2]) {
      const [x, y] = M.point(u, M.angle(u, 2.62), side, 0.02);
      e.box([0.04, 0.06, 0.19], [x, y, zOf(u)], e.metal);
    }
    // Wipers park along the windscreen sill.
    const skin = (u, y, off) => {
      const [x, h] = M.point(u, M.angle(u, y), side, off);
      return [x, h, zOf(u)];
    };
    e.rod(skin(2.03, 2.31, 0.03), skin(1.98, 2.37, 0.03), 0.01, e.dark);
    // The blade follows the nose in short runs: one straight rod across this curvature cut in
    // under the skin and showed inside the deck, above the glareshield.
    for (let k = 0; k < 4; k++)
      e.rod(
        skin(1.98 - k * 0.06, 2.37 + k * 0.0025, 0.03),
        skin(1.92 - k * 0.06, 2.3725 + k * 0.0025, 0.03),
        0.007,
        e.dark,
      );
    // Pitot masts forward of the door.
    e.rod(skin(2.7, 1.75, 0), skin(2.5, 1.75, 0.13), 0.012, e.metal);
    e.box([0.08, 0.08, 0.2], [side * 17.86, wingH(17.8), zOf(22.25)], side > 0 ? e.red : e.green);
  }
  e.finish();
}

function build() {
  const {
    root: model,
    frame,
    visual,
    modelSignals,
  } = buildTransport(
    {
      slug: 'airliner',
      color: WHITE,
      accent: LIVERY,
      shape: 'twin-jet',
      count: 2,
      category: 'airliner',
    },
    airliner,
  );
  const body = model.getObjectByName('airframe');
  // Blue fin and white tailplanes. The fin's material is the one agent colours repaint.
  const skin = model.getObjectByName('fuselage-skin'),
    paint = skin.material,
    livery = model.getObjectByName('fin').material;
  paint.name = 'airliner-white';
  livery.name = 'airliner-livery';
  model.traverse((o) => {
    if (o.isMesh && /^(tailplane|elevator)-/.test(o.name)) o.material = paint;
  });
  // The runtime, the damage parts and the animation channels in entity.types name these nodes;
  // the kit numbers them.
  const names = {
    'gear-0': 'gear-nose',
    'gear-1': 'gear-left',
    'gear-2': 'gear-right',
    'gear-1-side-stay': 'gear-left-side-stay',
    'gear-2-side-stay': 'gear-right-side-stay',
    'fan-1': 'fan-left',
    'fan-2': 'fan-right',
    'engine-1': 'engine-left',
    'engine-2': 'engine-right',
    'wing-1': 'wing-left',
    'wing--1': 'wing-right',
    'tailplane-1': 'stabilizer-left',
    'tailplane--1': 'stabilizer-right',
    'aileron-left': 'airliner-aileron-1',
    'aileron-right': 'airliner-aileron--1',
    'elevator-1': 'airliner-elevator-1',
    'elevator--1': 'airliner-elevator--1',
    rudder: 'airliner-rudder',
  };
  model.traverse((o) => {
    if (names[o.name]) o.name = names[o.name];
  });
  // A wing, stabilizer or fin that breaks away takes its hinged surfaces along. Each surface turns
  // inside its hinge frame, and the owners sit at the identity, so re-parenting moves nothing.
  for (const [owner, surfaces] of Object.entries({
    'wing-left': ['flap-left-inner', 'flap-left', 'airliner-aileron-1'],
    'wing-right': ['flap-right-inner', 'flap-right', 'airliner-aileron--1'],
    'stabilizer-left': ['airliner-elevator-1'],
    'stabilizer-right': ['airliner-elevator--1'],
    fin: ['airliner-rudder'],
  }))
    for (const surface of surfaces)
      model.getObjectByName(owner).attach(model.getObjectByName(surface).parent);
  // The kit hinges every moving surface on this airframe's own hinge lines; its channels drive them.
  const animation = [
    ...visual.animation.bindings.map((b) => ({
      ...b,
      node: names[b.node] ?? b.node,
      // Elevators follow the elevator channel, which carries trim as well as the pilot's input.
      ...(/^elevator-/.test(b.node) ? { source: 'elevator' } : {}),
    })),
    ...visual.ailerons.map(({ node, axis, multiplier }) => ({
      node: names[node] ?? node,
      source: 'rollInput',
      property: 'rotation',
      axis,
      scale: multiplier,
    })),
  ];
  // Tinted from outside; seen from the seat the glass is clear, so the view is the outside.
  model.getObjectByName('cockpit-canopy-glazing').material.side = T.FrontSide;
  const M = bodySurface(airliner),
    zOf = (u) => airliner.length / 2 - u;
  cheatline(body, M, zOf, livery);
  exteriorDetail(body, M, zOf);
  // Flush heads on the constant barrel.
  const rows = [];
  for (let z = -11.5; z < 12.5; z += 1.25) {
    const row = [];
    for (let i = 0; i < 128; i++) {
      const a = (i * Math.PI * 2) / 128;
      row.push({
        point: [R * Math.cos(a), R * Math.sin(a) + KEEL + R, z],
        normal: [Math.cos(a), Math.sin(a), 0],
      });
    }
    rows.push(row);
  }
  addRivetRows(model, [skin, model.getObjectByName('fuselage-belly')], rows, 0.0035);
  model.updateMatrixWorld(true);
  return { model, frame, interior: visual.interior, modelSignals, animation };
}

// source.json pins the master this generator last wrote. A master that matches neither the pin
// nor this run's output was edited by hand, and regenerating would discard that work.
const sourcePath = resolve(root, '../source.json');
const sourceText = await readFile(sourcePath, 'utf8');
const pinned = JSON.parse(sourceText).files.models.find(
  (m) => m.path === 'models/source.glb',
)?.sha256;
const definitionPath = resolve(root, '../entity.types.json');
const definitionText = await readFile(definitionPath, 'utf8');
const definition = JSON.parse(definitionText);
const { components } = Object.values(definition.types)[0];
const controlSpec = components.aircraft.spec;
const built = build();
controlSpec.visual.interior = built.interior;
controlSpec.visual.animation = { ...controlSpec.visual.animation, bindings: built.animation };
controlSpec.airplane.gearTransitTime = 10;
controlSpec.airplane.flapTransitTime = 6;
const { completeAircraftArticulation } = await import(
  '../../../../../../packages/entities/scripts/aircraft-articulation.mjs'
);
// Articulation's own 'airliner' pass cuts ailerons, elevators and the rudder out of the earlier
// hand-built wing and tail. The kit already hinges those, so run the generic transport pass:
// gear left as the kit rigs it, and wing spoilers for the speed brake.
completeAircraftArticulation(
  built.model,
  controlSpec,
  { slug: 'airliner-kit', category: 'airliner' },
  built.modelSignals,
);
components['model.signals'] = built.modelSignals;
const controlledModel = completeCockpitControls(built.model, controlSpec, built.frame);
declareDisplays(controlledModel, controlSpec);
await finishGauges(controlledModel, controlSpec);
finishAircraftCockpit(controlledModel, controlSpec, 'airliner');
const bytes = embedCockpitTextures(
  Buffer.from(
    await new GLTFExporter().parseAsync(controlledModel, { binary: true, onlyVisible: false }),
  ),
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
const source = JSON.parse(sourceText);
source.files.models.find((model) => model.path === 'models/source.glb').sha256 = generatedHash;
source.files.textures = await writeCockpitTextures(resolve(root, '..'), bytes);
async function writeChangedJson(path, value, previous) {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  if (text === previous) return;
  // Live Windows editors can memory-map these manifests. Replace a completed
  // file instead of truncating it, as the aircraft batch generator does.
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, text);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}
await writeChangedJson(sourcePath, source, sourceText);
await writeChangedJson(definitionPath, definition, definitionText);
console.log(`airliner: ${bytes.length} bytes, ${generatedHash}`);
