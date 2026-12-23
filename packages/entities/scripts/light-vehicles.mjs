/**
 * Light vehicles built with fleet-geometry's cycle tools: a shared electric kick scooter, a
 * skateboard and an electric skateboard. Each entry has the frame cycleGeometry() reads (head
 * angle and offset, rider contacts) and a builder handed the tools of fleetModel's cycle branch.
 * Dimensions come from common real machines of each class, scaled from published geometry; no
 * maker's styling, name or emblem is copied.
 */
import * as T from 'three';
import { foldedShell, SNOW_VEHICLES, sheet } from './snow-vehicles.mjs';
import { smoothSurface } from './surface-normals.mjs';
import { detailKit, switchPod } from './vehicle-detail.mjs';
import { panelTools } from './vehicle-interiors.mjs';

/** A detail group tilted about x at `at` (an instrument face reading up toward the rider). */
function tilted(kit, at, tilt, build) {
  const face = new T.Group();
  face.position.set(...at);
  face.rotation.x = tilt;
  kit.root.add(face);
  const k = detailKit(face, 'instrument-face');
  build(k, panelTools(k));
  k.finish();
}

/** Wheel group and its spin child (the client spins the first child), parented to `parent`. */
function wheelGroup(parent, name, at) {
  const g = new T.Group();
  g.name = name;
  g.position.set(...at);
  parent.add(g);
  const spin = new T.Group();
  spin.name = `${name}-spin`;
  g.add(spin);
  return { g, spin };
}

/**
 * Small solid wheel on an x axle: a rounded tyre (or urethane wheel) turned from a profile, a
 * recessed core and a hub cap each side.
 */
function smallWheel(k, spin, radius, width, tyre, core, { lip = 0.35, coreRadius = 0.55 } = {}) {
  const half = width / 2;
  const round = Math.min(half, radius * lip);
  const profile = [];
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 6;
    profile.push(
      new T.Vector2(radius - round + Math.cos(a) * round, Math.sin(a) * (half - 0.0005)),
    );
  }
  profile.unshift(new T.Vector2(radius * coreRadius, -half * 0.92));
  profile.push(new T.Vector2(radius * coreRadius, half * 0.92));
  const lathe = new T.LatheGeometry(profile, 20).rotateZ(Math.PI / 2);
  k.mesh(spin, lathe, tyre, 'tyre');
  k.cylinderX(spin, [0, 0, 0], radius * coreRadius, width * 0.86, core, 16);
  for (const side of [-1, 1])
    k.cylinderX(spin, [side * width * 0.44, 0, 0], radius * 0.22, 0.004, k.materials.metal, 10);
}

/** Skateboard deck sections [z, half-width, bottom, top]: rounded ends rising into kicktails. */
function deckSections({ length, width, flat, kick, bottom, thick, steps = 14 }) {
  const half = length / 2,
    w = width / 2;
  // Stations crowd toward the rounded nose and tail.
  const zs = [];
  for (let i = 0; i <= steps; i++) zs.push(-half * Math.cos((Math.PI * i) / steps));
  const shoulder = half - w;
  return zs.map((z) => {
    const a = Math.abs(z);
    const end = a > shoulder ? Math.sqrt(Math.max(0, 1 - Math.pow((a - shoulder) / w, 2))) : 1;
    const t = a > flat ? (a - flat) / (half - flat) : 0;
    const lift = kick * t * t;
    const hw = Math.max(0.012, w * end);
    return [z, hw, bottom + lift, bottom + lift + thick];
  });
}

/**
 * A skateboard truck at z: baseplate and bushings fixed under the deck, the hanger, axle and two
 * wheels in the turning group `name` (posed about y from the steering signal).
 */
function truck(k, name, z, { deckBottom, axleY, hanger, axle, wheel, urethane, side }) {
  const { metal, dark, cream } = k.materials;
  const plateY = deckBottom - 0.004;
  k.box(k.body, [0.064, 0.008, 0.095], [0, plateY, z], metal, `${name}-baseplate`);
  k.box(k.body, [0.07, 0.004, 0.1], [0, deckBottom - 0.001, z], dark);
  // Kingpin and bushings angle from the plate down toward the hanger's pivot cup.
  const pivotZ = z + side * 0.034;
  k.rod(
    k.body,
    [0, plateY - 0.004, z - side * 0.006],
    [0, axleY + 0.016, z + side * 0.006],
    0.0045,
    metal,
  );
  k.mesh(k.body, new T.CylinderGeometry(0.014, 0.014, 0.012, 12), cream).position.set(
    0,
    axleY + 0.022,
    z + side * 0.006,
  );
  k.rod(
    k.body,
    [0, plateY - 0.004, pivotZ - side * 0.012],
    [0, axleY + 0.01, pivotZ],
    0.007,
    metal,
  );
  const g = new T.Group();
  g.name = name;
  g.position.set(0, axleY, z);
  k.body.add(g);
  // Hanger: a cast bar thickest at its middle, the pivot arm and kingpin boss rising from it.
  k.mesh(
    g,
    new T.CylinderGeometry(0.009, 0.014, hanger, 10).rotateZ(Math.PI / 2),
    metal,
    `${name}-hanger`,
  ).position.set(-hanger / 4, 0.004, 0);
  k.mesh(
    g,
    new T.CylinderGeometry(0.014, 0.009, hanger, 10).rotateZ(Math.PI / 2),
    metal,
  ).position.set(hanger / 4, 0.004, 0);
  k.rod(g, [0, 0.006, 0], [0, 0.016, side * 0.034], 0.008, metal);
  k.cylinderX(g, [0, 0.014, side * 0.006], 0.016, 0.03, metal, 12);
  k.rod(g, [-axle, 0, 0], [axle, 0, 0], 0.004, metal, 6);
  for (const [suffix, x] of [
    ['left', axle - wheel.width / 2 - 0.002],
    ['right', -(axle - wheel.width / 2 - 0.002)],
  ]) {
    const { spin } = wheelGroup(g, `wheel-${name.replace('truck-', '')}-${suffix}`, [x, 0, 0]);
    smallWheel(k, spin, wheel.radius, wheel.width, urethane, cream, {
      lip: 0.3,
      coreRadius: 0.5,
    });
    k.cylinderX(spin, [0, 0, 0], 0.011, wheel.width * 0.9, metal, 10);
  }
  return g;
}

function buildBoard(k, electric) {
  const { body, materials, material } = k;
  const { paint, dark, metal, deck } = materials;
  const spec = electric
    ? {
        length: 0.97,
        width: 0.25,
        flat: 0.3,
        kick: 0.045,
        thick: 0.014,
        wheelbase: k.s.wheelbase,
        wheel: { radius: k.s.wheelRadius, width: 0.052 },
        hanger: 0.15,
        axle: 0.115,
      }
    : {
        length: 0.8,
        width: 0.21,
        flat: 0.2,
        kick: 0.055,
        thick: 0.012,
        wheelbase: k.s.wheelbase,
        wheel: { radius: k.s.wheelRadius, width: 0.032 },
        hanger: 0.13,
        axle: 0.104,
      };
  const axleY = spec.wheel.radius;
  // Deck bottom: axle to baseplate is a truck's height, plus a riser on the larger wheels.
  const deckBottom = axleY + (electric ? 0.062 : 0.053);
  const sections = deckSections({ ...spec, bottom: deckBottom, steps: 30 });
  // Laminated maple core showing at the edges, grip tape over the top, a painted graphic under.
  k.shell(body, sections, deck, 'deck', { e: 5, n: 16 });
  k.shell(
    body,
    sections.map(([z, w, , t]) => [z, Math.max(0.008, w - 0.004), t - 0.0006, t + 0.0012]),
    dark,
    'grip-tape',
    { e: 6, n: 16 },
  );
  k.shell(
    body,
    sections.map(([z, w, b]) => [z, Math.max(0.008, w - 0.006), b - 0.0012, b + 0.0006]),
    paint,
    'deck-graphic',
    { e: 6, n: 16 },
  );
  const urethane = material(
    'urethane-wheels',
    electric ? '#3a3f44' : '#e7dfc8',
    0,
    electric ? 0.75 : 0.55,
  );
  const tk = {
    ...k,
    materials: {
      ...materials,
      cream: material('bushings', electric ? '#d0a03c' : '#c9572f', 0, 0.6),
    },
  };
  for (const [name, z, side] of [
    ['truck-front', spec.wheelbase / 2, -1],
    ['truck-rear', -spec.wheelbase / 2, 1],
  ])
    truck(tk, name, z, {
      deckBottom,
      axleY,
      hanger: spec.hanger,
      axle: spec.axle,
      wheel: spec.wheel,
      urethane,
      side,
    });
  // Mounting bolts: four heads through the grip tape over each baseplate.
  const top = deckBottom + spec.thick + 0.0014;
  for (const z of [spec.wheelbase / 2, -spec.wheelbase / 2])
    for (const dx of [-0.02, 0.02])
      for (const dz of [-0.028, 0.028])
        k.mesh(body, new T.CylinderGeometry(0.0045, 0.0045, 0.002, 8), metal).position.set(
          dx,
          top,
          z + dz,
        );
  if (!electric) return;
  // Electric: battery enclosure between the trucks, motor on the rear hanger's right, its belt
  // and pulley guard, a charge port and power button; small lamps front and rear.
  const under = deckBottom - 0.002;
  k.shell(
    body,
    [
      [0.22, 0.05, under - 0.03, under],
      [0.19, 0.075, under - 0.042, under],
      [-0.17, 0.075, under - 0.042, under],
      [-0.2, 0.05, under - 0.03, under],
    ],
    dark,
    'battery-enclosure',
    { e: 3.2, bottom: 0.25 },
  );
  for (let i = -3; i <= 3; i++)
    k.box(body, [0.12, 0.003, 0.006], [0, under - 0.043, i * 0.05], metal);
  k.box(body, [0.03, 0.012, 0.02], [0.06, under - 0.02, -0.19], metal, 'power-button');
  const rear = body.getObjectByName('truck-rear');
  // The motor hangs from the hanger behind the axle, inboard of the right wheel; a guard covers
  // the belt down to that wheel's pulley.
  k.cylinderX(rear, [-0.036, 0.002, -0.05], 0.026, 0.04, metal, 14);
  k.cylinderX(rear, [-0.016, 0.002, -0.05], 0.027, 0.006, dark, 14);
  k.box(rear, [0.006, 0.06, 0.1], [-0.058, 0.002, -0.026], dark, 'belt-guard');
}

/**
 * Shared electric kick scooter: a thick battery deck, a raked stem carrying the bars, display,
 * lamp and phone mount, small pneumatic wheels with a fender over each, a kickstand.
 */
