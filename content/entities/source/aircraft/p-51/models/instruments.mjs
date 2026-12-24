/** The Mustang's instruments, in the shared gauge kit's 1940s style, and small panel parts. Where
 * each gauge sits stays in interior.json; what it shows is here. */
import * as T from 'three';
import {
  cardGyro,
  fixedDial,
  running,
} from '../../../../../../packages/entities/scripts/aircraft/classic-twin.mjs';
import { cockpitText } from '../../../../../../packages/entities/scripts/aircraft/cockpit-lettering.mjs';
import { stub } from '../../../../../../packages/entities/scripts/aircraft/console-panels.mjs';
import {
  artArc,
  artBox,
  artDisc,
  artText,
  faceDisc,
  facePlate,
  printed,
  swatched,
  swatchedParts,
} from '../../../../../../packages/entities/scripts/aircraft/gauge-atlas.mjs';
import {
  bezelGeometry,
  compassArt,
  flangeGeometry,
  GAUGE_STYLES,
  needleParts,
} from '../../../../../../packages/entities/scripts/aircraft/gauge-faces.mjs';
import { instrumentGeometry } from '../../../../../../packages/entities/scripts/aircraft/instrument-geometry.mjs';
export function instrumentParts(api) {
  const { box, rod, mesh, dark, silver } = api;
  const dial = new T.MeshStandardMaterial({
    name: 'instrument-matte-black',
    color: '#101314',
    roughness: 0.87,
  });
  const paper = new T.MeshStandardMaterial({
    name: 'instrument-ivory-print',
    color: '#d8d5bb',
    emissive: '#d8d5bb',
    emissiveIntensity: 0.12,
    roughness: 0.8,
  });

  function text(parent, name, value, x, y, z, pixel = 0.0015, material = paper) {
    return cockpitText(
      parent,
      name,
      value,
      [x, y, z],
      pixel * 5,
      material,
      'period',
      Math.max(1, value.length * 4 - 1) * pixel,
    );
  }

  function plate(parent, name, outline, z, material = dark, depth = 0.035) {
    const shape = new T.Shape();
    outline.forEach(([x, y], i) => {
      if (i) shape.lineTo(x, y);
      else shape.moveTo(x, y);
    });
    shape.closePath();
    return mesh(
      parent,
      name,
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.005,
        bevelThickness: 0.004,
        bevelSegments: 2,
        steps: 1,
      }),
      material,
      [0, 0, z],
    );
  }
  function screw(parent, name, x, y, z, r = 0.004) {
    const head = mesh(parent, name, new T.CylinderGeometry(r, r, 0.0025, 8), silver, [x, y, z]);
    head.rotation.x = Math.PI / 2;
    box(parent, `${name}-slot`, [r * 1.35, 0.0007, 0.001], [x, y, z - 0.0018], dark);
  }
  function placard(parent, name, label, position, width = 0.14, pixel = 0.0015) {
    box(parent, name, [width, 0.026, 0.003], position, dial);
    text(parent, `${name}-print`, label, position[0], position[1], position[2] - 0.002, pixel);
  }
  function toggle(parent, name, position, label = '') {
    const [x, y, z] = position;
    mesh(parent, `${name}-nut`, new T.TorusGeometry(0.007, 0.002, 5, 6), silver, position);
    rod(parent, name, [x, y, z], [x, y + 0.012, z - 0.026], 0.0025, silver);
    if (label) text(parent, `${name}-label`, label, x, y + 0.024, z - 0.002, 0.001);
  }
  return { text, plate, screw, placard, toggle };
}

const DEG = Math.PI / 180,
  FUEL_KG = 714,
  // Aviation gasoline, kilograms in a US gallon.
  GALLON = 2.72;
