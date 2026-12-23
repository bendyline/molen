/** Gulfstream G650ER, BR725. No dimensioned drawing was found: Gulfstream does not publish an
 * airport planning three-view. Stations are traced from photograph EC-LZU, a long-lens profile
 * about 20 degrees off the beam: 57 px/m along the body from the 30.41 m length and 54 px/m in
 * height from the 7.82 m overall height, the two differing by that foreshortening. The wing is
 * built from the published 36 degree sweep and 119.2 m2 area, and its traced tip then falls where
 * the same yaw predicts. Treat this as a reconstruction, not a measured three-view.
 */
import {
  bar,
  contour,
  lathe,
  loftUp,
  place,
  roundedBox,
  switchGeometry,
  tube,
} from './cockpit-parts.mjs';
import { T } from './mesh-kit.mjs';
import { stamp } from './transport-deck.mjs';
import { buildTransport, transportFrame } from './transport-kit.mjs';

const rot = (axis, scale, offset) => ({ property: 'rotation', axis, scale, offset });
/** Gulfstream throttle: a slim blade under a chrome barrel laid across the quadrant, the twin
 * barrels nearly meeting on the centreline, and the reverse lever's smaller barrel folded ahead
 * of it. `side` is the lever's own side (-1 right, +1 left). */
function throttle(k, P, side) {
  const arm = 0.115;
  k.add(place(roundedBox([0.01, arm, 0.024], 0.003, 1), [0, arm / 2, 0]), P.steel);
  k.add(
    place(
      lathe(
        [
          [0, -0.033],
          [0.015, -0.033],
          [0.0185, -0.029],
          [0.0185, 0.029],
          [0.015, 0.033],
          [0, 0.033],
        ],
        20,
      ),
      [-side * 0.004, arm + 0.012, 0],
      [0, 0, Math.PI / 2],
    ),
    P.alloy,
  );
  k.add(
    place(roundedBox([0.007, 0.05, 0.008], 0.002, 1), [0, arm - 0.022, 0.02], [0.45, 0, 0]),
    P.steel,
  );
  k.add(
    place(
      new T.CylinderGeometry(0.009, 0.009, 0.036, 16),
      [0, arm - 0.002, 0.032],
      [0, 0, Math.PI / 2],
    ),
    P.alloy,
  );
}

/** The G650's yoke: a deep hub widening to its foot (its face plate left blank), the arms swept
 * out level from the foot and up into near-vertical horns; the outboard horn carries the switch
 * pod, the inboard horn one push button. `side` is the outboard direction (+1 for the captain,
 * on +X). */
function yoke(k, P, side) {
  const hub = (y, w, depth) => ({ y, points: contour(0, 0.004, w, depth, 16, 4) });
  k.add(
    loftUp([
      hub(-0.085, 0.064, 0.042),
      hub(-0.02, 0.06, 0.04),
      hub(0.032, 0.054, 0.036),
      hub(0.044, 0.047, 0.03),
    ]),
    P.grip,
  );
  k.add(place(roundedBox([0.086, 0.07, 0.006], 0.008), [0, -0.026, -0.038]), P.black);
  for (const s of [-1, 1]) {
    const x = s * 0.155,
      out = s === side;
    k.add(
      tube(
        [
          [s * 0.05, -0.062, 0],
          [s * 0.1, -0.067, -0.004],
          [s * 0.138, -0.057, -0.008],
          [x, -0.028, -0.01],
          [x, 0.002, -0.01],
        ],
        0.014,
        14,
      ),
      P.grip,
    );
    const section = (y, rx, rz, dz = 0) => ({ y, points: contour(0, dz, rx, rz, 14, 2.3) });
    k.add(
      place(
        loftUp([
          section(-0.004, 0.0135, 0.015),
          section(0.03, 0.0145, 0.019, -0.002),
          section(0.068, 0.0125, 0.016, 0.001),
          section(0.1, 0.0135, 0.017, -0.002),
          section(out ? 0.116 : 0.126, 0.011, 0.013),
        ]),
        [x, 0, -0.01],
        [0, 0, -s * 0.06],
      ),
      P.grip,
    );
    if (out) {
      const head = [x + s * 0.009, 0.128, -0.012];
      k.add(place(roundedBox([0.04, 0.03, 0.05], 0.011), head, [0.2, 0, -s * 0.15]), P.grip);
      k.add(
        place(new T.CylinderGeometry(0.006, 0.006, 0.008, 12), [
          head[0] - s * 0.006,
          head[1] + 0.016,
          head[2] - 0.006,
        ]),
        P.black,
      );
      k.add(
        place(
          new T.CylinderGeometry(0.0045, 0.0045, 0.006, 12),
          [head[0] - s * 0.004, head[1] + 0.002, head[2] - 0.026],
          [Math.PI / 2, 0, 0],
        ),
        P.red,
      );
    } else
      k.add(place(new T.SphereGeometry(0.008, 12, 8), [x - s * 0.007, 0.127, -0.012]), P.white);
  }
}