function buildKickScooter(k) {
  const { s, G, root, body, materials } = k;
  const { paint, dark, metal, cream } = materials;
  const { R, F, axisAt } = G;
  // Wheels: pneumatic tyres on five-spoke alloy rims.
  const tyreW = 0.055;
  const rear = wheelGroup(root, 'wheel-rear', R);
  const front = wheelGroup(root, 'wheel-front', F);
  for (const w of [rear, front]) {
    smallWheel(k, w.spin, s.wheelRadius, tyreW, dark, metal, { lip: 0.4, coreRadius: 0.62 });
    k.cylinderX(w.spin, [0, 0, 0], 0.032, 0.07, dark, 14);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const spoke = k.box(w.spin, [0.03, s.wheelRadius * 0.42, 0.016], [0, 0, 0], metal);
      spoke.rotation.x = a;
      spoke.position.set(0, Math.cos(a) * 0.055, Math.sin(a) * 0.055);
    }
  }
  const fork = k.steered(front.g, G.tilt);
  const handlebar = new T.Group();
  handlebar.name = 'handlebar';
  handlebar.position.set(...G.pivot);
  root.add(handlebar);
  const bars = k.steered(handlebar, G.barTilt);
  // Deck: a deep rounded slab holding the battery, a rubber mat in a shallow tray on top.
  const top = G.deck.top,
    bottom = G.deck.bottom;
  k.shell(
    body,
    [
      [G.deck.rear, 0.07, bottom + 0.012, top - 0.004],
      [G.deck.rear + 0.03, 0.088, bottom, top],
      [G.deck.front - 0.05, 0.09, bottom, top],
      [G.deck.front, 0.08, bottom + 0.006, top],
    ],
    paint,
    'deck',
    { e: 3.4, bottom: 0.18 },
  );
  k.box(
    body,
    [0.15, 0.004, G.deck.front - G.deck.rear - 0.08],
    [0, top + 0.001, (G.deck.front + G.deck.rear) / 2],
    dark,
    'deck-mat',
  );
  for (let i = -6; i <= 6; i++)
    k.box(
      body,
      [0.14, 0.003, 0.008],
      [0, top + 0.004, (G.deck.front + G.deck.rear) / 2 + i * 0.036],
      dark,
    );
  // Side light strips and the underside skid plate.
  for (const side of [-1, 1])
    k.box(body, [0.006, 0.012, 0.36], [side * 0.0885, (top + bottom) / 2, -0.03], metal);
  k.box(body, [0.13, 0.006, 0.42], [0, bottom - 0.002, -0.03], dark, 'skid-plate');
  // Neck: the deck's front sweeps up into the steering head.
  const head0 = axisAt(G.headBottom),
    head1 = axisAt(G.headTop);
  k.shell(
    body,
    [
      [G.deck.front - 0.06, 0.082, bottom + 0.004, top],
      [G.deck.front, 0.075, bottom + 0.012, top + 0.02],
      [G.deck.front + 0.05, 0.066, bottom + 0.06, top + 0.07],
      [head0[2] - 0.035, 0.052, head0[1] - 0.075, head0[1] + 0.012],
      [head0[2] + 0.004, 0.042, head0[1] - 0.045, head0[1] + 0.03],
    ],
    paint,
    'neck',
    { e: 2.8 },
  );
  k.tube(body, [head0, head1], 0.036, paint, 14, 'steering-head');
  k.tube(body, [axisAt(G.headTop - 0.012), axisAt(G.headTop + 0.004)], 0.039, dark, 14);
  // Fork: a single-sided crown and twin legs to the axle; the fender turns with it.
  const crown = axisAt(G.headBottom - 0.02);
  k.box(fork, [0.11, 0.04, 0.05], crown, dark, 'fork-crown');
  for (const x of [-0.042, 0.042])
    k.tube(
      fork,
      [
        [x, crown[1] - 0.01, crown[2] + 0.004],
        [x, F[1], F[2]],
      ],
      0.014,
      dark,
      8,
    );
  k.fender(fork, F, s.wheelRadius + 0.018, -25, 62, 0.042, 0.018, paint, 'front-fender', 12);
  // Stem: a deep rounded tube, the folding latch at its foot, display and bars at its head.
  const stem0 = axisAt(G.headTop + 0.004),
    stem1 = axisAt(G.grip[1] - 0.02);
  const dir = new T.Vector3(0, stem1[1] - stem0[1], stem1[2] - stem0[2]);
  const length = dir.length();
  dir.normalize();
  k.barrel(
    bars,
    stem0,
    dir.toArray(),
    [
      [0, 1.15],
      [0.03, 1.15],
      [0.04, 1],
      [length - 0.02, 1],
      [length, 0.9],
    ],
    [0.027, 0.034],
    paint,
    { n: 14, e: 2.6 },
  );
  const latch = axisAt(G.headTop + 0.06);
  k.box(bars, [0.06, 0.05, 0.035], [0, latch[1], latch[2] - 0.035], dark, 'stem-latch');
  const [gx, gy, gz] = G.grip;
  k.tube(
    bars,
    [
      [-gx - 0.01, gy, gz + 0.006],
      [gx + 0.01, gy, gz + 0.006],
    ],
    0.012,
    metal,
    10,
    'bars',
  );
  for (const side of [-1, 1])
    k.tube(
      bars,
      [
        [side * (gx - 0.075), gy, gz + 0.005],
        [side * (gx + 0.018), gy, gz + 0.003],
      ],
      0.0175,
      dark,
      12,
    );
  // Bar housing: display above the clamp, angled up toward the rider.
  k.shell(
    bars,
    [
      [gz - 0.045, 0.04, gy - 0.02, gy + 0.025],
      [gz - 0.02, 0.07, gy - 0.025, gy + 0.035],
      [gz + 0.04, 0.07, gy - 0.025, gy + 0.03],
      [gz + 0.06, 0.045, gy - 0.02, gy + 0.018],
    ],
    paint,
    'bar-housing',
    { e: 3, top: 0.15 },
  );
  // Headlamp on the stem's face and a reflector below; the phone cradle above the display.
  const lampAt = axisAt(0.82);
  k.lamp(bars, [0, lampAt[1], lampAt[2] + 0.04], 0.026, 0.03, dark);
  const plate = axisAt(0.6);
  k.box(bars, [0.075, 0.12, 0.006], [0, plate[1], plate[2] + 0.034], cream, 'share-plate');
  // Rear: dropouts from the deck to the axle, a fender (the foot brake) and the tail lamp.
  for (const x of [-0.045, 0.045])
    k.tube(
      body,
      [
        [x, bottom + 0.035, G.deck.rear + 0.04],
        [x, R[1] + 0.01, R[2]],
      ],
      0.013,
      dark,
      8,
    );
  k.cylinderX(body, R, 0.012, 0.11, metal, 10);
  k.fender(body, R, s.wheelRadius + 0.018, -112, 30, 0.045, 0.02, paint, 'rear-fender', 12);
  // Stays from the axle carry the rear fender.
  for (const side of [-1, 1])
    k.rod(
      body,
      [side * 0.05, R[1], R[2]],
      [side * 0.043, R[1] + 0.112, R[2] - 0.1],
      0.005,
      dark,
      5,
    );
  k.box(
    body,
    [0.05, 0.022, 0.012],
    [0, R[1] + 0.06, R[2] - s.wheelRadius - 0.03],
    materials.red,
    'tail-lamp',
  );
  // Kickstand folded along the left of the deck.
  k.tube(
    body,
    [
      [0.078, bottom + 0.012, -0.02],
      [0.105, bottom - 0.035, -0.2],
    ],
    0.009,
    dark,
    6,
  );
}

/** Close detail for the kick scooter: brake lever, thumb throttle, bell, display, plate marks. */
function kickScooterDetail(root, s) {
  const G = s.cycleFrame;
  const frame = root.getObjectByName('handlebar-frame');
  const controls = detailKit(frame, 'rider-controls');
  const [gx, gy, gz] = G.grip;
  // Brake lever on the left grip, thumb throttle on the right, a bell inboard of the left grip.
  controls.box([0.03, 0.022, 0.035], [gx - 0.09, gy + 0.01, gz + 0.02], controls.dark);
  controls.rod([gx - 0.08, gy + 0.004, gz + 0.04], [gx + 0.01, gy - 0.012, gz + 0.065], 0.005);
  controls.box([0.032, 0.03, 0.022], [-(gx - 0.085), gy + 0.008, gz - 0.012], controls.dark);
  controls.box([0.022, 0.006, 0.026], [-(gx - 0.105), gy + 0.008, gz - 0.03], controls.dark);
  controls.add(new T.SphereGeometry(0.018, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), controls.metal, [
    gx - 0.13,
    gy + 0.012,
    gz,
  ]);
  tilted(controls, [0, gy + 0.034, gz + 0.012], 1.15, (_k, p) =>
    p.display(0, 0, 0, 0.07, 0.035, 'ride'),
  );
  // Phone cradle: two jaws on a stalk ahead of the display.
  controls.rod([0, gy + 0.024, gz + 0.045], [0, gy + 0.075, gz + 0.07], 0.006, controls.dark);
  // The brake cable loops from the lever into the head of the stem.
  controls.path(
    [
      [gx - 0.1, gy + 0.004, gz + 0.036],
      [gx - 0.15, gy - 0.015, gz + 0.07],
      [0.03, gy - 0.09, gz + 0.075],
      [0.012, gy - 0.12, gz + 0.055],
    ],
    0.003,
    controls.dark,
  );
  controls.box([0.08, 0.008, 0.012], [0, gy + 0.075, gz + 0.07], controls.dark);
  controls.finish();
  // Fleet marks on the stem plate: an operator name above a scan code.
  const d = detailKit(frame, 'fleet-marks');
  const at = G.axisAt(0.6);
  d.text('BENDY', [0, at[1] + 0.035, at[2] + 0.0385], 0.016, 0, d.dark);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      if ((i * 7 + j * 3 + i * j) % 3 !== 0)
        d.box(
          [0.008, 0.008, 0.001],
          [-0.02 + i * 0.01, at[1] - 0.02 + j * 0.01, at[2] + 0.0375],
          d.dark,
        );
  d.finish();
}

/** Steered wheels and bars shared by the mopeds: returns the fork and bar frames. */
function mopedChassis(k, style) {
  const { G, root } = k;
  const [rearTire, frontTire] = Array.isArray(G.tire[0]) ? G.tire : [G.tire, G.tire];
  const rear = k.cycleWheel('wheel-rear', G.R, rearTire, style);
  const front = k.cycleWheel('wheel-front', G.F, frontTire, style);
  const fork = k.steered(front, G.tilt);
  const handlebar = new T.Group();
  handlebar.name = 'handlebar';
  handlebar.position.set(...G.pivot);
  root.add(handlebar);
  const bars = k.steered(handlebar, G.barTilt);
  // Fork legs run parallel to the steering axis, through the axle.
  const legs = (x, y) => [x, y, G.F[2] - (y - G.F[1]) / Math.tan(G.ha)];
  return { rear, front, fork, bars, legs };
}

/** Handlebar tubes from a cover out to rubber grips (bars frame). */
function mopedBars(k, bars, from) {
  const { dark, metal } = k.materials;
  const [gx, gy, gz] = k.G.grip;
  for (const side of [-1, 1]) {
    k.tube(
      bars,
      [
        [side * from, gy, gz + 0.06],
        [side * (gx + 0.05), gy, gz - 0.012],
      ],
      0.011,
      metal,
      8,
    );
    k.tube(
      bars,
      [
        [side * (gx - 0.055), gy, gz + 0.012],
        [side * (gx + 0.055), gy, gz - 0.012],
      ],
      0.0175,
      dark,
      10,
    );
  }
}

/**
 * Underbone moped (the step-through commuter of South and Southeast Asia): a pressed backbone
 * under a plastic tunnel, leg shields, a horizontal single beneath it, telescopic fork, 17-inch
 * spoked wheels, chain case and twin shocks, a long seat and a rear rack.
 */