/** What the needles read: the flight model's state in the units printed on the dials. */
const SOURCES = {
  speed: ['aircraftState', 'airspeed'],
  altitude: ['transform', 'pos', 1],
  yaw: ['aircraftState', 'yaw'],
  yawRate: ['aircraftState', 'yawRate'],
  roll: ['aircraftState', 'roll'],
  pitch: ['aircraftState', 'pitch'],
  climb: ['aircraftState', 'verticalSpeed'],
  engine: ['aircraftState', 'rpm'],
  gear: ['aircraftState', 'gearPosition'],
  fuel: ['aircraftState', 'fuel'],
  power: ['aircraftInput', 'power'],
  pitchInput: ['aircraftInput', 'pitch'],
  rollInput: ['aircraftInput', 'roll'],
};
const DERIVED = {
  mph: { op: 'multiply', args: ['speed', 3600 / 1609.344] },
  feet: { op: 'divide', args: ['altitude', 0.3048] },
  northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
  trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
  turning: { op: 'coalesce', args: ['yawRate', 0] },
  rightYawRate: { op: 'multiply', args: ['turning', -1] },
  climbFpm: { op: 'multiply', args: ['climb', 60 / 0.3048] },
  // The Merlin's rated 3,000 rpm is the flight model's 1.
  rpm: { op: 'multiply', args: ['engine', 3000] },
  // Manifold pressure follows the throttle, 15 to 61 inches, with the engine turning; stopped, the
  // gauge reads the air outside.
  running: { op: 'greater', args: ['engine', 0.1] },
  boost: { op: 'multiply', args: ['power', 46] },
  drawn: { op: 'add', args: ['boost', 15] },
  manifold: { op: 'if', args: ['running', 'drawn', 29.9] },
  // Full tanks until the flight model starts to count.
  fuelKg: { op: 'coalesce', args: ['fuel', FUEL_KG] },
  gallons: { op: 'divide', args: ['fuelKg', GALLON] },
  gearDown: { op: 'greater', args: ['gear', 0.999] },
  gearUp: { op: 'less', args: ['gear', 0.001] },
  gearHome: { op: 'or', args: ['gearDown', 'gearUp'] },
  gearMoving: { op: 'not', args: ['gearHome'] },
};
const INK = GAUGE_STYLES.period.ink;

/**
 * The panel's gauges, turned from the flight model's state. Returns the interior's bindings with
 * the sources and derived readings they use. Faces, scales and the marks round the blind-flying
 * group follow the wartime USAAF cockpit photograph, and the places those of the bare panel, in
 * REFERENCES.md.
 */
