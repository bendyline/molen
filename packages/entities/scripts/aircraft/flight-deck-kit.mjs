/** Parts for type-specific transport flight decks. Holds no aircraft's arrangement: each type lays
 * out its own deck in its *-cockpit.mjs module from published dimensions. Geometry is original.
 *
 * The deck is one closed room: a panel across the nose with returns to the side walls, a
 * glareshield that falls away to the window sills, consoles, pedestal, overhead panel, headliner,
 * walls, floor and a rear bulkhead with its door. What stands on it comes from the shared kits:
 * displays from `glass-screens.mjs` (painted live by the client), round instruments from
 * `instrument-geometry.mjs`, keypads from `avionics-units.mjs`, switch panels from
 * `control-plates.mjs`, seats from `cockpit-seats.mjs`, levers and wheels from `cockpit-parts.mjs`.
 *
 * Frames. Body frame as in transport-kit: +X pilot left, +Y up, +Z forward. Every mounting surface
 * is a group whose local X is body X, whose local Y runs up the surface as its labels read and whose
 * local -Z faces the crew, so one set of part builders serves panel, pedestal, overhead and consoles.
 * Screens and gauges stand a few millimetres in front of the surface: it needs no holes.
 */
import { avionicsUnit } from './avionics-units.mjs';
import {
  bar,
  batch,
  contour,
  disc,
  emit,
  gearHandleGeometry,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  stationMotion,
  stickGeometry,
  tube,
  yokeGeometry,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { controlPlate } from './control-plates.mjs';
import { glassScreen } from './glass-screens.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import { beveledBox, detailKit, group, mat, sheet, T } from './mesh-kit.mjs';

const PI = Math.PI,
  lerp = (a, b, t) => a + (b - a) * t,
  clamp01 = (v) => Math.min(1, Math.max(0, v)),
  ease = (t) => t * t * (3 - 2 * t);
/** A kit seen through a mounting transform: library parts drawn in their own frame (levers stand
 * on +Y, forward +Z) land rotated and moved into the host's. */
export const onFrame = (d, at = [0, 0, 0], rotation = [0, 0, 0]) => ({
  add: (geometry, material) => d.add(place(geometry, at, rotation), material),
});
/** A lever-frame part standing out of a deck surface (along its -Z, forward up the surface). */
export const standing = (d, at = [0, 0, 0]) => onFrame(d, at, [-PI / 2, 0, 0]);
export const rect = (x, y, w, h, z = 0) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];

