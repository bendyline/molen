/** Kilograms in a US gallon of avgas and of jet fuel, and pounds in a kilogram, for fuel gauges. */
export const AVGAS_KG = 2.72;
export const JET_FUEL_KG = 3.04;
export const POUNDS = 2.20462;
/**
 * The simulation's fuel for a gauge: adds `<prefix>.<name>` to `derived` for each reading, the
 * fuel on board times `perKg`, and returns the sources to merge into the interior's. Fuel is
 * simulated, so a quantity gauge reads this and never a fixed amount; no reading yet means full
 * tanks.
 */
export function fuelSignals(prefix, derived, readings) {
  const kg = `${prefix}.fuelKg`,
    capacity = `${prefix}.fuelCapacity`,
    onBoard = `${prefix}.fuelOnBoard`;
  derived[onBoard] = { op: 'coalesce', args: [kg, capacity] };
  for (const [name, perKg] of Object.entries(readings))
    derived[`${prefix}.${name}`] = { op: 'multiply', args: [onBoard, perKg] };
  return {
    [kg]: { component: 'aircraftState', path: ['fuel'] },
    [capacity]: { component: 'aircraft', path: ['spec', 'fuel', 'capacity'] },
  };
}

/** Small, adaptable cockpit instruments. Frames face local -Z; rotate the parent to mount.
 * Wiring uses the public client helpers; no photo texture or independent display clock.
 *
 * Round instruments are a printed face (`gauge-faces.mjs` art in the cockpit's one gauge picture,
 * see `gauge-atlas.mjs`), a turned bezel and shaped needles. `at` is the middle of the face, a
 * few millimetres in front of the panel, so no hole in the panel is needed. The attitude ball is a
 * real globe, flattened front to back, that turns behind a bank-scale ring: it needs no mask and
 * cannot show past its bezel at any attitude.
 */
import {
  altimeterInstrument,
  annunciatorInstrument,
  attitudeInstrument,
  dialInstrument,
  modelSignalDisplacement,
  numericInstrument,
} from '../../../client/dist/instruments.mjs';
import { faceDisc, facePlate, printed, swatched, swatchedParts } from './gauge-atlas.mjs';
import {
  altimeterArt,
  attitudeBallArt,
  bankRingArt,
  bezelGeometry,
  blankArt,
  cdiArt,
  clockArt,
  compassArt,
  dialArt,
  flangeGeometry,
  GAUGE_STYLES,
  needleParts,
  turnArt,
} from './gauge-faces.mjs';
import { detailKit, group, mat, sheet, T } from './mesh-kit.mjs';

