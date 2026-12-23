import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { ROAD_FASCIA_STYLES, roadVehicleModel } from '../scripts/road-vehicle-geometry.mjs';

// Recipe fascia styles are free strings, and the builder draws a default shape for a name it
// does not know: a 'slots7' grille silently became the generic mesh, a 'kidneys' grille the
// same, and badge or belt flags did nothing. Every style and form key a road recipe names must
// be one the builder draws or reads.
const root = new URL('../../../content/entities/source/vehicles/', import.meta.url);
const scripts = new URL('../scripts/', import.meta.url);
const recipes = [];
// Motorhome and box-truck cabs are built by the same road builder from their recipe's grille,
// lamps and form keys, so those are held to the same vocabulary.
const cabs = [];
for (const slug of (await readdir(root)).sort()) {
  const text = await readFile(new URL(`${slug}/models/recipe.json`, root), 'utf8').catch(
    (error) => {
      if (error.code === 'ENOENT') return undefined;
      throw error;
    },
  );
  if (!text) continue;
  const recipe = JSON.parse(text);
  if (recipe.family === 'road-vehicle') recipes.push({ slug, recipe });
  else if (['recreational-vehicle', 'box-truck'].includes(recipe.family))
    cabs.push({ slug, recipe });
}
// Form keys the road builders read as f.<key> or form.<key>, plus measurements a recipe keeps
// for reference only (bed length, eye height, door count).
const read = new Set(['bed', 'eyeHeight', 'doors']);
const sources = (await readdir(scripts)).filter(
  (name) => /^road-.*\.mjs$/.test(name) || name === 'vehicle-interiors.mjs',
);
for (const name of sources)
  for (const [, key] of (await readFile(new URL(name, scripts), 'utf8')).matchAll(
    /\b(?:f|form)\.([A-Za-z]\w*)/g,
  ))
    read.add(key);

describe('road vehicle fascia vocabulary', () => {
  it('finds the road recipes and the builder keys', () => {
    expect(recipes.length).toBeGreaterThan(100);
    for (const key of ['grilleTrim', 'lampSweep', 'tailWrap', 'intakeWidth', 'exhaust'])
      expect(read.has(key), key).toBe(true);
  });

  // Enumerated form values may be given per end ([front, rear]).
  const checkForm = (form = {}) => {
    for (const [key, values] of Object.entries(ROAD_FASCIA_STYLES.form))
      if (key in form)
        for (const value of [form[key]].flat()) expect(values, `form.${key}`).toContain(value);
    for (const key of Object.keys(form))
      expect(read.has(key), `form.${key} is not read by the builder`).toBe(true);
  };

  it.each(recipes)('$slug names only styles the builder draws', ({ recipe }) => {
    expect(ROAD_FASCIA_STYLES.grille, 'grille').toContain(recipe.grille);
    expect(ROAD_FASCIA_STYLES.lamps, 'lamps').toContain(recipe.lamps);
    expect(ROAD_FASCIA_STYLES.tail, 'tail').toContain(recipe.tail);
    expect(ROAD_FASCIA_STYLES.intake, 'intake').toContain(recipe.intake ?? 'none');
    checkForm(recipe.form);
  });

  it('finds the motorhome and box-truck cabs', () => {
    expect(cabs.length).toBeGreaterThanOrEqual(7);
  });

  it.each(cabs)('$slug cab names only styles the road builder draws', ({ recipe }) => {
    for (const key of ['grille', 'lamps'])
      if (recipe[key] !== undefined) expect(ROAD_FASCIA_STYLES[key], key).toContain(recipe[key]);
    checkForm(recipe.form);
  });
});