/** Common telemetry: the same named readings the ATR and C-17 decks use. */
function telemetry(engines) {
  const sources = {};
  for (const [name, component, path] of [
    ['trueAirspeed', 'aircraftState', ['airspeed']],
    ['altitude', 'transform', ['pos', 1]],
    ['yaw', 'aircraftState', ['yaw']],
    ['roll', 'aircraftState', ['roll']],
    ['pitch', 'aircraftState', ['pitch']],
    ['verticalSpeed', 'aircraftState', ['verticalSpeed']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['gearPosition', 'aircraftState', ['gearPosition']],
    ['power', 'aircraftInput', ['power']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
  ])
    sources[name] = { component, path };
  const derived = {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    northYaw: { op: 'subtract', args: [PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * PI] },
    degreesTrue: { op: 'multiply', args: ['trueHeading', 180 / PI] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    gearDown: { op: 'greater', args: ['gearPosition', 0.98] },
    gearMoving: { op: 'and', args: ['gearUnlocked', 'gearExposed'] },
    gearUnlocked: { op: 'less', args: ['gearPosition', 0.98] },
    gearExposed: { op: 'greater', args: ['gearPosition', 0.02] },
  };
  for (const [k, id] of engines.entries()) {
    const i = k + 1;
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', id, 'rpm'] };
    derived[`rpm${i}`] = { op: 'multiply', args: [`engine${i}`, 100] };
    // Each thrust lever follows its own engine's lever setting. The aircraft runtime supplies this
    // signal (falling back to the common throttle); a parked model reads the input directly.
    sources[`engines.${id}.power`] = {
      component: 'aircraftInput',
      path: ['engines', id, 'power'],
    };
  }
  return { sources, derived };
}

/**
 * ctx: { parent, prefix, eye, floor, bulkheadZ, engineIds?, skin(z, y), sill(z), top(z), crown(z),
 * point(z, a, side, offset), angle(z, y) }, the measured inside of the nose.
 * style: `displays` (the glass-screens style); `glass` [aft, front], the stations the windows run
 * between; colours for panel, returns, plate, face (the glareshield's), glareshield, console,
 * liner (ceiling), wall, floor, bezel, lettering, seat { cushion, trim, shell, ... }.
 */
export function flightDeck(ctx, style) {
  const { parent, prefix: P, eye, floor } = ctx;
  const cabin = group(parent, 'cockpit'),
    engineIds = ctx.engineIds ?? ['engine-1', 'engine-2'],
    [glassAft, glassFront] = style.glass;
  const n = (s) => `${P}-${s}`;
  const { sources, derived } = telemetry(engineIds),
    bindings = [],
    kits = [],
    instruments = [];
  const flat = (label, color, extra = {}) =>
    mat(n(label), color, { roughness: 0.8, metalness: 0.04, ...extra });
  const glow = (label, color, e = 0.5) =>
    mat(n(label), color, { emissive: color, emissiveIntensity: e, roughness: 0.5, metalness: 0 });
  // The backboard, glareshield padding and bare hardware carry the shared cockpit material names,
  // so the per-type cockpit finish profiles (cockpit-materials/library.json) recognise them.
  const shared = (name, color, extra = {}) =>
    mat(name, color, { roughness: 0.8, metalness: 0.04, ...extra });
  const liner = style.liner ?? '#c7cac6',
    wall = style.wall ?? liner,
    m = {
      panel: shared('instrument-panel', style.panel),
      shield: shared('coaming-padding', style.glareshield ?? '#2b2f33', { roughness: 0.97 }),
      face: flat('controller', style.face ?? style.panel),
      console: flat('console', style.console ?? style.panel),
      bezel: flat('bezel', style.bezel ?? '#24292c', { roughness: 0.6 }),
      green: glow('green', '#46d27a'),
      amber: glow('amber', '#f2b33d'),
      white: glow('white', '#e4ebe8', 0.4),
      red: glow('red', '#e8473c', 0.6),
      liner: flat('liner', liner, { side: T.DoubleSide, roughness: 0.92 }),
      // Sidewalls and rear bulkhead, usually darker than the headliner.
      wall: flat('wall-liner', wall, { side: T.DoubleSide, roughness: 0.92 }),
      floor: flat('floor', style.floor ?? '#3a3e41', { roughness: 1 }),
      metal: shared('detail-alloy', '#a0a7aa', { metalness: 0.6, roughness: 0.35 }),
      grip: flat('grip', style.grip ?? '#25292b', { roughness: 0.7 }),
    };
  // What the finishing passes line the last of the skin with: the deck's own trim.
  ctx.parent.parent.userData.cabinLining = {
    frame: style.frame ?? wall,
    ceiling: liner,
    wall,
    floor: style.floor ?? '#3a3e41',
  };
  // The shared parts library's palette (cockpit-parts.mjs), panel plates in this deck's console
  // colour so a lever gate or switch plate reads as part of its console.
  const parts = partPalette({ panel: m.console, ...style.parts });
  const cd = detailKit(cabin, n('cabin-fixed'));
  kits.push(cd);
  const bind = (b) => bindings.push(b);

  /**
   * A mounting surface with its local X and Y along `across` and `up` of the body frame. Its fixed
   * parts join the cabin's own meshes; `own` keeps them under the surface's node.
   */
  function surfaceOn(name, origin, across, up, own = false) {
    const x = new T.Vector3(...across).normalize(),
      z = x
        .clone()
        .cross(new T.Vector3(...up))
        .normalize(),
      g = group(cabin, n(name), origin);
    g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, z.clone().cross(x), z));
    let d, ins;
    if (own) {
      d = detailKit(g, n(`${name}-fixed`));
      kits.push(d);
    } else {
      const frame = new T.Group();
      frame.position.copy(g.position);
      frame.quaternion.copy(g.quaternion);
      cd.root.add(frame);
      d = {
        add: (geometry, material, at) => cd.add(geometry, material, at, frame),
        box: (size, at, material) => cd.box(size, at, material, frame),
        rod: (a, b, r, material) => cd.rod(a, b, r, material, frame),
      };
    }
    return {
      name,
      g,
      d,
      get ins() {
        if (!ins) {
          ins = instrumentGeometry(g, n(name), { style: style.gauges });
          instruments.push(ins);
        }
        return ins;
      },
      /** Body-frame point of a local surface point. */
      world(p) {
        g.updateMatrix();
        return new T.Vector3(...p).applyMatrix4(g.matrix).toArray();
      },
    };
  }
  /** A surface square to the fuselage. along: its reading-up direction in the body frame. */
  const surface = (name, origin, along = [0, 1, 0], own = false) =>
    surfaceOn(name, origin, [1, 0, 0], along, own);
  /** A skin of quads through `rows` of points, smooth, turned to face along `toward`. */
  function grid(d, rows, material, toward) {
    const k = rows[0].length,
      positions = rows.flat(2),
      index = [];
    for (let i = 0; i + 1 < rows.length; i++)
      for (let j = 0; j + 1 < k; j++) {
        const a = i * k + j;
        index.push(a, a + k, a + 1, a + 1, a + k, a + k + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    const normal = g.getAttribute('normal'),
      sum = new T.Vector3();
    for (let i = 0; i < normal.count; i++) sum.add(new T.Vector3().fromBufferAttribute(normal, i));
    if (sum.dot(new T.Vector3(...toward)) < 0) {
      for (let i = 0; i < index.length; i += 3)
        [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
      g.setIndex(index);
      g.computeVertexNormals();
    }
    return d.add(g, material);
  }

  // ---------------------------------------------------------------- what stands on a surface
  /**
   * A live display with `size` [w, h] of glass at x, y. `page` and the rest as in glass-screens.mjs;
   * `bezel` margins default to a slim frame in the deck's bezel colour.
   */
  const display = (S, name, x, y, size, page, { bezel, z = -0.0045, ...rest } = {}) =>
    glassScreen(S.g, n(name), {
      at: [x, y, z],
      size,
      page,
      style: style.displays,
      ...rest,
      bezel: { colour: style.bezel ?? '#24292c', width: 0.0095, ...bezel },
    });
  /** A control display unit: keypad and its live screen. */
  const cdu = (S, name, x, y, lines, { z = -0.001, ...rest } = {}) =>
    avionicsUnit(S.g, n(name), 'cdu', {
      at: [x, y, z],
      style: style.displays,
      colour: style.cdu ?? '#2b3034',
      keyColour: style.cduKeys ?? '#535a5f',
      lines,
      ...rest,
    });
  /** A switch panel (control-plates.mjs) of `items` in the deck's plate colour. */
  const plate = (S, name, x, y, w, h, items, { z = 0, ...rest } = {}) =>
    controlPlate(S.g, n(name), {
      at: [x, y, z],
      size: [w, h],
      colour: style.plate ?? style.panel,
      edge: style.plateEdge ?? '#1f2427',
      ink: style.lettering ?? '#e9ebe4',
      items,
      lit: (geometry, colour, at) => S.d.add(geometry, m[colour], at),
      ...rest,
    });

  // ---------------------------------------------------------------- panel faces
  /** The panel's face with its edges returned forward by `depth`. */
  function panelSheet(S, outline, { depth = 0.05, material = m.panel } = {}) {
    sheet(
      S.d,
      outline.map(([x, y]) => [x, y, 0]),
      material,
      [0, 0, -1],
    );
    const mx = outline.reduce((t, p) => t + p[0], 0) / outline.length,
      my = outline.reduce((t, p) => t + p[1], 0) / outline.length;
    for (let i = 0; i < outline.length; i++) {
      const [ax, ay] = outline[i],
        [bx, by] = outline[(i + 1) % outline.length];
      let nx = by - ay,
        ny = -(bx - ax);
      if (nx * ((ax + bx) / 2 - mx) + ny * ((ay + by) / 2 - my) < 0) [nx, ny] = [-nx, -ny];
      sheet(
        S.d,
        [
          [ax, ay, 0],
          [bx, by, 0],
          [bx, by, depth],
          [ax, ay, depth],
        ],
        material,
        [nx, ny, 0],
      );
    }
  }
  /**
   * Three gear lights, live: green with the gear down and locked, amber under way. `at` lists
   * their places on the surface, `shape` draws one (a lens by default).
   */
  function gearLights(S, name, at, { w = 0.02, h = 0.011, z = -0.0062 } = {}) {
    for (const [tag, source, colour, dz] of [
      ['', 'gearDown', 'green', 0],
      ['-transit', 'gearMoving', 'amber', 0.0004],
    ]) {
      const g = group(S.g, n(`${name}${tag}`), [0, 0, z + dz]),
        d = detailKit(g, g.name);
      for (const [x, y] of at) d.add(new T.PlaneGeometry(w, h).rotateY(PI), m[colour], [x, y, 0]);
      d.finish();
      bind({ node: g.name, source, property: 'visible', scale: 1, missing: 'hide' });
    }
  }
  /**
   * Landing gear lever, live: a lever with a wheel-shaped knob standing out of the panel in a
   * slotted escutcheon, knob up with the gear up and down with it down. `marks` are the legends at
   * the slot's ends (and middle, for the 737's OFF).
   */
  function gearLever(S, x, y, { marks = ['UP', 'DN'], lamp = false, scale = 0.78, knob } = {}) {
    gate(S, 'gear-gate', x, y, { w: 0.062, h: 0.13, marks });
    // Rest-relative: the lever points at the crew at rest; up for gear up, down for gear down. The
    // old lever turned 0.8 pi with the gear and put its knob through the panel when down.
    return live(S.g, 'gear-lever', [x, y, -0.006], {
      draw: (d) =>
        gearHandleGeometry(d, {
          style: 'jet',
          scale,
          palette: {
            ...parts,
            ...(knob ? { white: knob } : {}),
            ...(lamp ? {} : { lamp: knob ?? parts.white }),
          },
        }),
      binding: {
        source: 'gearPosition',
        property: 'rotation',
        axis: 'x',
        scale: -0.7,
        offset: 0.35,
        responseSeconds: 0.5,
      },
    });
  }
  /** A lever's escutcheon: a plate with its slot and the detents' `marks` lettered beside it, top
   * to bottom ('' for a bare line). `title` heads it, `side` 1 letters it on the crew's right. */
  function gate(S, name, x, y, { w, h, marks = [], title, side = 1, slot = 0.82, size = 0.006 }) {
    const top = title ? h * 0.42 - 0.011 : (h * slot) / 2,
      foot = (-h * slot) / 2;
    return plate(
      S,
      name,
      x,
      y,
      w,
      h,
      [
        (p) => {
          p.rect(0, (top + foot) / 2, 0.009, top - foot, '#0e1011', { r: 0.003 });
          for (const [i, text] of marks.entries()) {
            const v = lerp(
              top - 0.006,
              foot + 0.006,
              marks.length > 1 ? i / (marks.length - 1) : 0.5,
            );
            p.line([
              [side * 0.007, v],
              [side * w * 0.24, v],
            ]);
            if (text) p.text(text, side * w * 0.36, v, size, { max: w * 0.26 });
          }
          if (title) p.text(title, 0, h / 2 - 0.0075, size, { max: w * 0.92 });
        },
      ],
      { screws: false },
    );
  }
  /**
   * A live control: a pivot group named `name` under `parentGroup` at `at`, turned to `rest`, its
   * geometry drawn by `draw(kit)` (a lever-frame part stands out of the surface when `stand`), with
   * an optional interior binding and an optional cockpit control (`userData.aircraftControl`), so
   * the pilot's hand and the console work it. A control's motion defaults to the library's.
   */
  function live(
    parentGroup,
    name,
    at,
    { rest = [0, 0, 0], stand = false, draw, binding, control },
  ) {
    const g = group(parentGroup, n(name), at);
    g.rotation.set(...rest);
    const d = detailKit(g, g.name);
    draw(stand ? standing(d) : d, d);
    d.finish();
    if (binding) bind({ node: g.name, ...binding });
    if (control)
      g.userData.aircraftControl = {
        action: control.action,
        ...(control.engine ? { engine: control.engine } : {}),
        ...(control.motion === null
          ? {}
          : { motion: control.motion ?? stationMotion(control.action, control.style) }),
      };
    return g;
  }
  /** Cursor control device: palm rest with a trackpad. */
  function palmRest(S, x, y, w = 0.1, l = 0.15) {
    beveledBox(S.d, [w, l, 0.04], [x, y, -0.02], m.console, 0.015);
    S.d.box([w * 0.55, l * 0.3, 0.004], [x, y + l * 0.22, -0.041], m.grip);
    for (const dx of [-1, 1])
      S.d.box([w * 0.18, 0.012, 0.004], [x + dx * w * 0.22, y - l * 0.05, -0.041], m.bezel);
  }
  /** Pull handle, e.g. the parking brake: a T or a striped grip on a short shaft. */
  function handle(S, x, y, { colour = 'red', width = 0.06 } = {}) {
    S.d.add(
      place(
        lathe(
          [
            [0.012, 0],
            [0.012, 0.003],
            [0.009, 0.005],
            [0.006, 0.005],
          ],
          14,
        ),
        [x, y, 0],
        [-PI / 2, 0, 0],
      ),
      m.metal,
    );
    S.d.add(bar([x, y, -0.004], [x, y, -0.03], 0.0055, 12), m.metal);
    beveledBox(
      S.d,
      [width, 0.018, 0.02],
      [x, y, -0.038],
      colour === 'red' ? parts.red : m[colour],
      0.005,
    );
  }
  /** Stabilizer trim wheel standing in the pedestal's side: a black wheel with a rounded rim,
   * `marks` white blocks round it that show it turning, and a folding crank handle. */
  function trimWheel(x, y, z, r = 0.11, { marks = 8, wide = 0.012, handle = true } = {}) {
    const s = Math.sign(x);
    cd.add(
      place(
        lathe(
          [
            [r * 0.72, -wide * 0.8],
            [r * 0.9, -wide],
            [r, -wide * 0.5],
            [r, wide * 0.5],
            [r * 0.9, wide],
            [r * 0.72, wide * 0.8],
          ],
          28,
          50,
        ),
        [x, y, z],
        [0, 0, PI / 2],
      ),
      m.grip,
    );
    for (let i = 0; i < marks; i++) {
      const a = ((i + 0.3) * 2 * PI) / marks;
      cd.box(
        [wide * 1.7, 0.004, (r * PI) / marks / 1.6],
        [x, y + Math.cos(a) * r * 0.988, z + Math.sin(a) * r * 0.988],
        parts.white,
      ).rotation.x = a;
    }
    if (!handle) return;
    cd.add(
      bar([x + s * 0.012, y + r * 0.68, z], [x + s * 0.045, y + r * 0.68, z], 0.006, 10),
      m.metal,
    );
    cd.add(
      bar([x + s * 0.045, y + r * 0.68, z], [x + s * 0.08, y + r * 0.68, z], 0.011, 12),
      m.grip,
    );
  }

  // ---------------------------------------------------------------- structure
  /** Body-frame half-breadth available at (z, y), less a margin. */
  const room = (z, y, margin = 0.03) => Math.max(0, ctx.skin(z, y) - margin);
  /** Where the windows' upper edge meets the crown: the front of the headliner. */
  const headZ = (() => {
    let z = glassAft;
    while (z < glassFront && ctx.crown(z) > ctx.top(z) + 0.004) z += 0.01;
    return z;
  })();
  /** The glareshield once built: the side returns close against it. */
  let shield;
  /**
   * Glareshield: a face `height` tall at z = lipZ under a rolled lip at topY, level over `flat`
   * each side of the middle and falling from there to the window sills, as a real one is shaped to
   * the view over it. Its top runs forward under the windscreen, meeting the skin all round.
   * `endHeight` is the face's height where it meets the wall. Returns the face as a surface, its
   * origin at the middle of the lower edge, `middle(x)`, the face's mid-height there, and
   * `panelTop(x)`, the body height the main panel may reach under it.
   */
  function glareshield({
    lipZ,
    topY,
    height,
    panelTopZ,
    panelTopY,
    panelHalf,
    flat: level = 0.4,
    slope = 0.5,
    endHeight = 0.05,
    step = 0.06,
  }) {
    const row = (z) => {
        // Never below the foot of the windscreen, or a dark well opens in front of the glass.
        const c = Math.max(topY - slope * (z - lipZ), ctx.sill(glassFront) - 0.02),
          e = Math.min(c, ctx.sill(z) - 0.014),
          w = room(z, e, 0.014),
          from = Math.min(level / Math.max(w, 1e-3), 0.6);
        return { z, w, y: (t) => lerp(c, e, ease(clamp01((Math.abs(t) - from) / (1 - from)))) };
      },
      columns = Array.from({ length: 25 }, (_, i) => i / 12 - 1),
      lip = row(lipZ),
      rows = [];
    for (let z = lipZ; z < glassFront; z += step) rows.push(row(z));
    rows.push(row(glassFront));
    grid(
      cd,
      rows.filter((r) => r.w > 0.05).map((r) => columns.map((t) => [t * r.w, r.y(t), r.z])),
      m.shield,
      [0, 1, 0],
    );
    // Close the nose across the front edge of the windscreen, from its sill to the crown: a ray
    // over the shield that misses the glass otherwise met the bare inside of the painted nose.
    const y0 = ctx.sill(glassFront) - 0.015,
      y1 = ctx.crown(glassFront) - 0.004,
      edge = Array.from({ length: 13 }, (_, i) => {
        const y = lerp(y0, y1, i / 12);
        return [room(glassFront, y, 0.012), y];
      }).filter(([x]) => x > 0.06);
    // Where the glass's foot crosses the nose top there is no band to close.
    if (y1 > y0 && edge.length > 2)
      sheet(
        cd,
        [
          ...edge.map(([x, y]) => [x, y, glassFront]),
          ...edge.reverse().map(([x, y]) => [-x, y, glassFront]),
        ],
        m.shield,
        [0, 0, -1],
      );
    // The padded lip, then the face under it and the shadowed underside back to the panel.
    const end = (t) =>
        ease(clamp01((Math.abs(t) - level / lip.w) / Math.max(1e-3, 1 - level / lip.w))),
      foot = (t) => lip.y(t) - lerp(height, endHeight, end(t)),
      S = surface('glareshield-face', [0, topY - height, lipZ], [0, 1, 0], true),
      // The shield's top over the panel's upper edge: where it falls to the sills the panel's
      // corners are cut down with it, or they stand out above it against the window.
      over = row(panelTopZ),
      panelTop = (x) => Math.min(panelTopY, over.y(x / over.w) - 0.02);
    cd.add(
      tube(
        columns.map((t) => [t * lip.w, lip.y(t) - 0.009, lipZ - 0.002]),
        0.015,
        8,
      ),
      m.shield,
    );
    grid(
      S.d,
      [(t) => lip.y(t) - 0.006, foot].map((f) =>
        columns.map((t) => [t * lip.w, f(t) - topY + height, 0]),
      ),
      m.face,
      [0, 0, -1],
    );
    grid(
      cd,
      [
        columns.map((t) => [t * lip.w, foot(t), lipZ]),
        columns.map((t) => [t * panelHalf, panelTop(t * panelHalf), panelTopZ]),
      ],
      m.shield,
      [0, -1, 0],
    );
    shield = { lipZ, w: lip.w, foot: foot(1) };
    return {
      S,
      height,
      halfWidth: lip.w,
      panelTop,
      middle: (x) => (lip.y(x / lip.w) + foot(x / lip.w)) / 2 - topY + height,
    };
  }
  /**
   * The panel's side returns: from its outboard edges (at `half`, heights v0 to v1 on surface S)
   * aft and out to the side walls under the ends of the glareshield. Returns a surface on each, so
   * that loudspeakers and vents mount there; `low` carries them further down than the panel.
   */
  function sideReturns(S, half, v0, v1, { low = v0, material = m.panel } = {}) {
    const z = shield.lipZ - 0.004,
      steps = 5;
    return [1, -1].map((side) => {
      const rows = Array.from({ length: steps + 1 }, (_, i) => {
        const inner = S.world([side * half, lerp(low, v1, i / steps), 0]),
          y = lerp(S.world([0, low, 0])[1], shield.foot, i / steps);
        return [inner, [side * Math.max(half, room(z, y, 0.05)), y, z]];
      });
      grid(cd, rows, material, [-side, 0, -1]);
      // A rolled edge against the wall: run into it, the return met its facets on a ragged line.
      cd.add(
        tube(
          rows.map(([, edge]) => edge),
          0.016,
          8,
        ),
        material,
      );
      const [a, b] = rows[2],
        out = new T.Vector3(...b).sub(new T.Vector3(...a)).multiplyScalar(side),
        // Up it as a whole: its inboard edge leans with the panel and its outboard one stands.
        up = [0, 1].reduce(
          (sum, i) => sum.add(new T.Vector3(...rows[4][i])).sub(new T.Vector3(...rows[1][i])),
          new T.Vector3(),
        );
      const R = surfaceOn(
        `return-${side > 0 ? 'L' : 'R'}`,
        a.map((v, i) => (v + b[i]) / 2),
        out.toArray(),
        up.toArray(),
      );
      return Object.assign(R, { width: out.length() });
    });
  }
  /**
   * Trim on the inside of the skin between section angles from(z) and to(z) (0 at the crown), from
   * station fromZ forward to toZ. `inset` stands it off the skin, one value or [at from, at to].
   */
  function lining({
    fromZ,
    toZ,
    from,
    to,
    material = m.liner,
    step = 0.12,
    cells = 6,
    inset = 0.03,
    sides = [-1, 1],
  }) {
    const zs = [],
      [i0, i1] = Array.isArray(inset) ? inset : [inset, inset],
      count = Math.max(1, Math.round((toZ - fromZ) / step));
    for (let i = 0; i <= count; i++) zs.push(lerp(fromZ, toZ, i / count));
    for (const side of sides)
      grid(
        cd,
        zs.map((z) => {
          const a0 = from(z),
            a1 = Math.max(a0 + 1e-3, to(z));
          return Array.from({ length: cells + 1 }, (_, j) =>
            ctx.point(z, lerp(a0, a1, j / cells), side, -lerp(i0, i1, j / cells)),
          );
        }),
        material,
        [-side, 0, 0],
      );
  }
  /**
   * Headliner and side walls from the rear bulkhead at `aft` forward to the panel. Along the
   * windows they stop behind the window frames; aft of the last window one wall runs from the
   * ceiling to the floor. `footZ` is the footwell's front wall.
   */
  function walls({ aft, footZ }) {
    const floorAngle = (z) => ctx.angle(z, floor + 0.01),
      sill = (z) => ctx.angle(z, ctx.sill(z)) + 0.012,
      split = (z) => ctx.angle(z, ctx.top(glassAft) + 0.02),
      side = shield.lipZ;
    lining({
      fromZ: aft,
      toZ: headZ,
      from: () => 0,
      // Up behind the header along the glass, so no strip of skin shows between them.
      to: (z) => (z < glassAft ? split(z) : ctx.angle(z, ctx.top(z)) - 0.002),
      material: m.liner,
      inset: [0.03, 0.013],
      cells: 8,
    });
    lining({
      fromZ: aft,
      toZ: glassAft,
      from: split,
      to: floorAngle,
      material: m.wall,
      inset: [0.013, 0.042],
      cells: 9,
    });
    lining({
      fromZ: glassAft,
      // Past the returns' outer edges, so the two cross instead of meeting on a slot.
      toZ: side + 0.07,
      from: sill,
      to: floorAngle,
      material: m.wall,
      inset: 0.042,
    });
    // Ahead of the panel's returns: the sides of the footwell, under the nose's own coaming.
    lining({
      fromZ: side + 0.05,
      toZ: footZ,
      from: (z) => ctx.angle(z, shield.foot - 0.2),
      to: floorAngle,
      material: m.bezel,
      inset: 0.024,
      cells: 4,
    });
  }
  /** Height of the inner roof at half-breadth x on station z. */
  function roofAt(z, x, inset = 0.04) {
    let lo = eye[1],
      hi = ctx.crown(z);
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (ctx.skin(z, mid) - inset > x) lo = mid;
      else hi = mid;
    }
    return lo;
  }
  /**
   * Overhead panel: a plane under the roof from forward edge zF to aft edge zA, halfWidth wide,
   * hanging `drop` below the roof at its edges, with a padded rim. Returns its surface, local Y
   * running aft.
   */
  function overhead({ zF, zA, halfWidth, drop = 0.03, material = m.panel, name = 'overhead' }) {
    const yF = roofAt(zF, halfWidth) - drop,
      yA = roofAt(zA, halfWidth) - drop,
      L = Math.hypot(zF - zA, yA - yF),
      S = surface(name, [0, (yF + yA) / 2, (zF + zA) / 2], [0, yA - yF, zA - zF]);
    sheet(S.d, rect(0, 0, halfWidth * 2, L, 0), material, [0, 0, -1]);
    // Side skirts up to the roof, as a strip of quads: triangulating the whole outline joined
    // runs of nearly collinear roof points into sliver triangles. Then the end plates.
    for (const side of [-1, 1])
      grid(
        cd,
        Array.from({ length: 6 }, (_, i) => {
          const z = lerp(zF, zA, i / 5);
          return [
            [side * halfWidth, lerp(yF, yA, i / 5), z],
            [side * (halfWidth + 0.015), roofAt(z, halfWidth, 0) + 0.01, z],
          ];
        }),
        material,
        [side, 0, 0],
      );
    for (const [z, y, way] of [
      [zF, yF, 1],
      [zA, yA, -1],
    ])
      sheet(
        cd,
        [
          [halfWidth, y, z],
          [-halfWidth, y, z],
          [-halfWidth, roofAt(z, halfWidth, 0) + 0.01, z],
          [halfWidth, roofAt(z, halfWidth, 0) + 0.01, z],
        ],
        material,
        [0, 0, way],
      );
    for (const side of [-1, 1])
      S.d.add(
        tube(
          [
            [side * halfWidth, -L / 2, 0.001],
            [side * halfWidth, L / 2, 0.001],
          ],
          0.007,
          6,
        ),
        material,
      );
    S.d.add(
      tube(
        [
          [-halfWidth - 0.006, -L / 2, 0.001],
          [halfWidth + 0.006, -L / 2, 0.001],
        ],
        0.009,
        6,
      ),
      material,
    );
    return { S, length: L };
  }
  /**
   * Side console along the wall: a top at y with a rounded inboard edge, from z0 (aft) to z1
   * (forward, under the panel's return), its face down to a recessed kick. Returns the top as a
   * surface, its origin over the middle of the console's length at `inboard` + half its width.
   */
  function sideConsole(side, { z0, z1, y, inboard, top = m.console, material = m.console }) {
    const count = Math.ceil((z1 - z0) / 0.12),
      zs = Array.from({ length: count + 1 }, (_, i) => lerp(z0, z1, i / count)),
      out = (z) => Math.max(inboard + 0.02, room(z, y, 0.035)),
      r = 0.02,
      kick = floor + 0.09;
    grid(
      cd,
      zs.map((z) => [
        [side * out(z), y, z],
        [side * (inboard + r), y, z],
      ]),
      top,
      [0, 1, 0],
    );
    grid(
      cd,
      zs.map((z) =>
        Array.from({ length: 4 }, (_, i) => {
          const a = (i * PI) / 6;
          return [side * (inboard + r - r * Math.sin(a)), y - r + r * Math.cos(a), z];
        }),
      ),
      top,
      [-side, 1, 0],
    );
    for (const [x0, y0, x1, y1] of [
      [inboard, y - r, inboard, kick],
      [inboard, kick, inboard + 0.05, kick],
      [inboard + 0.05, kick, inboard + 0.05, floor],
    ])
      sheet(
        cd,
        [
          [side * x0, y0, z0],
          [side * x0, y0, z1],
          [side * x1, y1, z1],
          [side * x1, y1, z0],
        ],
        material,
        x0 === x1 ? [-side, 0, 0] : [0, -1, 0],
      );
    sheet(
      cd,
      [
        [side * inboard, y - r, z0],
        [side * (inboard + r), y, z0],
        [side * out(z0), y, z0],
        [side * room(z0, floor, 0.035), floor, z0],
        [side * inboard, floor, z0],
      ],
      material,
      [0, 0, -1],
    );
    const mid = (z0 + z1) / 2;
    return Object.assign(
      surface(
        `console-${side > 0 ? 'L' : 'R'}`,
        [(side * (inboard + out(mid))) / 2, y + 0.001, mid],
        [0, 0, 1],
      ),
      { half: (out(mid) - inboard) / 2 },
    );
  }
  /** A padded ledge along the side wall under the window sills, z0 to z1: `drop` below the sill. */
  function sillLedge(z0, z1, { drop = 0.05, wide = 0.05, material = m.wall } = {}) {
    for (const side of [-1, 1]) {
      const rows = Array.from({ length: 9 }, (_, i) => {
        const z = lerp(z0, z1, i / 8),
          y = ctx.sill(z) - drop,
          x = room(z, y, 0.035),
          // Runs out at both ends.
          k = wide * Math.pow(Math.sin(PI * clamp01(0.08 + (0.84 * i) / 8)), 2 ** 0.5);
        return [
          [side * x, y + 0.012, z],
          [side * (x - k * 0.8), y + 0.01, z],
          [side * (x - k), y - 0.004, z],
          [side * (x - k * 0.85), y - 0.03, z],
          [side * room(z, y - 0.05, 0.035), y - 0.05, z],
        ];
      });
      grid(cd, rows, material, [-side, 1, 0]);
    }
  }
  /**
   * What hangs along the windscreen header: a sun visor folded on its rail over each pilot, and a
   * grab handle by the side window. `from` and `to` are the rail's stations, forward and aft. The
   * visors are the headliner's own grey with an edge and two hinges: a dark one folded flat against
   * the ceiling read as a hole in it.
   */
  function visors({ from = headZ - 0.06, to = glassAft + 0.35 } = {}) {
    const along = (z, side, down, off) => ctx.point(z, ctx.angle(z, ctx.top(z)) - down, side, -off);
    for (const side of [-1, 1]) {
      const zs = Array.from({ length: 8 }, (_, i) => lerp(from, to, i / 7));
      cd.add(
        tube(
          zs.map((z) => along(z, side, 0.05, 0.062)),
          0.006,
          6,
        ),
        m.metal,
      );
      // The leaf, folded up behind its rail.
      const leaf = Array.from({ length: 5 }, (_, i) => lerp(from - 0.1, from - 0.36, i / 4)),
        [near, far] = [0.066, 0.155];
      grid(
        cd,
        [near, far].map((down) => leaf.map((z) => along(z, side, down, 0.056))),
        m.liner,
        [-side, -1, 0],
      );
      const rim = [
        ...leaf.map((z) => along(z, side, near, 0.056)),
        ...leaf.toReversed().map((z) => along(z, side, far, 0.056)),
      ];
      cd.add(tube([...rim, rim[0]], 0.0035, 6), m.wall);
      for (const z of [leaf[1], leaf[3]])
        cd.add(
          bar(along(z, side, 0.046, 0.062), along(z, side, near + 0.008, 0.059), 0.008, 8),
          m.metal,
        );
      const a = along(glassAft + 0.28, side, 0.1, 0.03),
        b = along(glassAft + 0.06, side, 0.1, 0.03);
      const mid = (p, q, t, off) => p.map((v, i) => lerp(v, q[i], t) - (i === 0 ? side * off : 0));
      cd.add(tube([a, mid(a, b, 0.12, 0.05), mid(a, b, 0.88, 0.05), b], 0.009, 8), m.grip);
    }
  }
  /** Standby compass: a live card in a small case, its face at [x, y, z]. */
  function compass(x, y, z, { r = 0.027 } = {}) {
    const S = surface('compass', [x, y, z]);
    S.d.add(place(roundedBox([r * 2.9, r * 2.3, 0.075], 0.012, 1), [0, 0, 0.032]), m.grip);
    S.ins.headingDrum('card', [0, 0, -0.008], r, 'trueHeading');
  }
  /** Nosewheel steering tiller: a small wheel with a knob on the side console. */
  function tiller(S, x, y) {
    const { d } = S;
    d.add(new T.CylinderGeometry(0.02, 0.025, 0.03, 12).rotateX(PI / 2), m.grip, [x, y, -0.015]);
    d.add(new T.TorusGeometry(0.052, 0.009, 6, 20), m.grip, [x, y, -0.035]);
    d.add(bar([x + 0.052, y, -0.035], [x - 0.052, y, -0.035], 0.006, 8), m.grip);
    d.add(bar([x + 0.04, y + 0.016, -0.035], [x + 0.04, y + 0.016, -0.075], 0.009, 10), m.grip);
  }
  /**
   * A panel outline from v0 (bottom) to v1 (top) on surface S whose sides follow the skin, no
   * wider than `half`: corners alone let the skin curve away between them and show bare paint.
   */
  function skinContour(S, half, v0, v1, { steps = 8, margin = 0.035 } = {}) {
    const side = (s) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        const v = v0 + ((v1 - v0) * i) / steps,
          [, y, z] = S.world([s * half, v, 0.05]);
        return [s * Math.min(half, room(z, y, margin)), v];
      });
    return [...side(-1), ...side(1).reverse()];
  }
  /**
   * Close the nose ahead of the crew's feet: a wall across the fuselage at station z from the floor
   * up to `top`, and a ceiling at `top` from the main panel's foot (`from`) forward to it. Under the
   * panel the crew then sees the footwell, not the inside of the painted skin.
   */
  function footwell({ z, top, from, material = m.bezel, margin = 0.02 }) {
    const steps = 12,
      wall = [];
    for (let i = 0; i <= steps; i++) {
      const y = floor + ((top - floor) * i) / steps;
      wall.push([room(z, y, margin), y]);
    }
    sheet(
      cd,
      [...wall.map(([x, y]) => [x, y, z]), ...wall.reverse().map(([x, y]) => [-x, y, z])],
      material,
      [0, 0, -1],
    );
    const zs = [];
    for (let i = 0; i <= 6; i++) zs.push(from + ((z - from) * i) / 6);
    sheet(
      cd,
      [
        ...zs.map((zz) => [room(zz, top, margin), top, zz]),
        ...zs.reverse().map((zz) => [-room(zz, top, margin), top, zz]),
      ],
      material,
      [0, -1, 0],
    );
  }
  /** Flat floor from the bulkhead forward, clipped to the skin. */
  function floorPlate(fromZ, toZ) {
    const zs = [];
    for (let z = fromZ; z < toZ - 0.02; z += 0.1) zs.push(z);
    // Always to toZ itself: a 0.1 m step short of the footwell wall left a slot onto the belly.
    zs.push(toZ);
    const y = floor + 0.002;
    sheet(
      cd,
      [
        ...zs.map((z) => [room(z, y + 0.03, 0.02), y, z]),
        ...zs
          .slice()
          .reverse()
          .map((z) => [-room(z, y + 0.03, 0.02), y, z]),
      ],
      m.floor,
      [0, 1, 0],
    );
  }
  /**
   * The rear bulkhead at station z from floor to ceiling, with the cabin door in the middle:
   * `door` { x, w, h } in metres. Returns its surface, facing forward: local X runs to the
   * aircraft's right, the origin is the foot of the door.
   */
  function rearBulkhead(z, { door = {}, material = m.wall } = {}) {
    const { x = 0, w = 0.62, h = 1.78 } = door,
      top = ctx.crown(z) - 0.02,
      edge = Array.from({ length: 17 }, (_, i) => {
        const y = lerp(floor, top, ease(i / 16) * 0.35 + (0.65 * i) / 16);
        return [room(z, y, 0.012), y];
      });
    sheet(
      cd,
      [...edge.map(([ex, y]) => [ex, y, z]), ...edge.reverse().map(([ex, y]) => [-ex, y, z])],
      material,
      [0, 0, 1],
    );
    const S = surfaceOn('rear-bulkhead', [x, floor, z], [-1, 0, 0], [0, 1, 0]),
      tall = Math.min(h, top - floor - 0.12);
    // Frame, leaf, handle.
    for (const s of [-1, 1])
      beveledBox(
        S.d,
        [0.035, tall + 0.035, 0.03],
        [s * (w / 2 + 0.0175), tall / 2, -0.012],
        m.console,
        0.006,
      );
    beveledBox(S.d, [w + 0.07, 0.035, 0.03], [0, tall + 0.0175, -0.012], m.console, 0.006);
    plate(
      S,
      'door',
      0,
      tall / 2 + 0.006,
      w - 0.008,
      tall - 0.012,
      [
        (p) => {
          const line = '#00000040';
          p.rect(0, 0, w - 0.07, tall - 0.09, 'none', { r: 0.02, stroke: line, line: 0.004 });
          p.rect(0, -tall * 0.36, w * 0.6, tall * 0.14, '#5e656a', { r: 0.008 });
          for (let i = 0; i < 9; i++)
            p.rect(0, -tall * 0.36 + (i - 4) * tall * 0.014, w * 0.54, tall * 0.007, '#30363a');
          p.disc(0, tall * 0.33, 0.014, '#22272a', { stroke: '#9aa1a4', line: 0.004 });
          p.rect(0, tall * 0.43, w * 0.4, 0.036, '#e8e8e0', { r: 0.004 });
          p.text('CREW ONLY', 0, tall * 0.43, 0.017, { fill: '#a33129', max: w * 0.36 });
          p.rect(w * 0.36, 0, 0.07, 0.15, '#4c5358', { r: 0.008 });
        },
      ],
      { depth: 0.014, colour: style.door ?? wall, edge: '#4a5054', screws: false, density: 300 },
    );
    S.d.add(
      bar([-w * 0.36, 0.04 + tall / 2, -0.034], [-w * 0.36, tall / 2 - 0.04, -0.034], 0.009, 8),
      m.metal,
    );
    return Object.assign(S, {
      door: w / 2 + 0.04,
      top: top - floor,
      at: (y) => room(z, floor + y, 0.012),
    });
  }
  /** An observer's seat folded against the rear bulkhead at x on its surface. */
  function jumpSeat(S, x, { w = 0.38, y = 0.46, material } = {}) {
    const cloth = material ?? seatPalette.cushion;
    beveledBox(S.d, [w, 0.5, 0.045], [x, y + 0.62, -0.04], cloth, 0.016);
    beveledBox(S.d, [w, 0.36, 0.06], [x, y + 0.14, -0.05], cloth, 0.018);
    S.d.box([w * 0.94, 1.0, 0.02], [x, y + 0.4, -0.012], m.grip);
  }

  // ---------------------------------------------------------------- crew stations
  const seatPalette = Object.fromEntries(
    Object.entries({ cushion: '#4a4f52', trim: '#383c3f', shell: '#565c5f', ...style.seat }).map(
      ([part, colour]) => [part, flat(`seat-${part}`, colour, { roughness: 0.93 })],
    ),
  );
  /** A crew seat under an eye: the seat reference point is 0.78 m below it (cockpit-seats.mjs). */
  const seat = (x, { z = eye[2] - 0.09, ...options } = {}) =>
    crewSeat(cd, 'airline', {
      at: [x, eye[1] - 0.78, z],
      floor: eye[1] - 0.78 - floor,
      palette: seatPalette,
      ...options,
    });
  /**
   * One hung airliner rudder pedal at its pad centre, by type. boeing: the parts library's broad
   * rounded plate and heel rest; airbus: a tapered pad, wider at the toe, under a raised toe-brake
   * strip; embraer: a squarer pad in a cast frame with a heel cup. Each arm rises forward to the
   * pedal shaft under the panel.
   */
  function pedalPart(d, variant, side) {
    if (variant === 'boeing') return pedalGeometry(d, { style: 'airliner', side, palette: parts });
    const pad = batch(),
      slab = (wb, wt, h, t, z = 0, n = 16) =>
        loftUp(
          [-1, -0.86, 0.86, 1].map((f, i) => {
            const end = i === 0 || i === 3,
              w = (wb + ((wt - wb) * (f + 1)) / 2) * (end ? 0.93 : 1);
            return {
              y: (f * h) / 2,
              points: contour(0, z, w / 2, (t / 2) * (end ? 0.6 : 1), n, 4),
            };
          }),
        );
    let top;
    if (variant === 'airbus') {
      pad.add(parts.steel, slab(0.095, 0.13, 0.18, 0.016));
      pad.add(parts.tread, slab(0.078, 0.11, 0.135, 0.006, -0.009));
      pad.add(parts.steel, bar([-0.06, 0.074, -0.012], [0.06, 0.074, -0.012], 0.0065, 12));
      pad.add(parts.steel, place(roundedBox([0.1, 0.014, 0.04], 0.005), [0, -0.094, -0.016]));
      top = 0.09;
    } else {
      pad.add(parts.alloy, slab(0.13, 0.13, 0.165, 0.014));
      pad.add(parts.tread, slab(0.105, 0.105, 0.13, 0.006, -0.008));
      // Heel cup: a curved lip across the foot of the pad, a guard up its outboard edge.
      pad.add(
        parts.alloy,
        tube(
          [
            [-0.06, -0.085, -0.004],
            [0, -0.094, -0.034],
            [0.06, -0.085, -0.004],
          ],
          0.007,
          12,
        ),
      );
      pad.add(
        parts.alloy,
        place(roundedBox([0.008, 0.12, 0.03], 0.003), [side * 0.067, -0.01, -0.012]),
      );
      top = 0.1;
    }
    pad.add(
      parts.alloy,
      tube(
        [
          [0, top * 0.8, 0.01],
          [0, top + 0.05, 0.05],
          [0, top + 0.11, 0.12],
        ],
        0.011,
        12,
      ),
    );
    emit(d, pad.map, [0, 0, 0], [variant === 'airbus' ? 0.22 : 0.26, 0, 0]);
  }
  /** Rudder pedals: two per station, live, right pedal forward for right yaw, hung from a shaft. */
  function pedals(x, z, { spread = 0.13, rise = 0.12, tag = '', variant = 'boeing' } = {}) {
    for (const side of [-1, 1]) {
      const g = group(cabin, n(`pedal${tag}-${x > 0 ? 'L' : 'R'}-${side > 0 ? 'left' : 'right'}`), [
          x + side * spread,
          floor + rise,
          z,
        ]),
        d = detailKit(g, g.name);
      pedalPart(d, variant, side);
      d.finish();
      bind({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: side > 0 ? -0.05 : 0.05,
      });
    }
    // The pedal shaft the arms hang from, and its hangers up into the footwell.
    const shaftY = floor + rise + 0.175,
      shaftZ = z + 0.16;
    cd.add(
      bar([x + spread + 0.05, shaftY, shaftZ], [x - spread - 0.05, shaftY, shaftZ], 0.016, 14),
      m.grip,
    );
    for (const s of [-1, 1])
      cd.box([0.03, 0.3, 0.05], [x + s * (spread + 0.04), shaftY + 0.13, shaftZ], m.grip);
  }
  /** The housing between a pilot's pedals (their adjuster and the column's linkage): a grey box
   * tapering up to the panel, wider and nearer at its foot, with a dark slot down its face. */
  function pedalHousing(x, { top, zTop, foot = floor + 0.05, zFoot, wTop = 0.075, wFoot = 0.14 }) {
    const at = (t, s, dx = 0) => [
      x + s * (lerp(wTop, wFoot, t) / 2 - dx),
      lerp(top, foot, t),
      lerp(zTop, zFoot, t),
    ];
    grid(
      cd,
      [0, 0.5, 1].map((t) => [at(t, 1), at(t, -1)]),
      m.console,
      [0, 0, -1],
    );
    for (const s of [-1, 1])
      sheet(
        cd,
        [at(0, s), at(1, s), [at(1, s)[0], foot, zTop + 0.05], [at(0, s)[0], top, zTop + 0.05]],
        m.console,
        [s, 0, 0],
      );
    sheet(
      cd,
      [0.1, 0.9].flatMap((t, i) => {
        const p = [at(t, 1), at(t, -1)].map(([, y, z], k) => [
          x + (k ? -0.012 : 0.012),
          y,
          z - 0.002,
        ]);
        return i ? p.reverse() : p;
      }),
      m.grip,
      [0, 0, -1],
    );
    cd.add(disc(0.028, 0.012, [x, top - 0.03, zTop - 0.004], [PI / 2, 0, 0], 14), m.grip);
  }
  /**
   * Control column and wheel. style 'boeing' (W wheel, floor column), 'ram' (ram's-horn wheel),
   * 'panel' (column from under the panel). wheel: [y, z] of the hub; pivot: [y, z] of the column foot.
   * badge: the material of the roundel on a ram's-horn hub.
   */
  function yoke(
    x,
    {
      wheel,
      pivot,
      style = 'ram',
      width = 0.36,
      tag = '',
      color,
      gripColor,
      hubColor,
      badge = parts.white,
    },
  ) {
    const body = color ? flat(`yoke-${color.slice(1)}`, color) : m.grip,
      grips = gripColor ? flat(`grip-${gripColor.slice(1)}`, gripColor) : m.grip;
    const side = x > 0 ? 'L' : 'R',
      col = group(cabin, n(`yoke-column${tag}-${side}`), [x, pivot[0], pivot[1]]),
      cdk = detailKit(col, col.name),
      hub = [0, wheel[0] - pivot[0], wheel[1] - pivot[1]],
      hubMaterial = hubColor ? flat(`hub-${hubColor.slice(1)}`, hubColor) : body;
    // Column: a ribbed rubber gaiter where it leaves the floor, a straight tube, then a gooseneck
    // that bends aft into the wheel's hub.
    const [, h, a] = hub,
      thick = style === 'boeing' ? 0.03 : 0.036;
    cdk.add(
      lathe(
        [
          [0.075, 0],
          [0.068, 0.018],
          [0.05, 0.03],
          [0.048, 0.052],
          [thick + 0.006, 0.08],
          [thick + 0.004, 0.09],
        ],
        14,
        28,
      ),
      parts.tread,
    );
    cdk.add(
      tube(
        [
          [0, 0.07, 0],
          [0, h * 0.6, 0.012],
          [0, h * 0.82, 0.004],
          [0, h * 0.94, a * 0.35 + 0.02],
          [0, h, a + 0.075],
          [0, h, a + 0.045],
        ],
        thick,
        16,
      ),
      body,
    );
    cdk.box([0.17, 0.016, 0.24], [0, 0.008, 0], m.grip);
    cdk.finish();
    const w = group(col, n(`yoke${tag}-${side}`), hub),
      wd = detailKit(w, w.name),
      half = width / 2;
    // A collar where the gooseneck enters the hub.
    wd.add(bar([0, 0, 0.012], [0, 0, 0.05], thick + 0.006, 18), hubMaterial);
    if (style === 'boeing') {
      // The 737 wheel: horns with trim switches and the autopilot disconnect, a broad flat rim,
      // and the checklist clip standing over the hub.
      yokeGeometry(wd, {
        style: 'boeing',
        width,
        palette: { ...parts, grip: grips, steel: hubMaterial },
      });
      // The card: a black placard with the taxi and take-off checks in white (the photograph's).
      controlPlate(w, `${w.name}-card`, {
        at: [0, 0.085, -0.028],
        rotation: [-0.12, 0, 0],
        size: [0.092, 0.122],
        depth: 0.004,
        colour: '#191b1c',
        ink: '#dcdcd4',
        screws: false,
        moving: true,
        density: 1500,
        items: [
          (p) => {
            p.rect(0, 0, 0.086, 0.116, 'none', { r: 0.002, stroke: '#dcdcd4', line: 0.0006 });
            p.text('BEFORE TAXI', 0, 0.047, 0.0052);
            for (const [i, [item, answer]] of [
              ['GENERATORS', 'ON'],
              ['PROBE HEAT', 'ON'],
              ['ANTI-ICE', 'AS REQD'],
              ['ISOLATION VALVE', 'AUTO'],
              ['START SWITCHES', 'CONT'],
              ['RECALL', 'CHECKED'],
              ['AUTOBRAKE', 'RTO'],
              ['START LEVERS', 'IDLE'],
              ['FLT CONTROLS', 'CHECKED'],
              ['GROUND EQUIP', 'CLEAR'],
            ].entries()) {
              const y = 0.036 - i * 0.0092;
              p.text(item, -0.04, y, 0.0036, { anchor: 'start', max: 0.046 });
              p.text(answer, 0.04, y, 0.0036, { anchor: 'end', max: 0.03 });
            }
          },
        ],
      });
      wd.add(bar([0.04, 0.142, -0.035], [-0.04, 0.142, -0.035], 0.0045, 12), parts.alloy);
      for (const t of [-0.032, 0.032]) wd.box([0.006, 0.05, 0.006], [t, 0.04, -0.03], parts.alloy);
    } else {
      // The E-Jet wheel (SP-LIN deck photograph): from a deep hub block each arm sweeps out and up
      // into a horn raked outboard, capped by a switch head (trim on top, the autopilot
      // disconnect outboard), all in the deck's light grey with rubber on the grips.
      const k = half / 0.19;
      for (const s of [-1, 1]) {
        wd.add(
          tube(
            [
              [s * 0.05 * k, -0.018, 0],
              [s * 0.105 * k, -0.002, -0.006],
              [s * 0.14 * k, 0.04, -0.012],
            ],
            0.017,
            14,
          ),
          body,
        );
        wd.add(
          place(
            loftUp([
              { y: 0, points: contour(0, 0, 0.018, 0.021, 14, 2.2) },
              { y: 0.04, points: contour(0, -0.002, 0.02, 0.023, 14, 2.2) },
              { y: 0.085, points: contour(0, -0.002, 0.019, 0.022, 14, 2.2) },
              { y: 0.1, points: contour(0, 0, 0.016, 0.019, 14, 2.2) },
            ]),
            [s * 0.138 * k, 0.035, -0.012],
            [0, 0, -s * 0.42],
          ),
          grips,
        );
        const head = [s * (0.138 * k + 0.044), 0.13, -0.012];
        wd.add(place(roundedBox([0.046, 0.028, 0.042], 0.009), head, [0, 0, -s * 0.42]), body);
        wd.add(
          place(roundedBox([0.012, 0.006, 0.012], 0.002), [head[0] - s * 0.004, 0.145, -0.016]),
          parts.black,
        );
        wd.add(
          disc(0.0055, 0.006, [head[0] + s * 0.022, 0.124, -0.012], [0, 0, PI / 2]),
          parts.red,
        );
      }
      wd.add(place(roundedBox([0.12, 0.075, 0.055], 0.014), [0, -0.028, 0]), hubMaterial);
      wd.add(place(roundedBox([0.07, 0.04, 0.004], 0.005), [0, -0.02, -0.029]), m.bezel);
      // The maker's roundel on the column's face.
      wd.add(disc(0.018, 0.003, [0, -0.02, -0.031], [PI / 2, 0, 0], 18), badge);
    }
    wd.finish();
    bind({ node: col.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.11 });
    bind({ node: w.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.75 });
  }
  /** Side-stick in its stepped rubber boot on the outboard console. base: [y, z] of the boot. */
  function sideStick(x, { base, tag = '' }) {
    const side = x > 0 ? 'L' : 'R',
      g = group(cabin, n(`side-stick${tag}-${side}`), [x, base[0] + 0.03, base[1]]),
      d = detailKit(g, g.name);
    // The parts library's Airbus grip, raked a little forward on a short shaft out of its gaiter.
    stickGeometry(d, { style: 'airbus', height: 0.1, rake: 0.012, shaft: 0.011, palette: parts });
    d.finish();
    for (const [i, w] of [0.15, 0.125, 0.1].entries())
      cd.add(
        place(roundedBox([w, 0.014, w * 1.05], 0.005, 1, 1), [
          x,
          base[0] + 0.006 + i * 0.012,
          base[1],
        ]),
        i % 2 ? m.console : m.panel,
      );
    bind({ node: g.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.28 });
    bind({ node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.32 });
  }
  /**
   * Thrust levers, live, one per engine, on a pedestal surface: pivots under the slots, forward is
   * +Y. `draw(kit, index, x)` draws a lever standing +Y from its pivot (a parts-library lever or
   * the type's own). Each lever follows its own engine's power, which falls back to the common
   * throttle, and is that engine's cockpit control; `cover` { w, h, t, items } is the quadrant
   * housing the levers run in, which the crew takes as all the throttles together.
   */
  function thrustLevers(S, { xs, y = 0, draw, travel = 0.9, rest = -0.45, slot = 0.16, cover }) {
    const { w, h, t = 0.016, dy = 0, items = [], ...look } = cover,
      hub = group(S.g, n('thrust-quadrant'), [0, y + dy, 0]);
    // Its own mesh, not joined to the other panels: the crew's hand takes hold of it.
    controlPlate(hub, `${hub.name}-cover`, {
      size: [w, h],
      depth: t,
      colour: style.plate ?? style.panel,
      ink: style.lettering ?? '#e9ebe4',
      screws: false,
      moving: true,
      items: [
        (p) => {
          for (const x of xs) p.rect(-x, -dy, 0.012, slot, '#0e1011', { r: 0.004 });
        },
        ...items,
      ],
      ...look,
    });
    hub.userData.aircraftControl = { action: 'power' };
    return xs.map((lx, i) =>
      live(S.g, `thrust-lever-${i + 1}`, [lx, y - 0.02, 0.06], {
        rest: [rest, 0, 0],
        stand: true,
        draw: (d) => draw(d, i, lx),
        binding: {
          source: `engines.${engineIds[i]}.power`,
          property: 'rotation',
          axis: 'x',
          scale: travel,
        },
        control: { action: 'power', engine: engineIds[i], motion: null },
      }),
    );
  }
  /** Flap lever, live, in a gate lettered with its `marks`: forward for flaps up. */
  function flapLever(S, { x, y = 0, rest = 0.35, travel = -0.7, slot = 0.14, draw, ...plateOf }) {
    gate(S, 'flap-gate', x, y, { w: 0.056, h: slot + 0.035, title: 'FLAPS', ...plateOf });
    return live(S.g, 'flap-lever-1', [x, y - 0.02, 0.06], {
      rest: [rest, 0, 0],
      stand: true,
      draw,
      binding: {
        source: 'flapPosition',
        property: 'rotation',
        axis: 'x',
        scale: travel,
        responseSeconds: 0.4,
      },
    });
  }
  /** Speed brake lever, live: forward and down at rest, pulled aft to extend. */
  function speedBrakeLever(
    S,
    { x, y = 0, rest = 0.3, travel = -0.6, slot = 0.12, draw, ...plateOf },
  ) {
    gate(S, 'speedbrake-gate', x, y, {
      w: 0.056,
      h: slot + 0.035,
      title: 'SPEED BRAKE',
      ...plateOf,
    });
    return live(S.g, 'speedbrake-1', [x, y - 0.02, 0.06], {
      rest: [rest, 0, 0],
      stand: true,
      draw,
      control: { action: 'speedBrake', motion: { property: 'rotation', axis: 'x', scale: travel } },
    });
  }
  /** A box console with a sloped top, profile given in the body frame as [z, y] from fore to aft. */
  function prism(profile, x, halfWidth, material = m.panel, d = cd, skip = []) {
    for (const side of [-1, 1])
      sheet(
        d,
        [
          ...profile.map(([z, y]) => [x + side * halfWidth, y, z]),
          [x + side * halfWidth, floor, profile.at(-1)[0]],
          [x + side * halfWidth, floor, profile[0][0]],
        ],
        material,
        [side, 0, 0],
      );
    for (let i = 0; i < profile.length - 1; i++) {
      if (skip.includes(i)) continue;
      const [z0, y0] = profile[i],
        [z1, y1] = profile[i + 1];
      sheet(
        d,
        [
          [x + halfWidth, y0, z0],
          [x - halfWidth, y0, z0],
          [x - halfWidth, y1, z1],
          [x + halfWidth, y1, z1],
        ],
        material,
        [0, z0 - z1, y1 - y0],
      );
    }
    const [zl, yl] = profile.at(-1);
    sheet(
      d,
      [
        [x + halfWidth, yl, zl],
        [x - halfWidth, yl, zl],
        [x - halfWidth, floor, zl],
        [x + halfWidth, floor, zl],
      ],
      material,
      [0, 0, -1],
    );
  }
  /** Surface frame on segment i of a prism profile, origin at the segment's midpoint. */
  function onSegment(name, profile, i, x = 0) {
    const [z0, y0] = profile[i],
      [z1, y1] = profile[i + 1];
    // Reading up the segment is toward its forward end.
    return surface(name, [x, (y0 + y1) / 2, (z0 + z1) / 2], [0, y0 - y1, z0 - z1]);
  }

  function finish() {
    for (const ins of instruments) {
      bindings.push(...ins.bindings);
      Object.assign(derived, ins.derived);
    }
    for (const d of kits) d.finish();
    return { nodes: ['cockpit'], sources, derived, bindings };
  }
  return {
    cabin,
    m,
    n,
    cd,
    eye,
    floor,
    room,
    bind,
    surface,
    surfaceOn,
    grid,
    panelSheet,
    display,
    cdu,
    plate,
    gearLights,
    gearLever,
    gate,
    palmRest,
    handle,
    trimWheel,
    glareshield,
    sideReturns,
    lining,
    walls,
    roofAt,
    overhead,
    sideConsole,
    sillLedge,
    visors,
    compass,
    headZ,
    tiller,
    skinContour,
    footwell,
    floorPlate,
    rearBulkhead,
    jumpSeat,
    seat,
    pedals,
    pedalHousing,
    yoke,
    sideStick,
    thrustLevers,
    flapLever,
    speedBrakeLever,
    live,
    parts,
    prism,
    onSegment,
    finish,
  };
}