function buildUnderbone(k) {
  const { G, body, materials } = k;
  const { paint, cream, dark, metal, red } = materials;
  const { R, F, axisAt } = G;
  const { fork, bars, legs } = mopedChassis(k, 'wire');
  // Telescopic fork: shrouded stanchions, rubber gaiters and alloy sliders to the axle.
  const yoke = 0.74;
  for (const side of [-1, 1]) {
    const x = side * G.forkWidth;
    k.tube(fork, [legs(x, yoke + 0.03), legs(x, 0.6)], 0.024, paint, 10);
    k.tube(fork, [legs(x, 0.6), legs(x, 0.5)], 0.027, dark, 10);
    k.tube(fork, [legs(x, 0.5), legs(x, F[1] + 0.03)], 0.023, metal, 10);
    k.box(fork, [0.03, 0.05, 0.06], legs(x, F[1] + 0.01), metal);
  }
  k.box(fork, [G.forkWidth * 2 + 0.055, 0.03, 0.055], legs(0, yoke), paint, 'bottom-yoke');
  k.cylinderX(fork, F, 0.012, G.forkWidth * 2 + 0.08, metal, 10);
  k.fender(fork, F, G.rf + 0.03, -38, 64, 0.06, 0.045, paint, 'front-fender', 12);
  // Steering-head cover: a rounded shell round the head tube below the bars.
  const head0 = axisAt(G.headBottom - 0.1),
    head1 = axisAt(G.headTop);
  const up = new T.Vector3(0, head1[1] - head0[1], head1[2] - head0[2]);
  const span = up.length();
  up.normalize();
  k.barrel(
    body,
    head0,
    up.toArray(),
    [
      [0, 0.72],
      [0.05, 1],
      [span - 0.02, 1],
      [span + 0.02, 0.8],
    ],
    [0.075, 0.07],
    paint,
    { n: 14, e: 2.4 },
  );
  // Leg shields: a broad curved panel ahead of the rider's shins, wrapping the head cover.
  const rows = [
    [0.33, 0.29, 0.24, 0.1],
    [0.45, 0.33, 0.275, 0.19],
    [0.6, 0.355, 0.295, 0.215],
    [0.74, 0.34, 0.285, 0.2],
    [0.86, 0.3, 0.255, 0.14],
    [0.92, 0.27, 0.235, 0.085],
  ];
  k.ringLoft(
    body,
    rows.map(([y, front, back, hw]) => {
      const n = 7;
      const outer = Array.from({ length: n }, (_, i) => {
        const x = -hw + (2 * hw * i) / (n - 1);
        return [
          x,
          y,
          back + 0.025 + (front - back - 0.025) * Math.sqrt(Math.max(0, 1 - (x / hw) * (x / hw))),
        ];
      });
      const inner = outer.map(([x, , z]) => [x * 0.97, y, Math.max(back, z - 0.03)]).reverse();
      return [...outer, ...inner];
    }),
    cream,
    'leg-shield',
  );
  // The backbone's plastic tunnel: down from the head cover, low through the step-through,
  // rising under the seat.
  k.tube(
    body,
    new T.CatmullRomCurve3(
      [
        [0, 0.68, 0.3],
        [0, 0.56, 0.23],
        [0, 0.485, 0.09],
        [0, 0.485, -0.08],
        [0, 0.55, -0.2],
      ].map((p) => new T.Vector3(...p)),
      false,
      'centripetal',
    )
      .getPoints(9)
      .map((v) => v.toArray()),
    0.062,
    paint,
    12,
    'tunnel',
  );
  // Vents through the shields that pass the wheel's air to the cylinder.
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const slot = k.box(
        body,
        [0.075, 0.011, 0.016],
        [side * 0.105, 0.455 + i * 0.03, 0.323 + i * 0.005],
        dark,
        'shield-vent',
      );
      slot.rotation.y = side * 0.22;
    }
  // Body under the seat: side covers bulging over the frame, tapering to the tail.
  k.shell(
    body,
    [
      [-0.1, 0.09, 0.47, 0.6],
      [-0.18, 0.15, 0.42, 0.69],
      [-0.36, 0.165, 0.44, 0.715],
      [-0.56, 0.155, 0.5, 0.715],
      [-0.74, 0.12, 0.57, 0.705],
      [-0.86, 0.07, 0.61, 0.69],
    ],
    paint,
    'side-covers',
    { e: 2.5, top: 0.15, bottom: 0.1 },
  );
  // Seat: a long dual seat, rounded nose, slight step for the pillion.
  k.shell(
    body,
    [
      [-0.08, 0.07, 0.7, 0.745],
      [-0.13, 0.125, 0.698, 0.775],
      [-0.32, 0.135, 0.7, 0.782],
      [-0.55, 0.13, 0.702, 0.792],
      [-0.74, 0.11, 0.704, 0.785],
      [-0.81, 0.07, 0.708, 0.765],
    ],
    dark,
    'saddle',
    { e: 2.8, top: 0.2, bottom: 0.3 },
  );
  // Engine: crankcase under the tunnel, a finned horizontal barrel pointing forward.
  k.shell(
    body,
    [
      [0.1, 0.07, 0.2, 0.36],
      [0.04, 0.12, 0.17, 0.41],
      [-0.18, 0.125, 0.17, 0.42],
      [-0.28, 0.09, 0.2, 0.38],
    ],
    metal,
    'crankcase',
    { e: 2.6 },
  );
  k.barrel(
    body,
    [0, 0.31, 0.08],
    [0, 0.12, 0.9928],
    k.fins(0.02, 0.2, 7, 0.78),
    [0.062, 0.058],
    metal,
    { n: 12, e: 3 },
  );
  k.shell(
    body,
    [
      [-0.06, 0.035, 0.24, 0.34, 0.135],
      [-0.2, 0.035, 0.22, 0.36, 0.135],
    ],
    metal,
  );
  // Exhaust down from the head, along the right and into a shielded silencer by the wheel.
  k.tube(
    body,
    [
      [0, 0.28, 0.27],
      [-0.04, 0.17, 0.22],
      [-0.11, 0.15, 0.04],
      [-0.15, 0.19, -0.26],
    ],
    0.022,
    metal,
    8,
  );
  k.barrel(
    body,
    [-0.155, 0.2, -0.26],
    [0, 0.14, -0.9902],
    [
      [0, 0.55],
      [0.05, 1],
      [0.4, 1],
      [0.46, 0.7],
    ],
    [0.046, 0.046],
    metal,
    { n: 12, e: 2 },
  );
  k.shell(
    body,
    [
      [-0.32, 0.03, 0.245, 0.3, -0.19],
      [-0.62, 0.03, 0.285, 0.34, -0.19],
    ],
    dark,
  );
  // Swingarm, chain case on the left, twin shocks, rear fender, rack, tail lamp and plate.
  for (const side of [-1, 1])
    k.tube(
      body,
      [
        [side * 0.09, 0.33, -0.12],
        [side * 0.085, R[1], R[2]],
      ],
      0.02,
      dark,
      8,
    );
  k.shell(
    body,
    [
      [-0.1, 0.022, 0.25, 0.37, 0.115],
      [-0.16, 0.026, 0.21, 0.38, 0.115],
      [-0.6, 0.026, 0.22, 0.35, 0.115],
      [-0.66, 0.022, 0.25, 0.33, 0.115],
    ],
    dark,
    'chain-case',
    { e: 2.6 },
  );
  for (const side of [-1, 1]) {
    k.tube(
      body,
      [
        [side * 0.115, R[1] + 0.04, R[2] + 0.04],
        [side * 0.12, 0.5, -0.5],
      ],
      0.012,
      metal,
      8,
    );
    k.tube(
      body,
      [
        [side * 0.12, 0.49, -0.505],
        [side * 0.125, 0.69, -0.47],
      ],
      0.026,
      dark,
      10,
    );
  }
  k.fender(body, R, G.rr + 0.035, -98, 28, 0.075, 0.06, paint, 'rear-fender', 12);
  k.tube(
    body,
    [
      [0.12, 0.79, -0.6],
      [0.125, 0.8, -0.82],
      [0.08, 0.805, -0.9],
      [-0.08, 0.805, -0.9],
      [-0.125, 0.8, -0.82],
      [-0.12, 0.79, -0.6],
    ],
    0.011,
    metal,
    6,
  );
  for (const x of [-0.05, 0.05])
    k.tube(
      body,
      [
        [x, 0.75, -0.8],
        [x, 0.803, -0.83],
        [x, 0.805, -0.9],
      ],
      0.007,
      metal,
      6,
    );
  for (const z of [-0.83, -0.865])
    k.rod(body, [-0.12, 0.802, z], [0.12, 0.802, z], 0.006, metal, 6);
  // The rack's posts stand on the tail beside the lamp's housing.
  for (const side of [-1, 1])
    k.rod(body, [side * 0.075, 0.67, -0.8], [side * 0.115, 0.8, -0.83], 0.008, metal, 6);
  k.barrel(
    body,
    [0, G.tail[1], G.tail[0]],
    [0, -0.1, -0.995],
    [
      [0, 1],
      [0.035, 1],
      [0.05, 0.75],
    ],
    [0.06, 0.035],
    red,
    { n: 12, e: 2.4 },
  );
  k.shell(
    body,
    [
      [-0.82, 0.055, 0.665, 0.735],
      [-0.886, 0.052, 0.685, 0.752],
    ],
    dark,
    'lamp-housing',
    { e: 3 },
  );
  k.box(body, [0.16, 0.11, 0.008], [0, 0.55, -0.93], dark, 'plate');
  k.tube(
    body,
    [
      [0, 0.66, -0.84],
      [0, 0.6, -0.905],
      [0, 0.53, -0.924],
    ],
    0.014,
    dark,
    6,
  );
  // Footpegs, gear pedal, kick starter and side stand.
  for (const side of [-1, 1]) {
    k.tube(
      body,
      [
        [side * 0.05, 0.29, -0.04],
        [side * 0.2, 0.29, -0.04],
      ],
      0.01,
      metal,
      6,
    );
    k.cylinderX(body, [side * 0.17, 0.29, -0.04], 0.018, 0.08, dark, 8);
  }
  k.tube(
    body,
    [
      [0.12, 0.3, 0.0],
      [0.14, 0.33, 0.17],
    ],
    0.008,
    metal,
    6,
  );
  k.tube(
    body,
    [
      [-0.12, 0.34, -0.1],
      [-0.135, 0.36, -0.28],
    ],
    0.009,
    metal,
    6,
  );
  k.tube(
    body,
    [
      [0.08, 0.2, -0.1],
      [0.12, 0.08, -0.32],
    ],
    0.012,
    dark,
    6,
  );
  // Handlebar cover: headlamp in its nose, the bars leaving its flanks.
  const [, gy, gz] = G.grip;
  k.shell(
    bars,
    [
      [gz - 0.06, 0.07, gy - 0.05, gy + 0.03],
      [gz - 0.02, 0.15, gy - 0.07, gy + 0.045],
      [gz + 0.08, 0.15, gy - 0.075, gy + 0.05],
      [gz + 0.15, 0.115, gy - 0.07, gy + 0.04],
      [gz + 0.19, 0.075, gy - 0.06, gy + 0.025],
    ],
    paint,
    'handlebar-cowl',
    { e: 2.6, top: 0.2, bottom: 0.1 },
  );
  k.tube(bars, [axisAt(G.headTop - 0.05), axisAt(gy - 0.05)], 0.032, dark, 10);
  k.lamp(bars, G.headlamp, 0.055, 0.03, paint);
  mopedBars(k, bars, 0.14);
}

/**
 * Electric moped (the battery scooter of Chinese and Southeast Asian streets): folded painted
 * panels over a dark inner body, a keeled apron with a wide lamp and a dark splash panel, a flat
 * floor on the battery box, 12-inch cast wheels with a hub motor on a single-sided arm, a tail
 * that sweeps up to a point, a two-level seat with a grab rail, and a wire basket carried ahead of
 * the bars on two arms from the steering column.
 */
