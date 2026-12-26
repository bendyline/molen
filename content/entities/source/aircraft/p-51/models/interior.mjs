/** P-51D station: the factory instrument panel recessed under a padded hood, K-14 sight, front
 * switch box, bucket seat and sidewall controls, as fitted in 1944-45. No radio, GPS or gauge that a
 * restoration adds belongs here (REFERENCES.md lists what each part was checked against). */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  bar,
  contour,
  lathe,
  loftUp,
  place,
  roundedBox,
  tube,
} from '../../../../../../packages/entities/scripts/aircraft/cockpit-parts.mjs';
import { finishCockpit } from '../../../../../../packages/entities/scripts/aircraft/cockpit-surfaces.mjs';
import { controlPanel } from '../../../../../../packages/entities/scripts/aircraft/console-panels.mjs';
import {
  artArc,
  artBox,
  artDisc,
  artLine,
  artText,
  faceDisc,
  facePlate,
  printed,
} from '../../../../../../packages/entities/scripts/aircraft/gauge-atlas.mjs';
import { detailKit } from '../../../../../../packages/entities/scripts/aircraft/mesh-kit.mjs';
import { addGunsight, addHood, HOOD_MATERIALS } from './hood.mjs';
import { addGauges, fixedGauge, instrumentParts } from './instruments.mjs';

/** Printed plates on the walls: black crackle with cream legends. */
const PLATE = { face: '#17191a', ink: '#e4ddc4', line: '#070808', metal: '#a9afad' };

/** A printed placard: `lines` of [text, x, y, height] in millimetres from its middle, x to the
 * right and y down as the pilot reads it. */
function card(
  parent,
  name,
  at,
  [w, h],
  lines,
  { rotation = [0, 0, 0], face, ink, rim, art = '' } = {},
) {
  const plate = printed(
    facePlate(w / 1000, h / 1000),
    `<g transform="scale(${2 / w} ${2 / h})">${artBox(0, 0, w, h, rim ?? face ?? PLATE.face)}${
      rim ? artBox(0, 0, w - 1.2, h - 1.2, face ?? PLATE.face) : ''
    }${art}${lines
      .map(([text, x, y, size, options]) =>
        artText(text, x, y, size, { fill: ink ?? PLATE.ink, ...options }),
      )
      .join('')}</g>`,
    [w / 1000, h / 1000],
  );
  plate.name = name;
  plate.position.fromArray(at);
  plate.rotation.set(...rotation);
  parent.add(plate);
  return plate;
}

/** Black panels in the lighter instrument finish. */
const PANELS = ['instrument-panel', 'lower-switch-panel', 'front-switch-box'];

/** Builds the cockpit and returns its `visual.interior`: nodes, bindings and what drives them. */
export function addInterior(parent, layout, api) {
  const { group, box, mesh, silver, dark, green, rubber, yellow, red } = api;
  const { plate, screw, placard, text } = instrumentParts(api);
  const cabin = group(parent, layout.root);
  const { panelZ } = layout;
  plate(cabin, 'instrument-panel', layout.panelOutline, panelZ);
  const interior = addGauges(cabin, layout, api);
  addHood(cabin, layout, { ...api, screw });
  addGunsight(cabin, layout, { ...api, text });
  addPanelFittings(cabin, layout, api);
  addSwitchPanels(cabin, layout, api);

  // The wing crown reaches 1.38 m here; the cockpit floor sits above it.
  const floor = new T.BoxGeometry(1, 0.045, 1.79, 1, 1, 12);
  const floorVertices = floor.getAttribute('position');
  for (let i = 0; i < floorVertices.count; i++) {
    const width = api.cabinWidth(floorVertices.getY(i) + 1.36, floorVertices.getZ(i) + 0.145);
    floorVertices.setX(i, Math.sign(floorVertices.getX(i)) * (width - 0.006));
  }
  floor.computeVertexNormals();
  mesh(cabin, 'floor', floor, green, [0, 1.36, 0.145]);
  box(cabin, 'heel-trough', [0.37, 0.025, 0.7], [0, 1.3925, 0.42], rubber);
  addSidewalls(cabin, api);
  for (const side of [-1, 1]) {
    box(cabin, `side-console-${side}`, [0.09, 0.14, 0.9], [side * 0.397, 1.59, 0.09], green);
  }
  const throttle = group(cabin, 'throttle-quadrant', [0.37, 1.72, 0.21]);
  box(throttle, 'quadrant-case', [0.085, 0.115, 0.29], [0, 0, 0], dark);
  for (const [i, color] of [rubber, yellow, red].entries()) {
    const lever = group(throttle, `engine-control-${i}`, [-0.008, 0.03, 0.09 - i * 0.083]);
    lever.userData.aircraftControl = {
      action: ['power', 'propeller', 'mixture'][i],
      motion: { property: 'rotation', axis: 'x', scale: 0.65, offset: i === 0 ? 0 : -0.65 },
    };
    mesh(
      lever,
      `engine-lever-${i}`,
      bar([0, 0, 0], [-0.017, 0.1, 0.04], 0.0048, 12, 0.004),
      silver,
    );
    const top = [-0.017, 0.1, 0.04];
    if (i === 0) {
      // The throttle's grip points inboard: a fat twist grip (the K-14 sight ranging) with the
      // microphone button at its end.
      mesh(
        lever,
        `engine-lever-knob-${i}`,
        place(
          lathe(
            [
              [0.009, 0],
              [0.017, 0.006],
              [0.019, 0.02],
              [0.0195, 0.05],
              [0.017, 0.066],
              [0.011, 0.074],
              [0, 0.075],
            ],
            18,
          ),
          [top[0] + 0.004, top[1] + 0.006, top[2]],
          [0, 0, Math.PI / 2],
        ),
        color,
      );
      mesh(
        lever,
        `throttle-grip-ring-${i}`,
        place(
          new T.TorusGeometry(0.0196, 0.0018, 6, 20),
          [top[0] - 0.016, top[1] + 0.006, top[2]],
          [0, Math.PI / 2, 0],
        ),
        silver,
      );
      mesh(
        lever,
        `throttle-mic-button`,
        place(
          new T.CylinderGeometry(0.005, 0.005, 0.006, 12),
          [top[0] - 0.072, top[1] + 0.006, top[2]],
          [0, 0, Math.PI / 2],
        ),
        red,
      );
    } else if (i === 1)
      mesh(
        lever,
        `engine-lever-knob-${i}`,
        place(
          lathe(
            [
              [0, 0],
              [0.007, 0],
              [0.015, 0.006],
              [0.0165, 0.016],
              [0.013, 0.024],
              [0, 0.026],
            ],
            16,
          ),
          top,
        ),
        color,
      );
    else
      mesh(lever, `engine-lever-knob-${i}`, new T.SphereGeometry(0.017, 16, 12), color, [
        top[0],
        top[1] + 0.012,
        top[2],
      ]);
  }
  // On the quadrant case's inboard face, reading aft to forward along the levers; it used to hang
  // off the console's edge ahead of the case.
  const quadrantLabel = group(cabin, 'throttle-placard-mount', [0.3255, 1.7, 0.21]);
  quadrantLabel.rotation.y = Math.PI / 2;
  placard(quadrantLabel, 'throttle-placard', 'MIX   PROP   THROTTLE', [0, 0, 0], 0.22, 0.0012);
  // Close-view quadrant gates and mounting hardware; the levers keep their existing pivots.
  for (let i = 0; i < 3; i++) {
    box(throttle, `quadrant-slot-${i}`, [0.045, 0.005, 0.055], [0, 0.06, 0.09 - i * 0.083], silver);
    box(
      throttle,
      `quadrant-slot-recess-${i}`,
      [0.007, 0.007, 0.049],
      [0, 0.063, 0.09 - i * 0.083],
      rubber,
    );
  }
  for (const side of [-1, 1]) {
    // Fluorescent lamp each side of the panel: a ribbed black tube on a ball joint, reaching in
    // from the wall clear of the gauges. The right one stands higher, over the oxygen regulator.
    const base = side > 0 ? [0.392, 1.975, 0.455] : [-0.372, 2.074, 0.47],
      tip = side > 0 ? [0.312, 1.984, 0.505] : [-0.302, 2.098, 0.53];
    mesh(cabin, `lamp-ball-${side}`, new T.SphereGeometry(0.015, 12, 8), silver, base);
    const lamp = group(cabin, `panel-lamp-${side}`, base);
    const axis = new T.Vector3(...tip).sub(new T.Vector3(...base));
    const reach = axis.length();
    lamp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
    mesh(
      lamp,
      'lamp-case',
      lathe(
        [
          [0, 0.008],
          [0.012, 0.008],
          [0.018, 0.014],
          [0.018, reach - 0.004],
          [0.014, reach],
          [0, reach],
        ],
        16,
      ),
      dark,
    );
    for (let k = 0; k < 10; k++) {
      const turn = (k * Math.PI) / 5,
        [x, z] = [Math.cos(turn) * 0.018, Math.sin(turn) * 0.018];
      mesh(lamp, `lamp-rib-${k}`, bar([x, 0.018, z], [x, reach - 0.007, z], 0.0022, 5), rubber);
    }
    for (const z of [-0.2, 0.11, 0.42]) {
      box(
        cabin,
        `rib-foot-bracket-${side}-${z}`,
        [0.035, 0.055, 0.035],
        [side * 0.419, 1.385, z],
        silver,
      );
      screw(cabin, `bracket-screw-${side}-${z}`, side * 0.419, 1.388, z - 0.02);
    }
  }
  box(cabin, 'radio-control-box', [0.09, 0.16, 0.29], [-0.373, 1.72, -0.04], dark);
  // The VHF set's push-button control on the box's inboard face: channels A to D, each with its
  // lamp, and OFF.
  controlPanel(cabin, 'radio-control', {
    at: [-0.3275, 1.72, -0.04],
    rotation: [0, -Math.PI / 2, 0],
    size: [0.27, 0.144],
    title: 'VHF RADIO CONTROL',
    look: PLATE,
    rows: ['w w w w w', 'b:OFF/red b:A/red b:B/red b:C/red b:D/red', 'T:LAMPS x:T.R.REM t:MODE'],
  });
  addFuelPedestal(cabin, layout, api);
  addSeat(cabin, api);
  addRadioBay(cabin, api);
  // The stick: an olive tube out of a leather boot, under the black bakelite pistol grip with the
  // gun trigger in front and the bomb button on top (Cripes A'Mighty 3rd cockpit photographs).
  const stick = group(cabin, 'control-stick', [0, 1.39, 0.25]);
  mesh(
    stick,
    'stick-boot',
    lathe(
      [
        [0, 0],
        [0.058, 0],
        [0.056, 0.012],
        [0.044, 0.02],
        [0.043, 0.032],
        [0.032, 0.04],
        [0.03, 0.052],
        [0.021, 0.064],
        [0.017, 0.082],
        [0.015, 0.09],
        [0, 0.09],
      ],
      18,
      30,
    ),
    rubber,
  );
  mesh(stick, 'stick-shaft', bar([0, 0.08, 0], [0, 0.32, -0.03], 0.0135, 14, 0.0125), green);
  pistolGrip(stick, [0, 0.318, -0.03], Math.atan2(-0.03, 0.32) - 0.05, api);
  // Cast aluminium pedals: a rubber-treaded pad between side rails, a leather toe strap across
  // its top and a heel lip, on the arm down to the rudder bar. Their pads stand 3 cm higher than
  // the first boxes so the treads clear the footboards.
  for (const side of [-1, 1]) {
    const pedal = group(cabin, `rudder-control-${side}`, [side * 0.172, 1.45, panelZ - 0.02]);
    const kit = detailKit(pedal, `rudder-pedal-${side}`);
    mustangPedal(kit, side, api);
    kit.finish();
    // Right rudder pushes the right pedal (-X) forward.
    pedal.userData.aircraftControl = {
      action: 'yaw',
      motion: { property: 'position', axis: 'z', scale: -side * 0.035 },
    };
  }
  addLeftConsoleControls(cabin, layout, api);
  addCanopyCrank(cabin, api);
  addWallEquipment(cabin, api);
  addCanopyRelease(cabin, api);
  for (const name of PANELS) {
    const panel = cabin.getObjectByName(name);
    panel.material = panel.material.clone();
    panel.material.color.set('#343a3b');
  }
  finishCockpit(cabin, (mesh) => {
    if (PANELS.includes(mesh.name) || ['panel-hood', 'panel-bulkhead'].includes(mesh.name))
      return 'panel';
    if (/^(shoulder-harness-|lap-belt-)/.test(mesh.name) && mesh.material === api.white)
      return 'webbing';
    if (['seat-cushion', 'seat-back-pad'].includes(mesh.name)) return 'canvas';
    if (mesh.material === HOOD_MATERIALS.leather) return 'vinyl';
    if (['headrest', 'stick-boot'].includes(mesh.name)) return 'vinyl';
    if (
      mesh.name === 'floor' ||
      /^seat-(pan|bucket|side|lip)/.test(mesh.name) ||
      mesh.name.startsWith('side-console-')
    )
      return 'paint';
  });
  return {
    ...interior,
    nodes: [cabin.name],
    bindings: [
      ...interior.bindings,
      {
        node: 'control-stick',
        source: 'pitchInput',
        property: 'rotation',
        axis: 'x',
        scale: -0.22,
      },
      { node: 'control-stick', source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.22 },
    ],
  };
}