export function addGauges(cabin, layout, { red, green }) {
  // Square flanges with rounded corners, as the AN instrument cases have.
  const ins = instrumentGeometry(cabin, 'Mustang', { style: 'period', flange: true }),
    { bindings, derived } = ins,
    { panelZ } = layout,
    at = Object.fromEntries(layout.gauges.map((gauge) => [gauge.id, gauge]));
  Object.assign(derived, DERIVED);
  const dial = (id, source, scale, ticks, caption, options) =>
    ins.dial(id, at[id].position, at[id].radius, source, scale, ticks, caption, {
      responseSeconds: 0.2,
      ...options,
    });
  const degrees = (pairs) => pairs.map(([reading, angle]) => [reading, angle * DEG]);
  dial(
    'airspeed',
    'mph',
    degrees([
      [0, 0],
      [50, 12],
      [100, 40],
      [150, 80],
      [200, 125],
      [250, 180],
      [300, 230],
      [400, 275],
      [500, 305],
      [600, 328],
      [700, 347],
    ]),
    [50, 100, 150, 200, 250, 300, 400, 500, 700],
    'MPH',
    { minorStep: 10, marks: [[505, '#c23b2c']], numeralHeight: 0.13 },
  );
  ins.altimeter('altimeter', at.altimeter.position, at.altimeter.radius, 'feet');
  // Black above and below a white horizon bar, as the vacuum-driven gyro horizon was painted.
  ins.attitude('attitude', at.attitude.position, at.attitude.radius, {
    sky: '#2a2d2e',
    ground: '#0d0e0e',
    bar: INK,
  });
  // The vacuum gyro horizon had no pitch ladder: a white bar across a dark drum.
  cabin.getObjectByName('Mustang-attitude-pitch').children[0].userData.molenGaugeArt.art =
    artBox(0, -0.5, 2.1, 1.02, '#33383a') +
    artBox(0, 0.5, 2.1, 1.02, '#0d0e0e') +
    artBox(0, 0, 2.1, 0.03, INK);
  cardGyro(cabin, bindings, 'Mustang-heading', at.heading.position, at.heading.radius, {
    caption: 'DIRECTIONAL',
  });
  ins.turnAndSlip('turn', at.turn.position, at.turn.radius, {
    turn: 'rightYawRate',
    coordinator: false,
  });
  dial(
    'vsi',
    'climbFpm',
    degrees([
      [-6000, -262],
      [-4000, -230],
      [-2000, -185],
      [-1000, -142],
      [0, -90],
      [1000, -38],
      [2000, 5],
      [4000, 50],
      [6000, 82],
    ]),
    [-6000, -4000, -2000, -1000, 0, 1000, 2000, 4000, 6000],
    ['CLIMB', '1000 FT/MIN'],
    {
      minorStep: 500,
      tickLabels: {
        '-6000': 6,
        '-4000': 4,
        '-2000': 2,
        '-1000': 1,
        1000: 1,
        2000: 2,
        4000: 4,
        6000: 6,
      },
    },
  );
  dial(
    'manifold',
    'manifold',
    degrees([
      [10, -111],
      [70, 205],
    ]),
    [10, 20, 30, 40, 50, 60, 70],
    ['MANIFOLD', 'PRESSURE'],
    { minorStep: 1, bands: [[26, 36, '#4f9a58']], marks: [[61, '#c23b2c']], responseSeconds: 0.5 },
  );
  const hundreds = [5, 10, 15, 20, 25, 30, 35, 40, 45];
  dial(
    'rpm',
    'rpm',
    degrees([
      [0, -154],
      [4500, 161],
    ]),
    hundreds.map((n) => n * 100),
    'RPM X100',
    {
      minorStep: 100,
      tickLabels: Object.fromEntries(hundreds.map((n) => [n * 100, n])),
      bands: [[1600, 2400, '#4f9a58']],
      marks: [[3000, '#c23b2c']],
    },
  );
  for (const [id, caption, reads, band, limit] of [
    ['coolant', 'COOLANT', running(80, 104, 114, 15), [100, 110], 121],
    ['carb', 'CARB AIR', running(18, 24, 30, 15), [10, 30], 40],
  ])
    dial(
      id,
      'engine',
      degrees([
        [-50, -80],
        [150, 80],
      ]),
      [-50, 0, 50, 100, 150],
      [caption, 'C'],
      { reads, minorStep: 10, bands: [[...band, '#4f9a58']], marks: [[limit, '#c23b2c']] },
    );
  dial(
    'suction',
    'engine',
    degrees([
      [0, -150],
      [10, 150],
    ]),
    [0, 2, 4, 6, 8, 10],
    'SUCTION',
    { reads: running(3.6, 4, 4.1), minorStep: 1, bands: [[3.75, 4.25, '#4f9a58']] },
  );
  dial(
    'fuel',
    'gallons',
    degrees([
      [0, -130],
      [270, 130],
    ]),
    [0, 90, 180, 270],
    ['FUEL', 'US GAL'],
    { minorStep: 15 },
  );
  fixedDial(cabin, 'Mustang-oxygen', at.oxygen.position, at.oxygen.radius, {
    range: [0, 500],
    ticks: [0, 100, 200, 300, 400, 500],
    caption: ['OXYGEN', 'PSI'],
    reading: 410,
  });
  engineUnit(cabin, ins, at.oil.position, at.oil.radius);

  // The remote compass at the panel's upper left: a fixed rose under a pair of reference lines,
  // with the needle turning between them.
  const [x, y, z] = at.compass.position,
    rose = at.compass.radius;
  const still = (geometry, colour) => cabin.add(swatched(geometry, colour));
  const frame = printed(faceDisc(rose, -0.0018), compassArt({ style: 'period' }), rose * 2);
  frame.position.set(x, y, z);
  cabin.add(frame);
  still(bezelGeometry(rose, { segments: 24 }).translate(x, y, z), GAUGE_STYLES.period.bezel);
  for (const side of [-1, 1])
    still(facePlate(rose * 0.045, rose * 1.5).translate(x + side * rose * 0.13, y, z - 0.003), INK);
  const needle = new T.Group();
  needle.name = 'Mustang-compass';
  needle.position.set(x, y, z - 0.0045);
  needle.add(
    swatchedParts(needleParts(rose * 0.78, { kind: 'lance', style: 'period' }), { moving: true }),
  );
  cabin.add(needle);
  bindings.push({
    node: needle.name,
    source: 'trueHeading',
    property: 'rotation',
    axis: 'z',
    scale: 1,
    period: 2 * Math.PI,
    responseSeconds: 0.4,
  });
  ins.clock('clock', at.clock.position, at.clock.radius, 10.2);

  // Each case's four screws, and the white mark across the bottom of its rim that shows whether
  // the cover glass has slipped.
  // The kit gives most cases their flange and screws; these are built apart from it.
  const bare = ['compass', 'heading', 'oxygen'],
    unscrewed = [...bare, 'attitude'];
  for (const { id, position, radius: r } of layout.gauges) {
    const [gx, gy, gz] = position;
    if (bare.includes(id))
      still(flangeGeometry(r * 1.12, 0.0004).translate(gx, gy, gz), GAUGE_STYLES.period.bezel);
    if (unscrewed.includes(id))
      for (const sx of [-1, 1])
        for (const sy of [-1, 1])
          still(
            new T.CircleGeometry(r * 0.072, 8)
              .rotateY(Math.PI)
              .translate(gx + sx * r * 0.963, gy + sy * r * 0.963, gz - 0.0006),
            '#6d7478',
          );
    still(facePlate(0.0024, r * 0.11).translate(gx, gy - r * 1.01, gz - 0.0055), INK);
  }
  // The gyros' caging knobs.
  for (const [id, dx, dy] of [
    ['attitude', -0.86, -0.86],
    ['heading', -0.86, -0.86],
  ]) {
    const { position, radius: r } = at[id];
    still(
      stub(0.009, 0.0075, 0.014, 10).translate(
        position[0] + dx * r,
        position[1] + dy * r,
        panelZ - 0.007,
      ),
      '#15181a',
    );
  }
  // White line round the flight instruments, from the panel's left edge across under the top row,
  // down beside the gyro horizon and out through the foot past the climb gauge.
  const line = [
    [0.266, 2.1],
    [-0.112, 2.1],
    [-0.112, 1.948],
    [-0.084, 1.925],
    [-0.084, 1.848],
  ];
  line.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = line[i],
      length = Math.hypot(bx - ax, by - ay);
    still(
      facePlate(length + 0.003, 0.003)
        .rotateZ(Math.atan2(by - ay, bx - ax))
        .translate((ax + bx) / 2, (ay + by) / 2, panelZ - 0.0058),
      INK,
    );
  });

  // Undercarriage lamps: green with the wheels locked down, red while they are anywhere between.
  for (const [i, [name, source, material]] of [
    ['gear-down-lamp', 'gearDown', green],
    ['gear-transit-lamp', 'gearMoving', red],
  ].entries()) {
    const spot = [0.112 - i * 0.036, 1.803];
    still(new T.TorusGeometry(0.0095, 0.0022, 6, 14).translate(...spot, panelZ - 0.004), '#8b9193');
    still(
      new T.CircleGeometry(0.0085, 14).rotateY(Math.PI).translate(...spot, panelZ - 0.0045),
      i ? '#4a1512' : '#123a22',
    );
    const lamp = new T.Group();
    lamp.name = `Mustang-${name}`;
    lamp.position.set(...spot, panelZ - 0.0055);
    const jewel = new T.Mesh(
      new T.SphereGeometry(0.0082, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2)
        .rotateX(-Math.PI / 2)
        .scale(1, 1, 0.5),
      material,
    );
    jewel.name = name;
    lamp.add(jewel);
    cabin.add(lamp);
    bindings.push({
      node: lamp.name,
      source,
      property: 'visible',
      scale: 1,
      missing: 'hide',
    });
  }
  const sources = Object.fromEntries(
    Object.entries(SOURCES).map(([name, [component, ...path]]) => [name, { component, path }]),
  );
  return { bindings, derived, sources };
}