function buildElectricMoped(k) {
  const { G, body, materials } = k;
  const { paint, dark, metal, red, light } = materials;
  const { R, F, axisAt } = G;
  const { rear, fork, bars, legs } = mopedChassis(k, 'cast');
  // Hub motor: a deep drum filling the rear wheel's centre, turning with it.
  const spin = rear.children[0];
  k.cylinderX(spin, [0, 0, 0], 0.105, 0.075, metal, 24);
  k.cylinderX(spin, [0, 0, 0], 0.07, 0.085, dark, 18);
  // Telescopic fork to the front axle, a drum brake's cable stop on its left leg, the fender
  // turning with it.
  for (const side of [-1, 1]) {
    const x = side * G.forkWidth;
    k.tube(fork, [legs(x, G.headBottom), legs(x, 0.38)], 0.022, dark, 8);
    k.tube(fork, [legs(x, 0.38), legs(x, F[1] + 0.02)], 0.025, metal, 8);
  }
  k.box(fork, [G.forkWidth * 2 + 0.03, 0.03, 0.05], legs(0, G.headBottom), dark, 'bottom-yoke');
  k.cylinderX(fork, F, 0.012, G.forkWidth * 2 + 0.07, metal, 10);
  k.fender(fork, F, G.rf + 0.03, -27, 72, 0.075, 0.05, paint, 'front-fender', 10);
  // Apron: a keel down its middle and a fold each side of it; the lower middle is a dark splash
  // panel behind the wheel. Rows [y, keel z, fold z, edge z, fold x, edge x].
  const apron = [
    [0.33, 0.37, 0.36, 0.32, 0.095, 0.165],
    [0.5, 0.445, 0.43, 0.365, 0.105, 0.205],
    [0.6, 0.485, 0.462, 0.378, 0.12, 0.215],
    [0.74, 0.492, 0.466, 0.372, 0.128, 0.208],
    [0.87, 0.446, 0.422, 0.345, 0.11, 0.175],
    [0.955, 0.375, 0.36, 0.312, 0.08, 0.125],
  ].map(([y, keel, fold, edge, fx, ex]) => [
    [ex, y, edge],
    [fx, y, fold],
    [0, y, keel],
    [-fx, y, fold],
    [-ex, y, edge],
  ]);
  const skin = { thickness: 0.016, inside: [0, 0.65, 0.1], crease: 9 };
  const splash = (j, i) => j < 2 && (i === 1 || i === 2);
  sheet(k, body, apron, paint, 'apron', { ...skin, skip: splash });
  sheet(k, body, apron.slice(0, 3), dark, 'splash-panel', {
    ...skin,
    skip: (j, i) => !splash(j, i),
  });
  // Inner apron: a dark moulding closing the shell toward the rider, with a parcel pocket each
  // side of the column and a bag hook between them.
  const inner = k.ringLoft(
    body,
    [
      [0.3, 0.35, 0.312, 0.155],
      [0.5, 0.362, 0.31, 0.192],
      [0.74, 0.366, 0.312, 0.194],
      [0.87, 0.336, 0.296, 0.161],
      [0.95, 0.305, 0.27, 0.112],
    ].map(([y, front, back, x]) => [
      [-x, y, front],
      [x, y, front],
      [x * 0.93, y, back],
      [-x * 0.93, y, back],
    ]),
    dark,
    'inner-apron',
  );
  inner.geometry = smoothSurface(inner.geometry, 25);
  for (const side of [-1, 1]) {
    k.box(body, [0.13, 0.13, 0.045], [side * 0.1, 0.68, 0.298], dark, 'parcel-pocket');
    k.box(body, [0.13, 0.008, 0.012], [side * 0.1, 0.746, 0.28], metal);
  }
  k.tube(
    body,
    [
      [0, 0.83, 0.31],
      [0, 0.8, 0.268],
      [0, 0.775, 0.275],
      [0, 0.782, 0.292],
    ],
    0.007,
    metal,
    6,
    'bag-hook',
  );
  // Headlamp: one wide lens each side of the keel in a dark mask that wraps the folds.
  const face = (y, x) => {
    const i = Math.max(
      1,
      apron.findIndex((row) => row[0][1] >= y),
    );
    const [a, b] = [apron[i - 1], apron[i]];
    const t = (y - a[0][1]) / (b[0][1] - a[0][1]);
    const [keel, fold, fx] = [
      a[2][2] + (b[2][2] - a[2][2]) * t,
      a[1][2] + (b[1][2] - a[1][2]) * t,
      a[1][0] + (b[1][0] - a[1][0]) * t,
    ];
    return keel + ((fold - keel) * Math.abs(x)) / fx;
  };
  const band = (y0, y1, x0, x1, proud) =>
    [y0, y1].map((y) => [x0, (x0 + x1) / 2, x1].map((x) => [x, y, face(y, x) + proud]));
  sheet(k, body, band(0.755, 0.862, -0.108, 0.108, 0.008), dark, 'lamp-mask', skin);
  for (const side of [-1, 1])
    sheet(k, body, band(0.785, 0.84, side * 0.01, side * 0.098, 0.013), light, 'headlamp', skin);
  // Flat floor on the battery box: painted edge rails, a ribbed rubber mat, and a dark belly
  // that narrows downward to the stand.
  const floor = G.floor;
  k.loft(
    body,
    [
      [0.36, 0.135, floor - 0.03, floor],
      [0.33, 0.15, floor - 0.03, floor],
      [-0.24, 0.15, floor - 0.03, floor],
    ],
    dark,
    'floorboard',
  );
  for (let i = 0; i < 6; i++)
    k.box(body, [0.27, 0.006, 0.02], [0, floor + 0.002, 0.27 - i * 0.075], dark);
  for (const side of [-1, 1]) {
    const rail = k.ringLoft(
      body,
      [
        [0.345, 0.155, 0.31, 0.4],
        [0.24, 0.168, 0.24, 0.315],
        [-0.12, 0.17, 0.235, 0.308],
        [-0.25, 0.165, 0.27, 0.4],
      ].map(([z, x, y0, y1]) => [
        [side * x, y0, z],
        [side * (x + 0.006), (y0 + y1) / 2, z],
        [side * x, y1, z],
        [side * (x - 0.02), y1, z],
        [side * (x - 0.02), y0, z],
      ]),
      paint,
      'floor-rail',
    );
    rail.geometry = smoothSurface(rail.geometry, 25);
  }
  foldedShell(
    k,
    body,
    [
      [0.33, [0.08, 0.2], [0.14, 0.28]],
      [0.24, [0.1, 0.13], [0.15, 0.275]],
      [-0.16, [0.1, 0.125], [0.15, 0.275]],
      [-0.27, [0.08, 0.18], [0.14, 0.3]],
    ],
    dark,
    'battery-box',
  );
  // Rear body: painted flanks folded along one crease, sweeping up from the floor to a pointed
  // tail, over a dark under-tray; a dark hatch faces the rider's heels.
  foldedShell(
    k,
    body,
    [
      [-0.2, [0.145, 0.3], [0.158, 0.44], [0.13, 0.7]],
      [-0.3, [0.155, 0.31], [0.19, 0.5], [0.152, 0.735]],
      [-0.52, [0.155, 0.41], [0.198, 0.575], [0.152, 0.74]],
      [-0.78, [0.125, 0.53], [0.165, 0.65], [0.13, 0.75]],
      [-0.95, [0.05, 0.655], [0.085, 0.7], [0.065, 0.755]],
    ],
    paint,
    'rear-body',
  );
  k.box(body, [0.24, 0.3, 0.02], [0, 0.51, -0.196], dark, 'battery-hatch');
  k.box(body, [0.05, 0.02, 0.012], [0, 0.61, -0.183], metal);
  foldedShell(
    k,
    body,
    [
      [-0.22, [0.1, 0.26], [0.13, 0.42]],
      [-0.36, [0.1, 0.4], [0.13, 0.5]],
      [-0.62, [0.1, 0.5], [0.12, 0.6]],
      [-0.86, [0.06, 0.585], [0.075, 0.68]],
    ],
    dark,
    'under-tray',
  );
  // Seat: the rider's dip, a step up to the pillion, hard welts along the sides.
  k.shell(
    body,
    [
      [-0.05, 0.08, 0.72, 0.765],
      [-0.1, 0.14, 0.715, 0.79],
      [-0.34, 0.16, 0.725, 0.8],
      [-0.46, 0.156, 0.73, 0.806],
      [-0.52, 0.15, 0.735, 0.838],
      [-0.76, 0.125, 0.742, 0.842],
      [-0.84, 0.08, 0.75, 0.818],
    ],
    dark,
    'saddle',
    { e: 3.6, top: 0.18, bottom: 0.25 },
  );
  // Single-sided swing arm with a painted cover, the shock and the motor cable, on the left.
  k.shell(
    body,
    [
      [-0.24, 0.024, 0.25, 0.36, 0.115],
      [-0.6, 0.026, R[1] - 0.04, R[1] + 0.05, 0.105],
      [-0.7, 0.022, R[1] - 0.03, R[1] + 0.035, 0.105],
    ],
    dark,
    'swing-arm',
    { e: 3.2 },
  );
  k.shell(
    body,
    [
      [-0.34, 0.006, 0.275, 0.33, 0.14],
      [-0.42, 0.008, 0.25, 0.335, 0.139],
      [-0.66, 0.008, R[1] - 0.045, R[1] + 0.05, 0.133],
      [-0.71, 0.006, R[1] - 0.02, R[1] + 0.02, 0.131],
    ],
    paint,
    'arm-cover',
    { e: 3 },
  );
  k.tube(
    body,
    [
      [0.115, R[1] + 0.03, R[2] + 0.06],
      [0.115, 0.56, -0.56],
    ],
    0.012,
    metal,
    6,
  );
  k.tube(
    body,
    [
      [0.115, 0.34, -0.578],
      [0.115, 0.5, -0.567],
    ],
    0.026,
    dark,
    8,
  );
  k.tube(
    body,
    [
      [0.1, 0.36, -0.28],
      [0.075, 0.34, -0.4],
      [0.065, R[1] + 0.02, R[2] + 0.08],
    ],
    0.007,
    dark,
    5,
  );
  // Hugger over the tyre, running on into the plate's arm; the tail lamp in the point of the tail.
  k.fender(body, R, G.rr + 0.03, -78, 30, 0.07, 0.045, dark, 'rear-hugger', 10);
  k.tube(
    body,
    [
      [0, 0.6, -0.84],
      [0, 0.52, -0.915],
      [0, 0.44, -0.93],
    ],
    0.022,
    dark,
    6,
  );
  k.box(body, [0.16, 0.11, 0.008], [0, 0.48, -0.95], dark, 'plate');
  k.box(body, [0.14, 0.04, 0.024], [0, 0.708, -0.95], red, 'tail-lamp');
  // Grab rail: a handle each side of the pillion joined behind the seat, two slats for a parcel.
  k.tube(
    body,
    [
      [0.135, 0.735, -0.54],
      [0.162, 0.79, -0.62],
      [0.15, 0.825, -0.84],
      [0.095, 0.835, -0.97],
      [-0.095, 0.835, -0.97],
      [-0.15, 0.825, -0.84],
      [-0.162, 0.79, -0.62],
      [-0.135, 0.735, -0.54],
    ],
    0.012,
    metal,
    6,
    'grab-rail',
  );
  for (const x of [-0.045, 0.045])
    k.tube(
      body,
      [
        [x, 0.745, -0.86],
        [x, 0.83, -0.885],
        [x, 0.835, -0.97],
      ],
      0.009,
      metal,
      6,
    );
  // Pillion footrests folded against the under-tray, and the side stand.
  for (const side of [-1, 1])
    k.box(body, [0.075, 0.016, 0.06], [side * 0.15, 0.33, -0.33], dark, 'pillion-peg');
  k.tube(
    body,
    [
      [0.09, 0.15, 0.02],
      [0.125, 0.09, -0.2],
    ],
    0.01,
    metal,
    6,
    'side-stand',
  );
  // Handlebar cover with the display, folded like the apron, and the shrouded column.
  const [, gy, gz] = G.grip;
  foldedShell(
    k,
    bars,
    [
      [gz - 0.05, [0.06, gy - 0.035], [0.085, gy - 0.005], [0.06, gy + 0.025]],
      [gz - 0.01, [0.12, gy - 0.055], [0.165, gy - 0.005], [0.12, gy + 0.045]],
      [gz + 0.08, [0.11, gy - 0.06], [0.16, gy - 0.005], [0.11, gy + 0.048]],
      [gz + 0.145, [0.06, gy - 0.055], [0.1, gy - 0.02], [0.065, gy + 0.018]],
    ],
    paint,
    'handlebar-cowl',
  );
  k.tube(bars, [axisAt(0.78), axisAt(gy - 0.03)], 0.045, dark, 10);
  mopedBars(k, bars, 0.15);
  mopedBasket(k, bars, {
    half: 0.155,
    bottom: gy - 0.075,
    top: gy + 0.055,
    back: 0.41,
    front: 0.6,
  });
}