/** The gyros' two shock-mounted plates and the placards of the instrument panel. */
function addPanelFittings(cabin, { panelZ }, api) {
  const { mesh, dark } = api,
    { screw } = instrumentParts(api),
    front = panelZ - 0.0045;
  for (const [i, [x, wide]] of [
    [0.1095, 0.137],
    [-0.034, 0.139],
  ].entries()) {
    mesh(
      cabin,
      `gyro-panel-${i}`,
      place(roundedBox([wide, 0.146, 0.004], 0.003, 1), [x, 2.023, front]),
      dark,
    );
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const [dx, dy] of [
          [0.008, 0.008],
          [0.008, 0.02],
        ])
          screw(
            cabin,
            `gyro-mount-${i}-${sx}-${sy}-${dy}`,
            x + sx * (wide / 2 - dx),
            2.023 + sy * (0.073 - dy),
            front - 0.003,
            0.0032,
          );
  }
  card(
    cabin,
    'canopy-warning',
    [0.0035, 2.153, panelZ - 0.0048],
    [100, 42],
    [
      ['WARNING', 0, -14.5, 4.4],
      ['BEFORE EMERGENCY RELEASE', 0, -6.5, 3.5],
      ['OF CANOPY IN FLIGHT, DROP', 0, 0, 3.5],
      ['SEAT AND LOWER HEAD AS', 0, 6.5, 3.5],
      ['FAR AS POSSIBLE', 0, 13, 3.5],
    ],
  );
  card(
    cabin,
    'tail-wheel-placard',
    [-0.236, 1.981, panelZ - 0.0082],
    [76, 11.4],
    [
      ['MOVE STICK FORWARD', 0, -2.2, 3],
      ['TO UNLOCK TAIL WHEEL', 0, 2.4, 3],
    ],
    { rim: PLATE.ink },
  );
}

/** The switch strip under the instrument panel and the front switch box hanging below it: engine
 * switches, landing gear lamps, parking brake, oxygen blinker; ignition, armament, lights. */