/** The yoke's floor column: a black boxed section up into the hub's foot, raked a little forward
 * at the floor. */
function column(d, P, x, floor, [, ey, ez]) {
  const section = (y, z, w, depth) => ({ y, points: contour(x, z, w, depth, 16, 4) });
  d.add(
    loftUp([
      section(floor, ez + 0.4, 0.05, 0.045),
      section(floor + 0.035, ez + 0.396, 0.033, 0.03),
      section(ey - 0.635, ez + 0.31, 0.027, 0.025),
    ]),
    P.grip,
  );
}

/** An engine fire handle on the centre panel, fixed: black stem toward the pilot and a red T-cap
 * with the engine's letter (L and R either end of the gear and autobrake panels). */
function fireHandle(c, k, P, letter, [x, y, z]) {
  k.add(bar([x, y, z - 0.004], [x, y + 0.03, z - 0.012], 0.0045, 12), P.black);
  k.add(place(roundedBox([0.022, 0.046, 0.014], 0.004), [x, y + 0.048, z - 0.016]), P.red);
  c.text(k, letter, [x, y + 0.046, z - 0.0235], 0.02);
}

/** A FUEL CONTROL lift toggle from its pivot on the pedestal (RUN upright, OFF pulled out and
 * back): alloy stem, black ball knob with a red band. */
function fuelSwitch(k, P) {
  k.add(bar([0, 0, 0], [0, 0.028, 0], 0.003, 12), P.alloy);
  k.add(new T.SphereGeometry(0.0085, 14, 10), P.black, [0, 0.035, 0]);
  k.add(new T.CylinderGeometry(0.0088, 0.0088, 0.0025, 14), P.red, [0, 0.034, 0]);
}

/** The speed brake lever from its pivot in its slot: a black stalk and the clear, frosted block
 * knob with a black dot on its top (RETRACT forward, EXTEND aft). */
function speedBrakeLever(k, P) {
  k.add(bar([0, -0.008, 0], [0, 0.062, 0], 0.0042, 12), P.black);
  k.add(place(roundedBox([0.02, 0.052, 0.03], 0.005), [0, 0.088, 0]), P.alloy);
  k.add(new T.CylinderGeometry(0.0042, 0.0042, 0.002, 12), P.black, [0, 0.1145, 0.003]);
}

/** The flap lever from its pivot in its gated slot: a black stalk and the white block knob, its
 * aft face lettered FLAP. */
function flapLever(c, k, P) {
  k.add(bar([0, -0.008, 0], [0, 0.056, 0], 0.0042, 12), P.black);
  k.add(place(roundedBox([0.038, 0.024, 0.026], 0.004), [0, 0.068, 0]), P.white);
  c.text(k, 'FLAP', [0, 0.068, -0.0135], 0.0075, 'panel', P.black);
}

/** The parking brake handle, drawn in a mount turned to face aft (local +Z runs aft, local -X
 * outboard): a black bar along the pedestal's top edge from its forward pivot, lettered PARK
 * BRAKE, and the brushed-steel grip at its aft end curling down the pedestal's side. */
function parkBrakeHandle(k, P) {
  k.add(place(roundedBox([0.024, 0.022, 0.175], 0.006), [0, 0.012, 0.0875]), P.black);
  k.add(
    tube(
      [
        [0, 0.014, 0.16],
        [0, 0.016, 0.192],
        [-0.012, 0.008, 0.212],
        [-0.026, -0.022, 0.216],
        [-0.028, -0.058, 0.212],
      ],
      0.0085,
      14,
    ),
    P.alloy,
  );
  const label = k.text('PARK BRAKE', [0.0005, 0.0235, 0.085], 0.0095, 0, k.ivory, 'panel');
  label.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
}

/** A cursor control device on the forward end of a sidewall armrest: a black palm grip with its
 * scroll wheel, track nub and buttons. */
function cursorControl(d, P, [x, y, z]) {
  const section = (h, w, depth, dz = 0) => ({
    y: y + h,
    points: contour(x, z + dz, w, depth, 14, 2.6),
  });
  d.add(
    loftUp([
      section(0, 0.03, 0.044),
      section(0.018, 0.029, 0.042),
      section(0.03, 0.022, 0.034, -0.004),
      section(0.036, 0.012, 0.02, -0.006),
    ]),
    P.grip,
  );
  d.add(
    place(
      new T.CylinderGeometry(0.009, 0.009, 0.005, 14),
      [x, y + 0.03, z + 0.028],
      [0, 0, Math.PI / 2],
    ),
    P.tread,
  );
  d.add(new T.SphereGeometry(0.005, 10, 6), P.black, [x, y + 0.032, z + 0.012]);
  for (const u of [-1, 1])
    d.box([0.01, 0.004, 0.008], [x + u * 0.013, y + 0.026, z + 0.026], P.black);
}

