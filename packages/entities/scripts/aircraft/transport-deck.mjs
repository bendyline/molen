/** Kit transport flight decks: A220, CJ4, Q400 and G650 (transport-kit.mjs). One shell fits every
 * measured nose: floor, trimmed walls and headliner on the skin, a panel board and glareshield
 * that run from wall to wall, a sloped overhead under the roof, a partition behind the crew, seats
 * and rudder pedals. Each type's builder supplies a `deck` layout that places its displays
 * (`glass-screens.mjs`), switch panels (`console-panels.mjs`), pedestal, control wheels or
 * side-sticks and levers with the helpers handed to it (`ctx`). Body frame as in transport-kit:
 * +X pilot left, +Y up, +Z forward; panel parts face the pilot (-Z).
 */
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { controlPanel } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import { sideConsole as consoleBody, seatColours, surface } from './heavy-deck.mjs';
import { detailKit, group, sheet, T } from './mesh-kit.mjs';

const pi = Math.PI;
const mat = (name, color, roughness = 0.75) =>
  new T.MeshStandardMaterial({ name, color, roughness, metalness: 0.05, flatShading: true });

const lerp = (a, b, t) => a + (b - a) * t;
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const smoothstep = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const smoothMat = (name, color, roughness = 0.88) =>
  new T.MeshStandardMaterial({ name, color, roughness, metalness: 0.02 });

/** Bake a part drawn by a library function into kit `k` at a pose in the kit's frame. The part
 * keeps its own (shared) materials, so stamped parts batch together. Not for lettering. */
export function stamp(k, at, rotation, draw) {
  const holder = new T.Group();
  draw(detailKit(holder, 'stamp'));
  holder.position.fromArray(at);
  holder.rotation.set(...rotation);
  holder.updateMatrixWorld(true);
  holder.traverse((mesh) => {
    if (mesh.isMesh) k.add(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), mesh.material);
  });
}

/** Trim just inside the skin between stations `from` and `to`: the headliner over the window
 * headers, the sides under the sills down to the floor, and the whole side aft of the glass. Cut on
 * the glass's own stations, so its edges run under the window frames with no chord between. */
function deckLining(d, shell, { from, to, floor, center, wall, ceiling, inset = 0.02 }) {
  const glassAft = shell.glass[0],
    marks = [from, to, ...shell.stations.filter((z) => z < from && z > to)].sort((a, b) => b - a),
    zs = [];
  for (const z of marks) {
    const last = zs.at(-1);
    if (last === undefined) zs.push(z);
    else if (last - z > 0.004)
      zs.push(...steps(last, z, Math.max(1, Math.ceil((last - z) / 0.24))).slice(1));
  }
  const aFloor = (z) => shell.angle(z, floor - 0.03),
    aTop = (z) =>
      shell.crown(z) <= shell.top(z)
        ? 0
        : Math.min(aFloor(z), shell.angle(z, shell.top(z)) + 0.008),
    aSill = (z) => Math.min(aFloor(z), Math.max(aTop(z), shell.angle(z, shell.sill(z)) - 0.008));
  const toward = ([x, y]) => [-x, center - y, 0];
  for (const side of [-1, 1]) {
    const strip = (list, a0, a1, n, material) => {
      if (list.length > 1)
        surface(
          d,
          list.map((z) => steps(a0(z), a1(z), n).map((a) => shell.point(z, a, side, -inset))),
          material,
          toward,
        );
    };
    if (ceiling)
      strip(
        zs.filter((z) => aTop(z) > 0),
        () => 0,
        aTop,
        6,
        ceiling,
      );
    strip(
      zs.filter((z) => z <= glassAft + 1e-6),
      aTop,
      aSill,
      // As fine as the frame member it meets, or chords of trim cut into its edge.
      8,
      wall,
    );
    strip(zs, aSill, aFloor, 6, wall);
  }
}

/** A flat contour from left-edge points mirrored to the right, facing `normal`. */
const halfSheet = (d, points, material, normal) =>
  sheet(d, [...points, ...points.map(([x, y, z]) => [-x, y, z]).reverse()], material, normal);

/** A partition across the cabin at `z`, cut to the skin, facing forward. `door` { x, half, top }
 * is an opening from the floor with a trimmed frame; give it a `leaf` material and it is shut. */