/**
 * A wire basket ahead of the bars: walls of thin wires leaning out to a stout rim, carried on two
 * flat arms from the steering column that run on under its floor, and stayed to the bar cover.
 */
function mopedBasket(k, bars, { half, bottom, top, back, front }) {
  const { dark, metal } = k.materials;
  const [cy, cz] = [bottom - 0.02, k.G.axisAt(bottom - 0.02)[2]];
  for (const side of [-1, 1]) {
    k.tube(
      bars,
      [
        [side * 0.03, cy, cz + 0.02],
        [side * 0.07, bottom - 0.012, back - 0.015],
        [side * 0.07, bottom - 0.012, front - 0.03],
      ],
      0.009,
      metal,
      6,
      'basket-arm',
    );
    k.rod(
      bars,
      [side * 0.05, k.G.grip[1] - 0.01, k.G.grip[2] + 0.13],
      [side * 0.06, top - 0.004, back - 0.012],
      0.006,
      metal,
      5,
    );
  }
  // The floor is a little smaller than the rim on every side.
  const level = (t) => {
    const x = half - 0.022 * (1 - t),
      y = bottom + (top - bottom) * t,
      z0 = back + 0.012 - 0.024 * t,
      z1 = front - 0.03 * (1 - t);
    return [
      [-x, y, z0],
      [x, y, z0],
      [x, y, z1],
      [-x, y, z1],
    ];
  };
  const loop = (t, radius, sides, name) =>
    k.tube(bars, [...level(t), level(t)[0]], radius, dark, sides, name);
  loop(1, 0.0065, 6, 'basket-rim');
  loop(0, 0.0045, 5, 'basket');
  for (const t of [1 / 3, 2 / 3]) loop(t, 0.0025, 4);
  const [low, high] = [level(0), level(1)];
  const between = (corners, i, u) =>
    corners[i].map((v, a) => v + (corners[(i + 1) % 4][a] - v) * u);
  for (let i = 0; i < 4; i++) {
    const count = i % 2 ? 5 : 8;
    for (let j = 0; j < count; j++)
      k.rod(
        bars,
        between(low, i, j / count),
        between(high, i, j / count),
        j ? 0.0025 : 0.0045,
        dark,
        4,
      );
  }
  // Floor wires front to back.
  for (let j = 1; j < 8; j++)
    k.rod(bars, between(low, 0, j / 8), between(low, 2, 1 - j / 8), 0.0025, dark, 4);
}

let lcdSegment;
/**
 * A battery scooter's landscape LCD (Yadea/NIU class), face toward -Z, the rider's left +X: a lit
 * battery gauge and ready lamp on the left, the speed digits' segments in the middle (unlit
 * segments, not a frozen reading), trip and range lines on the right.
 */
function batteryScooterDisplay(k, p) {
  const w = 0.15,
    h = 0.06,
    front = -0.007;
  const mark = (size, x, y, material) => k.box([...size, 0.001], [x, y, front], material);
  k.box([w + 0.016, h + 0.016, 0.023], [0, 0, 0.01], p.dark);
  k.box([w, h, 0.004], [0, 0, -0.004], p.screen);
  // Battery: an outline with its cap, four lit bars, and the ready lamp above.
  const bx = 0.05;
  for (const side of [-1, 1]) {
    mark([0.002, 0.036], bx + side * 0.009, 0, k.ivory);
    mark([0.018, 0.002], bx, side * 0.018, k.ivory);
  }
  mark([0.008, 0.003], bx, 0.0205, k.ivory);
  for (let i = 0; i < 4; i++) mark([0.013, 0.006], bx, -0.0125 + i * 0.008, k.green);
  mark([0.008, 0.004], bx - 0.024, 0.022, k.green);
  // Two seven-segment digits, all segments drawn as a segment LCD shows them unlit.
  lcdSegment ??= new T.MeshStandardMaterial({
    name: 'lcd-segment',
    color: '#5b7880',
    roughness: 0.5,
  });
  const dw = 0.022,
    dh = 0.04,
    t = 0.0035;
  for (const cx of [0.015, -0.015]) {
    for (const y of [dh / 2 - t / 2, 0, -dh / 2 + t / 2]) mark([dw - 2 * t, t], cx, y, lcdSegment);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        mark([t, dh / 2 - t], cx + sx * (dw / 2 - t / 2), (sy * dh) / 4, lcdSegment);
  }
  // Unit, trip and range readouts.
  mark([0.012, 0.002], -0.036, -0.014, k.ivory);
  for (const y of [0.012, 0.0, -0.022]) mark([0.024, 0.0025], -0.055, y, k.ivory);
}

/** Close detail for the mopeds: levers and switch housings, mirrors, gauges, indicators, badge. */
function mopedDetail(root, s) {
  const G = s.cycleFrame;
  const electric = s.shape === 'electric-moped';
  const frame = root.getObjectByName('handlebar-frame');
  const controls = detailKit(frame, 'rider-controls');
  const d = detailKit(root);
  const [gx, gy, gz] = G.grip;
  for (const side of [-1, 1]) {
    const x = side * gx;
    switchPod(controls, side, x - side * 0.09, gy, gz + 0.012);
    controls.box([0.04, 0.025, 0.03], [x - side * 0.085, gy + 0.012, gz + 0.04], controls.metal);
    controls.rod(
      [x - side * 0.07, gy + 0.008, gz + 0.05],
      [x + side * 0.06, gy - 0.004, gz + 0.08],
      0.006,
    );
    controls.rod(
      [x - side * 0.1, gy + 0.025, gz + 0.03],
      [x + side * 0.02, gy + 0.12, gz + 0.05],
      0.0065,
    );
    for (const [r, depth, z, material] of [
      [0.04, 0.02, gz + 0.056, controls.dark],
      [0.035, 0.004, gz + 0.044, controls.metal],
    ]) {
      const head = controls.add(new T.CylinderGeometry(r, r, depth, 16), material, [
        x + side * 0.045,
        gy + 0.14,
        z,
      ]);
      head.rotation.x = Math.PI / 2;
      head.scale.set(1, 1, 0.64);
    }
  }
  if (electric)
    tilted(controls, [0, gy + 0.052, gz + 0.05], 0.85, (k, p) => batteryScooterDisplay(k, p));
  else
    tilted(controls, [0, gy + 0.05, gz + 0.04], 0.8, (k, p) => {
      p.gauge(0, 0, 0, 0.05, k.ivory);
    });
  // Indicators: amber lenses on the cover's flanks (they turn with it) and beside the tail.
  const lens = (kit, at, size) => {
    const m = kit.add(new T.SphereGeometry(1, 10, 6), kit.amber, at);
    m.scale.set(...size);
  };
  for (const side of [-1, 1]) {
    lens(
      controls,
      electric ? [side * 0.127, gy - 0.005, gz + 0.115] : [side * 0.142, gy - 0.02, gz + 0.12],
      [0.018, 0.022, 0.03],
    );
    lens(
      d,
      electric ? [side * 0.098, 0.68, -0.915] : [side * 0.085, 0.69, -0.855],
      electric ? [0.03, 0.016, 0.026] : [0.038, 0.018, 0.018],
    );
  }
  controls.finish();
  if (electric)
    for (const side of [-1, 1]) {
      const name = d.text('BENDY', [side * 0.186, 0.638, -0.46], 0.042, 0, d.dark);
      name.rotation.set(0, (side * Math.PI) / 2, side * 0.27, 'ZYX');
    }
  if (G.badge)
    for (const side of [-1, 1])
      d.text(
        'BENDY',
        [side * G.badge[0], G.badge[1], G.badge[2]],
        G.badge[3],
        (side * Math.PI) / 2,
      );
  d.finish();
}

/**
 * The auto-rickshaw's front cowl [y, front z, half-width, jamb z, squareness]: a prow that is
 * narrow behind the front wheel and spreads up to the windscreen, open at the back where the
 * driver sits. Each height is half a superellipse from one door jamb round the front to the other.
 */
const RICKSHAW_COWL = [
  [0.26, 0.7, 0.42, 0.56, 1.9],
  [0.35, 0.75, 0.445, 0.585, 2],
  [0.45, 0.84, 0.465, 0.61, 2.1],
  [0.51, 0.975, 0.48, 0.63, 2.2],
  [0.6, 1.055, 0.5, 0.65, 2.4],
  [0.74, 1.1, 0.525, 0.68, 2.7],
  [0.88, 1.095, 0.54, 0.705, 3.1],
  [1.0, 1.06, 0.545, 0.72, 3.6],
];

/** The cowl's row at a height, between the table's rows. */
function rickshawCowlRow(y) {
  const rows = RICKSHAW_COWL;
  const i = Math.max(
    1,
    rows.findIndex((row) => row[0] >= y),
  );
  const a = rows[i - 1],
    b = rows[i],
    t = (y - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * t);
}

/** The cowl's outline at a table row: `count` points from the left jamb round to the right. */
function rickshawCowlRing([y, front, half, jamb, e], count = 13) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / (count - 1)) * Math.PI;
    const c = Math.cos(a);
    return [
      half * Math.sign(c) * Math.pow(Math.abs(c), 2 / e),
      y,
      jamb + (front - jamb) * Math.pow(Math.sin(a), 2 / e),
    ];
  });
}

/** The cowl's face at (x, y): how far forward its sheet metal stands there. */
function rickshawCowlZ(x, y) {
  const [, front, half, jamb, e] = rickshawCowlRow(y);
  return jamb + (front - jamb) * Math.pow(1 - Math.pow(Math.abs(x) / half, e), 1 / e);
}

/** The windscreen's plane: z at a height, leaning back 15 degrees from the scuttle. */
const RICKSHAW_SCREEN = { base: 1, z: 0.95, rake: (15 * Math.PI) / 180 };
const rickshawScreenZ = (y) =>
  RICKSHAW_SCREEN.z - (y - RICKSHAW_SCREEN.base) * Math.tan(RICKSHAW_SCREEN.rake);

/** The rear tub's outline in plan, from the middle of the tail round to its flank (x >= 0). */
const RICKSHAW_TAIL = [
  [0, -1.338],
  [0.3, -1.334],
  [0.55, -1.324],
  [0.6, -1.3],
  [0.615, -1.25],
];
const bothSides = (half) => [
  ...half.map(([x, z]) => [-x, z]).reverse(),
  ...half.filter(([x]) => x > 0),
];