// Every lamp, grille, trim, wheel and accessory option must change what is drawn: an option the
// builder silently ignores is as bad as an unknown style. Each variant is built on a Bendy
// generic (pickup-only options on the pickup) and compared with the plain build.
const generic = Object.fromEntries(
  recipes.filter(({ slug }) => ['compact', 'pickup'].includes(slug)).map((r) => [r.slug, r]),
);
const signature = (spec) => {
  const root = roadVehicleModel({ ...spec, articulate: false });
  root.updateMatrixWorld(true);
  let count = 0,
    sum = 0;
  const p = { x: 0, y: 0, z: 0 },
    materials = {};
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const position = mesh.geometry.getAttribute('position');
    materials[mesh.material.name] = (materials[mesh.material.name] ?? 0) + position.count;
    for (let i = 0; i < position.count; i++) {
      p.x = position.getX(i);
      p.y = position.getY(i);
      p.z = position.getZ(i);
      const e = mesh.matrixWorld.elements;
      sum +=
        1.3 * (e[0] * p.x + e[4] * p.y + e[8] * p.z + e[12]) +
        1.7 * (e[1] * p.x + e[5] * p.y + e[9] * p.z + e[13]) +
        1.1 * (e[2] * p.x + e[6] * p.y + e[10] * p.z + e[14]);
    }
    count += position.count;
  });
  return {
    count,
    sum,
    materials: JSON.stringify(Object.entries(materials).sort(([a], [b]) => (a < b ? -1 : 1))),
  };
};
const variants = [
  ...['split', 'multi', 'mesh', 'dial', 'aero'].map((v) => [{ wheelStyle: v }]),
  ...['dark', 'machined'].map((v) => [{ wheelFinish: v }]),
  // Body and wheel shapes (round 2): wheel options, pontoon fenders, roadster fairings, etc.
  [{ wheelStyle: 'propeller' }],
  [{ wheelStyle: 'cover', spokes: 8 }],
  [{ wheelFinish: 'chrome' }],
  [{ spokeTwist: 0.25 }],
  [{ spokeTwist: 0.3 }, {}, 'compact', { form: { wheelStyle: 'aero', wheelFinish: 'dark' } }],
  ...['dark', 'chrome'].map((v) => [
    { wheelFinish: v },
    {},
    'compact',
    { form: { wheelStyle: 'hubcap' } },
  ]),
  ...['red', 'black', 'silver', 'none'].map((v) => [{ caliper: v }]),
  [{ pontoon: 0.06, pontoonSweep: 0.5, runningBoard: 0.15, pontoonTop: 0.9 }],
  [{ deckFairings: 0.09, deckFairingLength: 0.5 }, {}, 'compact', { form: { openTop: true } }],
  [
    { wingHeight: 0.05, wingWidth: 0.6, wingZ: -0.46 },
    {},
    'compact',
    { form: { spoiler: 'wing' } },
  ],
  [{ tridionShape: 'sweep', tridionSweep: 0.3 }, {}, 'compact', { form: { tridion: 'silver' } }],
  [{ coachDoors: true, coachDoorSlant: 0.2 }],
  [{ roofBubble: 0.02, roofBubbleWidth: 0.3 }],
  [{ cowlHeight: 0.7, cowlRun: 0.25 }],
  ...['rect', 'wedge', 'boomerang', 'oval', 'rounded'].map((v) => [{ lampShape: v }]),
  ...['line', 'l', 'chevron', 'bars', 'frame', 'ring', 'none'].map((v) => [{ lampDrl: v }]),
  [{ lampDrop: 0.12 }],
  [{ lampProjectors: 3 }],
  [{ lampSweep: 0.2, lampShape: 'boomerang' }],
  [{}, { tail: 'round-wrap' }],
  [{}, { tail: 'slashes' }],
  [{ tailNotch: 0.6 }, {}, 'compact', { tail: 'boomerang' }],
  ...['smoked', 'clear'].map((v) => [{ tailHousing: v }, {}, 'compact', { tail: 'horizontal' }]),
  [{ tailStack: true }, {}, 'compact', { tail: 'horizontal', form: { tailCount: 2 } }],
  ...['chrome', 'body'].map((v) => [
    { tailBandFinish: v, tailBandY: 0.5 },
    {},
    'compact',
    { form: { tailBand: 0.04 } },
  ]),
  ...['c', 'l', 'line', 'chevron', 'ring'].map((v) => [
    { tailGraphic: v },
    {},
    'compact',
    { tail: 'horizontal', form: { tailHousing: 'smoked' } },
  ]),
  [{ tailGraphic: 'line' }, {}, 'compact', { tail: 'bar' }],
  [
    { tailGraphic: 'none' },
    {},
    'compact',
    { tail: 'wrap-l', form: { tailHeight: 0.24, tailWidth: 0.39 } },
  ],
  [{ tailHousing: 'smoked' }],
  [{ tailClear: 0.35 }],
  [{ tailClearFinish: 'smoked' }, {}, 'compact', { form: { tailClear: [0.3, 0.6] } }],
  [{ tailPillar: 0.8 }, {}, 'compact', { tail: 'high-l' }],
  [{ tailPillarWidth: 0.12, tailPillarTaper: 0.8 }, {}, 'compact', { form: { tailPillar: 0.8 } }],
  [{ tailLeg: 0.15, tailHook: 0.1 }],
  [{ tailTaper: 0.4 }],
  [{ tailFang: 0.3, tailFangWidth: 0.04, tailFangRake: 0.05 }],
  [{ tailBarLean: 0.04 }, {}, 'compact', { tail: 'tri-bar' }],
  [{ tailInner: 0.08, tailRim: 0.025 }, {}, 'compact', { tail: 'racetrack' }],
  [{ tailBezelFinish: 'chrome' }],
  [{ tailTrim: 'chrome' }],
  [{ tailCentre: 'body' }],
  [{}, { grille: 'three-port' }],
  [{ grilleFill: 'fine' }],
  ...['grid', 'hex', 'studs', 'blocks'].map((v) => [{ grilleFill: v }]),
  [{ grilleStagger: 0 }, {}, 'compact', { form: { grilleFill: 'blocks' } }],
  [{ grilleCell: 0.05 }, {}, 'compact', { form: { grilleFill: 'hex' } }],
  [{ grilleSlats: 9 }, {}, 'compact', { form: { grilleFill: 'grid' } }],
  [{ grilleMesh: 'body' }, {}, 'compact', { form: { grilleFill: 'bars' } }],
  ...['bars', 'hex', 'none'].map((v) => [{ intakeFill: v }, {}, 'compact', { intake: 'wide' }]),
  [{ intakeMesh: 'chrome' }, {}, 'compact', { intake: 'wide', form: { intakeFill: 'bars' } }],
  [{ intakeBars: 2 }, {}, 'compact', { intake: 'wide', form: { intakeFill: 'bars' } }],
  [{ intakeCell: 0.06 }, {}, 'compact', { intake: 'wide', form: { intakeFill: 'hex' } }],
  ...['black', 'chrome'].map((v) => [
    { grillePanel: v },
    {},
    'compact',
    { grille: 'slots', form: { grilleFill: undefined } },
  ]),
  [
    { grilleSlotTrim: 'chrome' },
    {},
    'compact',
    { grille: 'slots5', form: { grilleFill: undefined } },
  ],
  [{ grilleBarSegments: 8 }, {}, 'compact', { form: { grilleBar: 'light' } }],
  [{ lightBarWidth: 0.6 }, {}, 'compact', { form: { frontLightBar: true } }],
  [{ grilleFrame: 0.04 }],
  ...['chrome', 'body', 'black', 'light'].map((v) => [{ grilleBar: v }]),
  ...['wing', 'v'].map((v) => [{ grilleBar: 'chrome', grilleBarShape: v }]),
  // Grille outline control, split and stepped grilles, bar shapes, corner vents (grille-outline).
  [{ grilleTaper: [0.7, -0.4, 0.85] }],
  [{ grilleTaper: 0.85 }],
  [{ grilleChamfer: [0.03, 0.02] }],
  [{ grilleRadius: 0.04 }],
  [{ grilleLowerWidth: 0.8, grilleStepY: 0.43 }],
  [{ grilleSplit: [0.6, 0.03] }],
  [{ grilleFlare: [0.1, 0.05, 0.01] }],
  [{ badgeY: 0.5 }],
  ...['dip', 'frame', 'bracket'].map((v) => [{ grilleBar: 'chrome', grilleBarShape: v }]),
  [{ grilleBar: 'red' }],
  [{ grilleBarReach: 0.45 }, {}, 'compact', { form: { grilleBar: 'chrome' } }],
  [
    { grilleBarRise: 0.1 },
    {},
    'compact',
    { form: { grilleBar: 'chrome', grilleBarShape: 'wing' } },
  ],
  [{ grilleBarDip: 0.06 }, {}, 'compact', { form: { grilleBar: 'chrome', grilleBarShape: 'dip' } }],
  [
    { grilleBarReturn: 0.2 },
    {},
    'compact',
    { form: { grilleBar: 'chrome', grilleBarShape: 'frame' } },
  ],
  ...['slot', 'pocket', 'notch'].map((v) => [{ cornerVent: v }]),
  ...['mesh', 'bars', 'chrome-bars'].map((v) => [
    { cornerVentFill: v },
    {},
    'compact',
    { form: { cornerVent: 'slot' } },
  ]),
  ...['chrome', 'black'].map((v) => [
    { cornerVentTrim: v },
    {},
    'compact',
    { form: { cornerVent: 'slot' } },
  ]),
  [{ cornerVentFog: true }, {}, 'compact', { form: { cornerVent: 'pocket' } }],
  ...['edge', 'half-diamond'].map((v) => [
    { cornerVentDrl: v },
    {},
    'compact',
    { form: { cornerVent: 'slot' } },
  ]),
  [
    { cornerVentSlant: 0.05, cornerVentTaper: 0.5, cornerVentWidth: 0.09 },
    {},
    'compact',
    { form: { cornerVent: 'slot', cornerVentX: 0.43, cornerVentY: 0.2, cornerVentHeight: 0.18 } },
  ],
  ...['chrome', 'black'].map((v) => [{ intakeTrim: v }, {}, 'compact', { intake: 'wide' }]),
  [{ intakeTaper: [1, 0.8] }, {}, 'compact', { intake: 'wide' }],
  ...['slots', 'fangs'].map((v) => [{}, { intake: v }]),
  ...['round', 'rect', 'bar', 'none'].map((v) => [{ fogLamps: v }]),
  [{ fogTrim: 'chrome' }, {}, 'compact', { form: { fogLamps: 'round' } }],
  ...['silver', 'black'].map((v) => [{ skid: v }]),
  ...['chrome', 'black'].map((v) => [{ garnish: v }]),
  ...['black', 'silver'].map((v) => [{ diffuser: v }]),
  [{ bumperFinish: 'grey' }, {}, 'compact', { form: { bumperTrim: 0.2 } }],
  [{ bumperWrap: 0.1 }, {}, 'compact', { form: { bumperTrim: 0.2 } }],
  ...['grey', 'chrome', 'body'].map((v) => [
    { rockerFinish: v },
    {},
    'compact',
    { form: { rocker: 0.1 } },
  ]),
  ...['chrome', 'black'].map((v) => [{ rockerStrip: v }]),
  ...['board', 'tube'].map((v) => [{ sideSteps: v }]),
  [{ sideStepFinish: 'chrome' }, {}, 'compact', { form: { sideSteps: 'board' } }],
  [{ railStyle: 'feet' }, {}, 'compact', { form: { rails: true } }],
  ...['body', 'silver', 'black', 'ring'].map((v) => [
    { spareCover: v },
    {},
    'compact',
    { form: { spare: true } },
  ]),
  [{ hoodVents: 'centre' }],
  [{ sideIntakeZ: 0.2, sideIntakeDrop: 0.2 }, {}, 'compact', { form: { sideIntakes: true } }],
  // Lower-body cladding, side vents, shut lines and off-road hardware.
  [{ rockerRise: [0.1, 0.3] }, {}, 'compact', { form: { rocker: 0.1 } }],
  [{ bumperRise: [0.15, 0.08], bumperRiseFrom: 0.7 }, {}, 'compact', { form: { bumperTrim: 0.2 } }],
  [{ rubStrip: [0.1, 0.25] }],
  ...[
    { rubStripFinish: 'grey' },
    { rubStripSplit: true },
    { rubStripTail: true },
    { rubStripTaper: 0.6 },
  ].map((v) => [v, {}, 'compact', { form: { rubStrip: [0.1, 0.25] } }]),
  ...['slot', 'louvre', 'gill', 'spear', 'slash', 'scuttle', 'panel', 'scoop'].map((v) => [
    { fenderVent: v },
  ]),
  [
    { fenderVentFinish: 'body', fenderVentSize: [0.2, 0.06], fenderVentZ: 0.25, fenderVentY: 0.5 },
    {},
    'compact',
    { form: { fenderVent: 'slot' } },
  ],
  [{ fenderVentAngle: -40 }, {}, 'compact', { form: { fenderVent: 'slash' } }],
  [{ sideIntakes: 'scoop', sideIntakeSize: [0.3, 0.1], sideIntakeFinish: 'chrome' }],
  [{ sideIntakeAngle: 10 }, {}, 'compact', { form: { sideIntakes: 'slash' } }],
  ...['clamshell', 'lamps', 'arc'].map((v) => [{ hoodShut: v }]),
  [{ hoodShutDrop: 0.08 }, {}, 'compact', { form: { hoodShut: 'clamshell' } }],
  [{ hoodShutDip: 0.1 }, {}, 'compact', { form: { hoodShut: 'arc' } }],
  [{ flareProfile: 'trapezoid' }, {}, 'compact', { form: { flare: 0.06 } }],
  [
    { flareChamfer: 0.15, flareLean: 0.1 },
    {},
    'compact',
    { form: { flare: 0.06, flareProfile: 'trapezoid' } },
  ],
  ...['black', 'body'].map((v) => [{ doorHinges: v }]),
  [{ doorHinges: 'none' }, {}, 'compact', { bodyStyle: 'offroad' }],
  [{ hoodLatches: true }],
  [{ hoodLatchZ: 0.5 }, {}, 'compact', { form: { hoodLatches: true } }],
  [{ fenderTabs: true }],
  ...['red', 'black', 'chrome'].map((v) => [{ towHooks: v }]),
  [{ towHookX: 0.2, towHookY: 0.2 }, {}, 'compact', { form: { towHooks: 'black' } }],
  // A long wheelbase leaves room between the cab and the rear arch for the tunnel door.
  [{ gearTunnel: true }, {}, 'pickup', { wheelbase: 3.7 }],
  [{ lightBarY: 0.4 }, {}, 'compact', { form: { frontLightBar: true } }],
  ...[1.6, 0].map((v) => [{ mirrorScale: v }]),
  ...['at', 'mt'].map((v) => [{ tread: v }]),
  [{ deckGrille: 0.3 }],
  ...['black', 'chrome'].map((v) => [{ rollBar: v }, {}, 'pickup']),
  [{ tailgateCap: true }, {}, 'pickup'],
  // Side and trim finishes: mirrors, handles, pillars, belt, spoiler, fuel door, stripes.
  ...['black', 'chrome'].map((v) => [{ mirrorFinish: v }]),
  [{ mirrorFinish: 'roof' }, {}, 'compact', { form: { roofColor: '#2a2d30' } }],
  [{ mirrorShape: 'square' }],
  ...['black', 'chrome'].map((v) => [{ handleFinish: v }]),
  // The compact has blackPillar, so 'body' is the visible change.
  [{ cPillar: 'body' }],
  ...['body', 'roof'].map((v) => [
    { dPillar: v },
    {},
    'compact',
    { form: { roofColor: '#2a2d30' } },
  ]),
  [{ quarterApplique: 0.15 }],
  [{ quarterApplique: 0.15 }, {}, 'compact', { form: { dloEnd: -0.3 } }],
  ...['black', 'roof'].map((v) => [
    { spoilerFinish: v },
    {},
    'compact',
    { form: { roofColor: '#2a2d30' } },
  ]),
  ...['chrome', 'black'].map((v) => [{ beltTrim: v }]),
  [{ beltTrimKick: 0.2 }, {}, 'compact', { form: { beltTrim: 'chrome' } }],
  [{ beltStep: 0.06 }],
  [{ beltStepAt: -0.25, beltStepRun: 0.2 }, {}, 'compact', { form: { beltStep: 0.06 } }],
  ...['chrome', 'black'].map((v) => [{ dloSabre: v }]),
  [{ dloSabreEnd: -0.4, dloSabreWidth: 0.03 }, {}, 'compact', { form: { dloSabre: 'chrome' } }],
  ...['round', 'rect', 'none'].map((v) => [{ fuelDoor: v }]),
  ...['chrome', 'black'].map((v) => [{ fuelDoorFinish: v }]),
  [{ fuelDoorSide: 'right' }],
  [
    { fuelDoorZ: -0.2, fuelDoorDrop: 0.1, fuelDoorSize: 0.15 },
    {},
    'compact',
    { form: { fuelDoor: 'round' } },
  ],
  [{ stripes: 'full' }],
  [
    { stripeColor: '#ffffff', stripeWidth: 0.2, stripeGap: 0.08 },
    {},
    'compact',
    { form: { stripes: 'full' } },
  ],
  [{ sideStripe: '#ffffff' }],
  [
    {
      sideStripePattern: 'checker',
      sideStripeY: 0.3,
      sideStripeHeight: 0.08,
      sideStripeRise: 0.05,
    },
    {},
    'compact',
    { form: { sideStripe: '#ffffff' } },
  ],
  [{ garnish: 'accent', accentColor: '#2050c0' }],
  [{ roofFrame: 0.06 }, {}, 'compact', { form: { roofGlass: true, roofColor: '#c3c5c6' } }],
  [{ dPillarFin: 0.6 }],
  [{ beltDart: [0.4, 0.08] }],
  // Rear end: plates, lid shut line, reflectors, exhaust outlets, high stop lamp.
  [{ rearPlateY: 0.5 }],
  [{ frontPlateY: 0.05 }],
  [{ plateSize: 'eu' }],
  [{ plateRecess: 'none' }],
  ...['body', 'black'].map((v) => [
    { plateRecess: v },
    {},
    'compact',
    { form: { rearPlateY: 0.5 } },
  ]),
  [{ lidShut: 0.4 }],
  ...['bar', 'vertical'].map((v) => [{ rearReflectors: v }]),
  [{ reflectorY: 0.3, reflectorX: 0.35 }, {}, 'compact', { form: { rearReflectors: 'bar' } }],
  ...['pipe', 'rect', 'trapezoid'].map((v) => [
    { exhaustShape: v },
    {},
    'compact',
    { form: { exhaust: 'pair' } },
  ]),
  [{ exhaustSize: [0.2, 0.07], exhaustY: 0.1 }, {}, 'compact', { form: { exhaustShape: 'rect' } }],
  [{ highStop: true }],
  [{ highStop: true }, {}, 'pickup'],
  // Hood and front lamps.
  [{ hoodVents: 'cowl' }],
  ...['recess', 'panel', 'scoop'].map((v) => [
    { hoodVentStyle: v },
    {},
    'compact',
    { form: { hoodVents: true } },
  ]),
  [
    { hoodVentZ: 0.8, hoodVentX: 0.3, hoodVentSize: [0.2, 0.1] },
    {},
    'compact',
    { form: { hoodVents: true } },
  ],
  ...['black', 'roof'].map((v) => [
    { hoodFinish: v },
    {},
    'compact',
    { form: { roofColor: '#2a2d30' } },
  ]),
  [{ lampLowSize: [0.1, 0.18], lampLowX: 0.36 }, {}, 'compact', { lamps: 'split' }],
  ...['chrome', 'c'].map((v) => [{ lampLowTrim: v }, {}, 'compact', { lamps: 'split' }]),
  [{ lampLowDrl: 'post' }, {}, 'compact', { lamps: 'split' }],
  ...['bracket', 'slashes', 'zigzag'].map((v) => [{ lampDrl: v }]),
  [{ lampDropSide: 'outer' }, {}, 'compact', { form: { lampDrop: 0.12 } }],
  ...['round', 'marker', 'wrap', 'flare'].map((v) => [{ cornerLamp: v }]),
  [{ fogLamps: 'stack' }],
  [{ noseLid: [0.3, 0.12] }],
  [{ bandPixels: 6 }, {}, 'compact', { grille: 'band' }],
  [{ lampPixels: [5, 2] }],
  [{ lampSweep: 0.2 }, {}, 'compact', { lamps: 'twin-line' }],
  [{ lampMount: 'fender' }],
  [{ lampShape: 'teardrop' }, {}, 'compact', { form: { lampMount: 'fender' } }],
  [{ lampRake: 62 }, {}, 'compact', { form: { lampMount: 'fender' } }],
  // Muscle-car shapes (Mustang refit): shark-nose rake and brow, hips over the wheels.
  [{ noseRake: 0.08 }],
  [{ noseBrow: [0.035, 0.035] }],
  [{ noseBrow: 0.03 }],
  [{ haunch: 0.8 }],
  [{ haunch: [0.4, 0.8] }],
  [{ haunchRun: [0.7, 3] }, {}, 'compact', { form: { haunch: 0.8 } }],
  // Big-rig pickup faces (Ram refits): dropped fenders, crossbar grilles, bright surrounds,
  // tall-sidewall rims, bumper pads, full-length lower two-tone, twin-bowl lamps.
  [{ fenderDrop: 0.15 }, {}, 'pickup'],
  [{ grilleCross: [0.08, 0.035] }, {}, 'pickup', { grille: 'mesh' }],
  [
    { grilleCross: [0.1, 0.04, 0.6] },
    {},
    'pickup',
    { grille: 'mesh', form: { grilleFill: 'bars' } },
  ],
  [{ grilleTrim: 'bright' }],
  [
    { grilleTrim: 'bright' },
    {},
    'pickup',
    { grille: 'mesh', form: { grilleCross: [0.08, 0.035] } },
  ],
  [{ rimRatio: 0.54 }],
  [{ rimRatio: 0.53 }, {}, 'pickup', { form: { wheelStyle: 'steel' } }],
  [{ bumperPad: 0.06 }, {}, 'pickup', { form: { bumperFinish: 'chrome' } }],
  [{ bumperPad: [0.05, 0.04] }, {}, 'compact', { form: { bumperFinish: 'body' } }],
  [
    { sideStripeSpan: [0.46, -0.44] },
    {},
    'pickup',
    { form: { sideStripe: '#b4b8ba', sideStripeY: 0, sideStripeHeight: 0.3 } },
  ],
  [{ lampBowl: 0.05 }],
  // [form option, recipe option, generic, context the option needs (in both builds)]
].map(([form, recipe = {}, slug = 'compact', given = {}]) => ({
  slug,
  name: `${slug} ${JSON.stringify({ ...given.form, ...recipe, ...form })}`,
  form,
  recipe,
  given,
}));