function addSwitchPanels(cabin, { panelZ }, api) {
  const { group, mesh, box, silver, dark, rubber } = api,
    { plate, screw, toggle } = instrumentParts(api);
  const mirrored = (half) => [...half, ...half.map(([x, y]) => [-x, y]).toReversed()];
  plate(
    cabin,
    'lower-switch-panel',
    mirrored([
      [0.304, 1.836],
      [0.308, 1.8],
      [0.294, 1.772],
      [0.266, 1.757],
    ]),
    panelZ + 0.004,
    dark,
    0.02,
  );
  controlPanel(cabin, 'engine-switches', {
    at: [0.215, 1.802, panelZ],
    rotation: [0, 0, 0],
    size: [0.156, 0.058],
    look: PLATE,
    rows: ['g:SUPERCHARGER t:FUEL_BOOST g:STARTER t:PRIMER t:OIL_DILUTE'],
  });
  card(
    cabin,
    'gear-lamp-placard',
    [0.094, 1.823, panelZ - 0.0006],
    [66, 8],
    [['LANDING GEAR', 0, 0, 3.4]],
  );
  card(
    cabin,
    'gear-lamp-legends',
    [0.094, 1.784, panelZ - 0.0006],
    [66, 7],
    [
      ['SAFE', -18, 0, 3],
      ['UNSAFE', 18, 0, 3],
    ],
  );
  // The parking brake: a T-handle with rounded ends, pulled straight out of the strip.
  const brake = group(cabin, 'parking-brake', [0.028, 1.796, panelZ - 0.036]);
  brake.userData.aircraftControl = {
    action: 'brake',
    motion: { property: 'position', axis: 'z', scale: -0.025 },
  };
  mesh(brake, 'brake-shaft', bar([0, 0, 0.064], [0, 0, -0.024], 0.0045, 12), silver);
  mesh(
    brake,
    'brake-handle',
    place(roundedBox([0.058, 0.015, 0.016], 0.006), [0, 0, -0.03]),
    silver,
  );
  card(
    cabin,
    'parking-brake-placard',
    [-0.066, 1.806, panelZ - 0.0006],
    [104, 34],
    [
      ['PARKING BRAKE INSTRUCTIONS', 0, -11.5, 4],
      ['LOCK: DEPRESS PEDALS, PULL HANDLE,', 0, -4, 3],
      ['RELEASE PEDALS, RELEASE HANDLE', 0, 1.5, 3],
      ['UNLOCK: DEPRESS PEDALS', 0, 9, 3],
    ],
  );
  // The oxygen flow blinker beside its pressure gauge.
  const blinker = fixedGauge(
    cabin,
    'Mustang-blinker',
    [-0.186, 1.8, panelZ - 0.004],
    0.024,
    artText('BLINKER', 0, -0.42, 0.2, { fill: PLATE.ink }) +
      artBox(0, 0.02, 1.1, 0.2, PLATE.ink) +
      artText('OXYGEN FLOW', 0, 0.42, 0.13, { fill: PLATE.ink }) +
      artText('INDICATOR', 0, 0.62, 0.13, { fill: PLATE.ink }),
  );
  blinker.name = 'oxygen-blinker';

  const face = panelZ - 0.054;
  plate(
    cabin,
    'front-switch-box',
    mirrored([
      [0.15, 1.752],
      [0.15, 1.654],
      [0.108, 1.602],
    ]),
    face + 0.004,
    dark,
    0.056,
  );
  for (const side of [-1, 1])
    for (const [x, y] of [
      [0.14, 1.744],
      [0.14, 1.662],
      [0.1, 1.61],
    ])
      screw(cabin, `switch-box-screw-${side}-${y}`, side * x, y, face - 0.001);
  const ink = PLATE.ink;
  card(
    cabin,
    'switch-box-legends',
    [0, 1.706, face - 0.0004],
    [264, 70],
    [
      ['BOMBS', -7, -30, 3.8],
      ['ARM', -55, -12, 3.2],
      ['SAFE', -55, 2, 3.2],
      ['LEFT', -37, -20.5, 3.2],
      ['BOTH', -7, -20.5, 3.2],
      ['RIGHT', 23, -20.5, 3.2],
      ['COCKPIT LIGHTS', 88, -30, 3.8],
      ['ON', 70, 3, 3.2],
      ['OFF', 106, 3, 3.2],
      ['PUSH TO', 88, 13, 2.8],
      ['SILENCE HORN', 88, 31, 2.8],
    ],
    { face: '#1b1e1f', art: artLine([-47, -25.6], [33, -25.6], 0.6, ink) },
  );
  for (const [i, x] of [0.037, 0.007, -0.023].entries())
    toggle(cabin, `bomb-switch-${i}`, [x, 1.712, face - 0.002]);
  card(
    cabin,
    'gun-switch-legends',
    [0.074, 1.63, face - 0.0004],
    [62, 44],
    [
      ['GUNS, CAMERA', 0, -17, 3.4],
      ['& SIGHT', 0, -11.5, 3.4],
      ['OFF', -19, 0, 3.2],
      ['CAMERA', 0, 13, 3.2],
      ['& SIGHT', 0, 18, 3.2],
    ],
    { face: '#1b1e1f' },
  );
  toggle(cabin, 'gun-camera-switch', [0.074, 1.626, face - 0.002]);
  card(
    cabin,
    'emergency-placard',
    [-0.078, 1.637, face - 0.0004],
    [56, 20],
    [
      ['EMERGENCY', 0, -5, 4],
      ['LDG GEAR FAIRING', 0, 1.2, 2.8],
      ['DOORS OPEN', 0, 6, 2.8],
    ],
    { face: '#a52a22', ink: '#efe9d8' },
  );
  mesh(
    cabin,
    'switch-box-cover',
    place(roundedBox([0.07, 0.036, 0.004], 0.003, 1), [0.002, 1.634, face - 0.002]),
    dark,
  );
  // Rheostat for the panel lamps, and the horn's push button.
  mesh(
    cabin,
    'cockpit-light-knob',
    place(
      new T.CylinderGeometry(0.0115, 0.0125, 0.012, 14),
      [-0.088, 1.716, face - 0.006],
      [Math.PI / 2, 0, 0],
    ),
    rubber,
  );
  box(cabin, 'cockpit-light-pointer', [0.004, 0.022, 0.006], [-0.088, 1.718, face - 0.014], silver);
  mesh(
    cabin,
    'horn-button',
    place(
      new T.CylinderGeometry(0.006, 0.007, 0.007, 12),
      [-0.088, 1.6845, face - 0.003],
      [Math.PI / 2, 0, 0],
    ),
    silver,
  );
}

/** Fuel cock and hydraulic gauge on the pedestal between the pedals, tipped up at the pilot. */
function addFuelPedestal(cabin, { panelZ }, api) {
  const { group, mesh, box, dark, red, green } = api,
    z = panelZ - 0.03;
  box(cabin, 'fuel-pedestal', [0.17, 0.16, 0.07], [-0.012, 1.458, z + 0.042], green);
  const selector = group(cabin, 'fuel-selector', [0, 1.52, z - 0.022]);
  selector.rotation.x = 0.78;
  mesh(
    selector,
    'selector-plate',
    place(roundedBox([0.19, 0.106, 0.012], 0.005, 1), [-0.012, 0, 0.007]),
    dark,
  );
  const sector = (degrees) => {
    const turn = (degrees * Math.PI) / 180;
    return artLine(
      [Math.sin(turn) * 16, -Math.cos(turn) * 16],
      [Math.sin(turn) * 54, -Math.cos(turn) * 54],
      0.8,
      '#6f7371',
    );
  };
  card(
    selector,
    'fuel-selector-placard',
    [0.03, 0, -0.0004],
    [98, 98],
    [
      ['FUEL', 0, -43, 4.6],
      ['FUSELAGE', 0, -33, 4.4],
      ['MAIN', -35, -13, 5],
      ['L.H.', -35, -5, 5],
      ['MAIN', 35, -13, 5],
      ['R.H.', 35, -5, 5],
      ['L.H.', -26, 24, 5],
      ['COMBAT', -26, 32, 5],
      ['R.H.', 26, 24, 5],
      ['COMBAT', 26, 32, 5],
      ['DROP TANKS RELEASED BY BOMB SALVO', 0, 44, 2.9],
    ],
    { face: '#98978b', ink: '#141617', art: [36, 108, 180, 252, 324].map(sector).join('') },
  );
  mesh(
    selector,
    'selector-handle',
    place(roundedBox([0.062, 0.013, 0.016], 0.004, 1), [0.038, 0.004, -0.014], [0, 0, -0.36]),
    red,
  );
  mesh(
    selector,
    'selector-hub',
    place(new T.CylinderGeometry(0.013, 0.013, 0.018, 16), [0.03, 0, -0.008], [Math.PI / 2, 0, 0]),
    red,
  );
  const pressure = fixedGauge(
    selector,
    'Mustang-hydraulic',
    [-0.066, -0.016, -0.001],
    0.025,
    artArc(-1.9, 1.9, 0.8, 0.03, PLATE.ink) +
      artText('1000', 0, -0.52, 0.2, { fill: PLATE.ink }) +
      artText('0', -0.5, 0.36, 0.2, { fill: PLATE.ink }) +
      artText('2000', 0.44, 0.36, 0.2, { fill: PLATE.ink }) +
      artText('HYD', 0, 0.62, 0.17, { fill: PLATE.ink }),
    0.05,
  );
  pressure.name = 'hydraulic-gauge';
  mesh(
    selector,
    'hydraulic-release',
    place(roundedBox([0.012, 0.05, 0.01], 0.004, 1), [-0.066, 0.034, -0.012], [0, 0, 0.35]),
    red,
  );
}