/** A round instrument whose reading never moves: a printed face in a cased bezel, with an optional
 * needle at `needle` radians from the top. */
export function fixedGauge(parent, name, at, radius, art, needle) {
  const s = GAUGE_STYLES.period,
    frame = new T.Group();
  frame.name = name;
  frame.position.fromArray(at);
  parent.add(frame);
  frame.add(
    printed(
      faceDisc(radius, -0.0018, { segments: 24 }),
      artDisc(1.02, s.rim) + artDisc(0.965, s.face) + art,
      radius * 2,
    ),
    swatched(bezelGeometry(radius, { segments: 20 }), s.bezel),
    swatched(flangeGeometry(radius * 1.12, 0.0004), s.bezel),
  );
  if (needle !== undefined) {
    const pointer = swatchedParts(needleParts(radius * 0.8, { style: 'period' }));
    pointer.position.z = -0.0045;
    pointer.rotation.z = needle;
    frame.add(pointer);
  }
  return frame;
}

/** The engine unit: oil temperature over oil pressure and fuel pressure, three needles in one
 * case. */
function engineUnit(cabin, ins, [x, y, z], radius) {
  const s = GAUGE_STYLES.period,
    parts = [
      // Pivot, sweep (degrees each side of `mid`), readings, numerals, caption.
      {
        id: 'oil-temperature',
        pivot: [0, 0.3],
        mid: 0,
        range: [0, 100],
        reads: running(45, 72, 82, 15),
        word: 'OIL C',
      },
      {
        id: 'oil-pressure',
        pivot: [-0.4, -0.38],
        mid: -60,
        range: [0, 200],
        reads: running(60, 78, 85),
        word: 'OIL',
      },
      {
        id: 'fuel-pressure',
        pivot: [0.4, -0.38],
        mid: 60,
        range: [0, 25],
        reads: running(14, 17, 18),
        word: 'FUEL',
      },
    ];
  let art = artDisc(1.02, s.rim) + artDisc(0.965, s.face);
  for (const { id, pivot, mid, range, word } of parts) {
    const reach = 0.36,
      [px, py] = [pivot[0], -pivot[1]];
    let scale = artArc((mid - 62) * DEG, (mid + 62) * DEG, reach, 0.02, s.ink);
    for (const share of id === 'fuel-pressure' ? [0, 1] : [0, 0.5, 1]) {
      const a = (mid - 62 + share * 124) * DEG;
      scale += artText(
        range[1] * share,
        Math.sin(a) * (reach + 0.1),
        -Math.cos(a) * (reach + 0.1),
        0.11,
        { font: s.font, fill: s.ink },
      );
    }
    scale += artText(word, 0, 0.19, 0.1, { font: s.font, fill: s.ink });
    art += `<g transform="translate(${px} ${py})">${scale}</g>`;
  }
  const face = printed(faceDisc(radius, -0.0018), art, radius * 2);
  face.position.set(x, y, z);
  cabin.add(face);
  const bezel = swatched(bezelGeometry(radius, { segments: 24 }), s.bezel);
  bezel.position.set(x, y, z);
  cabin.add(bezel);
  for (const { id, pivot, mid, range, reads } of parts)
    ins.pointer(
      id,
      // The pilot's right is -X.
      [x - pivot[0] * radius, y + pivot[1] * radius, z - 0.0045],
      radius * 0.33,
      'engine',
      reads.map(([engine, value]) => [
        engine,
        (mid - 62 + (Math.min(value, range[1]) / range[1]) * 124) * DEG,
      ]),
      { responseSeconds: 0.4 },
    );
}