/** The gear handle from its pivot on the centre panel: a short lever toward the pilot and the
 * pale wheel-shaped knob standing upright on it. */
function gearHandle(k, P) {
  k.add(bar([0, 0, 0], [0, 0, -0.03], 0.005, 12), P.alloy);
  k.add(
    place(new T.CylinderGeometry(0.022, 0.022, 0.022, 20), [0, 0, -0.038], [0, 0, Math.PI / 2]),
    P.white,
  );
  k.add(
    place(new T.CylinderGeometry(0.016, 0.016, 0.0235, 16), [0, 0, -0.038], [0, 0, Math.PI / 2]),
    P.tread,
  );
}

/** Flight deck of the PlaneView II type as photographed in G650 N520GA (2012) and G650ER N650GA
 * (EBACE 2018). Four 14 in landscape displays edge to edge on a dark grey panel; across the
 * glareshield the guidance panel, a display controller either side of it (the captain's carries
 * the standby display) and key panels at the ends. Yokes on floor columns. The centre panel
 * under the displays heads the pedestal: the red L and R fire handles at its ends, brake
 * accumulator gauge, autobrake selector and the gear handle right of centre. The pedestal itself
 * follows Jeff Atchison's 2023 G650ER photographs (Flickr): throttles between MCDU 1 and 2, FUEL
 * CONTROL and MCDU 3 behind them between the speed brake (left) and flap lever (right), the park
 * brake bar on the left edge, the trim panel aft and a cupholder tray at the end; the cursor
 * controllers ride on the sidewall armrests. A long overhead runs from the windscreen header back
 * over the seats. */