/** The bucket seat, its armour plate and head pad, and the harness. */
function addSeat(cabin, api) {
  const { box, rod, mesh, silver, dark, green } = api,
    { plate, screw } = instrumentParts(api);
  plate(
    cabin,
    'seat-bucket-back',
    [
      [-0.235, 1.56],
      [-0.235, 2.02],
      [-0.215, 2.08],
      [-0.165, 2.12],
      [0.165, 2.12],
      [0.215, 2.08],
      [0.235, 2.02],
      [0.235, 1.56],
    ],
    -0.395,
    green,
    0.022,
  );
  for (const x of [-0.153, 0.153]) {
    box(cabin, `seat-runner-${x}`, [0.053, 0.176, 0.46], [x, 1.46, -0.15], green);
    box(cabin, `seat-back-bracket-${x}`, [0.04, 0.122, 0.077], [x, 2.0, -0.43], green);
  }
  box(cabin, 'seat-pan', [0.46, 0.05, 0.49], [0, 1.56, -0.15], green);
  // Pressed sides, sweeping up from the thighs to the back, with a rolled edge.
  for (const side of [-1, 1]) {
    const profile = [
      [0.09, 1.55],
      [0.09, 1.655],
      [0.06, 1.69],
      [-0.16, 1.71],
      [-0.27, 1.77],
      [-0.34, 1.9],
      [-0.38, 1.98],
    ];
    const shape = new T.Shape([
      ...profile.map(([z, y]) => new T.Vector2(-z, y)),
      new T.Vector2(0.38, 1.55),
    ]);
    mesh(
      cabin,
      `seat-side-${side}`,
      new T.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false })
        .rotateY(Math.PI / 2)
        .translate(side * 0.231 - 0.004, 0, 0),
      green,
    );
    mesh(
      cabin,
      `seat-lip-${side}`,
      tube(
        profile.slice(1).map(([z, y]) => [side * 0.231, y, z]),
        0.0075,
        8,
      ),
      green,
    );
  }
  mesh(
    cabin,
    'seat-cushion',
    new RoundedBoxGeometry(0.41, 0.1, 0.42, 2, 0.022),
    api.brown,
    [0, 1.63, -0.125],
  );
  mesh(
    cabin,
    'seat-back-pad',
    new RoundedBoxGeometry(0.37, 0.41, 0.06, 2, 0.014),
    api.brown,
    [0, 1.92, -0.353],
  );
  for (const x of [-0.14, 0.14])
    rod(cabin, `cushion-seam-${x}`, [x, 1.74, -0.319], [x, 2.09, -0.319], 0.0018, dark);
  for (const x of [-0.18, 0.18])
    box(cabin, `lap-belt-anchor-${x}`, [0.045, 0.033, 0.025], [x, 1.62, -0.31], silver);
  // Shoulder-high armour behind the seat, rounded over behind the head, with its leather pad.
  plate(
    cabin,
    'armor-plate',
    [
      [-0.21, 1.9],
      [-0.21, 2.2],
      [-0.185, 2.33],
      [-0.145, 2.42],
      [-0.09, 2.462],
      [0.09, 2.462],
      [0.145, 2.42],
      [0.185, 2.33],
      [0.21, 2.2],
      [0.21, 1.9],
    ],
    -0.488,
    dark,
    0.012,
  );
  for (const side of [-1, 1])
    for (const y of [2.19, 2.27])
      screw(cabin, `armor-bolt-${side}-${y}`, side * 0.17, y, -0.472, 0.007);
  mesh(
    cabin,
    'headrest',
    new RoundedBoxGeometry(0.19, 0.15, 0.055, 3, 0.022),
    HOOD_MATERIALS.leather,
    [0, 2.355, -0.448],
  );
  for (const side of [-1, 1]) {
    const strap = box(
      cabin,
      `shoulder-harness-${side}`,
      [0.044, 0.52, 0.008],
      [side * 0.105, 1.93, -0.312],
      api.white,
    );
    strap.rotation.z = side * 0.1;
    box(cabin, `lap-belt-${side}`, [0.17, 0.025, 0.01], [side * 0.09, 1.683, -0.08], api.white);
  }
  box(cabin, 'harness-buckle', [0.04, 0.035, 0.015], [0, 1.69, -0.072], silver);
}

/** Behind the armour: the shelf over the fuselage tank with its command radio and battery, and the
 * bulkhead closing the rear fuselage. Restorations put a jump seat here; wartime aircraft did not. */
function addRadioBay(cabin, api) {
  const { mesh, box, cabinWidth, dark, green, rubber, silver } = api,
    { plate } = instrumentParts(api),
    AFT = -0.945,
    shelfY = 1.86;
  const zs = [-0.42, -0.6, -0.78, AFT],
    shelf = new T.Shape([
      ...zs.map((z) => new T.Vector2(cabinWidth(shelfY, z) - 0.002, -z)),
      ...zs.toReversed().map((z) => new T.Vector2(-cabinWidth(shelfY, z) + 0.002, -z)),
    ]);
  mesh(
    cabin,
    'radio-shelf',
    new T.ExtrudeGeometry(shelf, { depth: 0.012, bevelEnabled: false }).rotateX(-Math.PI / 2),
    green,
    [0, shelfY - 0.012, 0],
  );
  const rise = [shelfY - 0.01, 1.95, 2.03, 2.08, 2.12, 2.145, 2.158];
  plate(
    cabin,
    'rear-bulkhead',
    [
      ...rise.map((y) => [cabinWidth(y, AFT) - 0.004, y]),
      ...rise.toReversed().map((y) => [-cabinWidth(y, AFT) + 0.004, y]),
    ],
    AFT - 0.012,
    green,
    0.006,
  );
  // SCR-522 set: two chassis in one black case, with carrying handles and a cooling grille.
  const top = 2.03;
  mesh(
    cabin,
    'command-radio',
    place(roundedBox([0.32, 0.165, 0.27], 0.008, 1), [0.075, shelfY + 0.083, -0.72]),
    dark,
  );
  for (const x of [-0.005, 0.155]) {
    box(cabin, `radio-lid-${x}`, [0.146, 0.006, 0.25], [x, top - 0.003, -0.72], rubber);
    for (let k = 0; k < 5; k++)
      box(
        cabin,
        `radio-louvre-${x}-${k}`,
        [0.1, 0.004, 0.008],
        [x, top + 0.001, -0.66 - k * 0.022],
        dark,
      );
    mesh(
      cabin,
      `radio-handle-${x}`,
      tube(
        [
          [x - 0.045, top, -0.615],
          [x - 0.045, top + 0.022, -0.615],
          [x + 0.045, top + 0.022, -0.615],
          [x + 0.045, top, -0.615],
        ],
        0.0035,
        6,
      ),
      silver,
    );
  }
  card(
    cabin,
    'radio-plate',
    [0.075, top + 0.0006, -0.825],
    [90, 26],
    [
      ['RADIO SET SCR-522-A', 0, -6, 5],
      ['SIGNAL CORPS  U.S. ARMY', 0, 4, 4],
    ],
    { rotation: [Math.PI / 2, 0, 0], rim: '#b9bbb2' },
  );
  // Battery in its vented box, strapped down beside the set.
  mesh(
    cabin,
    'battery-box',
    place(roundedBox([0.17, 0.15, 0.2], 0.01, 1), [-0.2, shelfY + 0.075, -0.7]),
    rubber,
  );
  for (const z of [-0.65, -0.75])
    box(cabin, `battery-strap-${z}`, [0.176, 0.156, 0.016], [-0.2, shelfY + 0.077, z], silver);
}

/** The red canopy release lever along the right sill, ahead of the crank. */
function addCanopyRelease(cabin, api) {
  const { mesh, cabinWidth, red, silver } = api,
    x = (z) => -(cabinWidth(2.03, z) - 0.03);
  mesh(
    cabin,
    'canopy-release-lever',
    tube(
      [
        [x(0.33), 2.026, 0.33],
        [x(0.42), 2.018, 0.42],
        [x(0.5), 1.998, 0.5],
        [x(0.56) + 0.012, 1.992, 0.56],
        [x(0.57) + 0.034, 1.994, 0.575],
      ],
      0.0095,
      8,
    ),
    red,
  );
  mesh(
    cabin,
    'canopy-release-pivot',
    bar([x(0.36) - 0.022, 2.024, 0.36], [x(0.36) + 0.014, 2.024, 0.36], 0.011, 12),
    silver,
  );
}

