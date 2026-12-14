/** Original vector-like glass-cockpit symbology. Layout is supplied by each aircraft.
 * These diagrammatic displays do not simulate certified avionics or use vendor imagery.
 *
 * The 'attitude' page is a live primary flight display, driven by the client's built-in aircraft
 * telemetry (airspeed, altitude, altitudeAGL, heading, pitch, roll), so it needs no sources:
 *   - a sky and ground card that banks with roll and slides with pitch behind a mask cut to the
 *     attitude window, with its pitch ladder, a fixed bank scale, sky pointer and aircraft symbol;
 *   - speed (knots) and altitude (geometric feet, as the G1000 panels show it) tapes whose ticks
 *     scroll past boxed readouts;
 *   - a heading readout over the window and a compass rose turning with true heading below it;
 *   - a radar-altitude box over the ground, shown below 2,500 ft as radio altimeters are.
 * It needs `live`: `parent` (the group `d` builds in; the moving parts become its children),
 * `name` (a node prefix unique in the model) and the interior's `bindings` and `derived`, which
 * the caller returns with its interior. Optional: `bezel` (see flightDisplay) and `font`, the
 * cockpit font the digits print in: 'modern', the display role of every cockpit using this page
 * (content/entities/fonts/cockpit-profiles.json). The shared conversions are named `glass.*` and
 * are the same for every display, so several displays in one cockpit evaluate them once.
 *
 * Digits are one printed glyph node per value, shown by a visibility key: one draw call per lit
 * digit, where a seven-segment digit costs up to seven. Equal glyphs share one geometry, so the
 * GLB stores each mesh once. The keys have numericInstrument's shape ([-1, 0] then 0–9), which is
 * how aircraft-instruments.ts finds the speed and altitude readouts.
 *
 * Gotcha: no binding can clip, so the moving card must never reach past what hides it. The card
 * is a stadium just wide enough to cover the window at any bank, sliding at most `travel`, and
 * every point it can reach stays inside the bezel, whose face is brought forward to the mask
 * plane. A window too big for its bezel (wide screens) shrinks instead of showing colour there.
 */
import { cockpitText } from './cockpit-lettering.mjs';
import { detailKit, group, mat, sheet, T } from './mesh-kit.mjs';

const KNOTS = 3600 / 1852,
  FOOT = 0.3048,
  DEG = Math.PI / 180;
// Depths toward the crew from the display plane, back to front: the card and what rides on it,
// the tape backings and their scrolling ticks, then the mask. Fixed symbology stands in front.
const CARD = 0.0124,
  CARD_INK = 0.0127,
  CARD_TEXT = 0.013,
  POINTER = 0.0135,
  BACKING = 0.0139,
  TICKS = 0.0142,
  MASK = 0.0146,
  FRONT = 0.0155,
  PRINT = 0.0178,
  // Readout digit pitch, in digit heights.
  CELL = 0.85;
// Printed digit glyphs by base material, then `height/value`: one geometry per size and value.
const glyphs = new WeakMap();