export function cabinPartition(d, shell, { z, floor, material, door, trim, inset = 0.024 }) {
  // Reaches under the floor: a doorway whose sill lies on the outline is not cut at all.
  const aFloor = shell.angle(z, floor - 0.05),
    edge = (side) => steps(0, aFloor, 12).map((a) => shell.point(z, a, side, -inset).slice(0, 2));
  const outline = new T.Shape(
    [...edge(1), ...edge(-1).reverse().slice(0, -1)].map(([x, y]) => new T.Vector2(x, y)),
  );
  if (door) {
    const { x = 0, half } = door,
      sill = floor + 0.004,
      // Its corners stay under the headliner, whatever height was asked for.
      top = Math.min(door.top, roofAt(shell, z, Math.abs(x) + half + 0.03, inset) - 0.04);
    outline.holes.push(
      new T.Path(
        [
          [-half, sill],
          [-half, top],
          [half, top],
          [half, sill],
        ].map(([u, y]) => new T.Vector2(x + u, y)),
      ),
    );
    for (const s of [-1, 1])
      d.box([0.035, top - floor, 0.05], [x + s * (half + 0.012), (top + floor) / 2, z], trim);
    d.box([2 * half + 0.06, 0.035, 0.05], [x, top + 0.012, z], trim);
    if (door.leaf) {
      const h = top - floor;
      d.box([2 * half, h + 0.03, 0.02], [x, floor + h / 2 + 0.015, z - 0.025], door.leaf);
      // A raised centre panel, the latch with its handle, and the peephole.
      d.add(
        place(roundedBox([1.5 * half, h * 0.62, 0.012], 0.005, 1), [
          x,
          floor + h * 0.56,
          z - 0.012,
        ]),
        door.leaf,
      );
      d.box([0.05, 0.11, 0.012], [x - half * 0.78, floor + h * 0.5, z - 0.012], trim);
      d.add(
        place(roundedBox([0.09, 0.016, 0.02], 0.006, 1), [
          x - half * 0.66,
          floor + h * 0.51,
          z + 0.004,
        ]),
        trim,
      );
      d.add(new T.CylinderGeometry(0.011, 0.011, 0.01, 12).rotateX(pi / 2), trim, [
        x,
        floor + h * 0.82,
        z - 0.004,
      ]);
    }
  }
  d.add(new T.ShapeGeometry(outline).translate(0, 0, z), material);
}

/** The height of the headliner over (`x`, `z`). */
export function roofAt(shell, z, x, inset = 0.02) {
  let a = 0,
    b = pi * 0.6;
  for (let i = 0; i < 24; i++) {
    const mid = (a + b) / 2;
    if (Math.abs(shell.point(z, mid, 1, -inset)[0]) < Math.abs(x)) a = mid;
    else b = mid;
  }
  return shell.point(z, a, 1, -inset)[1];
}

/**
 * The overhead panel: a flat face hung under the headliner from just behind the windscreen header,
 * rising aft with the roof, its skirt following the headliner all round. Returns a group on the
 * face: local -Z looks down at the crew, local +Y runs aft and up (so lettering reads with the head
 * back), local -X is the pilot's right; `w` and `l` are its size.
 */
