/** Bendy Small Airliner flight deck. An invented type, so the arrangement is ours: a plain modern
 * two-crew deck with yokes, laid out relative to the seated eye. Geometry only, original.
 *
 * - Five landscape display units in one row (215 x 165 mm of glass): PFD in front of each pilot, ND
 *   inboard, engines in the middle with the standby display left and the gear lever right. A sixth
 *   lies on the forward pedestal between the two keypad units.
 * - Autoflight panel in a level glareshield, 15 degrees clear over the nose; display controllers
 *   and the master lights at its ends.
 * - Pedestal: thrust levers with the start levers aft of them, speed brake left, flaps right, a
 *   trackpad under each pilot's inboard hand, then audio, transponder, radar and the printer.
 * - Side consoles as wide as the nose allows: tiller, cup and notes, oxygen mask, and a raised bin
 *   along the wall; a tablet on an arm under each side window.
 * - Overhead: three columns of dark push-buttons that show nothing while all is normal.
 */
import {
  bar,
  batch,
  emit,
  lathe,
  leverGeometry,
  parkingBrakeGeometry,
  place,
  roundedBox,
  switchGeometry,
} from './cockpit-parts.mjs';
import {
  breakers,
  digits,
  frame,
  grille,
  key,
  knob,
  lamp,
  legend,
  rule,
  spread,
  toggle,
} from './control-plates.mjs';
import { flightDeck } from './flight-deck-kit.mjs';
import { beveledBox, mat } from './mesh-kit.mjs';

const RAD = Math.PI / 180,
  DARK = { colour: '#262b30', mark: '#eef1f0' },
  LINE = { stroke: '#3a444d', line: 0.0015 },
  /** An overhead push-button: a dark square, blank while all is normal, its name above. */
  button = (x, y, label, options = {}) => [
    key(x, y, '', { w: 0.018, h: 0.0165, fill: '#23292e', ...options }),
    legend(x, y + 0.0142, label, { size: 0.0052, max: 0.042 }),
  ],
  /** A row of them, evenly from `a` to `b`. */
  row = (y, a, b, labels, options) =>
    spread(labels.length, a, b).map((x, i) => labels[i] && button(x, y, labels[i], options));