export function glassDisplay(d, x, y, z, w, h, kind, live) {
  const black = mat('avionics-black', '#142025'),
    blue = mat('avionics-sky', '#3486ad'),
    earth = mat('avionics-earth', '#827147'),
    green = mat('avionics-terrain', '#507254'),
    river = mat('avionics-water', '#2a6c93'),
    pink = mat('avionics-route', '#bd629b');
  d.box([w + 0.045, h + 0.055, 0.027], [x, y, z + 0.008], d.dark);
  d.box([w, h, 0.006], [x, y, z - 0.009], black);
  const zz = z - 0.016,
    p = (u, v, layer = 0.008) => [x - u * w, y + v * h, zz - layer],
    rect = (u, v, a, b, m, layer = 0.006) => d.box([a * w, b * h, 0.002], p(u, v, layer), m);
  if (kind === 'attitude') {
    if (!live?.parent || !live.name || !live.bindings || !live.derived)
      throw Error('A live attitude display needs { parent, name, bindings, derived }');
    flightDisplay(d, x, y, z, w, h, live, { black, blue, earth });
    // The fixed bars down the right edge, as drawn before.
    rect(0.46, 0.0, 0.045, 0.62, black, 0.003);
    for (let i = 0; i < 4; i++) rect(0.46, 0.22 - i * 0.12, 0.026, 0.08, d.green);
    return;
  }
  rect(0.05, 0, 0.86, 0.92, green, 0);
  for (const points of [
    [
      [-0.29, -0.45],
      [-0.18, -0.1],
      [-0.03, 0.06],
      [0.07, 0.45],
    ],
    [
      [0.07, -0.45],
      [0.22, -0.2],
      [0.33, 0.04],
      [0.48, 0.2],
    ],
  ])
    d.path(
      points.map((q) => p(...q)),
      0.0024,
      river,
    );
  for (const points of [
    [
      [-0.35, -0.18],
      [0.12, 0.12],
      [0.48, 0.24],
    ],
    [
      [-0.2, 0.45],
      [0.0, 0.12],
      [0.29, -0.45],
    ],
  ])
    d.path(
      points.map((q) => p(...q)),
      0.0012,
      d.ivory,
    );
  for (const points of [
    [
      [-0.2, -0.4],
      [0.05, 0.02],
      [0.32, 0.36],
    ],
  ])
    d.path(
      points.map((q) => p(...q)),
      0.0018,
      pink,
    );
  rect(-0.425, 0, 0.13, 0.92, black, 0.003);
  for (let i = 0; i < 4; i++) {
    rect(-0.425, 0.31 - i * 0.21, 0.032, 0.15, d.green);
    d.text(String(80 - i * 8), p(-0.425, 0.22 - i * 0.21), h * 0.045, Math.PI, d.ivory, 'display');
  }
  d.rod(p(-0.02, -0.02), p(0.08, 0.0), 0.0016, d.ivory);
  d.rod(p(0.03, -0.06), p(0.03, 0.07), 0.0016, d.ivory);
  d.text('NAV', p(0, 0.46), h * 0.045, Math.PI, d.ivory, 'display');
}

/** The live attitude page; see the file comment. `d` builds in `parent`, facing local -Z.
 * `bezel` narrows the frame beyond any screen edge, metres beyond the screen: left and right as
 * the crew sees them (+X, -X), for a page sharing one unit with a neighbour (the H125's TXi). */