export function overheadPanel(
  parent,
  d,
  shell,
  { name = 'overhead', front, length, width, drop = 0.035, material, corner = 0.05 },
) {
  const half = width / 2,
    aft = front - length,
    under = (z) => roofAt(shell, z, half) - drop,
    y0 = under(front),
    y1 = under(aft),
    // The roof's own bow between the two ends must not dip through the face.
    dip = Math.min(
      0,
      ...steps(front, aft, 6).map(
        (z) => under(z) + drop - 0.012 - lerp(y0, y1, (front - z) / length),
      ),
    ),
    at = (z) => lerp(y0, y1, (front - z) / length) + dip,
    tilt = Math.atan2(y1 - y0, length);
  // Corners cut across, as the real panels' front corners are rounded.
  const outline = [
    [half, aft],
    [half, front - corner],
    [half - corner * 0.3, front - corner * 0.3],
    [half - corner, front],
    [-half + corner, front],
    [-half + corner * 0.3, front - corner * 0.3],
    [-half, front - corner],
    [-half, aft],
  ];
  sheet(
    d,
    outline.map(([x, z]) => [x, at(z), z]),
    material,
    [0, -1, 0],
  );
  const loop = [...outline, outline[0]].flatMap(([x, z], i, all) => {
    if (!i) return [[x, z]];
    const [px, pz] = all[i - 1],
      n = Math.max(1, Math.ceil(Math.hypot(x - px, z - pz) / 0.16));
    return steps(0, 1, n)
      .slice(1)
      .map((t) => [lerp(px, x, t), lerp(pz, z, t)]);
  });
  surface(
    d,
    [
      loop.map(([x, z]) => [x, at(z), z]),
      loop.map(([x, z]) => [x, Math.max(at(z), roofAt(shell, z, x) + 0.006), z]),
    ],
    material,
    ([x, , z]) => [x, 0, z - (front + aft) / 2],
  );
  const face = group(parent, name, [0, (y0 + y1) / 2 + dip, (front + aft) / 2]);
  face.rotation.set(-pi / 2 + tilt, 0, 0);
  return { face, w: width, l: length / Math.cos(tilt), at, front, aft };
}