export function buildAirlinerCockpit(ctx) {
  const [ex, ey, ez] = ctx.eye;
  const k = flightDeck(ctx, {
    displays: 'collins',
    glass: ctx.glass,
    panel: '#7f92a4',
    plate: '#5f7081',
    face: '#8a9cad',
    console: '#74879a',
    glareshield: '#30373e',
    seat: {
      cushion: '#2a3c57',
      trim: '#1f2d42',
      shell: '#8c98a2',
      strap: '#878d92',
      pad: '#262c32',
    },
    liner: '#c9cfd2',
    wall: '#a3afb9',
    door: '#b6c0c8',
    floor: '#404a53',
    lettering: '#f3f5f3',
    cdu: '#39434d',
    parts: {},
  });
  const P2 = k.parts,
    pale = mat(`${ctx.prefix}-lever-dfe2e1`, '#dfe2e1', { roughness: 0.6 });

  // ---------------------------------------------------------------- main panel
  const tilt = 12 * RAD,
    // The glareshield's face stands 0.22 m aft of the panel; the display tops sit just below its
    // lower edge as the eye sees it.
    panelZ = ez + 0.78,
    depth = 0.012,
    faceZ = panelZ - 0.22,
    topY = ey - Math.tan(15.5 * RAD) * (faceZ - ez),
    height = 0.08,
    unitTop = ey + ((topY - height - ey) * (panelZ + 0.02 - ez)) / (faceZ - ez) - 0.018,
    at = [unitTop - 0.098, panelZ],
    P = k.surface('main-panel', [0, ...at], [0, Math.cos(tilt), Math.sin(tilt)], true),
    half = 0.95,
    foot = -0.158,
    head = 0.116,
    du = [0.215, 0.165],
    bezel = { width: [0.0105, 0.0105], colour: '#3b444c' };
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    k.display(P, `ND-${tag}`, side * 0.338, 0, du, 'nd', { bezel });
    k.display(P, `PFD-${tag}`, side * 0.58, 0, du, 'pfd', { bezel });
  }
  k.display(P, 'engine-display', 0, 0, du, 'engine', { engine: 'turbofan', bezel });
  k.display(P, 'standby', 0.169, 0.05, [0.07, 0.07], 'standby', {
    bezel: { width: [0.007, 0.0105], keys: { bottom: 4 } },
  });
  k.plate(P, 'autobrake', 0.169, -0.0455, 0.084, 0.09, [
    knob(0, 0.006, '', {
      ...DARK,
      r: 0.0125,
      turn: 0,
      stops: [
        [-1.2, 'RTO'],
        [-0.6, 'OFF'],
        [0, 'LOW'],
        [0.6, 'MED'],
        [1.2, 'MAX'],
      ],
    }),
    legend(0, 0.039, 'AUTOBRAKE', { size: 0.0048 }),
    [-0.02, 0.02].map((x, i) =>
      key(x, -0.032, '', {
        w: 0.017,
        h: 0.012,
        label: ['ANTISKID', 'TERRAIN'][i],
        labelSize: 0.0036,
      }),
    ),
  ]);
  // Landing gear: its lights over the lever.
  k.plate(P, 'gear-panel', -0.169, 0.072, 0.084, 0.032, [
    legend(0, 0.0105, 'LANDING GEAR', { size: 0.0046 }),
    [-0.025, 0, 0.025].map((x) => lamp(x, -0.003, '', { w: 0.0215, h: 0.012, fill: '#15181a' })),
  ]);
  k.gearLights(
    P,
    'gear-indicator',
    [0.025, 0, -0.025].map((x) => [-0.169 + x, 0.069]),
    { w: 0.0185, h: 0.0092 },
  );
  k.gearLever(P, -0.169, -0.018, { scale: 0.62, knob: pale });
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    // Outboard of the displays: the clock over the lighting knobs, then an air outlet.
    P.ins.clock(`clock-${tag}`, [side * 0.762, 0.021, -0.004], 0.0305);
    k.plate(P, `lighting-${tag}`, side * 0.762, -0.06, 0.1, 0.066, [
      frame(0, 0, 0.092, 0.058, 'LIGHTS', { size: 0.0046 }),
      ['PANEL', 'FLOOD'].map((t, i) =>
        knob(-0.022 + i * 0.044, -0.008, t, { ...DARK, r: 0.0095, turn: 0.5, size: 0.0044 }),
      ),
    ]);
    k.plate(
      P,
      `air-outlet-${tag}`,
      side * 0.878,
      -0.025,
      0.09,
      0.09,
      [
        (p) => {
          p.disc(0, 0, 0.04, '#1b2024', { stroke: '#a9b5bf', line: 0.003 });
          for (let i = -2; i <= 2; i++)
            p.rect(0, i * 0.0135, 0.074 - Math.abs(i) * 0.013, 0.0055, '#4d5a66');
          p.rect(0, 0, 0.012, 0.012, '#8d99a4', { r: 0.002 });
        },
      ],
      { depth: 0.008, density: 900 },
    );
    // The strip under them.
    k.plate(P, `display-lights-${tag}`, side * 0.459 + 0.11, -0.128, 0.216, 0.042, [
      ['PFD', 'ND', 'CHART', 'MAP LIGHT'].map((t, i) =>
        knob(-0.075 + i * 0.05, -0.004, t, { ...DARK, r: 0.0088, turn: 0.4, size: 0.0044 }),
      ),
    ]);
    k.plate(P, `display-select-${tag}`, side * 0.459 - 0.11, -0.128, 0.216, 0.042, [
      ['NORM', 'SWAP', 'COMP'].map((t, i) =>
        key(-0.079 + i * 0.03, 0, t, { w: 0.025, h: 0.015, ...(i ? {} : { bar: '#54c878' }) }),
      ),
      toggle(0.034, -0.006, 'STEERING', { size: 0.0044, max: 0.036 }),
      key(0.079, 0, 'EVENT', { w: 0.028, h: 0.015 }),
    ]);
  }
  k.plate(P, 'engine-select', 0, -0.128, 0.46, 0.042, [
    knob(-0.19, -0.004, 'THRUST SET', { ...DARK, r: 0.0088, turn: -0.4, size: 0.005 }),
    ['ENGINE', 'FUEL', 'HYD', 'ELEC', 'AIR', 'DOORS', 'STATUS'].map((t, i) =>
      key(-0.12 + i * 0.04, 0, t, {
        w: 0.034,
        h: 0.017,
        size: 0.0062,
        ...(i ? {} : { bar: '#54c878' }),
      }),
    ),
    knob(0.19, -0.004, 'BRIGHT', { ...DARK, r: 0.0088, turn: 0.6, size: 0.005 }),
  ]);

  // ---------------------------------------------------------------- glareshield
  const lipZ = faceZ + depth,
    top = P.world([0, head, 0]),
    gs = k.glareshield({
      lipZ,
      topY,
      height,
      panelTopZ: top[2],
      panelTopY: top[1],
      panelHalf: half,
      flat: 0.62,
      slope: 0.45,
      endHeight: 0.055,
      step: 0.11,
    }),
    unit = { depth, density: 1350 },
    // The panel's upper edge follows the glareshield down at its ends.
    edge = (x) => Math.min(head, (gs.panelTop(x) - at[0]) / Math.cos(tilt));
  // Three plates side by side: one picture as wide as the whole panel prints too coarse to read.
  for (const [name, x, w, windows, keys] of [
    [
      'autoflight-speed',
      0.183,
      0.182,
      [
        [-0.034, '250', 0.036, 'SPEED'],
        [0.055, '131', 0.036, 'HEADING'],
      ],
      [
        [-0.074, 'A/T', 0, 'SPD', 0],
        [0.0105, 'HDG', 0, 'LNAV', 0],
      ],
    ],
    [
      'autopilot',
      0,
      0.176,
      [],
      [
        [-0.0675, 'AP 1', 0, 'APPR', 0],
        [-0.0225, 'AP 2', 0, 'LOC', 0],
        [0.0225, 'F/D', 0, 'G/A', 0],
        [0.0675, 'Y/D', 1, 'BANK', 0],
      ],
    ],
    [
      'autoflight-altitude',
      -0.183,
      0.182,
      [
        [-0.055, '10000', 0.046, 'ALTITUDE'],
        [0.034, '-0000', 0.046, 'VERT SPEED'],
      ],
      [
        [-0.0105, 'ALT', 1, 'VNAV', 1],
        [0.076, 'V/S', 0, 'LVL', 0],
      ],
    ],
  ])
    k.plate(
      gs.S,
      name,
      x,
      gs.middle(0) - 0.007,
      w,
      0.058,
      [
        windows.map(([wx, text, wide, label]) => [
          digits(wx, 0.0095, wide, 0.0145, text, { colour: 'white', size: 0.009, label }),
          knob(wx, -0.0145, '', { ...DARK, style: 'round', r: 0.0095, high: 0.016 }),
        ]),
        keys.map(([kx, upper, on, lower, lit]) =>
          [
            [0.009, upper, on],
            [-0.0135, lower, lit],
          ].map(([y, t, glows]) =>
            key(kx, y, t, {
              w: name === 'autopilot' ? 0.036 : 0.025,
              h: 0.0145,
              size: 0.0052,
              ...(glows ? { bar: '#54c878' } : {}),
            }),
          ),
        ),
      ],
      unit,
    );
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R',
      s = (x) => side * x;
    k.plate(
      gs.S,
      `display-controller-${tag}`,
      side * 0.372,
      gs.middle(0.372) - 0.007,
      0.16,
      0.058,
      [
        knob(s(0.06), -0.004, 'BARO', { ...DARK, style: 'round', r: 0.0095, size: 0.0044 }),
        knob(s(-0.06), -0.004, 'RANGE', { ...DARK, style: 'round', r: 0.0095, size: 0.0044 }),
        spread(4, -0.033, 0.033).map((x, i) => [
          key(s(x), 0.0105, ['MAP', 'PLAN', 'VOR', 'APPR'][i], { w: 0.019, h: 0.0135 }),
          key(s(x), -0.0125, ['WX', 'TERR', 'TFC', 'WPT'][i], { w: 0.019, h: 0.0135 }),
        ]),
      ],
      unit,
    );
    k.plate(
      gs.S,
      `warnings-${tag}`,
      side * 0.51,
      gs.middle(0.51) - 0.007,
      0.084,
      0.05,
      [
        lamp(s(0.02), 0, 'WARN', {
          w: 0.034,
          h: 0.026,
          fill: '#5c1d19',
          ink: '#ef9a8c',
          size: 0.0066,
        }),
        lamp(s(-0.02), 0, 'CAUTION', {
          w: 0.034,
          h: 0.026,
          fill: '#5e4716',
          ink: '#efc670',
          size: 0.0066,
        }),
      ],
      unit,
    );
  }
  const sides = k.skinContour(P, half, foot, edge(half));
  k.panelSheet(P, [
    ...sides.slice(0, sides.length / 2),
    ...spread(25, -half, half)
      .slice(1, -1)
      .map((x) => [x, edge(x)]),
    ...sides.slice(sides.length / 2),
  ]);
  // The panel's ends carry a loudspeaker each.
  for (const R of k.sideReturns(P, half, foot, edge(half), { low: -0.19 }))
    k.plate(R, 'loudspeaker', 0, -0.012, 0.13, 0.118, [grille(0, 0, 0.05, { colour: '#55646f' })], {
      depth: 0.012,
      density: 700,
    });

  // ---------------------------------------------------------------- pedestal
  // Keypads and the systems display on a slope a hand's reach from the seats, then one long deck.
  const base = P.world([0, foot, 0]),
    slope = 0.25,
    fwd = [
      [base[2] - 0.004, base[1]],
      [base[2] - 0.004 - slope * Math.cos(32 * RAD), base[1] - slope * Math.sin(32 * RAD)],
    ],
    deckY = fwd[1][1],
    ped = [
      [fwd[1][0] + 0.002, deckY],
      [ez - 0.47, deckY],
    ],
    halfWidth = 0.248;
  k.prism(fwd, 0, 0.278);
  k.prism(ped, 0, halfWidth, k.m.console);
  const F = k.onSegment('pedestal-forward', fwd, 0),
    Q = k.onSegment('throttle-quadrant', ped, 0),
    L = ped[0][0] - ped[1][0],
    qy = (d) => L / 2 - d,
    deck = { density: 1200 };
  k.display(F, 'systems-display', 0, 0.026, du, 'systems', { title: 'FUEL', bezel });
  k.plate(F, 'systems-keys', 0, -0.092, 0.234, 0.042, [
    ['FUEL', 'HYD', 'ELEC', 'AIR', 'DOORS', 'CHKL'].map((t, i) =>
      key(-0.0925 + i * 0.037, 0, t, { w: 0.03, h: 0.0165, ...(i ? {} : { bar: '#54c878' }) }),
    ),
  ]);
  for (const side of [1, -1])
    k.cdu(F, side > 0 ? 'keypad-1' : 'keypad-2', side * 0.198, 0, [
      'ACTIVE ROUTE',
      '131  WPT 01  12NM',
      '250/ 10000',
      '128  WPT 02  24NM',
      '290/ FL240',
      '126  WPT 03  51NM',
      '.78/ FL350',
    ]);
  // Thrust levers: pale barrels across the arm, go-around on top, autothrottle off at the end.
  const lever = qy(0.155);
  k.thrustLevers(Q, {
    xs: [0.034, -0.034],
    y: lever,
    slot: 0.17,
    cover: {
      w: 0.15,
      h: 0.325,
      dy: -0.03,
      t: 0.018,
      items: [
        [-1, 1].map((s) => [
          ['MAX', 'CLIMB', '', 'IDLE', 'REV'].map((t, i) =>
            legend(s * 0.063, 0.108 - i * 0.034, t, { size: 0.0044, max: 0.021 }),
          ),
          rule(
            [
              [s * 0.05, 0.112],
              [s * 0.05, 0.004],
            ],
            { colour: '#e9ece8', wide: 0.0014 },
          ),
          rule(
            [
              [s * 0.05, -0.012],
              [s * 0.05, -0.034],
            ],
            { colour: '#c3463c', wide: 0.0022 },
          ),
        ]),
        [-0.03, 0.03].map((x, i) => [
          (p) => p.rect(x, -0.112, 0.009, 0.058, '#0e1011', { r: 0.003 }),
          legend(x * 1.95, -0.078, `ENG ${i + 1}`, { size: 0.0058, max: 0.026 }),
          legend(x * 1.95, -0.095, 'RUN', { size: 0.0046 }),
          legend(x * 1.95, -0.134, 'CUTOFF', { size: 0.0044, max: 0.024 }),
        ]),
      ],
    },
    draw: (d, _i, x) => {
      const b = batch(),
        s = x > 0 ? 1 : -1;
      b.add(P2.steel, place(roundedBox([0.012, 0.165, 0.022], 0.003, 1), [0, 0.082, 0]));
      b.add(
        pale,
        place(
          lathe(
            [
              [0, -0.031],
              [0.015, -0.031],
              [0.02, -0.026],
              [0.02, 0.026],
              [0.015, 0.031],
              [0, 0.031],
            ],
            18,
          ),
          [s * 0.002, 0.175, -0.002],
          [0, 0, Math.PI / 2],
        ),
      );
      b.add(P2.black, place(roundedBox([0.02, 0.006, 0.013], 0.002), [s * 0.002, 0.195, 0.004]));
      b.add(P2.red, place(roundedBox([0.004, 0.012, 0.012], 0.0015), [s * 0.034, 0.175, -0.002]));
      emit(d, b.map);
    },
  });
  for (const [i, x] of [0.03, -0.03].entries())
    k.live(Q.g, `start-lever-${i + 1}`, [x, lever - 0.147, -0.016], {
      stand: true,
      draw: (d) => leverGeometry(d, { style: 'start-lever', height: 0.05, palette: P2 }),
      control: { action: 'engine', engine: ctx.engineIds[i], style: 'start-lever' },
    });
  k.speedBrakeLever(Q, {
    x: 0.111,
    y: lever,
    slot: 0.16,
    marks: ['DOWN', 'ARMED', '', '1/2', 'FULL'],
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, place(roundedBox([0.008, 0.12, 0.014], 0.002, 1), [0, 0.06, 0]));
      b.add(pale, place(roundedBox([0.044, 0.022, 0.026], 0.008), [0, 0.13, 0]));
      emit(d, b.map);
    },
  });
  k.flapLever(Q, {
    x: -0.111,
    y: lever,
    slot: 0.16,
    marks: ['0', '1', '2', '3', '4', 'FULL'],
    // A pale paddle standing fore and aft, as a flap does.
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, place(roundedBox([0.008, 0.12, 0.014], 0.002, 1), [0, 0.06, 0]));
      b.add(pale, place(roundedBox([0.02, 0.034, 0.05], 0.008), [0, 0.134, 0.002]));
      emit(d, b.map);
    },
  });
  k.plate(Q, 'parking-brake-plate', 0.111, qy(0.302), 0.066, 0.094, [
    legend(0, 0.04, 'PARKING BRAKE', { size: 0.0044, max: 0.058 }),
    lamp(0.014, -0.036, 'SET', { w: 0.022, h: 0.012, fill: '#5e4716', ink: '#efc670' }),
  ]);
  k.live(Q.g, 'parking-brake', [0.116, qy(0.296), -0.003], {
    stand: true,
    draw: (d) => parkingBrakeGeometry(d, { style: 'lever', palette: P2 }),
    control: { action: 'brake', style: 'lever' },
  });
  k.plate(Q, 'pitch-trim', -0.111, qy(0.302), 0.066, 0.094, [
    legend(0, 0.04, 'PITCH TRIM', { size: 0.005 }),
    [-0.015, 0.015].map((x, i) =>
      toggle(x, 0.002, ['NORM', 'ALTN'][i], { size: 0.0042, max: 0.026, guard: '#3a444d' }),
    ),
    legend(0, -0.038, 'CUTOUT', { size: 0.0044 }),
  ]);
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R',
      x = side * 0.196;
    k.palmRest(Q, x, lever, 0.09, 0.17);
    k.plate(
      Q,
      `inboard-${tag}`,
      x,
      qy(0.302),
      0.094,
      0.094,
      side > 0
        ? [
            legend(0, 0.04, 'RUDDER TRIM', { size: 0.005 }),
            knob(0, 0, '', { ...DARK, r: 0.015, high: 0.018 }),
            legend(-0.032, 0, 'L', { size: 0.006 }),
            legend(0.032, 0, 'R', { size: 0.006 }),
            key(0, -0.034, 'CENTRE', { w: 0.034, h: 0.012 }),
          ]
        : [
            legend(0, 0.04, 'CABIN DOOR', { size: 0.005 }),
            knob(0, -0.004, '', {
              ...DARK,
              r: 0.012,
              stops: [
                [-1, 'OPEN'],
                [0, 'AUTO'],
                [1, 'LOCK'],
              ],
            }),
            lamp(0, -0.036, 'DOOR OPEN', { w: 0.05, h: 0.011 }),
          ],
      deck,
    );
    k.plate(
      Q,
      `audio-${tag}`,
      side * 0.121,
      qy(0.427),
      0.234,
      0.138,
      [
        legend(0, 0.061, 'AUDIO', { size: 0.0054 }),
        ['VHF 1', 'VHF 2', 'VHF 3', 'HF', 'SAT', 'INT', 'CAB'].map((t, i) => [
          key(-0.09 + i * 0.03, 0.041, t, { w: 0.0245, h: 0.014, size: 0.0044 }),
          knob(-0.09 + i * 0.03, 0.014, '', { ...DARK, style: 'round', r: 0.0072, high: 0.01 }),
        ]),
        ['NAV 1', 'NAV 2', 'ILS', 'ADF', 'MKR'].map((t, i) =>
          knob(-0.09 + i * 0.03, -0.024, t, {
            ...DARK,
            style: 'round',
            r: 0.0072,
            high: 0.01,
            size: 0.0044,
          }),
        ),
        knob(0.075, -0.026, 'SPEAKER', { ...DARK, r: 0.011, turn: 0.4, size: 0.0044 }),
        ['MASK', 'VOICE', 'IDENT'].map((t, i) =>
          key(-0.082 + i * 0.036, -0.053, t, { w: 0.028, h: 0.013 }),
        ),
      ],
      deck,
    );
  }
  const across = (name, x, w, items) => k.plate(Q, name, x, qy(0.552), w, 0.1, items, deck);
  across('transponder', 0.163, 0.15, [
    digits(-0.032, 0.026, 0.05, 0.017, '2000', { colour: 'green', size: 0.0105, label: 'ATC' }),
    knob(0.041, 0.012, '', {
      ...DARK,
      turn: 0.9,
      stops: [
        [-0.9, 'STBY'],
        [0, 'ON'],
        [0.9, 'TA/RA'],
      ],
    }),
    ['1', '2', '3', '4', '5', '6', '7', '0'].map((t, i) =>
      key(-0.057 + (i % 4) * 0.0185, -0.004 - Math.floor(i / 4) * 0.018, t, {
        w: 0.0155,
        h: 0.0145,
        size: 0.006,
      }),
    ),
    key(0.041, -0.032, 'IDENT', { w: 0.028, h: 0.0145 }),
  ]);
  across('cargo-fire', 0, 0.164, [
    frame(0, 0, 0.155, 0.091, 'CARGO FIRE', { size: 0.0052 }),
    [-0.048, -0.012].map((x, i) =>
      key(x, 0.006, ['FWD', 'AFT'][i], { w: 0.027, h: 0.021, label: 'ARM', size: 0.0052 }),
    ),
    key(0.042, 0.006, 'DISCH', { w: 0.034, h: 0.027, fill: '#6b241e', ink: '#f0c1b6' }),
    toggle(-0.03, -0.031, 'TEST', { size: 0.0044 }),
    lamp(0.042, -0.03, 'DISCHARGED', { w: 0.044, h: 0.012 }),
  ]);
  across('weather-radar', -0.163, 0.15, [
    legend(0, 0.041, 'WEATHER RADAR', { size: 0.0052 }),
    ['WX', 'TURB', 'MAP', 'TEST'].map((t, i) =>
      key(-0.051 + i * 0.034, 0.02, t, { w: 0.027, h: 0.0145 }),
    ),
    knob(-0.034, -0.02, 'TILT', { ...DARK, r: 0.0115, turn: -0.3, size: 0.0046 }),
    knob(0.034, -0.02, 'GAIN', { ...DARK, r: 0.0115, turn: 0.2, size: 0.0046 }),
  ]);
  const last = 0.612,
    rest = L - last - 0.012;
  k.plate(
    Q,
    'aft-panel',
    0,
    qy(last + rest / 2),
    0.476,
    rest,
    [
      frame(-0.158, 0, 0.145, rest - 0.012, 'ALTERNATE GEAR', { size: 0.0058 }),
      (p) => {
        p.rect(-0.158, -0.004, 0.11, rest * 0.6, '#6d7f90', { r: 0.006, ...LINE });
        p.rect(-0.158, -rest * 0.12, 0.055, 0.018, '#a33129', { r: 0.004 });
        p.rect(0, 0, 0.15, rest - 0.03, '#6d7f90', { r: 0.006, ...LINE });
        p.rect(0, rest * 0.22, 0.12, 0.006, '#15181a');
        p.rect(0, rest * 0.22 - 0.022, 0.104, 0.038, '#e4e7e5');
        for (let i = 0; i < 4; i++)
          p.rect(
            -0.01,
            rest * 0.22 - 0.011 - i * 0.0075,
            0.07 - (i % 2) * 0.016,
            0.0024,
            '#8d9498',
          );
        p.rect(0.158, 0, 0.145, rest - 0.03, '#262c31', { r: 0.012 });
        p.rect(0.158, 0, 0.05, rest - 0.05, '#343c43', { r: 0.014 });
        for (const s of [-1, 1]) p.disc(0.158, s * (rest / 2 - 0.045), 0.017, '#1b2024');
      },
      legend(-0.158, rest * 0.1, 'PULL', { size: 0.0062 }),
      legend(0, -rest * 0.3, 'PRINTER', { size: 0.0062 }),
    ],
    { density: 800 },
  );

  // ---------------------------------------------------------------- crew stations
  const footZ = ez + 1.08,
    under = P.world([half, foot, 0.05]);
  for (const side of [1, -1]) {
    const x = side * ex,
      tag = side > 0 ? 'L' : 'R';
    // The inboard armrest is folded: it lay over the pedestal's edge.
    k.seat(x, { width: 0.48, armrests: side > 0 ? 'left' : 'right' });
    k.yoke(x, {
      wheel: [ey - 0.525, ez + 0.43],
      pivot: [ctx.floor + 0.02, ez + 0.57],
      style: 'ram',
      width: 0.38,
      color: '#64748a',
      gripColor: '#262b30',
      hubColor: '#64748a',
      badge: k.m.console,
    });
    k.pedals(x, ez + 0.86, { variant: 'airbus' });
    k.pedalHousing(x, { top: ey - 0.67, zTop: ez + 0.8, zFoot: ez + 0.66 });
    const C = k.sideConsole(side, {
        z0: ez - 0.8,
        z1: ez + 0.5,
        y: ey - 0.62,
        inboard: ex + 0.3,
        material: k.m.wall,
      }),
      cz = (dz) => ez + dz - C.g.position.z,
      cx = (body) => side * body - C.g.position.x,
      flat = { screws: false, density: 500 };
    k.tiller(C, cx(0.95), cz(0.36));
    k.plate(
      C,
      'cup-stowage',
      cx(0.965),
      cz(0.13),
      0.16,
      0.21,
      [
        (p) => {
          p.rect(0, 0, 0.148, 0.198, '#566573', { r: 0.006 });
          p.disc(0, 0.048, 0.04, '#15181a', { stroke: '#a3adb5', line: 0.003 });
          p.rect(0, -0.046, 0.116, 0.08, '#e6e9e7', { r: 0.002 });
          for (let i = 0; i < 6; i++)
            p.rect(-0.008, -0.018 - i * 0.0112, 0.086 - (i % 3) * 0.013, 0.003, '#8d9498');
        },
      ],
      { ...flat, depth: 0.005 },
    );
    k.plate(
      C,
      'oxygen',
      cx(0.965),
      cz(-0.13),
      0.17,
      0.26,
      [
        (p) => {
          for (const s of [-1, 1]) {
            p.rect(s * 0.0385, 0.008, 0.073, 0.2, '#6d7f90', { r: 0.004, ...LINE });
            p.rect(s * 0.0105, 0.008, 0.015, 0.046, '#a33129', { r: 0.003 });
          }
          p.text('OXYGEN MASK', 0, 0.119, 0.0085, { max: 0.15 });
          p.disc(0.05, -0.111, 0.0115, '#15181a', { stroke: '#cdd4d6', line: 0.002 });
        },
      ],
      { ...flat, depth: 0.012 },
    );
    C.d.add(
      place(roundedBox([0.14, 0.3, 0.03], 0.012, 1), [cx(0.965), cz(-0.46), -0.012]),
      k.m.grip,
    );
    // The raised bin along the wall: manuals under a lid, headset jacks, a torch in its clips.
    const wide = 0.25,
      binX = cx(1.33),
      binTop = 0.085;
    beveledBox(C.d, [wide, 0.86, binTop], [binX, cz(-0.2), -binTop / 2], k.m.console, 0.018);
    k.plate(
      C,
      'manuals-lid',
      binX,
      cz(-0.36),
      0.2,
      0.46,
      [
        (p) => {
          p.rect(0, 0, 0.184, 0.44, '#8496a7', { r: 0.008, stroke: '#4a5661', line: 0.002 });
          p.rect(0, 0.17, 0.07, 0.026, '#39434d', { r: 0.008 });
          p.text('MANUALS', 0, 0.135, 0.011);
        },
      ],
      { ...flat, z: -binTop, density: 260, depth: 0.006, colour: '#8496a7', edge: '#4a5661' },
    );
    k.plate(
      C,
      'headset-jacks',
      binX,
      cz(0.04),
      0.2,
      0.16,
      [
        frame(0, 0.022, 0.186, 0.1, 'HEADSET', { size: 0.0075 }),
        ['BOOM', 'PHONE', 'HAND MIC'].map((t, i) => [
          (p) =>
            p.disc(-0.056 + i * 0.056, 0.022, 0.0115, '#121517', {
              stroke: '#c2c9cc',
              line: 0.003,
            }),
          legend(-0.056 + i * 0.056, -0.002, t, { size: 0.0062, max: 0.05 }),
        ]),
        ['FOOT HEAT', 'SIDE AIR'].map((t, i) => [
          key(-0.045 + i * 0.09, -0.052, '', { w: 0.03, h: 0.018, label: t, labelSize: 0.006 }),
        ]),
      ],
      { ...flat, z: -binTop, density: 700, depth: 0.004 },
    );
    const torch = [binX, cz(0.17), -binTop - 0.017];
    C.d.add(
      bar([torch[0] - 0.07, ...torch.slice(1)], [torch[0] + 0.05, ...torch.slice(1)], 0.0125, 12),
      P2.red,
    );
    C.d.add(
      bar([torch[0] + 0.05, ...torch.slice(1)], [torch[0] + 0.085, ...torch.slice(1)], 0.0185, 12),
      P2.black,
    );
    for (const dx of [-0.045, 0.025])
      C.d.box([0.012, 0.034, 0.02], [torch[0] + dx, torch[1], -binTop - 0.009], k.m.grip);
    // The pilot's tablet, turned to the eye on an arm from the bin's forward end.
    const face = [side * 1.17, ey - 0.47, ez + 0.36],
      f = [face[0] - x, face[1] - ey, face[2] - ez],
      E = k.surfaceOn(
        `tablet-${tag}`,
        face,
        [f[2], 0, -f[0]],
        [-f[0] * f[1], f[0] * f[0] + f[2] * f[2], -f[1] * f[2]],
      );
    k.display(E, `tablet-screen-${tag}`, 0, 0, [0.13, 0.185], 'text', {
      lines: [
        'TAKEOFF DATA',
        'RUNWAY 16R DRY',
        'FLAPS 2  TRIM 4.8',
        'V1 138  VR 141',
        'V2 146  VREF 134',
        'ENG OUT ACC 1500',
        'CHECKLIST DONE',
      ],
      bezel: { width: [0.0085, 0.012], colour: '#23282c', depth: 0.012 },
    });
    const back = E.world([0, 0, 0.012]),
      foot2 = [side * 1.27, ey - 0.62 + binTop, ez + 0.2];
    k.cd.add(bar(foot2, [foot2[0], back[1] - 0.05, foot2[2] + 0.06], 0.011, 10), k.m.metal);
    k.cd.add(bar([foot2[0], back[1] - 0.05, foot2[2] + 0.06], back, 0.011, 10), k.m.metal);
  }
  k.sillLedge(ez - 0.42, lipZ - 0.06);
  k.visors();

  // ---------------------------------------------------------------- overhead
  // Three columns, as the crew reads them looking up, x to the right and y aft.
  const oh = k.overhead({
      zF: ez + 0.42,
      zA: ez - 0.6,
      halfWidth: 0.32,
      drop: 0.09,
      material: k.m.console,
    }),
    front = -oh.length / 2,
    up = (name, c, y0, h, title, items, w = 0.205) =>
      k.plate(
        oh.S,
        name,
        -c * 0.21,
        front + y0 + h / 2,
        w,
        h - 0.004,
        [frame(0, 0, w - 0.01, h - 0.014, title, { size: 0.0066 }), ...items],
        { density: 1100, depth: 0.004 },
      ),
    pointer = (x, y, label, turn = 0, stops) =>
      knob(x, y, label, { ...DARK, r: 0.0105, turn, stops, size: 0.0048 }),
    three = [
      [-0.8, 'OFF'],
      [0, 'AUTO'],
      [0.8, 'ON'],
    ];
  // The APU master (OFF ON START): the crew's single engine master, the start levers being each
  // engine's.
  up('OH-apu', -1, 0.012, 0.11, 'APU', [
    legend(-0.066, 0.0, 'OFF', { size: 0.0054 }),
    legend(-0.036, 0.026, 'ON', { size: 0.0054 }),
    legend(-0.006, 0.0, 'START', { size: 0.0054, max: 0.024 }),
    button(0.05, 0.004, 'EMER STOP', { fill: '#6b241e' }),
    lamp(0.05, -0.032, 'AVAIL', { w: 0.034, h: 0.012, fill: '#1d3a26', ink: '#6fd58c' }),
  ]);
  k.live(oh.S.g, 'apu-master', [0.21 + 0.036, front + 0.012 + 0.052, -0.006], {
    draw: (d) => switchGeometry(d, { style: 'pointer', scale: 1.15, palette: P2 }),
    control: { action: 'engine', style: 'pointer' },
  });
  up('OH-exterior-lights', 0, 0.012, 0.11, 'EXTERIOR LIGHTS', [
    ['NAV', 'STROBE', 'BEACON', 'LOGO', 'WING', 'TAXI', 'LAND'].map((t, i) =>
      toggle(-0.078 + i * 0.026, -0.01, t, { on: i !== 4, size: 0.005, max: 0.024 }),
    ),
  ]);
  up('OH-signs', 1, 0.012, 0.11, 'CABIN SIGNS', [
    ['SEAT BELTS', 'NO SMOKING', 'EXIT LIGHTS'].map((t, i) =>
      toggle(-0.058 + i * 0.058, -0.01, t, { size: 0.005, max: 0.044 }),
    ),
  ]);
  up('OH-electrical', -1, 0.122, 0.21, 'ELECTRICAL', [
    row(0.05, -0.066, 0.066, ['GEN 1', 'APU GEN', 'EXT PWR', 'GEN 2']),
    [0.028, -0.02].map((y) =>
      rule(
        [
          [-0.08, y],
          [0.08, y],
        ],
        { colour: '#ccd4d8' },
      ),
    ),
    row(-0.004, -0.06, 0.06, ['BUS 1', 'BUS TIE', 'BUS 2']),
    row(-0.055, -0.066, 0.066, ['BATT 1', 'BATT 2', 'STBY PWR', 'GALLEY']),
  ]);
  up('OH-fuel', 0, 0.122, 0.105, 'FUEL', [
    row(-0.004, -0.076, -0.04, ['L FWD', 'L AFT']),
    row(-0.004, 0.04, 0.076, ['R FWD', 'R AFT']),
    pointer(0, -0.008, 'CROSSFEED'),
  ]);
  up('OH-hydraulics', 0, 0.227, 0.105, 'HYDRAULICS', [
    [-0.06, 0, 0.06].map((x) => pointer(x, -0.004, '', 0, three)),
    ['SYS A', 'STANDBY', 'SYS B'].map((t, i) =>
      legend(-0.06 + i * 0.06, -0.034, t, { size: 0.0052 }),
    ),
  ]);
  up('OH-air', 1, 0.122, 0.21, 'AIR CONDITIONING', [
    ['FLT DECK', 'FWD CABIN', 'AFT CABIN'].map((t, i) =>
      pointer(-0.06 + i * 0.06, 0.044, t, 0.2 * (i - 1)),
    ),
    row(-0.004, -0.06, 0.06, ['PACK 1', 'RECIRC', 'PACK 2']),
    row(-0.055, -0.066, 0.066, ['BLEED 1', 'X-BLEED', 'APU BLEED', 'BLEED 2']),
  ]);
  up('OH-flight-controls', -1, 0.332, 0.13, 'FLIGHT CONTROLS', [
    row(0.018, -0.06, 0.06, ['DAMPER 1', 'SPOILERS', 'DAMPER 2']),
    row(-0.034, -0.06, 0.06, ['CTRL 1', 'ALT FLAP', 'CTRL 2']),
  ]);
  // Red fire handles across the middle column.
  up('OH-fire', 0, 0.332, 0.13, 'FIRE', [
    [-0.062, 0, 0.062].map((x, i) =>
      key(x, 0.004, ['1', 'APU', '2'][i], {
        w: 0.042,
        h: 0.05,
        fill: '#8e2a22',
        ink: '#f4d9d2',
        high: 0.018,
        size: i % 2 ? 0.008 : 0.013,
      }),
    ),
    toggle(-0.03, -0.045, '', {}),
    legend(0.012, -0.044, 'FIRE TEST', { size: 0.005 }),
  ]);
  up('OH-ice', 1, 0.332, 0.13, 'ICE PROTECTION', [
    row(0.018, -0.06, 0.06, ['ENGINE 1', 'WING', 'ENGINE 2']),
    row(-0.034, -0.06, 0.06, ['WINDOW L', 'PROBES', 'WINDOW R']),
  ]);
  up('OH-deck-lights', -1, 0.462, 0.13, 'FLIGHT DECK LIGHTS', [
    ['OVERHEAD', 'PANEL', 'PEDESTAL'].map((t, i) =>
      pointer(-0.06 + i * 0.06, 0.012, t, 0.4 * (i - 1)),
    ),
    toggle(-0.03, -0.042, 'DOME', { size: 0.005 }),
    toggle(0.03, -0.042, 'STORM', { size: 0.005, on: false }),
  ]);
  up('OH-wipers', 0, 0.462, 0.13, 'WIPERS', [
    [-0.045, 0.045].map((x) =>
      pointer(x, 0.0, '', -0.9, [
        [-0.9, 'PARK'],
        [-0.3, 'INT'],
        [0.3, 'LOW'],
        [0.9, 'HIGH'],
      ]),
    ),
    legend(-0.045, -0.036, 'LEFT', { size: 0.0052 }),
    legend(0.045, -0.036, 'RIGHT', { size: 0.0052 }),
  ]);
  up('OH-pressurization', 1, 0.462, 0.13, 'PRESSURIZATION', [
    digits(-0.045, 0.02, 0.056, 0.017, '35000', { colour: 'green', size: 0.0098, label: 'CRUISE' }),
    digits(0.045, 0.02, 0.056, 0.017, '00150', { colour: 'green', size: 0.0098, label: 'LANDING' }),
    pointer(-0.045, -0.03, 'MODE'),
    button(0.045, -0.034, 'DITCHING', { fill: '#6b241e' }),
  ]);
  const breakersAt = 0.602,
    left = oh.length - breakersAt - 0.012;
  for (const c of [-1, 0, 1])
    up(`OH-breakers-${c + 2}`, c, breakersAt, left, ['LEFT BUS', 'ESSENTIAL', 'RIGHT BUS'][c + 1], [
      breakers(0, -0.004, 0.15, left - 0.085, 8, Math.max(3, Math.round((left - 0.085) / 0.032))),
    ]);

  // ---------------------------------------------------------------- the room
  k.footwell({ z: footZ, top: under[1], from: under[2] });
  const aft = ctx.bulkheadZ + 0.02;
  k.floorPlate(aft, footZ);
  k.walls({ aft, footZ });
  // Rear bulkhead: the cabin door between a breaker panel and the observer's folded seat, a
  // wardrobe outboard of each.
  const B = k.rearBulkhead(aft, { door: { w: 0.68, h: 1.86 } });
  k.plate(B, 'breakers-aft', 0.68, 1.12, 0.42, 0.9, [breakers(0, 0, 0.34, 0.78, 10, 20)], {
    density: 360,
    screws: false,
    depth: 0.012,
  });
  k.jumpSeat(B, -0.7);
  for (const s of [-1, 1])
    k.plate(
      B,
      `wardrobe-${s > 0 ? 'R' : 'L'}`,
      s * 1.2,
      0.86,
      0.42,
      1.16,
      [
        (p) => {
          p.rect(0, 0, 0.385, 1.12, '#a9b5bf', { r: 0.012, stroke: '#5f6b75', line: 0.004 });
          p.rect(-s * 0.15, 0.02, 0.03, 0.09, '#2c3339', { r: 0.006 });
        },
      ],
      { density: 160, screws: false, depth: 0.018, colour: '#b0bbc4' },
    );
  return k.finish();
}