/** Switch panels on the bare wall above each console, and the oxygen regulator on the right. */
function addWallEquipment(cabin, api) {
  const { mesh, cabinWidth, dark, green, red, silver } = api;
  const onWall = (name, side, y, z, { out = 0, ...options }) => {
    const reach = (py, pz) => cabinWidth(py, pz) - 0.014,
      mount = new T.Group();
    mount.name = `${name}-mount`;
    mount.position.set(side * (reach(y, z) - out), y, z);
    // Lie on the wall: it leans out toward the sill and closes in toward the windscreen.
    mount.rotation.order = 'YXZ';
    mount.rotation.set(
      Math.atan2(reach(y + 0.05, z) - reach(y - 0.05, z), 0.1),
      side * (Math.PI / 2 + Math.atan2(reach(y, z + 0.1) - reach(y, z - 0.1), 0.2)),
      0,
    );
    cabin.add(mount);
    controlPanel(mount, name, { rotation: [0, 0, 0], look: PLATE, ...options });
    return mount;
  };
  onWall('radiator-air-panel', 1, 1.826, 0.03, {
    size: [0.25, 0.098],
    title: 'RADIATOR AIR CONTROL',
    rows: ['g:COOLANT g:OIL t:LDG_LIGHT k:PANEL_LT'],
  });
  // Map and data case: a shallow riveted pocket with its lid's edge standing proud.
  const pocket = onWall('map-case', 1, 1.82, -0.27, {
    out: 0.024,
    size: [0.1, 0.026],
    screws: false,
    rows: ['x:MAPS_&_DATA'],
  });
  mesh(
    pocket,
    'map-case-pocket',
    place(roundedBox([0.21, 0.11, 0.024], 0.006, 1), [0, 0, 0.016]),
    green,
  );
  mesh(
    pocket,
    'map-case-lid',
    place(roundedBox([0.218, 0.014, 0.03], 0.004, 1), [0, 0.053, 0.014]),
    green,
  );
  onWall('recognition-lights-panel', -1, 1.826, 0.03, {
    size: [0.25, 0.098],
    title: 'RECOGNITION LIGHTS',
    rows: ['b:KEY t:WHITE t:RED t:GREEN t:AMBER'],
  });
  onWall('iff-panel', -1, 1.83, -0.27, {
    size: [0.22, 0.09],
    title: 'IFF',
    rows: ['k:CODE t:POWER g:EMERG'],
  });
  // Diluter-demand regulator on the wall beside the instrument panel, its hose at the lower rim.
  const regulator = new T.Group();
  regulator.name = 'oxygen-regulator';
  regulator.position.set(-0.362, 1.9, 0.47);
  regulator.rotation.set(0.32, -0.42, 0, 'YXZ');
  cabin.add(regulator);
  mesh(
    regulator,
    'regulator-body',
    lathe(
      [
        [0, 0.03],
        [0.058, 0.03],
        [0.06, 0.0],
        [0.054, -0.012],
        [0.04, -0.017],
        [0, -0.018],
      ],
      22,
    ).rotateX(Math.PI / 2),
    dark,
  );
  const face = printed(
    faceDisc(0.037, 0, { segments: 24 }),
    artDisc(1.02, '#202425') +
      artArc(-0.9, 0.9, 0.86, 0.03, PLATE.ink) +
      artText('OXYGEN', 0, -0.28, 0.2, { fill: PLATE.ink }) +
      artText('AUTO-MIX', 0, 0.2, 0.17, { fill: PLATE.ink }),
    0.074,
  );
  face.position.z = -0.0195;
  regulator.add(face);
  mesh(
    regulator,
    'regulator-emergency-knob',
    place(
      new T.CylinderGeometry(0.011, 0.011, 0.016, 12),
      [0.046, 0.03, -0.016],
      [Math.PI / 2, 0, 0],
    ),
    red,
  );
  mesh(
    regulator,
    'regulator-mix-lever',
    bar([-0.044, 0.02, -0.014], [-0.062, 0.05, -0.024], 0.0045, 8),
    silver,
  );
  mesh(
    regulator,
    'regulator-outlet',
    bar([0.02, -0.045, 0.006], [0.03, -0.078, 0], 0.017, 12),
    dark,
  );
  mesh(
    cabin,
    'regulator-foot',
    place(roundedBox([0.05, 0.04, 0.04], 0.006, 1), [-0.408, 1.895, 0.525]),
    green,
  );
  // The mask hose, corrugated along its length, from the regulator down to its clip by the seat.
  const RINGS = 96;
  regulator.updateMatrix();
  const outlet = new T.Vector3(0.03, -0.074, 0).applyMatrix4(regulator.matrix),
    path = new T.CatmullRomCurve3([
      outlet,
      new T.Vector3(-0.335, 1.74, 0.4),
      new T.Vector3(-0.312, 1.6, 0.26),
      new T.Vector3(-0.308, 1.5, 0.08),
      new T.Vector3(-0.315, 1.47, -0.08),
      new T.Vector3(-0.29, 1.5, -0.2),
    ]),
    hose = new T.TubeGeometry(path, RINGS, 0.0165, 9, false),
    p = hose.getAttribute('position'),
    v = new T.Vector3(),
    middle = new T.Vector3();
  // Every other ring of the tube drawn in: a ribbed rubber hose, not a smooth one with bands on it.
  for (let ring = 1; ring <= RINGS; ring += 2) {
    path.getPointAt(ring / RINGS, middle);
    for (let k = 0; k <= 9; k++) {
      const i = ring * 10 + k;
      v.fromBufferAttribute(p, i).sub(middle).multiplyScalar(0.8).add(middle);
      p.setXYZ(i, v.x, v.y, v.z);
    }
  }
  hose.computeVertexNormals();
  // The mask hose's green rubber.
  const hoseGreen = new T.MeshStandardMaterial({
    name: 'oxygen-hose-green',
    color: '#5d8268',
    roughness: 0.85,
  });
  mesh(cabin, 'oxygen-hose', hose, hoseGreen);
}

/**
 * Join the cockpit's still parts: one mesh a material under each part that moves on its own.
 * `moving` names the nodes that do. Runs last, on finished materials, so names and roles have
 * served; the parts other code finds by name stay separate.
 */
export function joinStillParts(cabin, moving) {
  const apart = new Set(['floor', 'instrument-panel', 'canopy-gunsight-glass']);
  cabin.updateWorldMatrix(true, true);
  const batches = new Map();
  cabin.traverse((part) => {
    if (!part.isMesh || apart.has(part.name) || part.children.length || moving.has(part.name))
      return;
    let owner = part.parent;
    while (owner !== cabin && !moving.has(owner.name) && !owner.userData.aircraftControl)
      owner = owner.parent;
    const key = [
      owner.uuid,
      part.material.uuid,
      ...Object.keys(part.geometry.attributes).sort(),
    ].join();
    if (!batches.has(key)) batches.set(key, { owner, parts: [] });
    batches.get(key).parts.push(part);
  });
  for (const { owner, parts } of batches.values()) {
    if (parts.length < 2) continue;
    const inverse = owner.matrixWorld.clone().invert();
    const geometry = mergeGeometries(
      parts.map((part) => {
        const g = part.geometry.clone();
        if (!g.index)
          g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, i) => i));
        return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld));
      }),
    );
    const { material, userData } = parts[0];
    for (const part of parts) part.removeFromParent();
    const joined = new T.Mesh(geometry, material);
    joined.name = `${owner.name}-${material.name}`;
    if (userData.molenCockpitTextRole)
      joined.userData.molenCockpitTextRole = userData.molenCockpitTextRole;
    owner.add(joined);
  }
  // Groups that held nothing else.
  const empty = [];
  cabin.traverse((node) => {
    if (node === cabin || node.isMesh || moving.has(node.name) || node.userData.aircraftControl)
      return;
    let holds = false;
    node.traverse((child) => {
      holds ||= child.isMesh || moving.has(child.name) || !!child.userData.aircraftControl;
    });
    if (!holds) empty.push(node);
  });
  for (const node of empty) node.removeFromParent();
}