/**
 * Auto-rickshaw (the three-wheeled taxi of South Asia, also East Africa, Egypt and Southeast
 * Asia): a sheet-metal cowl tapering down behind the single steered front wheel, a framed
 * windscreen standing on it, a cab open from sill to eave on both sides, handlebar steering, the
 * driver's bench on a box ahead of a three-seat rear bench, and a rear tub over the two driven
 * wheels with the engine behind a louvred hatch. The hood is canvas over two hoops: a flat roof
 * from the windscreen's header, a sloped rear quarter, and a back with a window down to the belt.
 */
function buildAutoRickshaw(k) {
  const { s, G, root, body, materials, material } = k;
  const { paint, cream, dark, metal, red, glass } = materials;
  const { R, F, axisAt } = G;
  const canopy = material('canopy-fabric', '#e2b33c', 0, 0.85);
  // The reversing lamps under the tail lamps, named apart so a renderer lights them in reverse
  // (molen-client's vehicle-lamps.ts): unlit, a clear lens over a silver reflector, greyer than
  // the headlamps so the lit lamp stands out (and apart from them: the asset import's dedup merges
  // materials alike but for names).
  const reversing = material('reverse-optics', '#c4c6c0', 0.5, 0.22);
  glass.transparent = true;
  glass.opacity = 0.28;
  glass.depthWrite = false;
  glass.side = T.DoubleSide;
  const r = s.wheelRadius;
  const halfTrack = s.wheelTrack / 2;
  // Wheels: pressed-steel discs on 8-inch rims; the front one steers with the bars.
  const tyreW = 0.1;
  const front = wheelGroup(root, 'wheel-front', F);
  const wheels = [front];
  for (const [side, x] of [
    ['left', halfTrack],
    ['right', -halfTrack],
  ])
    wheels.push(wheelGroup(root, `wheel-rear-${side}`, [x, R[1], R[2]]));
  for (const w of wheels) {
    smallWheel(k, w.spin, r, tyreW, dark, cream, { lip: 0.45, coreRadius: 0.55 });
    k.cylinderX(w.spin, [0, 0, 0], 0.045, tyreW + 0.012, metal, 12);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      k.cylinderX(
        w.spin,
        [0, Math.cos(a) * 0.07, Math.sin(a) * 0.07],
        0.012,
        tyreW + 0.004,
        dark,
        8,
      );
    }
  }
  const fork = k.steered(front.g, G.tilt);
  const handlebar = new T.Group();
  handlebar.name = 'handlebar';
  handlebar.position.set(...G.pivot);
  root.add(handlebar);
  const bars = k.steered(handlebar, G.barTilt);
  // Front suspension: the steering column runs down to a leading-link arm and shock on the right
  // of the wheel; a small mudguard turns with it.
  const low = axisAt(0.46);
  k.tube(fork, [axisAt(0.84), low], 0.026, dark, 8);
  k.tube(
    fork,
    [
      [0, low[1] + 0.015, low[2]],
      [-0.082, low[1] - 0.03, low[2] + 0.02],
      [-0.082, F[1], F[2]],
    ],
    0.024,
    dark,
    8,
  );
  k.tube(
    fork,
    [
      [-0.088, low[1] + 0.01, low[2] + 0.05],
      [-0.088, F[1] + 0.03, F[2] + 0.02],
    ],
    0.021,
    metal,
    8,
  );
  k.cylinderX(fork, F, 0.014, 0.19, metal, 10);
  k.fender(fork, F, r + 0.035, -42, 66, 0.075, 0.05, paint, 'front-fender', 10);
  for (const side of [-1, 1])
    k.rod(
      fork,
      [side * 0.075, F[1], F[2]],
      [side * 0.072, F[1] + 0.2, F[2] + 0.02],
      0.005,
      metal,
      5,
    );
  // Floor pan: narrow behind the front wheel, as wide as the sills from the driver's seat back.
  const floor = G.floor;
  k.loft(
    body,
    [
      [0.7, 0.3, floor - 0.06, floor],
      [0.56, 0.42, floor - 0.06, floor],
      [0.15, 0.565, floor - 0.06, floor],
      [-0.5, 0.58, floor - 0.06, floor],
    ],
    paint,
    'floor-pan',
  );
  k.box(body, [0.8, 0.006, 0.9], [0, floor + 0.003, 0.02], dark, 'floor-mat');
  // The low sills under the open sides, following the body's plan out from the cowl's jambs, and
  // a rubber tread where the passengers step up.
  for (const side of [-1, 1]) {
    k.ringLoft(
      body,
      [
        [0.59, 0.445],
        [0.4, 0.53],
        [0.15, 0.597],
        [-0.1, 0.615],
        [-0.5, 0.615],
      ].map(([z, x]) => [
        [side * x, floor - 0.08, z],
        [side * x, floor + 0.05, z],
        [side * (x - 0.045), floor + 0.05, z],
        [side * (x - 0.045), floor - 0.08, z],
      ]),
      paint,
      'side-sill',
    );
    k.box(body, [0.05, 0.008, 0.36], [side * 0.592, floor + 0.053, -0.27], dark, 'step-tread');
  }
  // Front cowl: one skin with its inner face, painted on both sides as the real pressing is.
  sheet(
    k,
    body,
    RICKSHAW_COWL.map((row) => rickshawCowlRing(row)),
    paint,
    'front-cowl',
    { thickness: 0.018, inside: [0, 0.7, 0.6], crease: 24 },
  );
  // Rubber beading down each door jamb and a bright moulding round the scuttle.
  for (const side of [0, -1])
    k.tube(
      body,
      RICKSHAW_COWL.map((row) => rickshawCowlRing(row).at(side)),
      0.011,
      dark,
      5,
    );
  const scuttle = rickshawCowlRing(RICKSHAW_COWL.at(-1));
  k.tube(body, scuttle, 0.009, metal, 5, 'scuttle-moulding');
  // Scuttle: the shelf between the cowl's curved top and the foot of the flat windscreen.
  const shelfBack = RICKSHAW_SCREEN.z - 0.02;
  const shelfEdge = scuttle.filter(([, , z]) => z > shelfBack);
  const reach = shelfEdge[0][0];
  k.mesh(
    body,
    new T.ExtrudeGeometry(
      new T.Shape([
        new T.Vector2(reach + 0.012, shelfBack),
        ...shelfEdge.map(([x, , z]) => new T.Vector2(x, z)),
        new T.Vector2(-reach - 0.012, shelfBack),
      ]),
      { depth: 0.014, bevelEnabled: false },
    )
      .rotateX(Math.PI / 2)
      .translate(0, 1.004, 0),
    paint,
    'scuttle',
  );
  // Dash: a tray behind the windscreen's foot with a painted fascia facing the driver.
  k.loft(
    body,
    [
      [0.94, 0.46, 0.9, 0.99],
      [0.85, 0.5, 0.87, 0.99],
      [0.81, 0.5, 0.905, 0.978],
    ],
    paint,
    'dash',
  );
  k.box(body, [0.86, 0.006, 0.1], [0, 0.992, 0.885], dark, 'dash-tray');
  // Windscreen: flat glass in a deep painted frame with rounded corners, leaning back on the
  // scuttle. The frame's head is the arch the hood is stretched from.
  const arch = [
    [0.492, 0.998],
    [0.5, 1.46],
    [0.492, 1.6],
    [0.462, 1.69],
    [0.35, 1.732],
    [0, 1.746],
  ];
  const opening = [
    [0.425, 1.05],
    [0.45, 1.085],
    [0.446, 1.5],
    [0.43, 1.575],
    [0.38, 1.618],
    [0, 1.632],
  ];
  const outline = (half, grow = 0) =>
    [
      ...half,
      ...half
        .filter(([x]) => x > 0)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ].map(
      ([x, y]) =>
        new T.Vector2(x + Math.sign(x) * grow, y + (y > 1.5 ? grow : y < 1.1 ? -grow : 0)),
    );
  const lean = (geometry, depth) => {
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setZ(i, rickshawScreenZ(p.getY(i)) + p.getZ(i) - depth / 2);
    geometry.computeVertexNormals();
    return geometry;
  };
  const framed = (outer, inner, depth) => {
    const shape = new T.Shape(outer);
    shape.holes.push(new T.Path(inner));
    return lean(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), depth);
  };
  k.mesh(body, framed(outline(arch), outline(opening), 0.034), canopy, 'windscreen-frame');
  k.mesh(body, framed(outline(opening, 0.01), outline(opening, -0.012), 0.046), dark);
  k.mesh(body, lean(new T.ShapeGeometry(new T.Shape(outline(opening))), 0), glass, 'windscreen');
  // Hood: canvas from the windscreen's head over two hoops. Each row runs from its front edge
  // along the left side, round the back and forward along the right: [height at the front edge,
  // height behind, front z, back z, half-width at the front, half-width behind]. The rows below
  // the eave start behind the passengers' opening; the rest reach the windscreen.
  const quarter = -0.64;
  const hoodRows = [
    [0.95, 0.95, quarter, -1.322, 0.62, 0.618],
    [1.2, 1.2, quarter, -1.3, 0.628, 0.628],
    [1.4, 1.4, quarter - 0.004, -1.28, 0.63, 0.63],
    [1.5, 1.5, quarter - 0.01, -1.255, 0.628, 0.628],
    [1.585, 1.565, rickshawScreenZ(1.585) + 0.01, -1.2, 0.502, 0.618],
    [1.7, 1.7, rickshawScreenZ(1.7) + 0.01, -0.94, 0.462, 0.58],
    [1.743, 1.743, rickshawScreenZ(1.743) + 0.01, -0.86, 0.35, 0.43],
    [1.76, 1.76, rickshawScreenZ(1.756) + 0.01, -0.83, 0, 0],
  ];
  const hoodRing = ([y0, y1, z0, z1, w0, w1]) => {
    const half = [0, 0.3, 0.58, 0.84, 1].map((t) => {
      const z = z0 + (z1 + 0.075 - z0) * t;
      const along = Math.min(1, (z0 - z) / (z0 + 0.35 || 1));
      const u = z0 > 0 ? Math.max(0, along) : 1;
      return [w0 + (w1 - w0) * u, y0 + (y1 - y0) * u, z];
    });
    half.push([w1 * 0.965, y1, z1 + 0.02], [w1 * 0.88, y1, z1], [w1 * 0.46, y1, z1 - 0.004]);
    return [...half, ...half.map(([x, y, z]) => [-x, y, z]).reverse()];
  };
  const hood = hoodRows.map(hoodRing);
  sheet(k, body, hood, canopy, 'hood', {
    thickness: 0.012,
    inside: [0, 1.4, -0.3],
    crease: 22,
    // The rear window is an opening in the back between the second and third rows.
    skip: (j, i) => j === 1 && i === 7,
  });
  const [pane0, pane1] = [hood[1][7], hood[2][7]];
  const paneY = (pane0[1] + pane1[1]) / 2;
  k.box(body, [0.6, 0.22, 0.004], [0, paneY, -1.284], glass, 'rear-window');
  k.tube(
    body,
    [
      [0.25, 1.2],
      [0.29, 1.235],
      [0.29, 1.365],
      [0.25, 1.4],
      [-0.25, 1.4],
      [-0.29, 1.365],
      [-0.29, 1.235],
      [-0.25, 1.2],
      [0.25, 1.2],
    ].map(([x, y]) => [x, y, -1.304 + (y - 1.2) * 0.1]),
    0.011,
    dark,
    5,
    'rear-window-welt',
  );
  // Hoops: a pair of posts and a bow behind the driver, another at the rear quarter's edge.
  for (const [z, x, foot] of [
    [-0.1, 0.588, floor + 0.03],
    [quarter - 0.02, 0.6, 0.92],
  ]) {
    const bow = [
      [x, foot],
      [x, 1.52],
      [x * 0.93, 1.665],
      [x * 0.68, 1.722],
      [0, 1.738],
    ];
    k.tube(
      body,
      [
        ...bow,
        ...bow
          .slice(0, -1)
          .reverse()
          .map(([u, v]) => [-u, v]),
      ].map(([u, v]) => [u, v, z]),
      0.014,
      dark,
      6,
      'hood-hoop',
    );
  }
  // Side curtains rolled up under the eave of the passengers' opening, tied with two straps.
  const eave = (z) => {
    const [a, b] = [hood[3][0], hood[4][0]];
    const t = (z - a[2]) / (b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.012, z];
  };
  for (const side of [-1, 1]) {
    const roll = [-0.62, -0.36, -0.06].map((z) => {
      const [x, y] = eave(z);
      return [side * x, y, z];
    });
    k.tube(body, roll, 0.026, canopy, 8, 'rolled-curtain');
    for (const z of [-0.5, -0.2]) {
      const [x, y] = eave(z);
      k.box(body, [0.06, 0.062, 0.016], [side * x, y, z], dark);
    }
  }
  // Rails across the posts behind the driver: the lower one carries the backrest, the passengers
  // hold the upper one.
  for (const y of [0.9, 1.08])
    k.tube(
      body,
      [
        [-0.588, y, -0.1],
        [0.588, y, -0.1],
      ],
      0.013,
      metal,
      6,
      'grab-rail',
    );
  // Driver's bench: a wide cushion on a painted box, its lid lipped over the top, and a low pad.
  const seatTop = G.seat[1] - 0.03;
  k.box(
    body,
    [0.56, seatTop - floor - 0.09, 0.34],
    [0, (seatTop - 0.09 + floor) / 2, G.seat[2] + 0.02],
    paint,
    'seat-box',
  );
  k.box(body, [0.6, 0.02, 0.4], [0, seatTop - 0.09, G.seat[2] + 0.02], metal);
  k.shell(
    body,
    [
      [G.seat[2] + 0.24, 0.24, seatTop - 0.07, seatTop - 0.025],
      [G.seat[2] + 0.2, 0.29, seatTop - 0.08, seatTop - 0.005],
      [G.seat[2] - 0.12, 0.3, seatTop - 0.08, seatTop + 0.005],
      [G.seat[2] - 0.17, 0.28, seatTop - 0.08, seatTop - 0.01],
    ],
    dark,
    'driver-bench',
    { e: 4.5, top: 0.08 },
  );
  k.box(body, [0.5, 0.2, 0.05], [0, 0.955, -0.07], dark, 'driver-backrest');
  // Rear bench: cushion and backrest across the tub, over the engine compartment.
  const bench = { front: -0.42, back: -0.98, top: 0.7 };
  k.box(
    body,
    [1.0, bench.top - 0.08 - floor, 0.78],
    [0, (bench.top - 0.08 + floor) / 2, bench.front - 0.43],
    paint,
    'bench-base',
  );
  k.shell(
    body,
    [
      [bench.front, 0.55, bench.top - 0.09, bench.top - 0.02],
      [bench.front - 0.04, 0.575, bench.top - 0.1, bench.top],
      [bench.back + 0.04, 0.575, bench.top - 0.1, bench.top + 0.01],
    ],
    dark,
    'rear-bench',
    { e: 4.5, top: 0.06 },
  );
  const rest = k.box(body, [1.14, 0.42, 0.08], [0, bench.top + 0.22, bench.back - 0.03], dark);
  rest.rotation.x = -0.1;
  // Ivory piping along the front of both cushions.
  for (const [w, y, z] of [
    [0.26, seatTop - 0.014, G.seat[2] + 0.216],
    [0.55, bench.top - 0.008, bench.front - 0.02],
  ])
    k.tube(
      body,
      [
        [-w, y, z],
        [w, y, z],
      ],
      0.006,
      cream,
      5,
    );
  // Rear tub: flanks cut round the wheels, a tail with rounded corners, pressed ribs, and
  // bulging guards over the tyres.
  const flank = RICKSHAW_TAIL.at(-1)[0];
  const archR = r + 0.05;
  const archFoot = Math.asin((floor - 0.06 - R[1]) / archR);
  const panel = new T.Shape([
    new T.Vector2(-0.47, floor - 0.06),
    new T.Vector2(-0.48, 0.5),
    new T.Vector2(-0.53, 0.84),
    new T.Vector2(-0.58, 0.945),
    new T.Vector2(-1.25, 0.945),
    new T.Vector2(-1.25, floor - 0.06),
    ...Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI - archFoot - ((Math.PI - 2 * archFoot) * i) / 12;
      return new T.Vector2(R[2] + archR * Math.cos(a), R[1] + archR * Math.sin(a));
    }),
  ]);
  const quarterPanel = new T.ExtrudeGeometry(panel, { depth: 0.02, bevelEnabled: false }).rotateY(
    -Math.PI / 2,
  );
  for (const side of [-1, 1]) {
    k.mesh(body, quarterPanel.clone(), paint, 'quarter-panel').position.x =
      side > 0 ? flank : -flank + 0.02;
    k.fender(
      body,
      [0, R[1], R[2]],
      r + 0.05,
      -98,
      94,
      0.062,
      0.035,
      paint,
      'rear-fender',
      10,
    ).position.x = side * 0.598;
    for (let i = 0; i < 3; i++)
      k.box(
        body,
        [0.008, 0.011, 0.7 - i * 0.015],
        [side * (flank + 0.001), 0.57 + i * 0.085, -0.88 - i * 0.008],
        paint,
      );
    // A mud flap behind each tyre, and the trailing arm and half shaft that carry the wheel.
    k.box(body, [0.115, 0.16, 0.006], [side * 0.585, 0.2, -1.258], dark, 'mud-flap');
    k.tube(
      body,
      [
        [side * 0.4, floor - 0.04, -0.6],
        [side * 0.49, R[1], R[2]],
      ],
      0.024,
      dark,
      6,
    );
    k.rod(body, [side * 0.12, 0.3, R[2]], [side * 0.53, R[1], R[2]], 0.018, metal, 6);
  }
  const plan = bothSides(RICKSHAW_TAIL);
  sheet(
    k,
    body,
    [
      [floor - 0.02, 0.02],
      [0.6, 0],
      [0.945, 0.012],
    ].map(([y, tuck]) => plan.map(([x, z]) => [x, y, z + (z < -1.26 ? tuck : 0)])),
    paint,
    'tail-panel',
    { thickness: 0.02, inside: [0, 0.6, -1], crease: 24 },
  );
  // Belt: a band in the hood's colour round the tub, a light piping where the canvas is fixed.
  const belt = bothSides([
    ...RICKSHAW_TAIL.map(([x, z]) => [x + (x > 0.58 ? 0.006 : 0), z < -1.26 ? z - 0.006 : z]),
    [flank + 0.006, -0.56],
  ]);
  sheet(
    k,
    body,
    [0.865, 0.95].map((y) => belt.map(([x, z]) => [x, y, z])),
    canopy,
    'belt-band',
    { thickness: 0.012, inside: [0, 0.9, -1], crease: 24 },
  );
  k.tube(
    body,
    hood[0].map(([x, , z]) => [x, 0.953, z]),
    0.008,
    cream,
    5,
    'hood-piping',
  );
  k.box(body, [1.12, 0.02, 0.26], [0, 0.93, -1.17], paint, 'parcel-shelf');
  // Bumper: a painted bar round the tail in the hood's colour.
  k.ringLoft(
    body,
    bothSides([
      [0, -1.35],
      [0.3, -1.347],
      [0.57, -1.335],
      [0.628, -1.3],
      [0.64, -1.265],
    ]).map(([x, z]) => [
      [x * 1.02, floor - 0.02, z - 0.014],
      [x * 1.02, floor + 0.05, z - 0.014],
      [x * 0.985, floor + 0.05, z + 0.02],
      [x * 0.985, floor - 0.02, z + 0.02],
    ]),
    canopy,
    'rear-bumper',
  );
  // Engine hatch: a raised panel with two columns of pressed louvres, a turn-key at its foot.
  k.box(body, [0.6, 0.28, 0.016], [0, 0.69, -1.336], paint, 'engine-hatch');
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const y = 0.605 + i * 0.056;
      k.box(body, [0.22, 0.02, 0.006], [side * 0.145, y, -1.3445], dark);
      const hoodlet = k.box(body, [0.23, 0.024, 0.008], [side * 0.145, y + 0.013, -1.35], paint);
      hoodlet.rotation.x = 0.55;
    }
  k.box(body, [0.03, 0.02, 0.012], [0, 0.565, -1.347], metal);
  // Lamp clusters at the tail's corners: stop, turn (detail) and reversing in one housing.
  for (const side of [-1, 1]) {
    k.box(body, [0.13, 0.27, 0.024], [side * 0.45, 0.69, -1.334], dark, 'lamp-housing');
    k.box(body, [0.1, 0.105, 0.02], [side * 0.45, 0.762, -1.342], red, 'tail-lamp');
    k.box(body, [0.1, 0.055, 0.018], [side * 0.45, 0.594, -1.342], reversing);
  }
  // Plate holders are blank dark mounts; a host draws the plate (plate-mounts.mjs).
  k.box(body, [0.32, 0.12, 0.012], [0, 0.455, -1.34], dark, 'plate-rear');
  // Engine under the tail with its silencer strapped alongside.
  k.shell(
    body,
    [
      [-0.82, 0.15, 0.22, 0.44],
      [-0.98, 0.18, 0.18, 0.46],
      [-1.2, 0.17, 0.18, 0.46],
      [-1.26, 0.13, 0.21, 0.4],
    ],
    metal,
    'engine',
    { e: 3.4 },
  );
  k.barrel(
    body,
    [-0.3, 0.215, -0.92],
    [0, 0, -1],
    [
      [0, 0.6],
      [0.05, 1],
      [0.32, 1],
      [0.37, 0.6],
    ],
    [0.055, 0.055],
    metal,
    { n: 10, e: 2 },
  );
  k.rod(body, [-0.3, 0.215, -1.27], [-0.3, 0.2, -1.375], 0.018, dark, 8);
  for (const z of [-1, -1.2]) k.rod(body, [-0.3, 0.23, z], [-0.3, 0.34, z], 0.008, dark, 5);
  k.tube(
    body,
    [
      [-0.14, 0.3, -0.86],
      [-0.27, 0.25, -0.86],
      [-0.3, 0.215, -0.94],
    ],
    0.018,
    metal,
    6,
  );
  // Steering: a painted sleeve carries the column up through the cab, a cover sits round the
  // clamp, and the brake pedal stands at the driver's right foot.
  const [, gy, gz] = G.grip;
  const sleeve0 = axisAt(0.45),
    sleeve1 = axisAt(0.82);
  const up = new T.Vector3(0, sleeve1[1] - sleeve0[1], sleeve1[2] - sleeve0[2]);
  const sleeve = up.length();
  k.barrel(
    body,
    sleeve0,
    up.normalize().toArray(),
    [
      [0, 1.35],
      [sleeve * 0.35, 1],
      [sleeve - 0.03, 1],
      [sleeve - 0.03, 1.25],
      [sleeve, 1.25],
    ],
    [0.042, 0.042],
    paint,
    { n: 10, e: 2 },
  );
  k.tube(bars, [axisAt(0.8), axisAt(gy - 0.02)], 0.026, dark, 8);
  k.shell(
    bars,
    [
      [gz - 0.03, 0.06, gy - 0.035, gy + 0.025],
      [gz + 0.01, 0.12, gy - 0.045, gy + 0.035],
      [gz + 0.1, 0.12, gy - 0.05, gy + 0.03],
      [gz + 0.13, 0.08, gy - 0.045, gy + 0.02],
    ],
    paint,
    'bar-cover',
    { e: 2.8, top: 0.15 },
  );
  mopedBars(k, bars, 0.11);
  k.rod(body, [-0.2, floor, 0.68], [-0.2, floor + 0.05, 0.655], 0.008, metal, 6);
  k.box(body, [0.075, 0.014, 0.05], [-0.2, floor + 0.055, 0.65], dark, 'brake-pedal').rotation.x =
    -0.5;
  // Headlamp: one round lamp in a painted nacelle at the middle of the cowl, the plate below.
  const lamp = G.lamps[0];
  k.barrel(
    body,
    [0, lamp[1], lamp[2] - 0.11],
    [0, 0, 1],
    [
      [0, 1.3],
      [0.06, 1.18],
      [0.092, 1.06],
    ],
    [0.09, 0.09],
    paint,
    { n: 18, e: 2 },
  );
  k.lamp(body, lamp, 0.09, 0.05, metal);
  k.box(body, [0.36, 0.12, 0.008], [0, 0.6, 1.098], dark, 'plate-front');
  for (const side of [-1, 1])
    k.box(body, [0.03, 0.09, 0.05], [side * 0.12, 0.6, 1.072], dark, 'plate-bracket');
  // The lit lamp: an emissive lens over the headlamp, shown by the `headlights` actuator.
  const lit = new T.Group();
  lit.name = 'headlights-lit';
  root.add(lit);
  const glow = material('headlight-emission', '#f2d999', 0, 0.4);
  glow.emissive.set('#fff1cf');
  glow.emissiveIntensity = 2;
  k.mesh(
    lit,
    new T.SphereGeometry(0.0935, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.32).rotateX(Math.PI / 2),
    glow,
    'headlight-glow',
  ).position.set(lamp[0], lamp[1], lamp[2] - 0.0935 * Math.cos(Math.PI * 0.32) - 0.001);
  // One wiper on the windscreen: its mount lies in the glass, the arm sweeps up across it.
  const mount = new T.Group();
  mount.name = 'wiper-mount';
  mount.position.set(-0.3, 1.075, rickshawScreenZ(1.075));
  mount.rotation.x = -RICKSHAW_SCREEN.rake;
  root.add(mount);
  const arm = new T.Group();
  arm.name = 'wiper';
  mount.add(arm);
  const wiper = detailKit(arm, 'wiper-skin');
  wiper.rod([0, 0, 0], [0, 0, 0.03], 0.012, wiper.dark);
  wiper.rod([0, 0, 0.022], [0.42, 0.015, 0.016], 0.006, wiper.dark);
  wiper.box([0.36, 0.014, 0.01], [0.25, 0.022, 0.008], wiper.dark);
  wiper.finish();
}