export function transportDeck(root, s, f) {
  const L = f.layout ?? {};
  const C = {
    panel: '#4d595e',
    glare: '#2b3033',
    lining: '#8d9497',
    floor: '#3b4144',
    bezel: '#22282b',
    trim: '#9aa0a2',
    ...L.colors,
  };
  C.ceiling ??= C.lining;
  const cabin = group(root, 'cockpit');
  const d = detailKit(cabin, 'cockpit-fixed');
  const m = {
    panel: mat('instrument-panel', C.panel),
    // A second panel colour takes the same satin finish under the shared control-panel name.
    console: C.console ? mat('flight-control-panel', C.console) : undefined,
    padded: smoothMat('coaming-padding', C.glare, 0.95),
    lining: smoothMat('cockpit-lining', C.lining),
    ceiling: smoothMat('cockpit-ceiling', C.ceiling),
    overhead: smoothMat('cockpit-overhead', C.overhead ?? '#4a5157', 0.8),
    partition: smoothMat('cockpit-partition', C.partition ?? C.lining),
    door: smoothMat('cockpit-door', C.door ?? C.lining, 0.7),
    trim: mat('cockpit-trim', C.trim, 0.6),
    dark: smoothMat('cockpit-footwell', C.footwell ?? '#24282b', 0.95),
    floor: mat('cockpit-floor', C.floor, 0.95),
    bezel: mat('display-bezel', C.bezel, 0.55),
  };
  m.console ??= m.panel;
  const P = partPalette({ panel: m.console });
  const bindings = [];
  const [ex, ey, ez] = f.eye,
    { floor, deck, shell } = f,
    sy = ey - 0.48,
    sz = ez + 0.67,
    width = f.cabinWidth,
    panelWidth = deck.panelWidth,
    consoleY = Math.max(ey - (f.large ? 0.92 : 0.72), floor + 0.25),
    footZ = sz + 0.2;
  const kits = [];
  const text = (k, label, at, height = 0.008, role = 'panel', material = d.ivory) =>
    k.text(label, at, height, pi, material, role);
  /** A fixed kit posed in the body frame; panel parts face its local -Z. */
  const face = (name, at, rotation = [0, 0, 0], parent = cabin) => {
    const g = group(parent, name, at);
    g.rotation.set(...rotation);
    const k = detailKit(g, `${name}-detail`);
    kits.push(k);
    return k;
  };
  /** A moving control: its own pivot group with the aircraftControl metadata the client reads.
   * `engine` indexes the engines from the left (0 = engine-1, on +X). */
  const control = (name, at, rotation, { action, engine, motion }, parent = cabin) => {
    const g = group(parent, name, at);
    g.rotation.set(...rotation);
    const k = detailKit(g, `${name}-moving`);
    kits.push(k);
    g.userData.aircraftControl = {
      action,
      ...(engine === undefined ? {} : { engine: `engine-${engine + 1}` }),
      motion,
    };
    return k;
  };
  /** A display in the type's own style; `options` as `glassScreen`, upright on the panel unless a
   * rotation or a parent says otherwise. */
  const screen = (name, options, parent = cabin) =>
    glassScreen(parent, name, {
      style: L.style,
      ...options,
      bezel:
        options.bezel === false
          ? false
          : { width: 0.011, depth: 0.008, colour: C.bezel, ...options.bezel },
    });
  /** A switch panel in the type's own colours; upright on the panel unless `rotation` says. */
  const plate = (name, options, parent = cabin) =>
    controlPanel(parent, name, {
      rotation: [0, 0, 0],
      ...options,
      look: { ...L.look, ...options.look },
    });
  /** The gear panel: its row of `c:` lamps (`live: 'lit'`) burns only with the gear down. */
  const gearPlate = (name, options, parent) => {
    const frame = plate(name, options, parent);
    bindings.push({
      node: `${name}-lit`,
      source: 'gearDown',
      property: 'visible',
      scale: 1,
      missing: 'hide',
    });
    return frame;
  };
  /** A keypad unit (FMS, radio management): `lines` on its screen over rows of keys. */
  const keypad = (
    name,
    { at, size: [w, h], screen: [sw, sh], lines, keys = Array(5).fill('b*7') },
    parent = cabin,
  ) => {
    const blank = sh + 0.016,
      each = (h - 0.005 - blank) / keys.length;
    const rows = [{ row: 'x', h: blank }, ...keys.map((row) => ({ row, h: each }))];
    plate(name, { at, size: [w, h], rows }, parent);
    screen(
      `${name}-screen`,
      {
        at: [at[0], at[1] + h / 2 - 0.01 - sh / 2, at[2] - 0.006],
        size: [sw, sh],
        page: 'text',
        lines,
        bezel: { width: 0.005, depth: 0.005 },
      },
      parent,
    );
  };
  // The shell's section in the form the shared console takes.
  const skin = { near: (_side, y, z) => shell.skin(z, y) };
  /** An outboard console from `inner` (|x|) out to the trimmed wall, its top at `top`. */
  const sideConsole = (side, { inner, top, aft, fore, material = m.console, edge }) =>
    consoleBody(d, skin, { side, inner, top, floor, aft, fore, material, edge, count: 6 });
  /** A centre pedestal: a side profile [[z, y], ...] (a simple polygon) extruded across ±half. */
  const pedestal = (profile, half, material = m.console) =>
    d.add(
      new T.ExtrudeGeometry(new T.Shape(profile.map(([z, y]) => new T.Vector2(z, y))), {
        depth: 2 * half - 0.012,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelOffset: -0.006,
        bevelSegments: 1,
      })
        .rotateY(-pi / 2)
        .translate(half - 0.006, 0, 0),
      material,
    );

  // Glareshield: low enough that the pilot looks along it to the foot of the windscreen, flat over
  // the displays and rolled down to the sills at the walls.
  const front = shell.glass[1],
    tip = shell.crown(front) - 0.02,
    lip = sz - 0.07,
    hoodY = Math.min(ey - 0.155, ey - ((ey - tip) * (lip - ez)) / (front - ez) - 0.004);
  // A gabled hood (ATR) is flat over the centre panel and falls away to either side.
  const gable = L.gable ?? { flat: 9, fall: 0 },
    fall = (x) => gable.fall * Math.max(0, Math.abs(x) - gable.flat);
  /** The hood across the cabin at `z`, from the right wall to the left. */
  const hoodRow = (z, n = 20) => {
    const top = lerp(hoodY, tip, Math.max(0, (z - lip) / (front - lip))),
      angle = shell.angle(z, shell.sill(z));
    return steps(-1, 1, n).map((u) => {
      const [x, y] = shell.point(z, angle * Math.abs(u), Math.sign(u), -0.023);
      return [
        x,
        Math.min(y, lerp(top - fall(x), shell.sill(z), smoothstep(0.62, 1, Math.abs(u)))),
        z,
      ];
    });
  };
  const rows = steps(lip, front, 9).map((z) => hoodRow(z));
  surface(d, rows, m.padded, () => [0, 1, 0]);
  d.add(
    tube(
      rows[0].map(([x, y, z]) => [x, y - 0.012, z]),
      0.0135,
      8,
    ),
    m.padded,
  );
  // Two demister grilles in the padding under the windscreen.
  const vent = mat('demister-trim', '#373d40', 0.85);
  for (const start of [4, 12]) {
    const strip = (t, lift) =>
      rows[5]
        .slice(start, start + 5)
        .map((p, j) => p.map((v, i) => lerp(v, rows[6][start + j][i], t) + (i === 1 ? lift : 0)));
    surface(d, [strip(0, 0.002), strip(1, 0.002)], vent, () => [0, 1, 0]);
    for (const t of [0.15, 0.6])
      surface(d, [strip(t, 0.003), strip(t + 0.25, 0.003)], m.padded, () => [0, 1, 0]);
  }
  // Under the hood's lip a fascia carries the glareshield panels, standing out over the displays.
  const fasciaH = L.fascia ?? 0.078,
    fasciaZ = sz - 0.055,
    fasciaTop = hoodY - 0.02,
    top = hoodRow(fasciaZ),
    under = top.map(([x, y]) => [x, Math.min(y - 0.012, fasciaTop - fasciaH - fall(x)), fasciaZ]);
  surface(d, [top.map(([x, y]) => [x, y - 0.012, fasciaZ]), under], m.console, () => [0, 0, -1]);
  surface(d, [under, under.map(([x, y]) => [x, y, sz + 0.016])], m.console, () => [0, -1, 0]);
  // The panel board under it, cut to the walls, with a flange along its bottom edge.
  const boardZ = sz + 0.015,
    boardFoot = sy - 0.215,
    wall = (y, z = boardZ) => Math.max(0.1, shell.skin(z, y) - 0.018),
    crest = hoodRow(boardZ),
    sill = crest.at(-1)[1];
  sheet(
    d,
    [
      ...steps(boardFoot, sill - 0.004, 5).map((y) => [wall(y), y, boardZ]),
      ...crest.map(([x, y]) => [x, y - 0.004, boardZ]).reverse(),
      ...steps(sill - 0.004, boardFoot, 5).map((y) => [-wall(y), y, boardZ]),
    ],
    m.panel,
    [0, 0, -1],
  );
  surface(
    d,
    [boardZ, boardZ + 0.1].map((z) =>
      [-1, 1].map((side) => [side * wall(boardFoot, z), boardFoot, z]),
    ),
    m.panel,
    () => [0, -1, 0],
  );

  // Its side returns: panel-coloured cheeks on the walls between the board and the hood's lip.
  for (const side of [-1, 1])
    surface(
      d,
      [boardZ, (boardZ + lip) / 2, lip].map((z) =>
        steps(shell.angle(z, shell.sill(z)), shell.angle(z, boardFoot), 6).map((a) =>
          shell.point(z, a, side, -0.027),
        ),
      ),
      m.panel,
      () => [-side, 0, 0],
    );

  // Shell: the floor runs to the skin, trim hides the painted skin's inner face, and a dark
  // footwell closes the nose under the panel, behind the pedals.
  const back = L.partition ? ez - L.partition.behind : shell.bulkhead + 0.04;
  halfSheet(
    d,
    steps(footZ, shell.bulkhead + 0.02, 14).map((z) => [
      Math.max(0.1, shell.skin(z, floor + 0.004) - 0.012),
      floor,
      z,
    ]),
    m.floor,
    [0, 1, 0],
  );
  halfSheet(
    d,
    steps(floor - 0.01, sy - 0.05, 6).map((y) => [
      Math.max(0.1, shell.skin(footZ, y) - 0.014),
      y,
      footZ,
    ]),
    m.dark,
    [0, 0, -1],
  );
  const lining = { floor, center: ey - 0.3 };
  deckLining(d, shell, { ...lining, from: footZ, to: boardZ, wall: m.dark, ceiling: m.ceiling });
  deckLining(d, shell, {
    ...lining,
    from: boardZ,
    to: back - 0.03,
    wall: m.lining,
    ceiling: m.ceiling,
  });
  // A dark kick strip where the walls meet the floor.
  for (const side of [-1, 1])
    surface(
      d,
      steps(boardZ, back, 7).map((z) =>
        [0, 0.09].map((dy) => [side * (shell.skin(z, floor + dy) - 0.026), floor + dy, z]),
      ),
      m.dark,
      () => [-side, 0, 0],
    );
  if (L.partition) {
    const { door } = L.partition;
    cabinPartition(d, shell, {
      z: back,
      floor,
      material: m.partition,
      trim: m.trim,
      door: { ...door, top: floor + door.height, leaf: m.door },
    });
  }

  // The overhead starts just behind the point where the windscreen header leaves the crown.
  let head = ez + 0.9;
  while (head > ez && shell.crown(head) <= shell.top(head) + 0.004) head -= 0.01;
  const overhead = L.overhead
    ? overheadPanel(cabin, d, shell, {
        name: 'cockpit-overhead-face',
        material: m.overhead,
        ...L.overhead,
        front: head - (L.overhead.behind ?? 0.07),
      })
    : { front: head };

  const ctx = {
    s,
    f,
    cabin,
    sideConsole,
    pedestal,
    d,
    m,
    P,
    bindings,
    eye: f.eye,
    floor,
    sy,
    sz,
    boardZ,
    back,
    // Room for its plates, clear of the shadow line under the hood's rolled lip.
    fascia: {
      y: fasciaTop - fasciaH / 2 - 0.004,
      z: fasciaZ,
      h: fasciaH - 0.013,
      /** Where a plate centred `x` across lies on it, down the slope of a gabled hood. */
      pose: (x) => ({
        at: [x, fasciaTop - fasciaH / 2 - 0.004 - fall(x), fasciaZ],
        rotation: [0, 0, Math.abs(x) > gable.flat ? -Math.sign(x) * Math.atan(gable.fall) : 0],
      }),
    },
    hoodY,
    head,
    overhead,
    width,
    panelWidth,
    consoleY,
    deck,
    shell,
    face,
    control,
    screen,
    plate,
    gearPlate,
    keypad,
    text,
    stamp,
  };

  // Seats, rudder pedals and the two control wheels or side-sticks (bound control-N, pedal-N-S).
  const seatPalette = seatColours(s.slug, L.seat?.palette ?? {});
  for (const [seatIndex, x] of [Math.abs(ex), -Math.abs(ex)].entries()) {
    const { palette: _, armrests, ...seat } = L.seat ?? {};
    crewSeat(d, 'airline', {
      at: [x, ey - 0.78, ez - 0.07],
      floor: ey - 0.78 - floor,
      palette: seatPalette,
      ...seat,
      // Named for the captain's side: the first officer's seat is its mirror image.
      armrests:
        { outboard: x > 0 ? 'left' : 'right', inboard: x > 0 ? 'right' : 'left' }[armrests] ??
        armrests ??
        'both',
    });
    const controlX = L.controlX ? L.controlX(x, ctx) : x,
      at = { ...ctx, seat: seatIndex, x: controlX, side: Math.sign(x) };
    const pivot = group(cabin, `control-${seatIndex}`, [controlX, ey - 0.56, ez + 0.3]);
    const c = detailKit(pivot, 'control-hardware');
    L.control?.(c, at);
    c.finish();
    bindings.push(
      { node: pivot.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.22 },
      { node: pivot.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.3 },
    );
    L.column?.(d, at);
    for (const side of [-1, 1]) {
      const pedal = group(cabin, `pedal-${seatIndex}-${side}`, [
        x + side * 0.12,
        floor + 0.16,
        ez + 0.53,
      ]);
      const p = detailKit(pedal, 'pedal');
      pedalGeometry(p, { style: 'airliner', ...L.pedals, side, palette: P });
      p.finish();
      // Right rudder pushes the right pedal (-X) forward.
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -side * 0.035,
      });
    }
  }
  // Power levers on the pedestal quadrant (bound power-lever-N); the type draws each lever.
  for (let i = 0; i < 2; i++) {
    const lever = group(cabin, `power-lever-${i}`, [
      (i - 0.5) * (L.leverSpacing ?? 0.048),
      consoleY + 0.06,
      ez + 0.38,
    ]);
    const p = detailKit(lever, 'lever');
    L.powerLever?.(p, { ...ctx, index: i, side: i ? 1 : -1 });
    p.finish();
    bindings.push({
      node: lever.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
      offset: -0.3,
    });
  }
  L.build?.(ctx);
  for (const k of kits) k.finish();
  d.finish();
  // The aircraft renderer supplies telemetry directly. The ordinary scene renderer reads
  // model.signals from components and needs the same sources for the moving controls.
  const sources = { power: { component: 'aircraftInput', path: ['power'] } };
  for (const axis of ['pitch', 'roll', 'yaw'])
    sources[`${axis}Input`] = { component: 'aircraftInput', path: [axis] };
  sources.gear = { component: 'aircraftState', path: ['gearPosition'] };
  const derived = { gearDown: { op: 'greater', args: ['gear', 0.999] } };
  return { nodes: ['cockpit'], sources, derived, bindings };
}