export function instrumentGeometry(parent, prefix, { style = 'modern', flange = false } = {}) {
  const bindings = [],
    derived = {};
  const ink = mat(`${prefix}-instrument-ink`, '#ecf1db', {
    emissive: '#63716a',
    emissiveIntensity: 0.35,
  });
  const black = mat(`${prefix}-instrument-black`, '#101719');
  const sky = mat(`${prefix}-instrument-sky`, '#397aaf', {
    emissive: '#183650',
    emissiveIntensity: 0.5,
  });
  const earth = mat(`${prefix}-instrument-earth`, '#94683c');
  const amber = mat(`${prefix}-instrument-amber`, '#efbe45');
  const red = mat(`${prefix}-instrument-red`, '#dd4236');
  const name = (label) => `${prefix}-${label}`;
  function available(label, source, node) {
    const safe = `${prefix}.${label}.availableValue`,
      valid = `${prefix}.${label}.available`;
    derived[safe] = { op: 'coalesce', args: [source, -1e20] };
    derived[valid] = { op: 'greater', args: [safe, -1e20] };
    bindings.push(annunciatorInstrument(node, valid));
    return valid;
  }
  function readout(
    label,
    at,
    source,
    count,
    height,
    material = ink,
    signed = false,
    roundNearest = false,
  ) {
    const frame = group(parent, name(label), at),
      names = [],
      w = height * 0.46,
      step = height * 0.66;
    const segments = [
      [0, 0.5, false],
      [0.5, 0.25, true],
      [0.5, -0.25, true],
      [0, -0.5, false],
      [-0.5, -0.25, true],
      [-0.5, 0.25, true],
      [0, 0, false],
    ];
    for (let i = 0; i < count; i++) {
      const digit = [];
      segments.forEach(([x, y, vertical], j) => {
        const g = group(frame, name(`${label}-${i}-${j}`), [
          ((count - 1) * step) / 2 - i * step - x * w,
          y * height,
          0,
        ]);
        const d = detailKit(g, g.name);
        d.box(
          vertical ? [height * 0.075, height * 0.37, 0.0008] : [w * 0.8, height * 0.075, 0.0008],
          [0, 0, 0],
          material,
        );
        d.finish();
        digit.push(g.name);
      });
      names.push(digit);
    }
    let reading = source;
    if (signed) {
      reading = `${prefix}.${label}.magnitude`;
      const negative = `${prefix}.${label}.negative`;
      derived[reading] = { op: 'abs', args: [source] };
      derived[negative] = { op: 'less', args: [source, 0] };
      const sign = group(frame, name(`${label}-minus`), [((count + 0.1) * step) / 2, 0, 0]),
        d = detailKit(sign, sign.name);
      d.box([w * 0.8, height * 0.075, 0.0008], [0, 0, 0], material);
      d.finish();
      bindings.push(annunciatorInstrument(sign.name, negative));
    }
    if (roundNearest) {
      const rounded = `${prefix}.${label}.rounded`;
      derived[rounded] = { op: 'add', args: [reading, 0.5] };
      reading = rounded;
    }
    const wired = numericInstrument({
      source: reading,
      digits: names,
      prefix: `${prefix}.${label}`,
    });
    bindings.push(...wired.bindings);
    Object.assign(derived, wired.derived);
    return frame;
  }
  /** A shaped needle on its own turning node, wired to `source` along `calibration`. */
  function pointer(label, at, radius, source, calibration, options = {}) {
    const { material, kind, needleStyle, ...wiring } = options;
    const frame = group(parent, name(label), at);
    frame.add(
      swatchedParts(
        needleParts(radius, {
          kind,
          style: needleStyle ?? style,
          colour: material === undefined ? undefined : colourOf(material),
        }),
        { moving: true },
      ),
    );
    const binding = dialInstrument({ node: frame.name, source, calibration, ...wiring });
    bindings.push(binding);
    available(label, source, frame.name);
    return binding;
  }
  const colourOf = (value) =>
    typeof value === 'string' ? value : `#${value.color.getHexString()}`;
  /** The still parts every round instrument shares: its printed face, bezel and any flange. */
  function face(label, at, radius, art, { square = flange, bezel = {}, faceStyle = style } = {}) {
    const s = GAUGE_STYLES[faceStyle],
      frame = group(parent, name(label), at);
    frame.add(printed(faceDisc(radius, -0.0018), art, radius * 2));
    frame.add(swatched(bezelGeometry(radius, bezel), s.bezel));
    if (square) {
      const half = radius * 1.12;
      frame.add(swatched(flangeGeometry(half, 0.0004), s.bezel));
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          frame.add(
            swatched(
              new T.CylinderGeometry(radius * 0.07, radius * 0.075, 0.0014, 8)
                .rotateX(-Math.PI / 2)
                .translate(x * half * 0.86, y * half * 0.86, -0.0002),
              '#6d7478',
            ),
          );
    }
    return frame;
  }
  /**
   * A dial with one needle. `calibration` is [reading, angle] pairs (clockwise from the top),
   * `ticks` the numbered readings; options: `minorStep` (small ticks between), `tickLabels`,
   * `bands` ([from, to, colour]), `marks` ([reading, colour] limits), `numeralHeight` and
   * `numeralRadius` (shares of the radius), `material` (needle colour), `kind` (needle shape).
   * `reads` ([signal, reading] pairs) is for a quantity the simulation does not carry: `source`
   * is then a signal it does, and the needle shows what this instrument typically reads there
   * (oil pressure against engine speed), so it falls to rest with the engine.
   */
  function dial(label, at, radius, source, calibration, ticks, caption, options = {}) {
    const {
      minorStep,
      tickLabels,
      bands,
      marks,
      numeralRadius,
      numeralHeight,
      captionAt,
      square,
      bezel,
      reads,
      ...rest
    } = options;
    const scale = dialInstrument({ node: name(label), source, calibration }),
      angle = (value) => modelSignalDisplacement(scale, value);
    const binding = pointer(
      label,
      [at[0], at[1], at[2] - 0.0045],
      radius * 0.84,
      source,
      reads ? reads.map(([signal, value]) => [signal, angle(value)]) : calibration,
      rest,
    );
    const first = calibration[0][0],
      last = calibration.at(-1)[0];
    // Small ticks: as asked, or four or five between numerals, as nearly every real scale has.
    let step = minorStep;
    if (step === undefined && ticks.length > 1) {
      const gap = Math.min(...ticks.slice(1).map((v, i) => Math.abs(v - ticks[i])));
      const spread = Math.abs(angle(ticks[1]) - angle(ticks[0]));
      step = gap / (spread > 0.6 ? 10 : spread > 0.3 ? 5 : 2);
    }
    const minor = [];
    if (step > 0)
      for (let i = 0; i <= Math.round((last - first) / step) && i < 200; i++)
        minor.push(first + i * step);
    const frame = face(
      `${label}-face`,
      at,
      radius,
      dialArt({
        angle,
        major: ticks,
        minor,
        labels: tickLabels,
        bands: (bands ?? []).map(([lo, hi, colour, ring]) => [
          lo,
          hi,
          colourOf(colour),
          ring === undefined ? undefined : Math.min(0.92, ring),
        ]),
        marks: (marks ?? []).map(([value, colour]) => [value, colourOf(colour)]),
        caption,
        style,
        numeralHeight: numeralHeight === undefined ? undefined : numeralHeight * 1.1,
        numeralRadius,
        captionAt,
      }),
      { square, bezel },
    );
    return { frame, binding };
  }
  /**
   * Two or more needles on one scale: `needles` are { label, source, reads?, kind?, material? }.
   */
  function twin(label, at, radius, needles, calibration, ticks, caption, options = {}) {
    const [first, ...others] = needles,
      scale = dialInstrument({ node: name(label), source: first.source, calibration });
    const result = dial(
      `${label}-${first.label}`,
      at,
      radius,
      first.source,
      calibration,
      ticks,
      caption,
      {
        ...options,
        reads: first.reads,
        kind: first.kind,
        material: first.material,
      },
    );
    others.forEach((needle, i) => {
      pointer(
        `${label}-${needle.label}`,
        [at[0], at[1], at[2] - 0.0058 - i * 0.0013],
        radius * 0.84,
        needle.source,
        needle.reads
          ? needle.reads.map(([signal, value]) => [signal, modelSignalDisplacement(scale, value)])
          : calibration,
        { kind: needle.kind, material: needle.material },
      );
    });
    return result;
  }
  function altimeter(label, at, radius, source, { caption, window } = {}) {
    const frame = face(label, at, radius, altimeterArt({ style, caption, window }));
    const nodes = [];
    [
      [0.86, 'outer'],
      [0.52, 'broad'],
      [0.84, 'lance'],
    ].forEach(([length, kind], i) => {
      // Smallest hand on top, as built: ten-thousands under thousands under hundreds.
      const hand = 2 - i;
      const g = group(frame, name(`${label}-${hand}`), [0, 0, -0.0042 - i * 0.0013]);
      g.add(swatchedParts(needleParts(radius * length, { kind, style }), { moving: true }));
      nodes[hand] = g.name;
      available(`${label}-${hand}`, source, g.name);
    });
    bindings.push(
      ...altimeterInstrument({
        source,
        hundreds: nodes[0],
        thousands: nodes[1],
        tenThousands: nodes[2],
        direction: 1,
        responseSeconds: 0.15,
      }),
    );
    return frame;
  }
  /** A turning compass card under a fixed index and aircraft: a directional gyro or an HSI. */
  function directional(label, at, radius, source, { cdi = false } = {}) {
    const s = GAUGE_STYLES[style];
    const frame = face(label, at, radius, compassArt({ style, step: 90 }));
    const card = group(frame, name(`${label}-card`), [0, 0, -0.0028]);
    card.add(
      printed(faceDisc(radius * 0.93, 0), compassArt({ style }), radius * 1.86, { moving: true }),
    );
    const mark = (points, z, colour) => {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x * radius, y * radius)));
      frame.add(swatched(new T.ShapeGeometry(shape).rotateY(Math.PI).translate(0, 0, z), colour));
    };
    mark(
      [
        [-0.05, 1],
        [0.05, 1],
        [0, 0.84],
      ],
      -0.0046,
      s.accent,
    );
    // The fixed aircraft seen from above.
    mark(
      [
        [-0.025, -0.24],
        [-0.1, -0.24],
        [-0.1, -0.19],
        [-0.025, -0.16],
        [-0.025, 0.02],
        [-0.24, -0.02],
        [-0.24, 0.05],
        [-0.025, 0.12],
        [0, 0.28],
        [0.025, 0.12],
        [0.24, 0.05],
        [0.24, -0.02],
        [0.025, 0.02],
        [0.025, -0.16],
        [0.1, -0.19],
        [0.1, -0.24],
        [0.025, -0.24],
      ],
      -0.005,
      cdi ? s.ink : s.accent,
    );
    if (cdi) {
      for (const [from, to] of [
        [0.34, 0.6],
        [-0.6, -0.34],
      ])
        mark(
          [
            [-0.022, from],
            [0.022, from],
            [0.022, to],
            [-0.022, to],
          ],
          -0.0046,
          '#ffd23c',
        );
      mark(
        [
          [-0.09, 0.52],
          [0.09, 0.52],
          [0, 0.66],
        ],
        -0.0046,
        '#ffd23c',
      );
      mark(
        [
          [-0.018, -0.32],
          [0.018, -0.32],
          [0.018, -0.26],
          [-0.018, -0.26],
        ],
        -0.0046,
        '#ffd23c',
      );
    }
    bindings.push({
      node: card.name,
      source,
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: 2 * Math.PI,
      responseSeconds: 0.15,
    });
    available(label, source, card.name);
    return frame;
  }
  /**
   * Turn-and-slip. `turn` and `slip` are signals (rad/s, and lateral ball position -1..1 or
   * radians of sideslip); `coordinator` picks the aircraft-shaped needle over the older bat.
   */
  function turnAndSlip(label, at, radius, { turn = 'yawRate', slip, coordinator = true } = {}) {
    const frame = face(label, at, radius, turnArt({ style, coordinator }));
    const hand = group(frame, name(`${label}-turn`), [0, 0, -0.0045]);
    hand.add(
      swatchedParts(
        needleParts(radius * (coordinator ? 0.7 : 0.6), {
          kind: coordinator ? 'plane' : 'broad',
          style,
        }),
        { moving: true },
      ),
    );
    // A standard-rate turn (3 degrees a second) puts the needle on its mark.
    bindings.push({
      node: hand.name,
      source: turn,
      property: 'rotation',
      axis: 'z',
      scale: 0.36 / ((3 * Math.PI) / 180),
      min: -0.9,
      max: 0.9,
      responseSeconds: 0.25,
    });
    available(`${label}-turn`, turn, hand.name);
    const ball = group(frame, name(`${label}-ball`), [0, -0.42 * radius, -0.0032]);
    ball.add(
      swatched(new T.SphereGeometry(radius * 0.085, 12, 8).scale(1, 1, 0.4), '#15181a', {
        moving: slip !== undefined,
      }),
    );
    if (slip !== undefined)
      bindings.push({
        node: ball.name,
        source: slip,
        property: 'position',
        axis: 'x',
        scale: radius * 1.6,
        min: -radius * 0.3,
        max: radius * 0.3,
        responseSeconds: 0.3,
      });
    return frame;
  }
  /** Course-deviation indicator with its needles centred: a still navigation instrument. */
  function navigation(label, at, radius, caption = 'VOR') {
    const frame = face(label, at, radius, cdiArt({ style, caption }));
    const s = GAUGE_STYLES[style];
    for (const turn of [0, Math.PI / 2])
      frame.add(
        swatched(
          new T.BoxGeometry(radius * 0.03, radius * 0.9, 0.0006)
            .rotateZ(turn)
            .translate(0, 0, -0.0034),
          s.needle,
        ),
      );
    return frame;
  }
  /** An eight-day clock stopped at `hours`: the engine has no wall clock to read. */
  function clock(label, at, radius, hours = 10.15) {
    const frame = face(label, at, radius, clockArt({ style }));
    for (const [length, kind, turns, z] of [
      [0.48, 'broad', hours / 12, -0.0036],
      [0.74, 'lance', hours % 1, -0.0048],
    ]) {
      const hand = swatchedParts(needleParts(radius * length, { kind, style }));
      hand.rotation.z = turns * 2 * Math.PI;
      hand.position.z = z;
      frame.add(hand);
    }
    return frame;
  }
  /** A round instrument that shows nothing: powered down, or a blanking plate. */
  const blank = (label, at, radius, caption = '') =>
    face(label, at, radius, blankArt({ style, caption }));
  /** A printed plate (placard, radio face, switch legend panel) of `art` in the -1..1 box. */
  function plate(label, at, width, height, art) {
    const frame = group(parent, name(label), at);
    frame.add(printed(facePlate(width, height), art, [width, height]));
    return frame;
  }
  /**
   * An attitude indicator that needs no hole in the panel: a flattened globe turning in pitch
   * and roll behind the bank-scale ring, with a fixed aircraft in front.
   */
  function attitude(
    label,
    at,
    radius,
    { roll = 'roll', pitch = 'pitch', sky, ground, bar, square } = {},
  ) {
    const s = GAUGE_STYLES[style];
    const frame = group(parent, name(label), at);
    const RING = 0.8, // the window's share of the instrument's radius
      ball = radius * 0.96,
      flat = 0.12;
    const edge = flat * ball * Math.sqrt(1 - ((RING * radius) / ball) ** 2);
    // Behind the ring at the window's rim, so the ring always covers the globe's outline.
    const squash = group(frame, name(`${label}-case`), [0, 0, edge - 0.0016]);
    squash.scale.set(1, 1, flat);
    const bank = group(squash, name(`${label}-bank`)),
      globe = group(bank, name(`${label}-pitch`));
    const sphere = new T.SphereGeometry(ball, 28, 18);
    const p = sphere.getAttribute('position'),
      uv = sphere.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      // Longitude from the pilot's side, mirrored on the far half, so a loop shows the same ball.
      const latitude = Math.asin(Math.max(-1, Math.min(1, p.getY(i) / ball)));
      let longitude = Math.atan2(-p.getX(i), -p.getZ(i));
      if (longitude > Math.PI / 2) longitude = Math.PI - longitude;
      if (longitude < -Math.PI / 2) longitude = -Math.PI - longitude;
      uv.setXY(i, 0.5 + longitude / Math.PI, 0.5 - latitude / Math.PI);
    }
    globe.add(
      printed(sphere, attitudeBallArt({ style, sky, ground }), ball * 2.6, { moving: true }),
    );
    frame.add(
      printed(faceDisc(radius, -0.0022, { inner: RING }), bankRingArt({ style }), radius * 2),
    );
    frame.add(swatched(bezelGeometry(radius), s.bezel));
    if (square ?? flange) frame.add(swatched(flangeGeometry(radius * 1.12, 0.0004), s.bezel));
    // The bank pointer turns with the globe, in front of the ring.
    const pointerZ = -flat * ball - 0.0006 + edge - 0.0016;
    const front = Math.min(-0.0034, pointerZ);
    const mark = (points, z, colour) =>
      frame.add(
        swatched(
          new T.ShapeGeometry(
            new T.Shape(points.map(([x, y]) => new T.Vector2(x * radius, y * radius))),
          )
            .rotateY(Math.PI)
            .translate(0, 0, z),
          colour,
        ),
      );
    const symbol = bar ?? s.accent;
    mark(
      [
        [-0.05, 0.66],
        [0.05, 0.66],
        [0, 0.79],
      ],
      front,
      symbol,
    );
    for (const side of [-1, 1])
      mark(
        [
          [side * 0.16, -0.022],
          [side * 0.52, -0.022],
          [side * 0.52, 0.022],
          [side * 0.16, 0.022],
          [side * 0.16, -0.022],
          [side * 0.16, -0.09],
          [side * 0.12, -0.09],
          [side * 0.12, 0.022],
          [side * 0.16, 0.022],
        ],
        front,
        symbol,
      );
    mark(
      [
        [-0.03, -0.03],
        [0.03, -0.03],
        [0.03, 0.03],
        [-0.03, 0.03],
      ],
      front,
      symbol,
    );
    bindings.push(
      {
        node: bank.name,
        source: roll,
        property: 'rotation',
        axis: 'z',
        scale: -1,
        period: 2 * Math.PI,
        responseSeconds: 0.08,
      },
      {
        node: globe.name,
        source: pitch,
        property: 'rotation',
        axis: 'x',
        scale: -1,
        period: 2 * Math.PI,
        responseSeconds: 0.08,
      },
    );
    available(`${label}-bank`, roll, bank.name);
    available(`${label}-pitch`, pitch, globe.name);
    return frame;
  }
  /** Period directional gyro/compass card; the curved drum rotates behind a fixed window. */
  function headingDrum(label, at, radius, source) {
    const frame = group(parent, name(label), at),
      d = detailKit(frame, name(`${label}-fixed`)),
      r = radius * 0.9,
      drum = group(frame, name(`${label}-drum`), [0, 0, r + 0.002]),
      dd = detailKit(drum, drum.name);
    dd.add(new T.CylinderGeometry(r, r, radius * 0.6, 72), black);
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180,
        x = -Math.sin(a) * (r + 0.0005),
        z = -Math.cos(a) * (r + 0.0005);
      dd.rod([x, radius * 0.2, z], [x, radius * (deg % 10 ? 0.14 : 0.07), z], 0.00045, ink);
      if (deg % 30 === 0)
        dd.text(
          deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
          [x, -radius * 0.08, z],
          radius * 0.22,
          Math.PI + a,
          ink,
          'dial',
        );
    }
    dd.finish();
    const circle = Array.from({ length: 48 }, (_, i) => [
      Math.cos((i * Math.PI) / 24) * radius,
      Math.sin((i * Math.PI) / 24) * radius,
      -0.002,
    ]);
    const hole = [
      [-0.75, -0.27],
      [0.75, -0.27],
      [0.75, 0.27],
      [-0.75, 0.27],
    ].map(([x, y]) => [x * radius, y * radius, -0.002]);
    sheet(d, circle, black, [0, 0, -1], [hole]);
    // The case round the drum: open at the face, capped behind. Without it a compass standing
    // clear of a panel (the Bonanza's on the glareshield) showed its card band past the face.
    // Two-sided: through the window the case's inside shows beside the card.
    const caseDepth = 2 * r + 0.006,
      caseMat = mat(`${prefix}-instrument-case`, '#101719', { side: T.DoubleSide });
    d.add(
      new T.CylinderGeometry(radius, radius, caseDepth, 32, 1, true).rotateX(Math.PI / 2),
      caseMat,
      [0, 0, caseDepth / 2 - 0.001],
    );
    d.add(new T.CircleGeometry(radius, 32), caseMat, [0, 0, caseDepth - 0.001]);
    d.ring(radius * 0.97, radius * 0.045, [0, 0, -0.004], d.metal);
    d.rod([0, radius * 0.27, -0.004], [0, radius * 0.1, -0.004], 0.0007, amber);
    d.text('TRUE', [0, -radius * 0.52, -0.004], radius * 0.14, Math.PI, ink, 'dial');
    d.finish();
    bindings.push({
      node: drum.name,
      source,
      property: 'rotation',
      axis: 'y',
      scale: -1,
      period: 2 * Math.PI,
      responseSeconds: 0.15,
    });
    available(label, source, drum.name);
    return frame;
  }
  /** Caller supplies a true panel aperture; this mask covers the moving card at every angle. */
  function horizon(
    label,
    at,
    width,
    height,
    { round = false, roll = 'roll', pitch = 'pitch', blankBackdrop = false, ...art } = {},
  ) {
    // Round instruments turn a globe. Callers place `at` behind the panel, whose hole framed the
    // old sliding card; the globe's own bezel stands in front of the panel instead.
    if (round)
      return attitude(label, [at[0], at[1], at[2] - 0.0135], Math.max(width, height) / 2, {
        roll,
        pitch,
        ...art,
      });
    const frame = group(parent, name(label), at),
      d = detailKit(frame, name(`${label}-fixed`));
    const bank = group(frame, name(`${label}-bank`)),
      card = group(bank, name(`${label}-pitch`)),
      cd = detailKit(card, name(`${label}-card`));
    const radius = Math.hypot(width, height) * 0.8,
      scale = height * 1.05;
    if (blankBackdrop)
      d.add(new T.CircleGeometry(radius, 48).rotateY(Math.PI), black, [0, 0, 0.004]);
    cd.add(new T.CircleGeometry(radius, 48, 0, Math.PI).rotateY(Math.PI), sky);
    cd.add(new T.CircleGeometry(radius, 48, Math.PI, Math.PI).rotateY(Math.PI), earth);
    cd.rod([-radius, 0, -0.001], [radius, 0, -0.001], 0.0007, ink);
    for (const deg of [-20, -10, -5, 5, 10, 20]) {
      const y = ((deg * Math.PI) / 180) * scale,
        length = width * (Math.abs(deg) % 10 ? 0.12 : 0.25);
      cd.rod([-length / 2, y, -0.001], [length / 2, y, -0.001], 0.0006, ink);
      if (Math.abs(deg) % 10 === 0)
        cd.text(
          String(Math.abs(deg)),
          [length * 0.8, y, -0.001],
          height * 0.065,
          Math.PI,
          ink,
          'dial',
        );
    }
    cd.finish();
    const z = -0.003,
      hole = round
        ? Array.from({ length: 48 }, (_, i) => [
            (Math.cos((i * Math.PI) / 24) * width) / 2,
            (Math.sin((i * Math.PI) / 24) * height) / 2,
            z,
          ])
        : [
            [-width / 2, -height / 2, z],
            [width / 2, -height / 2, z],
            [width / 2, height / 2, z],
            [-width / 2, height / 2, z],
          ];
    const extent = radius + height * 0.4;
    sheet(
      d,
      [
        [-extent, -extent, z],
        [extent, -extent, z],
        [extent, extent, z],
        [-extent, extent, z],
      ],
      black,
      [0, 0, -1],
      [hole],
    );
    for (const side of [-1, 1])
      d.rod([side * width * 0.08, 0, -0.006], [side * width * 0.31, 0, -0.006], 0.001, amber);
    d.rod([-width * 0.08, 0, -0.006], [0, -height * 0.045, -0.006], 0.001, amber);
    d.rod([0, -height * 0.045, -0.006], [width * 0.08, 0, -0.006], 0.001, amber);
    d.finish();
    bindings.push(
      ...attitudeInstrument({
        bankNode: bank.name,
        pitchNode: card.name,
        pitchSource: pitch,
        rollSource: roll,
        pitchScale: -scale,
        pitchLimit: height * 0.3,
        bankDirection: -1,
        responseSeconds: 0.08,
      }),
    );
    available(`${label}-bank`, roll, bank.name);
    available(`${label}-pitch`, pitch, card.name);
    return frame;
  }
  return {
    bindings,
    derived,
    ink,
    black,
    sky,
    earth,
    amber,
    red,
    readout,
    pointer,
    dial,
    twin,
    altimeter,
    directional,
    turnAndSlip,
    navigation,
    clock,
    blank,
    plate,
    attitude,
    headingDrum,
    horizon,
    available,
  };
}