/** A trim control's printed face: which surface, and which way each hand turns it. */
function trimFace(parent, name, word, at, radius, rotation) {
  const face = printed(
    faceDisc(radius, 0, { segments: 24 }),
    artDisc(1.02, '#16191a') +
      artText(word, 0, -0.42, 0.24, { fill: PLATE.ink }) +
      artText('TRIM', 0, 0.46, 0.24, { fill: PLATE.ink }) +
      artDisc(0.16, '#8b9193') +
      artText(word === 'ELEVATOR' ? 'NU' : 'L', -0.66, 0.02, 0.22, { fill: PLATE.ink }) +
      artText(word === 'ELEVATOR' ? 'ND' : 'R', 0.66, 0.02, 0.22, { fill: PLATE.ink }),
    radius * 2,
  );
  face.name = name;
  face.position.fromArray(at);
  face.rotation.set(...rotation);
  parent.add(face);
}

/** Two columns of figures under a heading, for a data plate. */
const columns = (rows, y, step, size, xs) =>
  rows.flatMap((row, i) => row.map((text, k) => [text, xs[k], y + i * step, size]));
// Wall placards as J 26 carries them: [name, z, width, height, lines, art], millimetres.
const LEFT_PLATES = [
  [
    'flap-restrictions',
    -0.03,
    118,
    62,
    [
      ['MAX DIVING SPEED 505 I.A.S.', 0, -25, 4],
      ['FLAP RESTRICTIONS', 0, -16, 5],
      ...columns(
        [
          ['ANGLE DOWN', 'MAX I.A.S.'],
          ['10', '400'],
          ['20', '275'],
          ['30', '225'],
          ['40', '180'],
          ['50', '165'],
        ],
        -7,
        6.6,
        4.4,
        [-28, 28],
      ),
    ],
    artLine([0, -10], [0, 28], 0.5, PLATE.ink),
  ],
  [
    'maker-plate',
    0.16,
    92,
    52,
    [
      ['NORTH AMERICAN AVIATION INC.', 0, -18, 4.6],
      ['INGLEWOOD, CALIFORNIA', 0, -11, 3.4],
      ['MODEL  P-51D', 0, 1, 4.6],
      ['SERIAL NO.', -24, 13, 3.6],
    ],
    artBox(18, 13, 44, 7, '#b9bbb2'),
  ],
];
const RIGHT_PLATES = [
  [
    'engine-limitations',
    0.0,
    150,
    66,
    [
      ['ENGINE LIMITATIONS', 0, -26, 5.4],
      ['PACKARD V-1650-7', 0, -18.5, 4],
      ...columns(
        [
          ['', 'RPM', 'MP'],
          ['TAKE-OFF', '3000', '61'],
          ['WAR EMERG. 5 MIN', '3000', '67'],
          ['MILITARY 15 MIN', '3000', '61'],
          ['MAX CONTINUOUS', '2700', '46'],
          ['MAX CRUISE', '2400', '36'],
        ],
        -10,
        7.2,
        4.6,
        [-34, 28, 56],
      ),
    ],
  ],
  [
    'inspection-plate',
    0.17,
    52,
    54,
    [
      ['PART NO.', 0, -21, 4],
      ['SERIAL NO.', 0, -7, 4],
      ['INSPECTED', 0, 7, 4],
    ],
    [-14, 0, 14, 21].map((y) => artBox(0, y, 44, 5, '#b9bbb2')).join(''),
  ],
];

/** The tub's sides: curved skin panels, ribs, the riveted longeron band and rail, data plates and
 * footboards. */
function addSidewalls(cabin, api) {
  const { group, box, rod, mesh, cabinWidth, green, dark, rubber, silver, red } = api;
  const { plate } = instrumentParts(api);
  const walls = group(cabin, 'cockpit-sidewalls');
  const enamel = green.clone();
  enamel.name = 'sidewall-interior-green';
  enamel.color.set('#66734b');
  const point = (side, y, z, inset = 0.01) => [side * (cabinWidth(y, z) - inset), y, z];
  const stations = [-0.72, -0.42, -0.12, 0.18, 0.48, 0.78, 1.055];
  for (const side of [-1, 1]) {
    // Shallow curved panels leave the continuous inward-facing skin behind each seam.
    for (let bay = 0; bay < stations.length - 1; bay++) {
      const positions = [],
        indices = [];
      for (let row = 0; row <= 8; row++) {
        const y = 1.31 + (row / 8) * 0.737;
        for (const z of [stations[bay] + 0.003, stations[bay + 1] - 0.003])
          positions.push(...point(side, y, z));
      }
      for (let row = 0; row < 8; row++) {
        const a = row * 2;
        const faces = [a, a + 2, a + 3, a, a + 3, a + 1];
        for (let i = 0; i < faces.length; i += 3)
          indices.push(faces[i], faces[i + (side === 1 ? 2 : 1)], faces[i + (side === 1 ? 1 : 2)]);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      mesh(walls, `sidewall-panel-${side}-${bay}`, geometry, enamel);
    }
    // Formed vertical ribs below the longeron band.
    for (const z of stations.slice(1, -1)) {
      const curve = new T.CatmullRomCurve3(
        [1.34, 1.55, 1.74, 1.9].map((y) => new T.Vector3(...point(side, y, z, 0.022))),
      );
      mesh(
        walls,
        `sidewall-rib-${side}-${z}`,
        new T.TubeGeometry(curve, 8, 0.009, 6, false),
        enamel,
      );
    }
    // The upper longeron: a flat band with two rows of domed rivets under a bright canopy rail.
    // It stops at the panel bulkhead; the hood closes the corner above it.
    const run = Array.from({ length: 15 }, (_, i) => -0.72 + (i / 14) * 1.33);
    const strip = (section, stations = run) => {
      const positions = [],
        indices = [];
      for (const z of stations)
        for (const [y, inset] of section) positions.push(...point(side, y, z, inset));
      const wide = section.length;
      for (let i = 0; i + 1 < stations.length; i++)
        for (let j = 0; j + 1 < wide; j++) {
          const a = i * wide + j;
          const faces = [a, a + 1, a + wide + 1, a, a + wide + 1, a + wide];
          for (let k = 0; k < 6; k += 3)
            indices.push(
              faces[k],
              faces[k + (side === 1 ? 1 : 2)],
              faces[k + (side === 1 ? 2 : 1)],
            );
        }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      // Creased where the band folds, so its edge reads as sheet metal.
      const flat = geometry.toNonIndexed();
      flat.computeVertexNormals();
      return flat;
    };
    mesh(
      walls,
      `longeron-band-${side}`,
      strip([
        [1.9, 0.01],
        [1.904, 0.019],
        [2.038, 0.019],
        [2.042, 0.01],
      ]),
      enamel,
    );
    for (const y of [1.917, 2.024])
      for (let i = 0; i < 22; i++) {
        const rivet = mesh(
          walls,
          `band-rivet-${side}-${y}-${i}`,
          new T.CylinderGeometry(0.0026, 0.0056, 0.0026, 7),
          enamel,
          point(side, y, -0.69 + i * 0.05, 0.0202),
        );
        rivet.rotation.z = (side * Math.PI) / 2;
      }
    mesh(
      walls,
      `canopy-rail-${side}`,
      strip(
        [
          [2.044, 0.008],
          [2.046, 0.022],
          [2.052, 0.024],
          [2.054, 0.016],
          [2.06, 0.016],
          [2.062, 0.024],
          [2.066, 0.022],
          [2.067, 0.006],
        ],
        run.map((z) => -0.72 + ((z + 0.72) * 1.12) / 1.33),
      ),
      silver,
    );
    // The canopy release rod in its clips under the band.
    mesh(
      walls,
      `release-rod-${side}`,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(run.map((z) => new T.Vector3(...point(side, 1.888, z, 0.021)))),
        14,
        0.0048,
        6,
        false,
      ),
      enamel,
    );
    // Data plates riveted to the band, aft of the arch.
    for (const [name, z, w, h, lines, art = ''] of side === 1 ? LEFT_PLATES : RIGHT_PLATES) {
      const turn = Math.atan2(cabinWidth(1.99, z) - cabinWidth(1.95, z), 0.04);
      const holder = group(cabin, `${name}-holder`, point(side, 1.97, z, 0.0202));
      holder.rotation.order = 'YXZ';
      holder.rotation.set(turn, (side * Math.PI) / 2, 0);
      card(holder, name, [0, 0, 0], [w, h], lines, { rim: '#b9bbb2', art });
    }
    // The dark footboards and closing bulkhead prevent a view into the engine/wing cavities.
    box(walls, `footboard-${side}`, [0.24, 0.018, 1.1], [side * 0.21, 1.39, 0.14], rubber);
  }
  // Its edge runs behind the lining but inside the skin, which narrows quickly here.
  const edge = [2.05, 1.95, 1.75, 1.5, 1.28].map((y) => [cabinWidth(y, 1.043) + 0.008, y]);
  const bulkhead = [...edge.toReversed().map(([x, y]) => [-x, y]), ...edge];
  plate(walls, 'forward-footwell-bulkhead', bulkhead, 1.025, enamel, 0.018);
  // Aileron and rudder trim knobs on the left console's top, elevator trim wheel on its inboard
  // face: black, their rims scalloped for a gloved hand.
  const scalloped = (radius, height, lobes) =>
    loftUp(
      [
        [0, 1],
        [height * 0.86, 1],
        [height, 0.9],
      ].map(([y, grow]) => ({
        y,
        points: Array.from({ length: lobes * 2 }, (_, i) => {
          const a = (i * Math.PI) / lobes,
            r = radius * grow * (i % 2 ? 0.9 : 1);
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
      })),
    );
  for (const [name, word, z] of [
    ['aileron-trim', 'AILERON', 0.008],
    ['rudder-trim', 'RUDDER', -0.082],
  ]) {
    mesh(walls, name, scalloped(0.036, 0.024, 14), rubber, [0.392, 1.662, z]);
    trimFace(cabin, `${name}-face`, word, [0.392, 1.6868, z], 0.03, [Math.PI / 2, 0, 0]);
  }
  mesh(
    walls,
    'elevator-trim',
    place(scalloped(0.056, 0.026, 18), [0, 0, 0], [0, 0, Math.PI / 2]),
    rubber,
    [0.352, 1.585, -0.035],
  );
  trimFace(cabin, 'elevator-trim-face', 'ELEVATOR', [0.3252, 1.585, -0.035], 0.048, [
    0,
    Math.PI / 2,
    0,
  ]);
  box(walls, 'right-electrical-box', [0.085, 0.1, 0.34], [-0.346, 1.57, -0.23], dark);
  // Folded aluminium fascia with two inset covers and a row of switch collars.
  box(walls, 'box-bead', [0.005, 0.085, 0.323], [-0.303, 1.57, -0.23], silver);
  for (const [i, z] of [-0.307, -0.153].entries()) {
    box(walls, `box-cover-${i}`, [0.007, 0.078, 0.146], [-0.299, 1.57, z], dark);
    for (const offset of [-0.059, 0.059])
      rod(
        walls,
        `cover-pin-${i}-${offset}`,
        [-0.296, 1.57, z + offset],
        [-0.292, 1.57, z + offset],
        0.004,
        silver,
      );
    for (let row = 0; row < 3; row++)
      box(
        walls,
        `box-vent-${i}-${row}`,
        [0.006, 0.006, 0.076],
        [-0.295, 1.552 + row * 0.018, z],
        rubber,
      );
  }
  for (let i = 0; i < 5; i++)
    mesh(walls, `switch-collar-${i}`, new T.CylinderGeometry(0.014, 0.016, 0.005, 10), silver, [
      -0.343,
      1.622,
      -0.36 + i * 0.065,
    ]);
  for (let i = 0; i < 5; i++)
    mesh(
      walls,
      `electrical-button-${i}`,
      new T.CylinderGeometry(0.009, 0.009, 0.014, 8),
      i === 0 ? red : rubber,
      [-0.343, 1.628, -0.36 + i * 0.065],
    );
  finishCockpit(walls, (part) => (part.material === enamel ? 'paint' : undefined));
  // These fittings are static: retain only one draw per material, with controls outside this group.
  walls.updateMatrixWorld(true);
  const inverse = walls.matrixWorld.clone().invert(),
    batches = new Map();
  walls.traverse((part) => {
    if (!part.isMesh) return;
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld));
    if (!batches.has(part.material)) batches.set(part.material, []);
    batches.get(part.material).push(geometry);
  });
  walls.clear();
  for (const [material, geometries] of batches) {
    // Lofted parts carry no uv; an untextured batch does without.
    if (geometries.some((geometry) => !geometry.getAttribute('uv')))
      for (const geometry of geometries) geometry.deleteAttribute('uv');
    mesh(walls, `sidewall-${material.name}`, mergeGeometries(geometries), material);
  }
}