// What the options are compared with, whatever the generic cars themselves wear: a plain round
// wheel, painted fittings, a black pillar and a visible exhaust.
const NEUTRAL = {
  compact: {
    bumperTrim: [0.08, 0.12],
    noseRound: undefined,
    noseCorner: undefined,
    tailCorner: undefined,
    exhaust: 'single',
    blackPillar: true,
    handleFinish: undefined,
    handleStyle: undefined,
    mirrorShape: undefined,
    mirrorFinish: undefined,
    mirrorFoot: undefined,
    rearPlateY: undefined,
    wheelStyle: undefined,
    spokes: undefined,
    wheelFinish: undefined,
    spoiler: undefined,
  },
  pickup: {},
};

describe('road vehicle fascia, wheel, trim and accessory options', () => {
  it.each(variants)('$name changes the build', ({ slug, form, recipe, given }) => {
    const base = structuredClone(generic[slug].recipe);
    Object.assign(base.form, NEUTRAL[slug]);
    // The recipe's own options, without the vehicle's coachwork module drawing over them.
    const context = {
        ...base,
        ...given,
        coachwork: false,
        form: { ...base.form, ...given.form },
      },
      reference = signature(context),
      result = signature({ ...context, ...recipe, form: { ...context.form, ...form } });
    expect(Number.isFinite(result.sum)).toBe(true);
    expect(
      result.count !== reference.count ||
        Math.abs(result.sum - reference.sum) > 1e-3 ||
        result.materials !== reference.materials,
      'the option changes nothing',
    ).toBe(true);
    for (const [key, value] of Object.entries(form))
      if (key in ROAD_FASCIA_STYLES.form)
        expect(ROAD_FASCIA_STYLES.form[key], `form.${key}`).toContain(value);
    for (const key of ['grille', 'lamps', 'tail', 'intake'])
      if (recipe[key] !== undefined) expect(ROAD_FASCIA_STYLES[key], key).toContain(recipe[key]);
  });
});