/** Close detail for the auto-rickshaw: controls, mirrors, gauge, meter and indicators. */
function autoRickshawDetail(root, s) {
  const G = s.cycleFrame;
  const frame = root.getObjectByName('handlebar-frame');
  const controls = detailKit(frame, 'rider-controls');
  const d = detailKit(root);
  const [gx, gy, gz] = G.grip;
  for (const side of [-1, 1]) {
    const x = side * gx;
    switchPod(controls, side, x - side * 0.09, gy, gz + 0.012);
    controls.rod(
      [x - side * 0.09, gy + 0.008, gz + 0.03],
      [x - side * 0.07, gy + 0.008, gz + 0.05],
      0.007,
    );
    controls.rod(
      [x - side * 0.07, gy + 0.008, gz + 0.05],
      [x + side * 0.06, gy - 0.004, gz + 0.08],
      0.006,
    );
  }
  // Mirrors on stalks from the windscreen's frame, clear of the open sides.
  for (const side of [-1, 1]) {
    const base = [side * 0.49, 1.17, rickshawScreenZ(1.17)];
    const elbow = [side * 0.57, 1.18, base[2] + 0.05];
    const head = [side * 0.63, 1.235, base[2] + 0.045];
    d.path([base, elbow, head], 0.007, d.dark);
    d.box([0.105, 0.15, 0.022], head, d.dark).rotation.y = side * 0.12;
    d.box([0.09, 0.134, 0.004], [head[0], head[1], head[2] - 0.012], d.metal).rotation.y =
      side * 0.12;
  }
  // The speedometer rides in a pod on the handlebar headset, between the grips, turning with
  // the bars.
  controls.add(
    new T.CylinderGeometry(0.05, 0.042, 0.05, 16).rotateX(Math.PI / 2 - 0.9),
    controls.dark,
    [0, gy + 0.03, gz + 0.06],
  );
  tilted(controls, [0, gy + 0.045, gz + 0.045], 0.9, (k, p) => p.gauge(0, 0, 0, 0.04, k.ivory));
  // The fare meter on a stalk from the dash at the driver's left, turned toward the cab: a red
  // display over a row of keys, its flag at the side.
  d.rod([0.36, 0.985, 0.87], [0.36, 1.06, 0.85], 0.012, d.dark);
  const meter = new T.Group();
  meter.position.set(0.36, 1.105, 0.84);
  meter.rotation.y = 0.3;
  d.root.add(meter);
  d.box([0.15, 0.1, 0.07], [0, 0, 0], d.dark, meter);
  d.box([0.11, 0.032, 0.004], [0, 0.02, -0.036], d.red, meter);
  for (let i = 0; i < 4; i++)
    d.box([0.016, 0.012, 0.005], [-0.042 + i * 0.028, -0.024, -0.036], d.metal, meter);
  d.box([0.03, 0.04, 0.008], [0.085, 0.05, 0], d.amber, meter);
  // Dash: a lidded glove box, two switches and the ignition key.
  d.box([0.2, 0.052, 0.006], [-0.29, 0.94, 0.808], d.dark);
  d.box([0.03, 0.01, 0.008], [-0.29, 0.952, 0.803], d.metal);
  for (const x of [0.14, 0.18]) d.box([0.018, 0.026, 0.012], [x, 0.943, 0.806], d.dark);
  d.add(
    new T.CylinderGeometry(0.014, 0.014, 0.014, 10).rotateX(Math.PI / 2),
    d.metal,
    [0.24, 0.943, 0.806],
  );
  // Indicators on the cowl's shoulders and in the tail's lamp clusters.
  for (const side of [-1, 1]) {
    const lens = d.box(
      [0.1, 0.045, 0.024],
      [side * 0.33, 0.9, rickshawCowlZ(0.33, 0.9) + 0.004],
      d.amber,
    );
    lens.rotation.y = side * Math.atan2(rickshawCowlZ(0.29, 0.9) - rickshawCowlZ(0.37, 0.9), 0.08);
    d.box([0.1, 0.055, 0.018], [side * 0.45, 0.662, -1.342], d.amber);
  }
  // The house name, small, on the belt band of each side.
  for (const side of [-1, 1])
    d.text('BENDY', [side * 0.6225, 0.888, -0.82], 0.038, (side * Math.PI) / 2, d.dark);
  controls.finish();
  d.finish();
}