/** One rudder pedal at its pivot, leaned top-forward as the box pedals were: a cast pad between
 * side rails, a rubber tread, a leather toe strap and a heel lip, the arm running down to the bar. */
function mustangPedal(kit, side, api) {
  const { silver, rubber, brown } = api;
  const w = 0.1,
    h = 0.15,
    lean = 0.28;
  const add = (geometry, material) => kit.add(geometry.rotateX(lean), material);
  add(roundedBox([w, h, 0.009], 0.012), silver);
  add(place(roundedBox([w * 0.76, h * 0.56, 0.003], 0.008), [0, -h * 0.1, -0.005]), rubber);
  for (const x of [-1, 1])
    add(bar([x * w * 0.5, -h * 0.48, -0.004], [x * w * 0.5, h * 0.46, -0.004], 0.0055, 12), silver);
  add(place(roundedBox([w * 1.04, 0.012, 0.032], 0.004), [0, -h / 2 + 0.002, -0.014]), silver);
  add(place(roundedBox([w * 1.02, 0.028, 0.005], 0.0025), [0, h * 0.3, -0.017]), brown);
  for (const x of [-1, 1])
    add(place(new T.BoxGeometry(0.006, 0.02, 0.016), [x * w * 0.5, h * 0.3, -0.01]), silver);
  add(
    bar([side * w * 0.2, -h * 0.42, 0.006], [side * w * 0.2, -h * 0.5 - 0.06, 0.05], 0.0085, 12),
    silver,
  );
}

/** A mount fixed in the cockpit (rotated to its panel) and the moving pivot inside it. */
function station(cabin, name, at, rotation = [0, 0, 0]) {
  const mount = new T.Group();
  mount.name = `${name}-mount`;
  mount.position.fromArray(at);
  mount.rotation.set(...rotation);
  cabin.add(mount);
  const pivot = new T.Group();
  pivot.name = name;
  mount.add(pivot);
  return { mount, pivot };
}

/** The bakelite pistol grip on the stick top: a palm swell under a domed head, the gun trigger
 * in front and the bomb button on top. +Y runs up the grip, the trigger faces +Z. */
function pistolGrip(stick, at, tilt, api) {
  const { mesh, rubber, silver, dark, red } = api;
  const head = new T.Group();
  head.name = 'stick-grip-head';
  head.position.fromArray(at);
  head.rotation.x = tilt;
  stick.add(head);
  mesh(
    head,
    'stick-grip-collar',
    lathe(
      [
        [0, 0],
        [0.0155, 0],
        [0.0165, 0.004],
        [0.0165, 0.013],
        [0.014, 0.017],
        [0, 0.017],
      ],
      16,
    ),
    silver,
  );
  const sections = [
    [0.015, 0, 0.015, 0.016, 2],
    [0.03, 0.002, 0.0175, 0.02, 2.1],
    [0.058, 0.004, 0.019, 0.023, 2.2],
    [0.088, 0.004, 0.0192, 0.024, 2.2],
    [0.106, 0.0, 0.0205, 0.0275, 2.4],
    [0.121, -0.004, 0.0195, 0.0265, 2.4],
    [0.13, -0.004, 0.0135, 0.0185, 2.2],
    [0.134, -0.004, 0.006, 0.008, 2],
  ];
  mesh(
    head,
    'stick-grip',
    loftUp(
      sections.map(([y, cz, rx, rz, power]) => ({ y, points: contour(0, cz, rx, rz, 18, power) })),
    ),
    rubber,
  );
  mesh(
    head,
    'stick-trigger',
    tube(
      [
        [0, 0.1, 0.02],
        [0, 0.094, 0.036],
        [0, 0.078, 0.039],
        [0, 0.068, 0.028],
      ],
      0.0046,
      10,
    ),
    dark,
  );
  mesh(
    head,
    'stick-bomb-button',
    place(new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14), [0, 0.133, 0.004], [0.25, 0, 0]),
    red,
  );
  mesh(
    head,
    'stick-thumb-switch',
    place(roundedBox([0.006, 0.01, 0.008], 0.002), [0.019, 0.112, -0.004], [0, 0, -0.3]),
    dark,
  );
}