const g650Deck = {
  style: 'epic',
  colors: {
    // Dark grey throughout, headliner included (N650GA); the pedestal is a slate blue-grey.
    panel: '#474d51',
    console: '#4d565d',
    glare: '#1f2124',
    lining: '#5f6365',
    ceiling: '#74777a',
    overhead: '#3d4347',
    partition: '#77797a',
    door: '#7d6248',
    trim: '#8d8f8f',
    floor: '#56514c',
    bezel: '#26292c',
  },
  look: { face: '#3a4044', ink: '#e6e8e2', edge: '#2b3033' },
  pedals: { style: 'airliner', scale: 0.95, lean: 0.27 },
  // Inboard armrests stowed, as photographed: the pedestal stays clear between the seats.
  seat: {
    armrests: 'outboard',
    palette: { cushion: '#b7a88b', trim: '#a5967a', shell: '#4b4f52', pad: '#b7a88b' },
  },
  overhead: { length: 0.84, width: 0.6 },
  partition: { behind: 1.2, door: { half: 0.26, height: 1.68 } },
  leverSpacing: 0.09,
  control(c, { P, side }) {
    yoke(c, P, side);
  },
  column: (d, { P, x, floor, eye }) => column(d, P, x, floor, eye),
  powerLever(k, { P, index }) {
    throttle(k, P, index ? 1 : -1);
  },
  build(c) {
    const { d, m, P, sy, floor, overhead: o, fascia } = c,
      [ex, ey, ez] = c.eye,
      z = c.boardZ,
      face = z - 0.005;
    // Four landscape displays edge to edge; the captain's inner one is split between the map and
    // the engine readings.
    const W = 0.305,
      H = 0.222,
      Y = sy + 0.04,
      map = 0.198,
      strip = W - map;
    c.screen('g650-map-0', {
      at: [0.166 + strip / 2, Y, face],
      size: [map - 0.001, H],
      page: 'nd',
      bezel: { around: { left: 0.011, right: 0.0005, top: 0.011, bottom: 0.011 } },
    });
    c.screen('g650-engine', {
      at: [0.166 - map / 2, Y, face],
      size: [strip - 0.001, H],
      page: 'engine',
      engine: 'turbofan',
      bezel: { around: { left: 0.0005, right: 0.011, top: 0.011, bottom: 0.011 } },
    });
    c.screen('g650-systems', { at: [-0.166, Y, face], size: [W, H], page: 'systems' });
    for (const [i, x] of [0.497, -0.497].entries())
      c.screen(`g650-pfd-${i}`, { at: [x, Y, face], size: [W, H], page: 'pfd' });
    // Clocks outboard of each PFD.
    for (const side of [-1, 1])
      c.plate(`g650-clock-${side}`, {
        at: [side * 0.692, sy - 0.01, z],
        size: [0.05, 0.06],
        rows: ['w:10:24/amber', 'b b'],
        screws: false,
      });
    // Glareshield: the guidance panel in the middle, a display controller either side (the
    // captain's shows the standby), key panels at the ends.
    const plate = (name, x, wide, rows) =>
      c.plate(name, { at: [x, fascia.y, fascia.z], size: [wide, fascia.h], rows });
    plate('g650-guidance-left', 0.115, 0.226, [
      'w:250/amber w:090/amber b:FD b:AT',
      'k:SPEED k:HDG b:LNAV b:APR',
    ]);
    plate('g650-guidance-right', -0.115, 0.226, [
      'b:AP b:VNAV w:+00/amber w:41000/amber',
      'b:FLCH b:ALT k:VS k:ALT',
    ]);
    for (const side of [-1, 1]) {
      plate(`g650-controller-${side}`, side * 0.32, 0.176, ['b x x x b', 'b x x x b', 'b x x x b']);
      c.screen(`g650-controller-screen-${side}`, {
        at: [side * 0.32, fascia.y, fascia.z - 0.005],
        size: side > 0 ? [0.066, 0.056] : [0.088, 0.056],
        ...(side > 0
          ? { page: 'standby' }
          : { page: 'text', lines: ['PFD HSI', 'WX  OFF', 'TRAF ON', 'TERR ON'] }),
        bezel: { width: 0.004, depth: 0.004 },
      });
      plate(`g650-keys-${side}`, side * 0.473, 0.126, ['b*5', 'b*5']);
      plate(`g650-warning-${side}`, side * 0.569, 0.062, ['c:WARN', 'c:CAUT']);
    }
    // Centre panel under the displays, the pedestal's head: brake accumulator gauges, the
    // autobrake selector over its buttons, the landing gear.
    const ly = sy - 0.148,
      lz = z - 0.004;
    c.plate('g650-brakes', {
      at: [0.105, ly, z],
      size: [0.09, 0.105],
      title: 'BRAKE ACCUM',
      rows: ['d d', 't:ANTISKID'],
    });
    c.plate('g650-autobrake', {
      at: [0.012, ly, z],
      size: [0.092, 0.105],
      title: 'AUTOBRAKE',
      rows: [{ row: 'K', h: 1.4 }, 'b:LOW b:MED b:HI'],
    });
    c.gearPlate('g650-gear-plate', {
      at: [-0.09, ly, z],
      size: [0.108, 0.105],
      rows: [
        { row: 'c:L/green c:NOSE/green c:R/green', h: 0.7, live: 'lit' },
        { row: 'b:HORN x b:LOCK/red', h: 2 },
        { row: 'x:LDG_GEAR', h: 0.5 },
      ],
    });
    const gear = c.control('cockpit-gear', [-0.09, ly - 0.008, lz - 0.002], [0, 0, 0], {
      action: 'gear',
      motion: rot('x', -0.7, 0.35),
    });
    gearHandle(gear, P);
    // Fire handles at the panel's ends: L for the left engine (+X), R for the right.
    for (const [i, x] of [0.185, -0.185].entries())
      fireHandle(c, d, P, i ? 'R' : 'L', [x, ly - 0.034, lz + 0.002]);
    // Pedestal, as photographed from the seats (Flickr, Jeff Atchison's G650ER set, 2023): MCDU 1
    // and 2 on a slope under the centre panel with the throttle quadrant raised between them; on
    // the flat run behind, the FUEL CONTROL panel (L and R lift toggles), MCDU 3 with the speed
    // brake in its slot left of it and the flap lever in its gate right, the parking brake bar
    // along the left edge, a stowage pocket and the RAT handle in the right rail; then the
    // switch, cockpit call and trim panels and a three-cup tray at the aft end. The cursor
    // controllers sit on the sidewall armrests, not here.
    const top = Math.min(c.consoleY + 0.13, sy - 0.2),
      fore = z + 0.04,
      half = 0.215,
      yM = top - 0.1,
      zM = ez + 0.405,
      zF = z - 0.01,
      yF = top + 0.01,
      aft = ez - 0.36;
    c.pedestal(
      [
        [aft, floor],
        [aft, yM - 0.03],
        [aft + 0.03, yM],
        [zM, yM],
        [zF, yF],
        [fore, yF],
        [fore, floor],
      ],
      half,
    );
    const mcdu = (k, i, x, v) => {
      c.keypad(
        `g650-mcdu-${i}`,
        {
          at: [x, v, 0],
          size: [0.146, 0.232],
          screen: [0.104, 0.09],
          lines: [
            'ACTIVE FLT PLAN',
            'BETTE  FL180',
            'ACK    FL450',
            'EBONY  FL470',
            'ALLRY  FL470',
            'DEPARTURE  1/3',
          ],
          keys: Array(6).fill('b*7'),
        },
        k.root.parent,
      );
    };
    // The MCDU slope, its face-local y running up and forward.
    const tilt = Math.atan2(yF - yM, zF - zM),
      slopeLength = Math.hypot(yF - yM, zF - zM),
      mcduSlope = c.face(
        'g650-mcdu-slope',
        [0, (yM + yF) / 2 + 0.001 * Math.cos(tilt), (zM + zF) / 2 - 0.001 * Math.sin(tilt)],
        [Math.PI / 2 - tilt, 0, 0],
      );
    for (const [i, x] of [0.142, -0.142].entries()) mcdu(mcduSlope, i, x, 0);
    // Display brightness strip at the top of the slope, between the MCDUs.
    const dim = slopeLength / 2 - 0.028;
    mcduSlope.box([0.12, 0.034, 0.004], [0, dim, -0.002], m.bezel);
    for (const x of [0.03, -0.03])
      mcduSlope.add(new T.CylinderGeometry(0.007, 0.007, 0.01, 14).rotateX(Math.PI / 2), P.black, [
        x,
        dim,
        -0.009,
      ]);
    // Throttle quadrant: a raised box between the MCDUs, the power levers in its two slots.
    const yQ = yM + 0.075;
    d.box([0.132, yQ - yM, 0.29], [0, (yM + yQ) / 2, ez + 0.445], m.console);
    for (const x of [0.045, -0.045])
      d.box([0.011, 0.002, 0.13], [x, yQ + 0.001, ez + 0.38], P.black);
    // Flat run, face-local y running forward.
    const quad = c.face('g650-quadrant', [0, yM + 0.001, 0], [Math.PI / 2, 0, 0]);
    quad.box([0.132, 0.095, 0.004], [0, ez + 0.255, -0.002], m.panel);
    c.text(quad, 'FUEL CONTROL', [0, ez + 0.288, -0.0045], 0.0055);
    for (const [i, x] of [0.035, -0.035].entries()) {
      quad.add(new T.CylinderGeometry(0.009, 0.009, 0.003, 14).rotateX(Math.PI / 2), P.alloy, [
        x,
        ez + 0.245,
        -0.0055,
      ]);
      c.text(quad, i ? 'R' : 'L', [x, ez + 0.27, -0.0045], 0.006);
      const run = c.control(`cockpit-engine-${i}`, [x, yM + 0.006, ez + 0.245], [0, 0, 0], {
        action: 'engine',
        engine: i,
        motion: rot('x', 0.6, -0.6),
      });
      fuelSwitch(run, P);
    }
    mcdu(quad, 2, 0, ez + 0.095);
    // Speed brake slot left of MCDU 3 (RETRACT forward), flap gate right of it (UP forward).
    for (const x of [0.112, -0.112]) {
      quad.box([0.034, 0.23, 0.003], [x, ez + 0.14, -0.0015], m.panel);
      quad.box([0.009, 0.2, 0.002], [x, ez + 0.14, -0.0035], P.black);
    }
    c.text(quad, 'SPEED BRAKE', [0.112, ez + 0.017, -0.004], 0.005);
    for (const [label, at] of [
      ['UP', 0.215],
      ['10', 0.17],
      ['20', 0.13],
      ['DN', 0.075],
    ])
      c.text(quad, label, [-0.0865, ez + at, -0.004], 0.0055);
    const brake = c.control('cockpit-speedbrake', [0.112, yM + 0.004, ez + 0.19], [0, 0, 0], {
      action: 'speedBrake',
      motion: rot('x', -0.6),
    });
    speedBrakeLever(brake, P);
    const flap = c.control('cockpit-flaps', [-0.112, yM + 0.004, ez + 0.15], [0, 0, 0], {
      action: 'flaps',
      motion: rot('x', -0.7, 0.35),
    });
    flapLever(c, flap, P);
    // Right rail: the stowage pocket forward, the RAT handle in its well aft.
    d.box([0.058, 0.032, 0.31], [-0.185, yM + 0.016, ez + 0.145], m.console);
    d.box([0.042, 0.002, 0.1], [-0.185, yM + 0.0325, ez + 0.235], P.black);
    d.box([0.042, 0.002, 0.12], [-0.185, yM + 0.0325, ez + 0.085], P.black);
    d.add(bar([-0.185, yM + 0.038, ez + 0.04], [-0.185, yM + 0.038, ez + 0.12], 0.0045, 12), P.red);
    d.add(place(roundedBox([0.028, 0.012, 0.014], 0.004), [-0.185, yM + 0.038, ez + 0.125]), P.red);
    c.text(quad, 'RAT', [-0.185, ez + 0.02, -0.0335], 0.006);
    // Parking brake bar along the left edge. Its mount faces aft, so the handle's bound lift
    // (rotation about x) raises the grip end.
    const parkMount = c.face(
      'g650-park-brake-mount',
      [0.192, yM + 0.002, ez + 0.25],
      [0, Math.PI, 0],
    );
    const park = c.control(
      'cockpit-brake',
      [0, 0, 0],
      [0, 0, 0],
      { action: 'brake', motion: rot('x', -0.5) },
      parkMount.root.parent,
    );
    parkBrakeHandle(park, P);
    // Aft row: system switches over the cockpit call panel and satcom handset (left), the trim
    // panel (centre: roll rocker, rudder trim knob, backup pitch rocker), a plain lid (right).
    const aftPlate = (name, x, wide, options) =>
      c.plate(name, {
        at: [x, yM + 0.001, ez - 0.1225],
        rotation: [Math.PI / 2, 0, 0],
        size: [wide, 0.19],
        ...options,
      });
    aftPlate('g650-call', 0.145, 0.134, {
      rows: [
        'b:FLT_CTL b:HYD b:STBY',
        'b:RUD b:YD b:OFF',
        'x:COCKPIT_CALL',
        'b:CABIN b:GND x',
        'k:HF k:PA k:SAT',
      ],
    });
    aftPlate('g650-trim', 0, 0.146, {
      title: 'TRIM',
      rows: ['t:ROLL t:ROLL', 'x K:RUDDER', 't:PITCH t:BACKUP', 'b:ON x'],
    });
    aftPlate('g650-lid', -0.145, 0.134, { rows: ['x'] });
    // Cupholder tray at the aft end: three steel cups in a moulded tray.
    d.add(place(roundedBox([0.43, 0.02, 0.14], 0.01), [0, yM + 0.002, aft + 0.07]), m.console);
    for (const x of [0.13, 0, -0.13]) {
      d.add(
        lathe(
          [
            [0.039, 0],
            [0.046, 0],
            [0.046, 0.003],
            [0.039, 0.003],
          ],
          20,
        ),
        P.alloy,
        [x, yM + 0.011, aft + 0.07],
      );
      d.add(new T.CylinderGeometry(0.039, 0.039, 0.002, 20), P.tread, [x, yM + 0.0125, aft + 0.07]);
    }
    // Outboard consoles, each with its nosewheel tiller and the armrest carrying that pilot's
    // cursor control device at its forward end.
    for (const side of [-1, 1]) {
      const inner = Math.abs(ex) + 0.27,
        consoleTop = ey - 0.66;
      c.sideConsole(side, { inner, top: consoleTop, aft: ez - 0.45, fore: ez + 0.5 });
      d.add(
        place(roundedBox([0.07, 0.035, 0.34], 0.014), [
          side * (inner + 0.04),
          consoleTop + 0.018,
          ez - 0.08,
        ]),
        m.padded,
      );
      cursorControl(d, P, [side * (inner + 0.04), consoleTop + 0.034, ez + 0.05]);
      d.add(
        lathe(
          [
            [0, 0],
            [0.05, 0],
            [0.05, 0.012],
            [0.04, 0.018],
            [0, 0.018],
          ],
          20,
        ),
        P.grip,
        [side * (Math.abs(ex) + 0.4), consoleTop, ez + 0.36],
      );
      // The sill of each console carries that pilot's audio and lighting knobs.
      c.plate(`g650-side-audio-${side}`, {
        at: [side * (inner + 0.05), consoleTop + 0.001, ez + 0.24],
        rotation: [Math.PI / 2, 0, 0],
        size: [0.1, 0.19],
        rows: ['k k', 'k k', 'b b', 'k k'],
      });
    }
    // Overhead: lights, anti-ice and windshield heat across the front, fuel, air and electrical
    // panels behind, the engine fire and APU controls on the centreline.
    const panels = [
      ['EXTERIOR LTS', 'b:NAV b:BCN b:STRB b:LOGO', 'b:TAXI b:LDG_L b:LDG_R b:WING'],
      ['COCKPIT LTS', 'k:FLOOD K:MASTER k:DOME', 'k:PNL k:OVHD k:FLOOR'],
      ['ANTI ICE', 'c:OFF/amber c:OFF/amber c:OFF/amber', 'c:PROBE c:AUTO/blue c:WSHLD'],
      ['HYDRAULIC', 'b:LEFT b:RIGHT', 'b:PTU b:AUX b:RAT'],
      ['ENGINE START', 'b:L K:MODE b:R', 'g:CRANK b:IGN g:CRANK'],
      ['AIR', 'k:COCKPIT k:FWD k:AFT', 'b:L_PACK b:ISLN b:R_PACK'],
      ['ELECTRIC POWER', 'b:L_GEN c:AUTO/blue b:R_GEN', 'b:EXT c:OFF/amber b:EMER'],
      ['APU', 'x b:START b:STOP', 'b:READY b:BLEED g:FIRE'],
      ['FUEL SYSTEM', 'b:L_MAIN b:XFLOW b:R_MAIN', 'b:L_ALT b:INTERTANK b:R_ALT'],
      ['BATTERIES', 'b:LEFT b:RIGHT', 'w:28 w:28'],
      ['FIRE', 'g:L b:TEST g:R', 'b:DISCH1 b:DISCH2'],
      ['PRESSURIZATION', 'K:MODE w:8000 k:MAN', 'b:FLT b:LDG g:DUMP'],
    ];
    const cw = (o.w - 0.04) / 3,
      cl = (o.l - 0.05) / 4;
    for (const [i, [title, ...rows]] of panels.entries())
      c.plate(
        `g650-overhead-${i}`,
        {
          at: [(1 - (i % 3)) * cw, -o.l / 2 + 0.025 + (Math.floor(i / 3) + 0.5) * cl, 0],
          size: [cw - 0.004, cl - 0.004],
          title,
          rows,
          legend: 5,
          density: 0.3,
        },
        o.face,
      );
    // The APU master: a lit pushbutton at the left of its panel.
    const apu = c.control(
      'cockpit-engine-common',
      [cw / 3, -o.l / 2 + 0.025 + 2.62 * cl, -0.004],
      [0, 0, 0],
      { action: 'engine', motion: { property: 'position', axis: 'z', scale: 0.003 } },
      o.face,
    );
    stamp(apu, [0, 0, 0], [0, 0, 0], (t) =>
      switchGeometry(t, { style: 'korry', scale: 1.2, lit: P.lamp, palette: P }),
    );
  },
};