/**
 * A control wheel about its hub, the horns in the XY plane facing the pilot (-Z). Its proportions
 * make each type's own wheel: `span` between grip centres, `horn` grip height, `cant` outward lean
 * of the horns, `grip` radius, `drop` how far the arms dip under the hub, `hub` [w, h, d], `heads`
 * the switch pods on the horn tops (scale, 0 for none), `plate` a checklist plate [w, h].
 */
export function controlWheel(
  k,
  P,
  {
    span = 0.32,
    horn = 0.12,
    cant = 0.08,
    grip = 0.016,
    drop = 0.03,
    hub = [0.09, 0.065, 0.05],
    heads = 1,
    plate,
    flare = 1,
  } = {},
) {
  const half = span / 2,
    z = -hub[2] / 2 + 0.006;
  k.add(roundedBox(hub, Math.min(0.015, hub[1] / 3)), P.grip);
  k.add(
    place(new T.CylinderGeometry(0.018, 0.022, 0.07, 14), [0, -0.01, 0.05], [pi / 2, 0, 0]),
    P.steel,
  );
  for (const s of [-1, 1]) {
    k.add(
      tube(
        [
          [s * hub[0] * 0.42, -0.008, z],
          [s * half * 0.55, -drop, z - 0.004],
          [s * (half - 0.012), -drop * 0.45, z - 0.008],
          [s * half, 0.008, z - 0.01],
        ],
        grip * 0.78,
        10,
      ),
      P.grip,
    );
    const r = grip,
      section = (y, scale, dz = 0) => ({
        y,
        points: contour(0, dz, r * scale * flare, r * scale * 1.15, 12, 2.3),
      });
    k.add(
      place(
        loftUp([
          section(-0.01, 0.8),
          section(horn * 0.2, 1.0),
          section(horn * 0.6, 0.95, 0.002),
          section(horn * 0.95, 0.92),
          section(horn, 0.5),
        ]),
        [s * half, 0.006, z - 0.01],
        [0, 0, -s * cant],
      ),
      P.grip,
    );
    if (heads) {
      const top = [s * (half + Math.sin(cant) * horn), 0.006 + Math.cos(cant) * horn, z - 0.012];
      k.add(
        place(roundedBox([0.03 * heads, 0.026 * heads, 0.036 * heads], 0.008 * heads), top, [
          0,
          0,
          -s * cant,
        ]),
        P.grip,
      );
      k.add(
        place(
          new T.CylinderGeometry(0.005, 0.005, 0.006, 12),
          [top[0], top[1] + 0.012 * heads, top[2] - 0.006],
          [0, 0, 0],
        ),
        P.black,
      );
      k.add(
        place(roundedBox([0.01, 0.008, 0.006], 0.002), [
          top[0] - s * 0.008,
          top[1],
          top[2] - 0.019 * heads,
        ]),
        P.red,
      );
    }
  }
  if (plate)
    k.add(
      place(
        roundedBox([plate[0], plate[1], 0.006], 0.004),
        [0, -hub[1] / 2 - plate[1] / 2 - 0.012, z + 0.01],
        [0.25, 0, 0],
      ),
      P.steel,
    );
}

/** A floor-mounted control column: booted at the floor, raked up to just under the wheel hub. */
export function controlColumn(d, P, x, floor, [, ey, ez], { radius = 0.024, boot = 0.06 } = {}) {
  const foot = [x, floor, ez + 0.47],
    head = [x, ey - 0.6, ez + 0.34];
  d.add(
    lathe(
      [
        [0, 0],
        [boot, 0],
        [boot * 0.9, 0.02],
        [boot * 0.6, 0.04],
        [radius * 1.5, 0.08],
        [radius * 1.3, 0.1],
        [0, 0.1],
      ],
      16,
    ),
    P.tread,
    foot,
  );
  d.add(bar(foot, head, radius, 16, radius * 0.85), P.steel);
}