/** Landing gear handle forward of the throttle quadrant, flap handle at the console's aft end,
 * ignition switch on the front switch box (Cripes A'Mighty 3rd left-side photographs). */
function addLeftConsoleControls(cabin, { panelZ }, api) {
  const { mesh, silver, dark, rubber } = api;
  const { text } = instrumentParts(api);
  // Gear handle on the console's inboard face; it swings in a vertical slot (UP above, DOWN
  // below) and points at the pilot's knee.
  const gear = station(cabin, 'landing-gear-handle', [0.348, 1.594, 0.455], [0, Math.PI / 2, 0]);
  mesh(
    gear.mount,
    'gear-escutcheon',
    place(roundedBox([0.044, 0.13, 0.004], 0.004, 1), [0, 0, 0.0025]),
    dark,
  );
  mesh(gear.mount, 'gear-escutcheon-slot', new T.BoxGeometry(0.008, 0.074, 0.002), rubber);
  text(gear.mount, 'gear-up-legend', 'UP', 0, 0.047, -0.0015, 0.0014);
  text(gear.mount, 'gear-down-legend', 'DOWN', 0, -0.047, -0.0015, 0.0012);
  text(gear.mount, 'gear-legend', 'GEAR', 0, 0.059, -0.0015, 0.0011);
  mesh(
    gear.pivot,
    'gear-handle-lever',
    tube(
      [
        [0, 0, 0.002],
        [0, 0, -0.03],
        [0, 0.008, -0.07],
      ],
      0.0052,
      12,
    ),
    silver,
  );
  mesh(
    gear.pivot,
    'gear-handle-knob',
    place(
      lathe(
        [
          [0, 0],
          [0.009, 0],
          [0.016, 0.004],
          [0.018, 0.012],
          [0.015, 0.02],
          [0, 0.022],
        ],
        18,
      ),
      [0, 0.009, -0.068],
      [-Math.PI / 2 - 0.2, 0, 0],
    ),
    rubber,
  );
  // Gear down (1) holds the knob down, up (0) lifts it.
  gear.pivot.userData.aircraftControl = {
    action: 'gear',
    motion: { property: 'rotation', axis: 'x', scale: -0.8, offset: 0.4 },
  };

  // Flap handle in its notched quadrant on the console top: forward is UP, aft is DOWN.
  const flaps = station(cabin, 'flap-control-handle', [0.397, 1.662, -0.235]);
  mesh(
    flaps.mount,
    'flap-quadrant',
    place(roundedBox([0.034, 0.005, 0.13], 0.003, 1), [0, 0.0005, 0]),
    dark,
  );
  mesh(
    flaps.mount,
    'flap-quadrant-slot',
    new T.BoxGeometry(0.008, 0.002, 0.1).translate(0, 0.003, 0),
    rubber,
  );
  for (let i = 0; i < 6; i++)
    mesh(
      flaps.mount,
      `flap-quadrant-notch-${i}`,
      new T.BoxGeometry(0.008, 0.0012, 0.0018).translate(0.011, 0.0034, 0.04 - i * 0.016),
      silver,
    );
  const legend = new T.Group();
  legend.name = 'flap-legend';
  legend.position.set(0, 0.004, 0);
  legend.rotation.x = Math.PI / 2;
  flaps.mount.add(legend);
  text(legend, 'flap-legend-up', 'UP', -0.004, 0.054, 0, 0.0011);
  text(legend, 'flap-legend-down', 'DN', -0.004, -0.054, 0, 0.0011);
  mesh(
    flaps.pivot,
    'flap-handle-lever',
    bar([0, 0, 0], [0, 0.082, -0.006], 0.0045, 12, 0.004),
    silver,
  );
  mesh(
    flaps.pivot,
    'flap-handle-knob',
    new T.SphereGeometry(0.0125, 16, 12),
    rubber,
    [0, 0.09, -0.007],
  );
  flaps.pivot.userData.aircraftControl = {
    action: 'flaps',
    motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
  };
  const placardGroup = new T.Group();
  placardGroup.name = 'flap-placard';
  placardGroup.position.set(0.397, 1.6625, -0.33);
  placardGroup.rotation.x = Math.PI / 2;
  cabin.add(placardGroup);
  mesh(placardGroup, 'flap-placard-plate', new T.BoxGeometry(0.07, 0.022, 0.002), rubber);
  text(placardGroup, 'flap-placard-print', 'FLAPS', 0, 0, -0.0015, 0.0018);

  // Ignition switch (OFF, L, R, BOTH) at the front switch box's upper left.
  const ignition = station(cabin, 'ignition-switch', [0.098, 1.706, panelZ - 0.0555]);
  mesh(
    ignition.mount,
    'ignition-bezel',
    lathe(
      [
        [0, 0],
        [0.019, 0],
        [0.019, 0.003],
        [0.016, 0.005],
        [0, 0.005],
      ],
      20,
    ).rotateX(-Math.PI / 2),
    dark,
  );
  for (const [label, x, y] of [
    ['OFF', 0.026, 0.008],
    ['L', 0.012, 0.025],
    ['R', -0.012, 0.025],
    ['BOTH', -0.03, 0.008],
  ])
    text(ignition.mount, `ignition-${label}`, label, x, y, -0.002, 0.0009);
  text(ignition.mount, 'ignition-legend', 'IGNITION', 0, 0.034, -0.002, 0.0011);
  mesh(
    ignition.pivot,
    'ignition-knob',
    place(new T.CylinderGeometry(0.008, 0.009, 0.008, 16), [0, 0, -0.008], [Math.PI / 2, 0, 0]),
    rubber,
  );
  mesh(
    ignition.pivot,
    'ignition-lever',
    place(roundedBox([0.009, 0.034, 0.011], 0.003), [0, 0.004, -0.014]),
    rubber,
  );
  mesh(
    ignition.pivot,
    'ignition-pointer',
    place(roundedBox([0.0025, 0.012, 0.001], 0.0005), [0, 0.012, -0.02]),
    api.white,
  );
  // Rest is OFF, the lever tipped to the left; BOTH turns it clockwise past L and R.
  ignition.pivot.userData.aircraftControl = {
    action: 'engine',
    motion: { property: 'rotation', axis: 'z', scale: 2.2, offset: -1.1 },
  };
}

/** The canopy hand crank on the right wall below the sill, its handle toward the pilot. */
function addCanopyCrank(cabin, api) {
  const { mesh, cabinWidth, silver, dark, rubber } = api;
  // Between the wall ribs at z 0.18 and 0.48, under the longeron band.
  const y = 1.835,
    z = 0.3;
  const crank = station(
    cabin,
    'canopy-crank',
    [-(cabinWidth(y, z) - 0.012), y, z],
    [0, -Math.PI / 2, 0],
  );
  mesh(
    crank.mount,
    'canopy-crank-housing',
    lathe(
      [
        [0, 0],
        [0.047, 0],
        [0.047, 0.006],
        [0.02, 0.008],
        [0.016, 0.018],
        [0, 0.018],
      ],
      24,
    ).rotateX(-Math.PI / 2),
    dark,
  );
  // Index slots round the dial.
  for (let k = 0; k < 10; k++) {
    const turn = (k * Math.PI) / 5;
    mesh(
      crank.mount,
      `canopy-crank-index-${k}`,
      place(
        new T.BoxGeometry(0.0022, 0.012, 0.001),
        [Math.sin(turn) * 0.036, Math.cos(turn) * 0.036, -0.0074],
        [0, 0, -turn],
      ),
      silver,
    );
  }
  mesh(
    crank.pivot,
    'canopy-crank-hub',
    place(new T.CylinderGeometry(0.011, 0.012, 0.012, 16), [0, 0, -0.024], [Math.PI / 2, 0, 0]),
    silver,
  );
  mesh(
    crank.pivot,
    'canopy-crank-arm',
    place(roundedBox([0.02, 0.092, 0.011], 0.005), [0, 0.036, -0.03]),
    dark,
  );
  mesh(
    crank.pivot,
    'canopy-crank-handle',
    bar([0, 0.074, -0.03], [0, 0.074, -0.082], 0.0095, 14, 0.0125),
    rubber,
  );
  // Winding the hood back takes several turns of the crank.
  crank.pivot.userData.aircraftControl = {
    action: 'canopy',
    motion: { property: 'rotation', axis: 'z', scale: -9.4 },
  };
}