const body = [
  [0.02, 0.05, 0.72, 0.78, 0.5],
  [0.05, 0.08, 0.71, 0.79, 0.5],
  [0.1, 0.13, 0.67, 0.83, 0.5],
  [0.2, 0.2, 0.61, 0.91, 0.5],
  [0.3, 0.25, 0.56, 0.96, 0.5],
  [0.5, 0.34, 0.49, 1.08, 0.5],
  [0.75, 0.45, 0.41, 1.22, 0.5],
  [1, 0.55, 0.35, 1.33, 0.5],
  [1.25, 0.64, 0.28, 1.5, 0.5],
  [1.5, 0.72, 0.23, 1.63, 0.5],
  [1.75, 0.8, 0.19, 1.8, 0.5],
  [2, 0.87, 0.15, 2, 0.5],
  [2.25, 0.94, 0.11, 2.15, 0.5],
  [2.5, 1, 0.08, 2.25, 0.5],
  [3, 1.12, 0.05, 2.41, 0.5],
  [3.5, 1.2, 0.02, 2.53],
  [4, 1.27, 0, 2.6],
  [4.5, 1.31, 0, 2.63],
  [5, 1.33, 0, 2.65],
  [6, 1.35, 0, 2.68],
  [10, 1.35, 0, 2.7],
  [19, 1.35, 0.04, 2.7],
  [20, 1.3, 0.25, 2.72],
  [21, 1.22, 0.55, 2.74],
  [22, 1.1, 0.85, 2.75],
  [23, 0.95, 1.1, 2.74],
  [24, 0.75, 1.4, 2.7],
  [25, 0.5, 1.72, 2.5],
  [25.75, 0.12, 2, 2.2],
];
const wingH = (x) => 0.3 + 0.1 * (x - 1.35);