export function flightDisplay(
  d,
  x,
  y,
  z,
  w,
  h,
  { parent, name, bindings, derived, bezel = {}, font = 'modern', boxedUnits = false },
  m,
) {
  const ink = m.ink ?? d.ivory,
    signal = sharedSignals(derived),
    rectangle = (cx, cy, a, b, depth) => [
      [cx - a / 2, cy - b / 2, z - depth],
      [cx + a / 2, cy - b / 2, z - depth],
      [cx + a / 2, cy + b / 2, z - depth],
      [cx - a / 2, cy + b / 2, z - depth],
    ],
    triangle = (base, height) =>
      new T.ShapeGeometry(
        new T.Shape([
          new T.Vector2(-base / 2, 0),
          new T.Vector2(base / 2, 0),
          new T.Vector2(0, height),
        ]),
      ).rotateY(Math.PI),
    // A flat crew-facing quad for lines and marks: two triangles, not a box's twelve.
    plate = (kit, [width, height], at, material) =>
      kit.add(new T.PlaneGeometry(width, height).rotateY(Math.PI), material, at);
  // The bezel's face, brought forward to the mask plane round the screen.
  const { left = 0.0225, right = 0.0225, top = 0.0275, bottom = 0.0275 } = bezel,
    frameDepth = MASK - 0.0055,
    frameZ = z - (MASK + 0.0055) / 2,
    across = w + left + right,
    acrossX = x + (left - right) / 2;
  d.box([across, top, frameDepth], [acrossX, y + (h + top) / 2, frameZ], d.dark);
  d.box([across, bottom, frameDepth], [acrossX, y - (h + bottom) / 2, frameZ], d.dark);
  d.box([left, h, frameDepth], [x + (w + left) / 2, y, frameZ], d.dark);
  d.box([right, h, frameDepth], [x - (w + right) / 2, y, frameZ], d.dark);
  // The attitude window between the tapes, a rounded rectangle centred at (cx, cy). `reach` is its
  // farthest point from the centre, the radius the card must cover at any bank. It shrinks only
  // when its card could not slide 12% of its height and still stay inside the bezel.
  const cx = x + 0.04 * w,
    cy = y + 0.1 * h,
    reach = (a, b) => {
      const r = 0.3 * Math.min(a, b);
      return Math.hypot(a / 2 - r, b / 2 - r) + r;
    },
    room =
      Math.min(
        w / 2 + left - (cx - x),
        w / 2 + right + (cx - x),
        h / 2 + top - (cy - y),
        h / 2 + bottom + (cy - y),
      ) - 0.002,
    fit = Math.min(1, room / (reach(0.63 * w, 0.52 * h) + 0.24 * 0.52 * h)),
    W = 0.63 * w * fit,
    H = 0.52 * h * fit,
    corner = 0.3 * Math.min(W, H),
    half = reach(W, H),
    travel = (room - half) / 2,
    // Metres of card per radian of pitch: 10° is about a tenth of the window, and the card stops
    // at ±15° or more.
    k = Math.min(0.6 * H, travel / (15 * DEG));
  const tapeW = 0.11 * w,
    tapeH = 0.68 * h,
    tapeY = y + 0.1 * h,
    tapes = [
      { label: 'speed', side: -1, x: x + 0.425 * w, phase: signal.knotsPhase, per: 10, unit: 'KT' },
      {
        label: 'altitude',
        side: 1,
        x: x - 0.345 * w,
        phase: signal.feetPhase,
        per: 100,
        unit: 'FT',
      },
    ];
  // The mask: black over the screen, open at the window and the two tapes.
  const opening = [];
  for (const [qx, qy, quarter] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= 6; i++) {
      const a = ((quarter + i / 6) * Math.PI) / 2;
      opening.push([
        cx + qx * (W / 2 - corner) + Math.cos(a) * corner,
        cy + qy * (H / 2 - corner) + Math.sin(a) * corner,
        z - MASK,
      ]);
    }
  sheet(
    d,
    rectangle(x, y, w, h, MASK),
    m.black,
    [0, 0, -1],
    [opening, ...tapes.map((t) => rectangle(t.x, tapeY, tapeW, tapeH, MASK))],
  );
  // Tape backings hide the card where it passes behind the tapes; they lap the openings so an
  // oblique view finds no gap, but never reach the window.
  const lap = Math.min(0.002, 0.006 * w);
  for (const t of tapes)
    plate(d, [tapeW + 2 * lap, tapeH + 2 * lap], [t.x, tapeY, z - BACKING], m.black);

  // The card: sky over ground, horizon and pitch ladder. Its bank frame turns with roll (the
  // horizon turns against the bank) and the card slides down for nose-up pitch.
  const bank = group(parent, `${name}-bank`, [cx, cy, z - CARD]),
    card = group(bank, `${name}-pitch`),
    cd = detailKit(card, `${name}-card`),
    a = (half + 0.0008) / Math.cos(Math.PI / 64);
  for (const [sign, material] of [
    [1, m.blue],
    [-1, m.earth],
  ]) {
    const outline = [[-a, 0, 0]];
    for (let i = 0; i <= 32; i++) {
      const t = Math.PI * (1 - i / 32);
      outline.push([Math.cos(t) * a, sign * (travel + Math.sin(t) * a), 0]);
    }
    outline.push([a, 0, 0]);
    sheet(cd, outline, material, [0, 0, -1]);
  }
  const line = Math.max(0.0005, 0.008 * H);
  plate(cd, [2 * a, line], [0, 0, CARD - CARD_INK], ink);
  for (let deg = 5; deg <= 30; deg += 5) {
    const yy = deg * DEG * k;
    if (yy > Math.min(travel + 0.45 * H, travel + a - 0.004)) break;
    const long = deg % 10 === 0,
      length = (long ? 0.24 : 0.12) * W;
    for (const sign of [1, -1]) {
      plate(cd, [length, line * 0.75], [0, sign * yy, CARD - CARD_INK], ink);
      if (long)
        for (const end of [-1, 1])
          cd.text(
            String(deg),
            [end * (length / 2 + 0.03 * W + 0.04 * H), sign * yy, CARD - CARD_TEXT],
            0.05 * H,
            Math.PI,
            ink,
            'display',
          );
    }
  }
  cd.finish();
  const arc = 0.42 * H,
    mark = 0.05 * H,
    tick = Math.max(0.0004, 0.008 * H),
    pd = detailKit(bank, `${name}-sky-pointer`);
  pd.add(triangle(mark, 0.9 * mark), ink, [0, arc - mark, CARD - POINTER]);
  pd.finish();
  bindings.push(
    {
      node: bank.name,
      source: 'roll',
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: 2 * Math.PI,
    },
    {
      node: card.name,
      source: 'pitch',
      property: 'position',
      axis: 'y',
      scale: -k,
      min: -travel,
      max: travel,
    },
  );
  // Fixed bank scale over the sky pointer, and the aircraft symbol.
  for (const deg of [-45, -30, -20, -10, 10, 20, 30, 45]) {
    const b = deg * DEG,
      length = (Math.abs(deg) >= 30 ? 1 : 0.6) * mark,
      r = arc + 0.1 * mark + length / 2;
    plate(
      d,
      [tick, length],
      [cx - Math.sin(b) * r, cy + Math.cos(b) * r, z - FRONT],
      ink,
    ).rotation.z = b;
  }
  d.add(triangle(mark, 0.9 * mark).rotateZ(Math.PI), ink, [cx, cy + arc + mark, z - FRONT]);
  const bar = Math.max(0.0006, 0.014 * H);
  for (const side of [-1, 1]) {
    plate(d, [0.2 * W, bar], [cx + side * 0.2 * W, cy, z - FRONT - 0.001], d.amber);
    plate(
      d,
      [bar, 0.05 * H],
      [cx + side * (0.1 * W + bar / 2), cy - 0.025 * H + bar / 2, z - FRONT - 0.001],
      d.amber,
    );
  }
  plate(d, [1.4 * bar, 1.4 * bar], [cx, cy, z - FRONT - 0.001], d.amber);

  // Tapes: ticks every 10 kt or 100 ft, long ones every 20 kt or 200 ft, scrolling past the box.
  // The scale slides within one step either way of its rest, so the spare ticks that carry it
  // stay inside the bezel.
  const step = 0.07 * h,
    tickH = Math.max(0.0004, 0.006 * h),
    digit = boxedUnits ? Math.min(0.048 * h, 0.049 * w) : Math.min(0.042 * h, 0.038 * w),
    cell = CELL * digit,
    boxH = 1.6 * digit;
  for (const t of tapes) {
    const scale = group(parent, `${name}-${t.label}-scale`, [t.x, tapeY, z - TICKS]),
      td = detailKit(scale, `${name}-${t.label}-ticks`),
      count = Math.floor((tapeH / 2 + step) / step);
    // A tick j marks (value - phase) + (j + 1) steps, so the odd ones fall on the long marks.
    for (let j = -count; j <= count; j++) {
      const length = (Math.abs(j % 2) === 1 ? 0.5 : 0.28) * tapeW;
      plate(td, [length, tickH], [t.side * (0.45 * tapeW - length / 2), j * step, 0], ink);
    }
    td.finish();
    bindings.push({
      node: scale.name,
      source: t.phase,
      property: 'position',
      axis: 'y',
      scale: -step / t.per,
      offset: step,
    });
    if (!boxedUnits)
      d.text(t.unit, [t.x, y + 0.47 * h, z - PRINT], 0.026 * h, Math.PI, ink, 'display');
  }
  // Digit readouts: one glyph node per value, each lit by its own visibility key. Glyphs print in
  // the display font directly (as cockpit-controls' legends do) so equal ones share a geometry.
  const printed = glyphs.get(ink) ?? new Map();
  glyphs.set(ink, printed);
  const readout = (holder, label, at, sources, height) => {
    const frame = group(holder, label, at);
    sources.forEach((source, i) => {
      const offset = ((sources.length - 1) / 2 - i) * CELL * height;
      for (let value = 0; value <= 9; value++) {
        const node = `${label}-${i}-${value}`,
          shared = printed.get(`${height}/${value}`);
        if (shared) {
          const glyph = new T.Mesh(shared.geometry, shared.material);
          glyph.name = node;
          glyph.position.set(offset, 0, 0);
          frame.add(glyph);
        } else
          printed.set(
            `${height}/${value}`,
            cockpitText(
              frame,
              node,
              String(value),
              [offset, 0, 0],
              height,
              ink,
              font,
              0.8 * height,
            ),
          );
        bindings.push({
          node,
          source,
          property: 'visible',
          missing: 'hide',
          keys: [[-1, 0], ...Array.from({ length: 10 }, (_, n) => [n, Number(n === value)])],
        });
      }
    });
    return frame;
  };
  const outlinedBox = (kit, bx, by, width, height, base) => {
    plate(kit, [width, height], [bx, by, base - 0.0162], m.black);
    const t = Math.max(0.0003, 0.05 * digit);
    for (const sy of [-1, 1])
      plate(kit, [width, t], [bx, by + (sy * (height - t)) / 2, base - 0.0172], ink);
    for (const sx of [-1, 1])
      plate(kit, [t, height], [bx + (sx * (width - t)) / 2, by, base - 0.0172], ink);
  };
  // Readout boxes sit flush with each tape's outer edge and reach toward the window.
  const [speedTape, altitudeTape] = tapes,
    speedW = 3 * cell + 0.7 * digit,
    altitudeW = 5 * cell + 0.7 * digit,
    sx = speedTape.x + tapeW / 2 - speedW / 2,
    ax = (boxedUnits ? x - 0.48 * w : altitudeTape.x - tapeW / 2) + altitudeW / 2;
  // External views crop the digit frame. Keep the label, surround and sign in that same
  // frame on displays with units printed beside the value.
  const tapeBox = (tape, x, width) => {
    const frame = readout(
      parent,
      `${name}-${tape.label}`,
      [x, tapeY, z - PRINT],
      signal[tape.label],
      digit,
    );
    if (boxedUnits) {
      const kit = detailKit(frame, `${frame.name}-box`);
      outlinedBox(kit, 0, 0, width, boxH, PRINT);
      plate(kit, [width, digit], [0, 1.3 * digit, PRINT - 0.0162], m.black);
      kit.text(tape.unit, [0, 1.3 * digit, 0], 0.62 * digit, Math.PI, m.cyan, 'display');
      kit.finish();
    } else outlinedBox(d, x, tapeY, width, boxH, z);
    return frame;
  };
  tapeBox(speedTape, sx, speedW);
  const altitudeFrame = tapeBox(altitudeTape, ax, altitudeW);
  // Below sea level the minus takes the ten-thousands cell, blank at any altitude a sign needs.
  const minus = group(
      boxedUnits ? altitudeFrame : parent,
      `${name}-altitude-minus`,
      boxedUnits ? [2 * cell, 0, 0] : [ax + 2 * cell, tapeY, z - PRINT],
    ),
    md = detailKit(minus, `${minus.name}-bar`);
  plate(md, [0.5 * digit, 0.11 * digit], [0, 0, 0], ink);
  md.finish();
  bindings.push({
    node: minus.name,
    source: signal.negative,
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Heading readout over the window.
  const hh = Math.min(0.04 * h, 0.05 * w),
    total = 2.7 * hh + 3 * CELL * hh,
    hy = y + 0.46 * h;
  d.text('HDG', [cx + total / 2 - 1.1 * hh, hy, z - PRINT], hh, Math.PI, ink, 'display');
  readout(
    parent,
    `${name}-heading`,
    [cx - total / 2 + 1.5 * CELL * hh, hy, z - PRINT],
    signal.headingDigits,
    hh,
  );
  // Compass rose on its own black disc, which overlaps the foot of the window as on a PFD. The
  // card turns so the heading stands under the fixed lubber mark; letters stay radial.
  const r = 0.17 * h,
    ry = y - 0.29 * h,
    tube = Math.max(0.0004, 0.012 * r);
  d.add(new T.CircleGeometry(1.12 * r, 48).rotateY(Math.PI), m.black, [cx, ry, z - 0.0151]);
  const rose = group(parent, `${name}-compass`, [cx, ry, z - 0.0172]),
    rd = detailKit(rose, `${name}-compass-card`);
  rd.ring(r, tube, [0, 0, 0], ink);
  for (let deg = 0; deg < 360; deg += 10) {
    const b = deg * DEG,
      major = deg % 30 === 0,
      length = (major ? 0.16 : 0.09) * r,
      at = r - tube - length / 2;
    plate(
      rd,
      [Math.max(0.0004, 0.018 * r), length],
      [-Math.sin(b) * at, Math.cos(b) * at, 0],
      ink,
    ).rotation.z = b;
    if (!major) continue;
    const label = rd.text(
      deg % 90 ? String(deg / 10) : 'NESW'[deg / 90],
      [-Math.sin(b) * 0.62 * r, Math.cos(b) * 0.62 * r, 0],
      0.17 * r,
      Math.PI,
      ink,
      'display',
    );
    // Turn the upright, crew-facing label about the face normal: Rz(b) after its yaw.
    label.rotation.order = 'ZYX';
    label.rotation.z = b;
  }
  rd.finish();
  bindings.push({
    node: rose.name,
    source: signal.heading,
    property: 'rotation',
    axis: 'z',
    scale: -1,
    period: 2 * Math.PI,
  });
  d.add(triangle(0.12 * r, 0.12 * r).rotateZ(Math.PI), ink, [cx, ry + 1.14 * r, z - PRINT]);
  plate(d, [0.34 * r, 0.035 * r], [cx, ry + 0.06 * r, z - PRINT], ink);
  plate(d, [0.035 * r, 0.42 * r], [cx, ry, z - PRINT], ink);
  plate(d, [0.16 * r, 0.03 * r], [cx, ry - 0.17 * r, z - PRINT], ink);
  // Radar altitude over the ground, above the rose; the whole box hides at 2,500 ft and above.
  const raW = 1.2 * digit + 4 * cell + 0.6 * digit,
    raY = ry + 1.12 * r + 0.012 * h + boxH / 2,
    radar = group(parent, `${name}-radar`, [cx, raY, z]),
    rk = detailKit(radar, `${name}-radar-box`);
  outlinedBox(rk, 0, 0, raW, boxH, 0);
  rk.text('RA', [raW / 2 - 0.79 * digit, 0, -PRINT], 0.7 * digit, Math.PI, ink, 'display');
  rk.finish();
  readout(
    radar,
    `${name}-radar-feet`,
    [-raW / 2 + 0.3 * digit + 2 * cell, 0, -PRINT],
    signal.radarDigits,
    digit,
  );
  bindings.push({
    node: radar.name,
    source: signal.radarShown,
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
}

/** The conversions and digit signals every live display reads, identical for each display. */
function sharedSignals(derived) {
  const set = (name, op, ...args) => {
    derived[name] = { op, args };
    return name;
  };
  // A readout's whole value: rounded to the nearest unit and held within its digits.
  const whole = (prefix, value, max) =>
    set(
      `${prefix}.whole`,
      'floor',
      set(`${prefix}.held`, 'clamp', set(`${prefix}.rounded`, 'add', value, 0.5), 0, max),
    );
  // Digit values, most significant first. Leading zeros blank (-1) unless `zeros`.
  const digits = (prefix, value, count, zeros = false) =>
    Array.from({ length: count }, (_, i) => {
      const place = count - 1 - i;
      if (place === 0) return set(`${prefix}.0`, 'modulo', value, 10);
      const shifted = set(`${prefix}.${place}.shifted`, 'divide', value, Math.pow(10, place)),
        upper = set(`${prefix}.${place}.place`, 'floor', shifted),
        digit = set(`${prefix}.${place}.digit`, 'modulo', upper, 10);
      if (zeros) return digit;
      const lit = set(`${prefix}.${place}.lit`, 'greater', upper, 0);
      return set(`${prefix}.${place}`, 'if', lit, digit, -1);
    });
  const knots = set('glass.knots', 'multiply', 'airspeed', KNOTS),
    feet = set('glass.feet', 'divide', 'altitude', FOOT),
    radar = set('glass.radar', 'divide', 'altitudeAGL', FOOT),
    // The `heading` signal is raw yaw (+left, 0 facing south); true heading is π - yaw.
    heading = set(
      'glass.heading',
      'modulo',
      set('glass.heading.north', 'subtract', Math.PI, 'heading'),
      2 * Math.PI,
    ),
    degrees = set('glass.heading.degrees', 'multiply', heading, 180 / Math.PI);
  return {
    heading,
    knotsPhase: set('glass.knots.phase', 'modulo', knots, 20),
    feetPhase: set('glass.feet.phase', 'modulo', feet, 200),
    negative: set('glass.feet.negative', 'less', feet, -0.5),
    radarShown: set('glass.radar.shown', 'less', radar, 2500),
    speed: digits('glass.speed', whole('glass.knots', knots, 999), 3),
    altitude: digits(
      'glass.altitude',
      whole('glass.feet', set('glass.feet.magnitude', 'abs', feet), 99999),
      5,
    ),
    headingDigits: digits(
      'glass.hdg',
      set('glass.hdg.whole', 'modulo', whole('glass.heading.degrees', degrees, 360), 360),
      3,
      true,
    ),
    radarDigits: digits('glass.radar.feet', whole('glass.radar', radar, 9999), 4),
  };
}