/** Board marks: a brand stripe on the graphic, read from beneath. */
function boardDetail(root, s) {
  const d = detailKit(root, 'board-marks');
  // Under the deck between the trucks, or on the electric board's battery enclosure.
  const y =
    s.shape === 'electric-skateboard' ? s.wheelRadius + 0.016 : s.wheelRadius + 0.053 - 0.0025;
  const g = d.text('BENDY', [0, y, 0], 0.03, 0, d.ivory);
  g.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  d.finish();
}

export const LIGHT_VEHICLES = {
  'auto-rickshaw': {
    frame: {
      head: 65,
      offset: 0.06,
      headTop: 0.9,
      headBottom: 0.7,
      grip: [0.33, 1.02, 0.5],
      seat: { top: 0.76, z: 0.12 },
      peg: [0.14, 0.34, 0.6],
      floor: 0.32,
      tire: [0.1, 0.1],
      eye: [0.66, 0.1],
      // Headlamp lens centre (spec.headlamps): the middle of the cowl.
      lamps: [[0, 0.78, 1.175]],
    },
    build: buildAutoRickshaw,
    detail: autoRickshawDetail,
  },
  'underbone-moped': {
    frame: {
      head: 63,
      offset: 0.035,
      headTop: 0.93,
      headBottom: 0.72,
      forkWidth: 0.072,
      grip: [0.32, 1.0, 0.17],
      seat: { top: 0.775, z: -0.3 },
      peg: [0.16, 0.29, -0.04],
      tire: [
        [0.075, 0.07],
        [0.065, 0.065],
      ],
      eye: [0.66, 0.16],
      headlamp: [0, 0.985, 0.375],
      tail: [-0.885, 0.72],
      badge: [0.172, 0.6, -0.42, 0.045],
      lamps: [[0, 0.985, 0.4]],
    },
    build: buildUnderbone,
    detail: mopedDetail,
  },
  'electric-moped': {
    frame: {
      head: 66,
      offset: 0.025,
      headTop: 0.95,
      headBottom: 0.56,
      forkWidth: 0.08,
      grip: [0.31, 1.02, 0.2],
      seat: { top: 0.8, z: -0.27 },
      peg: [0.13, 0.3, 0.12],
      floor: 0.3,
      tire: [0.09, 0.075],
      eye: [0.66, 0.12],
      lamps: [[0, 0.81, 0.48]],
    },
    build: buildElectricMoped,
    detail: mopedDetail,
  },
  'kick-scooter': {
    frame: {
      head: 74,
      offset: 0,
      headTop: 0.5,
      headBottom: 0.36,
      grip: [0.235, 1.07, 0.16],
      seat: { top: 1.02, z: -0.07 },
      peg: [0.04, 0.16, 0.06],
      // Standing, left foot ahead: ankles a shoe's height above the deck mat.
      footrests: [
        [0.035, 0.235, 0.08],
        [-0.045, 0.235, -0.19],
      ],
      deck: { front: 0.22, rear: -0.3, top: 0.16, bottom: 0.085 },
      tire: [0.055, 0.05],
      eye: [0.66, 0.08],
      lamps: [[0, 0.82, 0.3]],
    },
    build: buildKickScooter,
    detail: kickScooterDetail,
  },
  skateboard: {
    frame: {
      head: 90,
      offset: 0,
      headTop: 0.1,
      headBottom: 0.05,
      // Sideways, left foot forward over the front bolts: free hands out beside the hips,
      // elbows bent for balance.
      grip: [-0.18, 1.03, 0.25],
      grips: [
        [-0.18, 1.03, 0.25],
        [-0.15, 1.01, -0.28],
      ],
      seat: { top: 0.95, z: 0 },
      peg: [0, 0.1, 0.17],
      footrests: [
        [0, 0.17, 0.17],
        [0, 0.17, -0.21],
      ],
      tire: [0.032, 0.026],
      eye: [0.66, 0.06],
      lamps: [],
    },
    build: (k) => buildBoard(k, false),
    detail: boardDetail,
  },
  'electric-skateboard': {
    frame: {
      head: 90,
      offset: 0,
      headTop: 0.15,
      headBottom: 0.1,
      grip: [-0.18, 1.07, 0.27],
      grips: [
        [-0.18, 1.07, 0.27],
        [-0.15, 1.05, -0.3],
      ],
      seat: { top: 0.99, z: 0 },
      peg: [0, 0.14, 0.24],
      footrests: [
        [0, 0.21, 0.25],
        [0, 0.21, -0.25],
      ],
      tire: [0.052, 0.045],
      eye: [0.66, 0.06],
      lamps: [],
    },
    build: (k) => buildBoard(k, true),
    detail: boardDetail,
  },
  // Skis, a snowboard and a snowmobile: snow-vehicles.mjs.
  ...SNOW_VEHICLES,
};