export const g650 = {
  prefix: 'GLF6',
  length: 30.41,
  width: 2.7,
  bodyHeight: 2.7,
  // Keel set so the fin reaches the 7.82 m height; stands essentially level.
  stance: [0, 12, 1.55],
  midFraction: 0.5,
  bellyAngle: 2.1,
  bellyColor: '#d4d6d2',
  // Inside the flight deck the window posts are dark grey trim (EBACE 2018 photograph).
  windowTrim: '#55595c',
  body,
  deck: g650Deck,
  cockpit: {
    uStart: 1.7,
    uEnd: 3.47,
    centerPost: 2.3,
    low: [
      [1.6, 1.7],
      [1.86, 1.68],
      [2.6, 1.68],
      [3.47, 1.74],
      [3.9, 1.76],
    ],
    top: [
      [1.6, 2.1],
      [2.6, 2.16],
      [3.47, 2.18],
      [3.9, 2.18],
    ],
    arcs: [[1.7, 1.69]],
    posts: [
      [2.4, 2.6],
      [3, 3],
    ],
  },
  // No published eye position. Placed as on the Dash 8 and CJ4: forward in the side pane.
  eye: { u: 2.95, x: 0.44, h: 2, floor: 0.93, bulkhead: 5.45 },
  cabinWidth: 1.5,
  windows: {
    y: 1.68,
    w: 0.66,
    h: 0.43,
    oval: true,
    pitch: 1.3,
    runs: [{ from: 6.42, count: 8 }],
  },
  doors: [
    { u0: 4.4, u1: 5.28, y0: 0.35, y1: 2.42, corner: 0.2, side: 1 },
    { u0: 10.9, u1: 11.75, y0: 1.32, y1: 2.02, corner: 0.16 },
    { u0: 12.2, u1: 13.05, y0: 1.32, y1: 2.02, corner: 0.16 },
  ],
  seams: [1],
  wing: {
    // The winglet springs from this row and is built as its own node.
    tip: 14.2,
    rows: [
      [0.3, wingH(0.3), 8.6, 16.2, 0.36],
      [1.35, wingH(1.35), 9.4, 16.2, 0.34],
      [5.5, wingH(5.5), 12.4, 17, 0.2],
      [14.2, wingH(14.2), 18.7, 20.2, 0.07],
      [14.6, 1.8, 19.2, 20.5, 0.06],
      [14.85, 2.2, 19.9, 20.9, 0.05],
      [15.02, 2.8, 20.7, 21.4, 0.04],
      [15.18, 3.35, 21.4, 21.95, 0.015],
    ],
    surfaces: [
      { kind: 'flap', name: 'inner', from: 1.5, to: 5.4, chord: 0.27 },
      { kind: 'flap', name: 'outer', from: 5.6, to: 10.5, chord: 0.28 },
      { kind: 'aileron', from: 10.7, to: 13.6, chord: 0.24 },
    ],
  },
  fin: {
    rows: [
      [2.4, 20.4, 25.6, 0.22],
      [2.75, 21, 25.85, 0.2],
      [3.11, 21.7, 26, 0.17],
      [4.18, 22.95, 26.4, 0.13],
      [5.1, 23.65, 26.75, 0.11],
      [6, 24.1, 27.2, 0.1],
      [6.26, 24.4, 27.3, 0.06],
    ],
    rudder: { from: 3.1, to: 5.85, chord: 0.33 },
    caps: [
      {
        name: 'fin-top-fairing',
        rows: [
          [23.9, 0.02, 6.1, 6.15],
          [24.6, 0.2, 5.98, 6.3],
          [26, 0.26, 5.98, 6.32],
          [27.6, 0.16, 6.02, 6.22],
          [28.6, 0.02, 6.1, 6.12],
        ],
      },
    ],
  },
  tailplane: {
    rows: [
      [0.2, 6.05, 24.35, 28, 0.16],
      [0.8, 6.08, 25.1, 28.1, 0.14],
      [5.4, 6.22, 29.5, 30.25, 0.05],
      [5.7, 6.25, 29.95, 30.41, 0.02],
    ],
    elevator: { from: 0.7, to: 5.3, chord: 0.33 },
  },
  fairings: [
    {
      name: 'belly-fairing',
      rows: [
        [9, 0.9, 0.1, 0.9],
        [10.5, 1.35, -0.35, 1.1],
        [12.5, 1.55, -0.6, 1.2],
        [14, 1.55, -0.63, 1.2],
        [15.5, 1.45, -0.55, 1.15],
        [17, 1.1, -0.25, 1],
        [18.5, 0.45, 0.25, 0.8],
      ],
    },
  ],
  engine: {
    kind: 'turbofan',
    x: 2.55,
    u: 18.25,
    h: 2.28,
    lip: [
      [0.3, 0.62, 0.62, 0.62],
      [0.08, 0.63, 0.63, 0.63],
      [0, 0.68, 0.68, 0.68],
      [0.06, 0.74, 0.74, 0.74],
      [0.2, 0.8, 0.8, 0.8],
    ],
    cowl: [
      [0.2, 0.8, 0.8, 0.8],
      [0.7, 0.86, 0.86, 0.86],
      [1.4, 0.86, 0.86, 0.86],
      [2.2, 0.78, 0.78, 0.78],
      [3, 0.6, 0.6, 0.6],
      [3.6, 0.45, 0.45, 0.45],
    ],
    duct: [
      [0.3, 0.62, 0.62, 0.62],
      [0.6, 0.62, 0.62, 0.62],
    ],
    fanAt: 0.55,
    fanRadius: 0.61,
    spinner: [0.18, 0.4],
    core: [
      [3.2, 0.4, 0],
      [3.75, 0.36, 0],
    ],
    plug: [
      [3.7, 0.2, 0],
      [4, 0.03, 0],
    ],
    pylonMaterial: 'paint',
    // The stub wing runs 0.15 m into the body side, which is about 1 m out at its height. It
    // used to stop 1.25 m out, a quarter of a metre clear of the skin.
    pylon: [
      [19.4, 0.02, 2.25, 2.3, -0.85],
      [19.9, 0.82, 2.06, 2.46, -0.85],
      [21, 0.85, 2.06, 2.46, -0.85],
      [21.6, 0.8, 2.1, 2.4, -0.85],
      [22.3, 0.02, 2.25, 2.3, -0.85],
    ],
  },
  gear: {
    // Stations read from the photograph; Gulfstream's figures were not found.
    // Pivots, rake and fold angles are set so the stowed legs and wheels lie inside the skin,
    // fairings and wing (checked against these tables); the fold doors are not modelled.
    nose: {
      u: 2.28,
      r: 0.3,
      w: 0.17,
      spread: 0.36,
      top: 1.7,
      strut: 0.07,
      hinge: -0.2,
      retract: 1.85,
    },
    main: {
      u: 15.2,
      x: 2.2,
      pivotX: 2.1,
      r: 0.5,
      w: 0.3,
      spread: 0.62,
      top: 1.95,
      hinge: 0.6,
      retract: 1.55,
      strut: 0.1,
    },
  },
};
export const g650Frame = () => transportFrame(g650);
export const buildG650 = (s) => buildTransport(s, g650);
