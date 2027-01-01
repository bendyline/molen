/** Rafale C, clean configuration. Reference scope and uncertainty: reference-review.json.
 * Metres, +Z forward, +X pilot left. The hull's lines are in rafale-c-shape.mjs and the cockpit in
 * rafale-c-cockpit.mjs; this file skins the hull and adds everything that is attached to it.
 */
import { lathe, place, tube } from './cockpit-parts.mjs';
import { bowMirror } from './fighter-tub.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  group,
  mat,
  outline,
  sheet,
  skin,
  T,
} from './mesh-kit.mjs';
import { rafaleCockpit } from './rafale-c-cockpit.mjs';
import {
  BOW,
  ENGINE,
  FIN,
  finLead,
  GLASS_END,
  GLASS_TAIL,
  glassAt,
  HINGE,
  LIP,
  MERGE,
  plateEdge,
  plateLine,
  RADOME,
  REAR_FRAME,
  STATIONS,
  section,
  sectionHalf,
  sillAt,
  TAIL,
  WINDSCREEN,
  WING_TIP,
  wingAt,
  wingHalf,
} from './rafale-c-shape.mjs';
import { stripSkin } from './ruled-skin.mjs';

export const rafaleFrame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.65,
  cy: 1.95,
  ry: 0.65,
  cabinZ: 4.07,
  cabinWidth: 0.98,
  eye: [0, 2.97, 4.07],
  panelZ: 4.92,
  floor: 1.5,
});

const SIDES = [1, -1];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const V = (p) => new T.Vector3(...p);
/** Rows for one side of the aircraft; authored on +X. */
const mirrored = (rows, side) => rows.map((row) => row.map(([x, y, z]) => [side * x, y, z]));
/** The same 2-D polyline moved `out` to its outer side (left of its direction, seen from ahead). */
const offsetRow = (row, out) =>
  row.map(([x, y], j) => {
    const a = row[Math.max(0, j - 1)],
      b = row[Math.min(row.length - 1, j + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / l) * out, y + ((b[0] - a[0]) / l) * out];
  });
/** Point at fraction f of a polyline's length. */
function alongRow(row, f) {
  const lengths = row.slice(1).map((p, i) => Math.hypot(p[0] - row[i][0], p[1] - row[i][1]));
  let left = clamp01(f) * lengths.reduce((a, b) => a + b, 0),
    i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  return mix(row[i], row[i + 1], lengths[i] ? Math.min(1, left / lengths[i]) : 0);
}
/** Piecewise-linear table lookup. */
function lookup(table, t) {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < t) i++;
  const [a, b] = [table[i - 1], table[i]];
  return lerp(a[1], b[1], clamp01((t - a[0]) / (b[0] - a[0])));
}
/** A closed shell on a curved patch: rows of 3D points and the same rows moved inward. */
function shell(d, outer, inner, paint, lining, flip) {
  const n = outer[0].length - 1,
    edge = (row, back) => row.map((p, i) => [p, back[i]]);
  stripSkin(d, [
    { rows: outer, material: paint, flip },
    { rows: inner, material: lining, flip: !flip },
    {
      rows: edge(
        outer.map((r) => r[n]),
        inner.map((r) => r[n]),
      ),
      material: lining,
      flip,
    },
    {
      rows: edge(
        outer.map((r) => r[0]),
        inner.map((r) => r[0]),
      ),
      material: lining,
      flip: !flip,
    },
    { rows: edge(outer[0], inner[0]), material: lining, flip },
    { rows: edge(outer.at(-1), inner.at(-1)), material: lining, flip: !flip },
  ]);
}

export function buildRafaleC(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Rafale-gray', '#939a9d', { side: T.DoubleSide }),
    radome = mat('Rafale-radome', '#868e92', { side: T.DoubleSide }),
    seal = mat('Rafale-seal', '#343b3e', { side: T.DoubleSide }),
    metal = mat('Rafale-alloy', '#a4aaad', { metalness: 0.7 }),
    exhaust = mat('Rafale-exhaust', '#4b4a47', {
      metalness: 0.55,
      roughness: 0.5,
      side: T.DoubleSide,
    }),
    // The inside of the canopy frames and rails: matt black-gray, without the seal's blue cast.
    lining = mat('Rafale-canopy-lining', '#43464a', {
      metalness: 0,
      roughness: 0.92,
      side: T.DoubleSide,
    }),
    duct = mat('Rafale-duct', '#14191c', { roughness: 0.9, side: T.DoubleSide }),
    antenna = mat('Rafale-antenna', '#5d7c70', { roughness: 0.7 }),
    strip = mat('Rafale-formation-strip', '#c0a277', { roughness: 0.7, side: T.DoubleSide }),
    glass = mat('Rafale-glass', '#b7b19b', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.12,
    });
  const d = detailKit(root, 'Rafale-airframe'),
    bindings = [];
  /** Turn a node's rest frame so `axis` lies along its hinge line, keeping its geometry in place. */
  const hinge = (g, axis, direction) => {
    const mount = group(g.parent, `${g.name}-mount`, g.position.toArray());
    mount.quaternion.setFromUnitVectors(V(axis), V(direction).normalize());
    const inv = mount.quaternion.clone().invert();
    g.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inv);
    });
    mount.add(g);
    g.position.set(0, 0, 0);
  };
  const exposed = (g) =>
    bindings.push({ node: g.name, source: 'gearExposed', property: 'visible', scale: 1 });

  hull(d, { paint, radome, seal, duct, antenna });
  markings(d, { seal, strip, duct, metal, tile: antenna });
  wings(root, d, { paint, seal, metal }, bindings, hinge);
  canards(root, d, { paint, seal, metal }, bindings);
  fin(root, d, { paint, seal, duct, metal, strip }, bindings, hinge);
  nozzles(d, { paint, seal, duct, exhaust });
  noseFittings(d, { paint, seal, metal, glass, duct });
  undercarriage(root, { paint, seal, metal, duct }, bindings, hinge, exposed);
  canopy(root, d, { paint, lining, glass });
  d.finish();

  const { stations: controlStations, hud, ...interior } = rafaleCockpit(root, { metal, glass });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.28] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.24] },
    elevonLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    elevonRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...rafaleFrame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.61, 1.92, -5.4] },
      { id: 'engine-2', position: [-0.61, 1.92, -5.4] },
    ],
    visual: {
      rotors: [],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings },
      interior,
      hud,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

/** The body, its two intake trunks, and the splitter plates and ducts inside them. */
function hull(d, { paint, radome, seal, duct, antenna }) {
  const rows = STATIONS.flatMap((z) =>
    z === HINGE
      ? [
          { z, strips: section(z, false) },
          { z, strips: section(z, true) },
        ]
      : [{ z, strips: section(z) }],
  );
  const named = (name) =>
    rows.filter((r) => r.strips[name]).map((r) => r.strips[name].map((p) => [...p, r.z]));
  const nose = (i) => (STATIONS[i] > RADOME ? radome : paint);
  // Ahead of the elevon the wing covers the body's edge; behind it the shelf shows its own, and
  // the step back to it from the wing root.
  const shelf = rows
    .filter((r) => r.z <= HINGE)
    .map(({ z, strips }) => [strips.cowlTop.at(-1), strips.cowlLow[0]].map((p) => [...p, z]));
  // The lip: the cowl's skin turns over a thin rounded edge and runs back as the duct's wall,
  // which goes dark a hand's breadth inside and narrows toward the engine.
  const at = section(LIP),
    mouth = [...at.cowlTop, ...at.cowlLow.slice(1)],
    centre = [0.84, 1.56],
    DUCT_END = 1.68;
  const lining = [
    [0, 0],
    [0.011, 0.005],
    [0.006, 0.012],
    [-0.04, 0.018],
    [-0.17, 0.022],
    [-0.5, 0.03],
    [-1, 0.03],
    [DUCT_END - LIP, 0.03],
  ].map(([dz, inset]) =>
    offsetRow(mouth, -inset).map((p) => [
      ...mix(p, centre, 0.22 * clamp01((-dz - 0.17) / 1.25)),
      LIP + dz,
    ]),
  );
  // The splitter plate: 3.4 cm thick with a rounded leading edge, standing off the body.
  const plate = (depth, out) =>
    plateEdge.map((edge, j) => {
      const z = Math.max(DUCT_END, edge - depth),
        p = offsetRow(plateLine(z), out)[j];
      return [...(out > 0 ? mix(p, centre, 0.22 * clamp01((LIP - z - 0.17) / 1.25)) : p), z];
    });
  const body = [1.1, 0.8, 0.5, 0.25, 0.1, 0.03, 0.007].map((t) =>
      plate(t, t > 0.02 ? -0.017 : -0.011),
    ),
    inside = [0.007, 0.03, 0.1, 0.24, 0.5, 0.9, 1.3, 1.7].map((t) =>
      plate(t, t > 0.02 ? 0.017 : 0.011),
    ),
    plateRows = [...body, plate(0, 0), ...inside],
    plateDark = body.length + 4;
  // The slot between the plate and the body ends in a wedge that parts the slow air up and down.
  // Its tip sweeps aft along the cowl's top, where the slot narrows until the two surfaces join.
  const wedge = Array.from({ length: 19 }, (_, i) => i / 18).map((f) => {
    const tip = 2.84 - 1.3 * Math.pow(clamp01((f - 0.72) / 0.28), 1.4),
      back = Math.max(MERGE, tip - 0.3),
      onBody = (z) => alongRow([...section(z).under].reverse(), f),
      onPlate = (z) =>
        alongRow(
          [...plateLine(z)].reverse(),
          lookup(
            [
              [0, 0],
              [0.36, 0.45],
              [0.634, 0.79],
              [0.9, 0.96],
              [1, 1],
            ],
            f,
          ),
        );
    return [
      [...onBody(back), back],
      [...mix(onBody(tip), onPlate(tip), 0.5), tip],
      [...onPlate(back), back],
    ];
  });
  const strips = [];
  for (const side of SIDES) {
    const flip = side < 0,
      add = (r, material, turn = false) =>
        strips.push({ rows: mirrored(r, side), material, flip: turn ? !flip : flip });
    add(named('shoulder'), nose);
    add(named('under'), nose);
    add(named('belly'), nose);
    add(named('spine'), paint);
    add(named('cowlTop'), paint);
    add(named('cowlLow'), paint);
    add(shelf, paint);
    add(lining, (i) => (i < 4 ? paint : duct), true);
  }
  stripSkin(d, strips);
  const fittings = [];
  for (const side of SIDES) {
    const flip = side < 0;
    fittings.push(
      { rows: mirrored(plateRows, side), material: (i) => (i < plateDark ? paint : duct), flip },
      { rows: mirrored(wedge, side), material: paint, flip },
    );
    // The plate's ends: its exposed top corner and the point of its foot.
    for (const j of [0, plateEdge.length - 1]) {
      const end = [0, 1, 2, 3, 4].map((k) => [
        body[body.length - 1 - k][j],
        inside[Math.min(k, 3)][j],
      ]);
      fittings.push({ rows: mirrored(end, side), material: paint, flip: j ? flip : !flip });
    }
  }
  stripSkin(d, fittings);
  for (const side of SIDES) {
    sheet(
      d,
      mirrored([[...lining.at(-1), ...[...plateRows.at(-1)].reverse()]], side)[0],
      duct,
      [0, 0, 1],
    );
    // SPECTRA antenna fairing on the lower outer corner of each cowl: a five-sided front face
    // with a greenish dielectric panel, fading into the cowl behind it.
    const face = [
        [1.262, 1.418],
        [1.165, 1.422],
        [1.112, 1.35],
        [1.112, 1.262],
        [1.235, 1.262],
      ],
      mid = [
        [1.278, 1.43],
        [1.16, 1.42],
        [1.09, 1.33],
        [1.1, 1.258],
        [1.245, 1.265],
      ],
      tail = [
        [1.288, 1.435],
        [1.24, 1.4],
        [1.2, 1.35],
        [1.185, 1.318],
        [1.25, 1.37],
      ];
    const rings = [
      [face.map((p) => mix(p, [1.18, 1.345], 0.12)), 2.98],
      [face, 2.95],
      [mid, 2.72],
      [tail, 2.16],
    ].map(([ring, z]) => mirrored([ring.map((p) => [...p, z])], side)[0]);
    skin(d, rings, paint, { crease: 25, caps: [false, false] });
    sheet(d, rings[0], antenna, [0, 0, 1]);
  }
  // The flat bulkhead around the nozzles.
  const end = section(TAIL),
    half = ['spine', 'shoulder', 'cowlTop', 'cowlLow', 'belly'].flatMap((name) =>
      name === 'belly' ? end[name] : end[name].slice(0, -1),
    );
  sheet(
    d,
    [
      ...half,
      ...[...half]
        .reverse()
        .slice(1, -1)
        .map(([x, y]) => [-x, y]),
    ].map((p) => [...p, TAIL]),
    seal,
    [0, 0, -1],
  );
  // The shelf beside each inboard elevon ends in a flare dispenser: a frame round four tubes.
  for (const side of SIDES) {
    beveledBox(d, [0.17, 0.142, 0.1], [side * 1.405, 1.795, TAIL - 0.03], seal, 0.01);
    for (const [dx, dy] of [
      [-0.036, 0.03],
      [0.036, 0.03],
      [-0.036, -0.03],
      [0.036, -0.03],
    ])
      d.add(
        place(
          lathe(
            [
              [0, 0],
              [0.024, 0],
              [0.024, 0.02],
              [0.016, 0.03],
              [0, 0.032],
            ],
            12,
          ),
          [side * (1.405 + dx), 1.795 + dy, TAIL - 0.076],
          [-Math.PI / 2, 0, 0],
        ),
        antenna,
      );
  }
}

/** Points [x, y, z] of one strip of the section at z, `lift` off the skin. */
const onStrip = (name, z, lift, aft) =>
  offsetRow(section(z, aft)[name], lift).map((p) => [...p, z]);

/** Panel joints, dielectric strips, vents and dispensers laid on the hull's own lines. */
function markings(d, { seal, strip, duct, metal, tile }) {
  const line = (points, radius = 0.003) => outline(d, points, radius, seal, false);
  const station = (z) => STATIONS.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a));
  const around = (z, names) => {
    const s = section(z),
      half = names.flatMap((name, i) => (i ? s[name].slice(1) : s[name])).map((p) => [...p, z]);
    return half;
  };
  // Rings run exactly along stations of the skin, so they sit on it all the way round.
  for (const [z, names] of [
    [RADOME, ['shoulder', 'under', 'belly']],
    [station(4.93), ['shoulder', 'under', 'belly']],
    [station(3.5), ['shoulder']],
    [MERGE, ['spine', 'shoulder', 'cowlTop']],
    [station(0.1), ['spine', 'shoulder']],
    [station(-2), ['spine', 'shoulder']],
    [station(-4.6), ['shoulder', 'cowlTop']],
  ])
    for (const side of SIDES) line(mirrored([around(z, names)], side)[0]);
  for (const [z, names] of [
    [station(2.1), ['cowlTop', 'cowlLow', 'belly']],
    [station(0.1), ['cowlLow', 'belly']],
    [station(-2), ['cowlLow', 'belly']],
    [station(-4.6), ['cowlLow', 'belly']],
  ])
    for (const side of SIDES) line(mirrored([around(z, names)], side)[0]);
  const run = (name, j, from, to) => {
    const zs = STATIONS.filter((z) => z <= from && z >= to);
    for (const side of SIDES)
      line(mirrored([zs.map((z) => [...section(z, z < HINGE)[name][j], z])], side)[0]);
  };
  run('shoulder', 3, station(0.95), TAIL);
  run('shoulder', 5, station(4.93), station(3.5));
  run('cowlLow', 14, station(2.1), station(-0.05));
  run('cowlLow', 11, station(-2), TAIL);
  run('under', 5, station(5.65), station(3.6));
  /** A patch of skin between two stations and two columns of a strip. */
  const patch = (name, [from, to], [a, b], material, lift = 0.004, sides = SIDES) => {
    const zs = [from, ...STATIONS.filter((z) => z < from - 0.01 && z > to + 0.01), to];
    stripSkin(
      d,
      sides.map((side) => ({
        rows: mirrored(
          zs.map((z) => {
            const row = onStrip(name, z, lift);
            const pick = (j) => mix(row[Math.floor(j)], row[Math.ceil(j)], j % 1);
            const inner = [];
            for (let j = Math.ceil(a + 1e-6); j < b - 1e-6; j++) inner.push(row[j]);
            return [pick(a), ...inner, pick(b)];
          }),
          side,
        ),
        material,
        flip: side < 0,
      })),
    );
  };
  // Formation-light strips on the nose and above the engines.
  patch('under', [5.25, 4.93], [0.1, 0.75], strip);
  patch('shoulder', [-4.3, -4.72], [5.5, 6.3], strip);
  // Flare and chaff openings on the shoulder ahead of the shelf.
  patch('cowlTop', [-3.02, -3.66], [0.5, 1.9], seal, 0.003);
  patch('cowlTop', [-3.1, -3.31], [0.75, 1.65], tile, 0.005);
  patch('cowlTop', [-3.37, -3.58], [0.75, 1.65], tile, 0.005);
  // Louvres on the spine, and the slots at the fin's foot.
  for (const [z, l] of [
    [1.9, 0.1],
    [1.77, 0.1],
    [1.62, 0.03],
    [1.57, 0.03],
    [1.52, 0.03],
    [1.47, 0.03],
  ])
    patch('spine', [z, z - l], l > 0.05 ? [1.3, 2.6] : [2, 4], duct, 0.003);
  // The small square port behind the nose strip.
  patch('shoulder', [4.72, 4.64], [6.3, 7.3], seal, 0.003);
  patch('shoulder', [4.7, 4.66], [6.6, 7], metal, 0.005);
  for (const z of [-1.72, -1.8, -1.88, -1.96])
    patch('spine', [z, z - 0.045], [3, 4.6], duct, 0.003);
  // Bleed slots under each intake trunk.
  patch('cowlLow', [2.42, 2.28], [10, 15], duct, 0.003);
  patch('cowlLow', [0.62, 0.52], [12.3, 13.6], duct, 0.003);
  // The cooling scoops low on either side of the fin: a rounded mouth fading into the spine.
  for (const side of SIDES) {
    const ring = (z, r, x, y) =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return [side * (x + Math.cos(a) * r), y + Math.sin(a) * r, z];
      });
    const rings = [
      ring(-3.02, 0.07, 0.3, 2.565),
      ring(-3.3, 0.075, 0.285, 2.55),
      ring(-4.1, 0.05, 0.22, 2.52),
    ];
    skin(d, rings, metal, { crease: 50, caps: [false, false] });
    sheet(d, ring(-3.05, 0.066, 0.3, 2.565), duct, [0, 0, 1]);
  }
}

/** Fixed wings, drooping slats, elevons, the empty rails at the tips and the actuator fairings. */
function wings(root, d, { paint, seal, metal }, bindings, hinge) {
  const slatChord = (x) => 0.36 - ((x - 2.28) * 0.09) / 2.9;
  /** The fixed section at x between two stations of z; `nose` closes it round the leading edge. */
  const fixed = (x, from, to, nose) => {
    const { y } = wingAt(x),
      cuts = nose
        ? [0, 0.004, 0.015, 0.04, 0.1, 0.2, 0.35, 0.55, 0.78, 1]
        : [0, 0.1, 0.24, 0.42, 0.6, 0.8, 1],
      zs = cuts.map((t) => lerp(from, to, t)),
      top = zs.map((z) => [x, y + wingHalf(x, z), z]),
      bottom = zs.map((z) => [x, y - wingHalf(x, z), z]);
    return [...top, ...(nose ? bottom.slice(1) : bottom).reverse()];
  };
  const main = [2.28, 2.73, 3.76, 4.6, WING_TIP];
  for (const side of SIDES) {
    const name = side > 0 ? 'left' : 'right',
      place3 = (rings) => mirrored(rings, side);
    // Inboard of the slats the wing keeps its own leading edge, rooted inside the body's fillet.
    skin(d, place3([1.8, 2.28].map((x) => fixed(x, wingAt(x).front, HINGE, true))), paint);
    const rings = main.map((x) => fixed(x, wingAt(x).front - slatChord(x), HINGE, false));
    skin(d, place3(rings), paint);
    // Joints: the spar line behind the slats and chordwise panel breaks, on the section's points.
    const lift = ([x, y, z], up) => [side * x, y + up * 0.0015, z];
    for (const [j, up] of [
      [1, 1],
      [5, 1],
      [12, -1],
      [8, -1],
    ])
      outline(
        d,
        rings.map((r) => lift(r[j], up)),
        0.003,
        seal,
        false,
      );
    for (const ring of rings.slice(1, 4)) {
      outline(
        d,
        ring.slice(0, 7).map((p) => lift(p, 1)),
        0.003,
        seal,
        false,
      );
      outline(
        d,
        ring.slice(7).map((p) => lift(p, -1)),
        0.003,
        seal,
        false,
      );
    }
    // Slats: two segments on one hinge line that droop together.
    const cut = (x) => {
      const w = wingAt(x);
      return [x, w.y, w.front - slatChord(x)];
    };
    const a = cut(2.3),
      b = cut(5.18),
      pivot = [side * a[0], a[1], a[2]],
      sl = group(root, `Rafale-slat-${name}`, pivot),
      sd = detailKit(sl, sl.name);
    const slat = (x) => {
      const w = wingAt(x),
        c = slatChord(x) - 0.012,
        zs = [1, 0.7, 0.4, 0.2, 0.08, 0.025, 0.006].map((t) => w.front - t * c),
        top = zs.map((z) => [x, w.y + wingHalf(x, z), z]),
        bottom = zs.map((z) => [x, w.y - wingHalf(x, z), z]);
      return [...top, [x, w.y, w.front], ...bottom.reverse()].map(([px, py, pz]) => [
        side * px - pivot[0],
        py - pivot[1],
        pz - pivot[2],
      ]);
    };
    for (const [x0, x1] of [
      [2.3, 3.745],
      [3.765, 5.18],
    ])
      skin(sd, [x0, x1].map(slat), paint);
    sd.finish();
    hinge(sl, [1, 0, 0], [b[0] - a[0], side * (b[1] - a[1]), side * (b[2] - a[2])]);
    bindings.push({
      node: sl.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.13,
    });
    // Elevons: the nose is rounded about the hinge, so it stays inside the wing as it turns.
    for (const [j, [x0, x1]] of [
      [1.505, 2.722],
      [2.738, 5.18],
    ].entries()) {
      const at = wingAt(x0),
        ep = [side * x0, at.y, HINGE],
        g = group(root, `Rafale-elevon-${name}-${j}`, ep),
        gd = detailKit(g, g.name);
      const ring = (x) => {
        const w = wingAt(x),
          h = wingHalf(x, HINGE) * 0.985,
          zs = [0, 0.25, 0.55, 0.8, 1].map((t) => lerp(HINGE, w.back, t)),
          half = (z) => Math.max(0.0035, lerp(h, 0.0035, (HINGE - z) / (HINGE - w.back)));
        return [
          ...zs.map((z) => [x, w.y + half(z), z]),
          ...[...zs].reverse().map((z) => [x, w.y - half(z), z]),
          ...[-60, -30, 0, 30, 60].map((deg) => {
            const t = (deg * Math.PI) / 180;
            return [x, w.y + h * Math.sin(t), HINGE + h * Math.cos(t)];
          }),
        ].map(([px, py, pz]) => [side * px - ep[0], py - ep[1], pz - ep[2]]);
      };
      skin(gd, [x0, x1].map(ring), paint);
      gd.finish();
      hinge(g, [1, 0, 0], [x1 - x0, side * (wingAt(x1).y - at.y), 0]);
      bindings.push({
        node: g.name,
        source: side > 0 ? 'elevonLeft' : 'elevonRight',
        property: 'rotation',
        axis: 'x',
        scale: 1,
      });
    }
    // The launch rail at each tip stays on a clean aircraft: a slim beam with a pointed nose.
    const tipY = wingAt(WING_TIP).y,
      beam = (z, w, h, drop = 0) =>
        Array.from({ length: 16 }, (_, i) => {
          const t = (i / 16) * Math.PI * 2,
            sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.6);
          return [side * (5.33 + sq(Math.cos(t)) * w), tipY - drop + sq(Math.sin(t)) * h, z];
        });
    skin(
      d,
      [
        beam(-1.99, 0.035, 0.02),
        beam(-2.05, 0.06, 0.034),
        beam(-2.3, 0.088, 0.05),
        beam(-2.8, 0.104, 0.06),
        beam(-4.3, 0.104, 0.06),
        beam(-4.66, 0.09, 0.046),
        beam(-4.74, 0.075, 0.034),
      ],
      paint,
      { crease: 45 },
    );
    d.box([0.034, 0.05, 2.0], [side * 5.433, tipY, -3.35], metal);
    // Two slim actuator fairings under each wing, ending at the hinge.
    for (const x of [2.45, 3.95]) {
      const w = wingAt(x),
        pod = (z, r, h) => {
          const y = w.y - wingHalf(x, z);
          return Array.from({ length: 12 }, (_, i) => {
            const t = (i / 12) * Math.PI * 2;
            return [side * (x + Math.cos(t) * r), y + 0.012 - (1 - Math.sin(t)) * h * 0.5, z];
          });
        };
      skin(
        d,
        [
          pod(-2.72, 0.004, 0.012),
          pod(-2.95, 0.032, 0.05),
          pod(-3.3, 0.048, 0.085),
          pod(-3.62, 0.045, 0.082),
          pod(-3.79, 0.03, 0.06),
        ],
        paint,
        { crease: 50 },
      );
    }
  }
}

/** Close-coupled canards on shafts through the shoulder, behind their black antenna boxes. */
function canards(root, d, { paint, seal, metal }, bindings) {
  // [x, leading z, trailing z]: a straight 42 degree leading edge, then a tip rounded at its front corner.
  const plan = [
      [1.375, 3.03, 1.713],
      [1.42, 2.99, 1.7],
      [1.95, 2.516, 1.545],
      [2.48, 2.042, 1.392],
      [2.56, 1.955, 1.368],
      [2.615, 1.862, 1.352],
      [2.652, 1.73, 1.341],
    ],
    height = (x) => 2.25 + (x - 1.42) * 0.1405,
    cuts = [0, 0.01, 0.035, 0.09, 0.2, 0.38, 0.6, 0.82, 1];
  for (const side of SIDES) {
    const pivot = [side * 1.3, height(1.3), 2.42],
      g = group(root, `Rafale-canard-${side > 0 ? 'left' : 'right'}`, pivot),
      gd = detailKit(g, g.name);
    const rings = plan.map(([x, front, back], i) => {
      const chord = front - back,
        thin = [0.55, 1, 1, 1, 0.9, 0.75, 0.3][i],
        half = (u) => Math.max(0.002, sectionHalf(u) * chord * 1.12) * thin,
        point = (u, up) => [
          side * x - pivot[0],
          height(x) + (u > 0 ? up * half(u) : 0) - pivot[1],
          front - u * chord - pivot[2],
        ];
      return [
        ...cuts.map((u) => point(u, 1)),
        ...cuts
          .slice(1)
          .reverse()
          .map((u) => point(u, -1)),
      ];
    });
    skin(gd, rings, paint, { crease: 50 });
    // The shaft, from inside the shoulder to a taper that dies into the root.
    gd.add(
      lathe(
        [
          [0, -0.15],
          [0.06, -0.15],
          [0.06, 0.055],
          [0.05, 0.09],
          [0.034, 0.15],
          [0.016, 0.22],
          [0, 0.222],
        ],
        20,
      ).rotateZ((-side * Math.PI) / 2),
      metal,
      [0, 0, 0],
    );
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.25,
    });
    // The black box ahead of the root: front face slightly raked, its inner side in the shoulder.
    const box = (z, x0, x1, y0, y1) =>
      [
        [x0, y1],
        [x1, y1],
        [x1, y0],
        [x0, y0],
      ].map(([x, y]) => [side * x, y, z]);
    skin(
      d,
      [
        box(3.25, 1.235, 1.395, 2.165, 2.305),
        box(3.22, 1.225, 1.418, 2.15, 2.328),
        box(3.05, 1.225, 1.425, 2.15, 2.33),
        box(2.9, 1.22, 1.395, 2.165, 2.3),
      ],
      seal,
      { crease: 25 },
    );
  }
}

/** The fin and its long root fillet, the rudder, the antenna fairings on top and the tail box. */
function fin(root, d, { paint, seal, duct, metal, strip }, bindings, hinge) {
  const half = (y, z) => {
    const lead = finLead(y),
      u = (lead - z) / (lead - FIN.trail(y));
    return (FIN.half(y) * sectionHalf(clamp01(u))) / sectionHalf(0.42);
  };
  const ring = (y, at = y) => {
    const lead = finLead(y),
      to = FIN.hinge(y),
      zs = [0.004, 0.015, 0.045, 0.1, 0.2, 0.36, 0.56, 0.78, 1].map((t) => lerp(lead, to, t));
    return [
      [0, at, lead],
      ...zs.map((z) => [half(y, z), at, z]),
      ...[...zs].reverse().map((z) => [-half(y, z), at, z]),
    ];
  };
  const heights = [2.67, 2.7, 2.745, 2.83, 2.986, 3.186, 3.65, 4.15, FIN.tip + 0.02];
  const rings = [ring(2.67, 2.56), ...heights.map((y) => ring(y))];
  skin(d, rings, paint, { crease: 40, caps: [false, true] });
  // Joints on the fin: the leading-edge panel and a rib, on the section's own points.
  for (const j of [4, 15])
    outline(
      d,
      rings.slice(4).map((r) => [r[j][0] * 1.01, r[j][1], r[j][2]]),
      0.003,
      seal,
      false,
    );
  for (const s of SIDES) {
    const rib = rings[7].slice(s > 0 ? 1 : 10, s > 0 ? 10 : 19);
    outline(
      d,
      rib.map(([x, y, z]) => [x * 1.01, y, z]),
      0.003,
      seal,
      false,
    );
    // Formation strip along the leading edge, and the two small antenna blades near the top.
    const slant = [3.85, 4.1].map((y) => {
      const z = finLead(y) - 0.24;
      return [z, z - 0.075].map((v) => [s * (half(y, v) + 0.004), y, v]);
    });
    stripSkin(d, [
      { rows: slant[0].map((p, i) => [slant[1][i], p]), material: strip, flip: s < 0 },
    ]);
    const y = 4.38,
      z = finLead(y) - 0.1;
    skin(
      d,
      [
        [0.02, 0, 0.3, 0.014],
        [0.21, 0.05, 0.3, 0.008],
      ].map(([x, from, to, h]) => [
        [s * x, y + h, z - from - 0.04],
        [s * x, y + h, z - to],
        [s * x, y - h, z - to],
        [s * x, y - h, z - from - 0.04],
        [s * x, y, z - from],
      ]),
      paint,
      { crease: 30 },
    );
  }
  // The rudder, on its swept hinge.
  const foot = 2.632,
    pivot = [0, foot, FIN.hinge(foot)],
    rg = group(root, 'Rafale-rudder', pivot),
    rd = detailKit(rg, rg.name);
  const blade = (y) => {
    const h = half(y, FIN.hinge(y)) * 0.985,
      from = FIN.hinge(y),
      to = FIN.trail(y),
      zs = [0, 0.3, 0.65, 1].map((t) => lerp(from, to, t)),
      w = (z) => lerp(h, 0.004, (from - z) / (from - to));
    return [
      ...zs.map((z) => [w(z), y, z]),
      ...[...zs].reverse().map((z) => [-w(z), y, z]),
      ...[-60, -30, 0, 30, 60].map((deg) => {
        const t = (deg * Math.PI) / 180;
        return [h * Math.sin(t), y, from + h * Math.cos(t)];
      }),
    ].map(([x, py, z]) => [x, py - pivot[1], z - pivot[2]]);
  };
  skin(rd, [foot, 3.4, 4.625].map(blade), paint, { crease: 50 });
  rd.finish();
  hinge(rg, [0, 1, 0], [0, 1.963, -1.14]);
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.32,
  });
  // The electronic-warfare fairing across the top, and the blade standing on it.
  beveledBox(d, [0.178, 0.262, 1.7], [0, 4.773, -6.005], paint, 0.022);
  beveledBox(d, [0.15, 0.2, 0.16], [0, 4.765, -6.917], seal, 0.02);
  const crest = [
    [-5.62, 4.89, 4.9],
    [-5.95, 4.89, 5.15],
    [-6.17, 4.89, 5.275],
    [-6.27, 4.89, 5.3],
    [-6.5, 4.89, 5.22],
    [-6.84, 4.89, 5.04],
  ].map(([z, y0, y1], i) => {
    const w = [0.006, 0.033, 0.034, 0.034, 0.03, 0.02][i];
    return [
      [w, y0, z],
      [w, lerp(y0, y1, 0.75), z],
      [w * 0.35, y1, z],
      [-w * 0.35, y1, z],
      [-w, lerp(y0, y1, 0.75), z],
      [-w, y0, z],
    ];
  });
  skin(d, crest, paint, { crease: 45 });
  d.add(new T.SphereGeometry(0.03, 14, 10), seal, [0, 4.77, -5.155]);
  // The barrel under the rudder that houses the brake parachute, and its dark heat shield.
  const barrel = (z, w, h, y = 2.49) =>
    Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * Math.PI * 2,
        sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.78);
      return [sq(Math.sin(t)) * w, y + sq(Math.cos(t)) * h, z];
    });
  skin(
    d,
    [
      barrel(-4.95, 0.13, 0.11),
      barrel(-5.25, 0.155, 0.13),
      barrel(-5.95, 0.155, 0.131),
      barrel(-6.1, 0.15, 0.127),
      barrel(-6.17, 0.13, 0.11),
      barrel(-6.2, 0.09, 0.075),
    ],
    paint,
    { crease: 40 },
  );
  outline(d, barrel(-5.95, 0.156, 0.132), 0.003, seal);
  const cup = (z, w, h) => barrel(z, w, h).slice(6, 19);
  shell(
    d,
    [
      cup(-5.72, 0.158, 0.134),
      cup(-5.95, 0.161, 0.138),
      cup(-6.08, 0.157, 0.136),
      cup(-6.16, 0.142, 0.126),
    ],
    [
      cup(-5.72, 0.154, 0.13),
      cup(-5.95, 0.156, 0.133),
      cup(-6.08, 0.152, 0.131),
      cup(-6.16, 0.137, 0.121),
    ],
    duct,
    duct,
    false,
  );
  // Dorsal blade antenna, and the vent mast behind it.
  skin(
    d,
    [
      [2.74, 0.84, 0.55, 0.012],
      [3.05, 0.46, 0.38, 0.006],
    ].map(([y, from, to, w]) => [
      [0, y, from],
      [w, y, lerp(from, to, 0.35)],
      [0, y, to],
      [-w, y, lerp(from, to, 0.35)],
    ]),
    paint,
    { crease: 30 },
  );
  d.rod([0, 2.68, -1.2], [0, 2.76, -1.22], 0.008, metal);
}

/** Two M88 nozzles: overlapping outer flaps with riveted plates round an inner converging ring. */
function nozzles(d, { paint, seal, duct, exhaust }) {
  const [ex, ey] = ENGINE,
    PETALS = 12,
    N = PETALS * 4;
  for (const side of SIDES) {
    const cx = side * ex,
      at = (a, r, z) => [cx + Math.sin(a) * r, ey + Math.cos(a) * r, z],
      ring = (r, z, n = N) =>
        Array.from({ length: n + 1 }, (_, i) => at((i / n) * Math.PI * 2, r, z));
    const turned = (profile, material, n) =>
      stripSkin(d, [{ rows: profile.map(([r, z]) => ring(r, z, n)), material }]);
    turned(
      [
        [0.486, TAIL + 0.02],
        [0.486, -5.455],
        [0.474, -5.47],
      ],
      seal,
    );
    // Outer flaps: a shallow barrel from the hinge band to a thin edge, and its inner face.
    turned(
      [
        [0.47, -5.44],
        [0.468, -5.53],
        [0.462, -5.62],
        [0.446, -5.78],
        [0.425, -5.93],
        [0.418, -5.934],
        [0.413, -5.925],
        [0.4335, -5.76],
        [0.447, -5.6],
        [0.447, -5.5],
      ],
      exhaust,
    );
    // A riveted plate on each flap, 5 mm proud, leaving the overlaps between them as shadow.
    const plates = [];
    for (let k = 0; k < PETALS; k++) {
      const mid = ((k + 0.5) * 2 * Math.PI) / PETALS,
        w = (Math.PI / PETALS) * 0.84,
        row = (r, z) => [-1, -0.5, 0, 0.5, 1].map((u) => at(mid + u * w, r, z));
      plates.push({
        rows: [
          row(0.4645, -5.575),
          row(0.4655, -5.58),
          row(0.4665, -5.62),
          row(0.451, -5.78),
          row(0.4355, -5.895),
          row(0.431, -5.9),
        ],
        material: exhaust,
      });
      outline(
        d,
        [
          at(mid - Math.PI / PETALS, 0.463, -5.55),
          at(mid - Math.PI / PETALS, 0.4475, -5.78),
          at(mid - Math.PI / PETALS, 0.427, -5.925),
        ],
        0.0035,
        duct,
        false,
      );
    }
    stripSkin(d, plates);
    // The inner ring: petals converging on the jet's own exit, a little over half-way back.
    const inner = [];
    for (let k = 0; k < PETALS; k++) {
      const a0 = (k * 2 * Math.PI) / PETALS,
        a1 = ((k + 1) * 2 * Math.PI) / PETALS,
        row = (r, z, dip) =>
          [0, 0.5, 1].map((u) => at(lerp(a0, a1, u), r - (u === 0.5 ? dip : 0), z));
      inner.push({
        rows: [row(0.418, -5.5, 0.004), row(0.37, -5.64, 0.006), row(0.305, -5.78, 0.006)],
        material: exhaust,
      });
    }
    stripSkin(d, inner, { crease: 20 });
    turned(
      [
        [0.301, -5.78],
        [0.355, -5.64],
        [0.37, -5.5],
        [0.37, -5.43],
      ],
      duct,
    );
    d.add(new T.CircleGeometry(0.37, 32).rotateY(Math.PI), duct, [cx, ey, -5.44]);
    d.rod([cx, ey, -5.438], [cx, ey, -5.476], 0.068, exhaust);
  }
  // The tapered web between the nozzles, under the parachute barrel.
  skin(
    d,
    [
      [TAIL + 0.01, 0.1, 1.74, 2.4],
      [-5.5, 0.06, 1.8, 2.4],
      [-5.6, 0.03, 1.94, 2.39],
      [-5.66, 0.012, 2.06, 2.38],
    ].map(([z, w, y0, y1]) => [
      [w, y1, z],
      [w, y0, z],
      [-w, y0, z],
      [-w, y1, z],
    ]),
    paint,
    { crease: 30 },
  );
}

/** What stands on the nose: the optronic ball and box, the fixed refuelling probe, the radome's
 * lightning strips, the air-data probes and the identification antennas. */
function noseFittings(d, { paint, seal, metal, glass, duct }) {
  // Front-sector optronics: an infrared ball to starboard and a television window to port.
  d.add(new T.SphereGeometry(0.083, 24, 16), paint, [-0.165, 2.325, 6.36]);
  skin(
    d,
    [
      [6.36, 0.07, 2.2, 2.38],
      [6.2, 0.075, 2.22, 2.4],
      [5.98, 0.04, 2.3, 2.42],
    ].map(([z, w, y0, y1]) =>
      Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return [-0.165 + Math.sin(t) * w, lerp(y0, y1, 0.5 + Math.cos(t) * 0.5), z];
      }),
    ),
    paint,
  );
  d.add(new T.SphereGeometry(0.046, 16, 10), duct, [-0.17, 2.333, 6.407]);
  const box = [
    [6.44, 0.055, 2.215, 2.325],
    [6.42, 0.065, 2.2, 2.338],
    [6.18, 0.068, 2.24, 2.372],
    [5.98, 0.05, 2.3, 2.395],
  ].map(([z, w, y0, y1]) => [
    [0.14 - w, y1, z],
    [0.14 + w, y1, z],
    [0.14 + w, y0, z],
    [0.14 - w, y0, z],
  ]);
  skin(d, box, paint, { crease: 25 });
  sheet(
    d,
    [
      [0.1, 2.31, 6.4435],
      [0.18, 2.31, 6.4435],
      [0.18, 2.235, 6.4435],
      [0.1, 2.235, 6.4435],
    ],
    duct,
    [0, 0, 1],
  );
  d.add(new T.CircleGeometry(0.03, 16), glass, [0.14, 2.273, 6.446]);
  // The probe rises from beside the windscreen, leans out to starboard and bends forward. Its bend
  // and tip are triangulated from two photographs: the drawing stands it half a metre too far out.
  d.add(
    tube(
      [
        [-0.43, 2.2, 5.56],
        [-0.45, 2.3, 5.66],
        [-0.565, 2.7, 6.07],
        [-0.585, 2.79, 6.17],
        [-0.595, 2.84, 6.27],
        [-0.6, 2.852, 6.38],
        [-0.602, 2.845, 6.48],
      ],
      0.038,
      14,
    ),
    paint,
  );
  const turned = (profile, material, [x, y, z]) =>
    d.add(place(lathe(profile, 16), [x, y, z], [Math.PI / 2 + 0.1, 0, 0]), material);
  turned(
    [
      [0, 0],
      [0.037, 0],
      [0.05, 0.05],
      [0.05, 0.25],
      [0.042, 0.28],
    ],
    paint,
    [-0.602, 2.844, 6.44],
  );
  turned(
    [
      [0.042, 0],
      [0.036, 0.03],
      [0.036, 0.055],
      [0.018, 0.075],
      [0, 0.078],
    ],
    metal,
    [-0.606, 2.815, 6.73],
  );
  turned(
    [
      [0.062, -0.05],
      [0.062, 0],
      [0.058, 0.03],
      [0.038, 0.07],
    ],
    paint,
    [-0.445, 2.275, 5.61],
  );
  // Six metal strips on the radome, and the small static probes behind it.
  for (const a of [0, 60, 120, 180, 240, 300]) {
    const t = (a * Math.PI) / 180,
      on = ([w, cy], z, out) => [Math.sin(t) * (w + out), cy + Math.cos(t) * (w + out), z];
    d.rod(on([0.306, 1.777], 7.07, 0), on([0.3585, 1.797], 6.805, 0.001), 0.006, seal);
  }
  for (const side of SIDES) {
    d.rod([side * 0.3, 1.5, 5.99], [side * 0.345, 1.435, 6.0], 0.011, metal);
    d.rod([side * 0.345, 1.435, 5.985], [side * 0.345, 1.437, 6.13], 0.009, metal);
    d.rod([side * 0.46, 1.68, 5.98], [side * 0.52, 1.655, 5.985], 0.009, metal);
    d.rod([side * 0.52, 1.655, 5.97], [side * 0.52, 1.657, 6.1], 0.008, metal);
  }
  // Ventral blade antenna ahead of the nose gear.
  skin(
    d,
    [
      [1.36, 5.0, 4.78, 0.01],
      [1.235, 4.92, 4.8, 0.005],
    ].map(([y, from, to, w]) => [
      [0, y, from],
      [w, y, lerp(from, to, 0.4)],
      [0, y, to],
      [-w, y, lerp(from, to, 0.4)],
    ]),
    paint,
    { crease: 30 },
  );
}

/** A wheel about local x: a rounded tyre on a dished rim. */
function wheel(d, r, w, at, tyre, rim) {
  const hub = r * 0.58;
  d.add(
    place(
      lathe(
        [
          [hub, -w * 0.4],
          [r * 0.8, -w * 0.5],
          [r * 0.93, -w * 0.45],
          [r * 0.985, -w * 0.34],
          [r, -w * 0.18],
          [r, w * 0.18],
          [r * 0.985, w * 0.34],
          [r * 0.93, w * 0.45],
          [r * 0.8, w * 0.5],
          [hub, w * 0.4],
        ],
        32,
        50,
      ),
      at,
      [0, 0, Math.PI / 2],
    ),
    tyre,
  );
  for (const s of SIDES)
    d.add(
      place(
        lathe(
          [
            [hub * 1.02, w * 0.415],
            [hub * 0.9, w * 0.4],
            [hub * 0.78, w * 0.24],
            [hub * 0.34, w * 0.2],
            [hub * 0.28, w * 0.34],
            [0, w * 0.34],
          ],
          24,
          35,
        ),
        at,
        [0, 0, (-s * Math.PI) / 2],
      ),
      rim,
    );
}

/** The gear: single mainwheels on raked legs under the trunks, a steerable twin nosewheel, and
 * doors that hang open from the edges of their bays. */
function undercarriage(root, { paint, seal, metal, duct }, bindings, hinge, exposed) {
  const lamp = mat('Rafale-landing-lamp', '#d9dcd4', { roughness: 0.3 });
  const turning = (g) =>
    bindings.push(
      {
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: Math.PI / 2,
        offset: -Math.PI / 2,
      },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  const cyl = (d, a, b, r0, r1, material = metal, n = 18) => {
    const from = V(a),
      delta = V(b).sub(from),
      geometry = new T.CylinderGeometry(r1, r0, delta.length(), n);
    geometry.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize()),
    );
    d.add(geometry, material, from.addScaledVector(delta, 0.5).toArray());
  };
  for (const side of SIDES) {
    const name = side > 0 ? 'left' : 'right',
      top = [side * 1.12, 1.4, -1.34],
      g = group(root, `Rafale-gear-${name}`, top),
      gd = detailKit(g, g.name),
      // Points in model coordinates, x outboard.
      p = ([x, y, z]) => [side * x - top[0], y - top[1], z - top[2]],
      axle = [1.395, 0.38, -1.34],
      leg = (f) => mix([1.12, 1.4, -1.34], axle, f);
    cyl(gd, p(leg(0)), p(leg(0.52)), 0.07, 0.064, seal);
    cyl(gd, p(leg(0.5)), p(leg(0.56)), 0.078, 0.078, seal);
    cyl(gd, p(leg(0.56)), p(leg(0.94)), 0.044, 0.044);
    cyl(gd, p(leg(0.9)), p([1.425, 0.33, -1.34]), 0.066, 0.06, seal);
    cyl(gd, p([1.37, 0.38, -1.34]), p([1.6, 0.38, -1.34]), 0.045, 0.04);
    // The trunnion across the top, the side stay to the keel beam and the retraction jack.
    cyl(gd, p([1.12, 1.395, -1.58]), p([1.12, 1.395, -1.1]), 0.045, 0.045, seal);
    cyl(gd, p([0.86, 1.3, -1.42]), p(leg(0.42)), 0.032, 0.026, seal);
    cyl(gd, p([1.0, 1.34, -0.82]), p(leg(0.34)), 0.036, 0.022);
    // Torque links ahead of the piston.
    const knee = mix(leg(0.72), [1.3, 0.72, -1.12], 0.9);
    for (const dx of [-0.032, 0.032]) {
      const q = ([x, y, z]) => p([x + dx, y, z]);
      cyl(gd, q(leg(0.53)), q(knee), 0.014, 0.012, seal, 8);
      cyl(gd, q(knee), q(leg(0.91)), 0.012, 0.014, seal, 8);
    }
    gd.add(
      new T.CylinderGeometry(0.175, 0.175, 0.07, 24).rotateZ(Math.PI / 2),
      seal,
      p([1.445, 0.38, -1.34]),
    );
    // Brake line down the leg, and its landing-gear actuator rod.
    gd.add(
      tube(
        [0.05, 0.3, 0.55, 0.8, 0.95].map((f, i) => {
          const [x, y, z] = leg(f);
          return p([x - 0.03, y, z - 0.085 - (i % 2) * 0.02]);
        }),
        0.008,
        6,
      ),
      seal,
    );
    wheel(gd, 0.38, 0.25, p([1.53, 0.38, -1.34]), seal, metal);
    gd.finish();
    turning(g);
  }
  {
    const top = [0, 1.33, 3.43],
      g = group(root, 'Rafale-gear-nose', top),
      gd = detailKit(g, g.name),
      p = ([x, y, z]) => [x, y - top[1], z - top[2]];
    cyl(gd, p([0, 1.33, 3.43]), p([0, 0.83, 3.43]), 0.062, 0.06);
    // The steering unit round the strut, and the piston and axle below it.
    gd.add(
      place(
        lathe(
          [
            [0, 0],
            [0.082, 0],
            [0.09, 0.02],
            [0.09, 0.085],
            [0.078, 0.1],
            [0.078, 0.15],
            [0, 0.15],
          ],
          20,
        ),
        p([0, 0.72, 3.43]),
      ),
      metal,
    );
    beveledBox(gd, [0.2, 0.075, 0.13], p([0, 0.79, 3.46]), metal, 0.014);
    cyl(gd, p([0, 0.74, 3.43]), p([0, 0.24, 3.43]), 0.038, 0.038);
    cyl(gd, p([0, 0.27, 3.43]), p([0, 0.15, 3.43]), 0.05, 0.046);
    cyl(gd, p([-0.16, 0.195, 3.43]), p([0.16, 0.195, 3.43]), 0.024, 0.024);
    for (const s of SIDES) {
      wheel(gd, 0.195, 0.125, p([s * 0.115, 0.195, 3.43]), seal, metal);
      // The folding stay runs up and aft on both sides.
      cyl(gd, p([s * 0.055, 0.93, 3.4]), p([s * 0.115, 1.34, 2.92]), 0.022, 0.026);
      cyl(gd, p([s * 0.03, 0.72, 3.37]), p([s * 0.03, 0.5, 3.25]), 0.012, 0.012, metal, 8);
      cyl(gd, p([s * 0.03, 0.5, 3.25]), p([s * 0.03, 0.27, 3.38]), 0.012, 0.012, metal, 8);
      // A rectangular landing light either side of the strut.
      beveledBox(gd, [0.088, 0.16, 0.07], p([s * 0.118, 1.1, 3.475]), metal, 0.012);
      gd.add(new T.PlaneGeometry(0.068, 0.135), lamp, p([s * 0.118, 1.1, 3.5115]));
    }
    cyl(gd, p([0, 0.63, 3.43]), p([0, 0.63, 3.64]), 0.018, 0.014, metal, 10);
    gd.finish();
    turning(g);
  }
  // The open bays read as dark wells in the skin; they close with the doors.
  const bays = group(root, 'Rafale-gear-bays'),
    bd = detailKit(bays, bays.name);
  const MAIN = [-0.16, -1.78],
    within = ([from, to]) => [
      from,
      ...STATIONS.filter((z) => z < from - 0.02 && z > to + 0.02),
      to,
    ],
    bay = (name, span, [a, b], lift) =>
      within(span).map((z) => onStrip(name, z, lift).slice(a, b + 1));
  const NOSE = [3.62, 2.9];
  stripSkin(
    bd,
    SIDES.flatMap((side) => [
      {
        rows: mirrored(bay('cowlLow', MAIN, [7, 13], 0.005), side),
        material: duct,
        flip: side < 0,
      },
      { rows: mirrored(bay('belly', NOSE, [1, 3], 0.005), side), material: duct, flip: side < 0 },
    ]),
  );
  bd.finish();
  exposed(bays);
  /** A door cut from the skin over its bay, turning about its edge `j` by `open` radians. */
  const door = (name, strip, span, [a, b], j, side, open) => {
    const outer = mirrored(bay(strip, span, [a, b], 0.007), side),
      inner = mirrored(bay(strip, span, [a, b], -0.014), side),
      front = outer[0][j - a],
      back = outer.at(-1)[j - a],
      g = group(root, name, front),
      gd = detailKit(g, g.name),
      local = (rows) => rows.map((row) => row.map((q) => q.map((v, k) => v - front[k])));
    shell(gd, local(outer), local(inner), paint, paint, side < 0);
    gd.finish();
    hinge(
      g,
      [0, 0, 1],
      front.map((v, k) => v - back[k]),
    );
    // At rest the gear is down, so the door is built open.
    g.traverse((n) => {
      if (n.isMesh) n.geometry.rotateZ(open);
    });
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: 'z',
      scale: open,
      offset: -open,
    });
    exposed(g);
  };
  for (const side of SIDES) {
    const name = side > 0 ? 'left' : 'right';
    door(`Rafale-door-${name}`, 'cowlLow', MAIN, [8, 13], 13, side, -side * 1.72);
    door(`Rafale-nose-door-${name}`, 'belly', [3.36, 2.9], [1, 3], 1, side, side * 1.5);
  }
}

/** Windscreen, opening canopy and fixed rear glass over the cockpit, with their raked frames. */
function canopy(root, d, { paint, lining, glass }) {
  const T_STEPS = 12;
  /** Fraction of the arch taken by a painted rail `height` tall at the sill. */
  const railAt = (z, height) => {
    const [, sill] = sillAt(z),
      tall = glassAt(z, 1)[1] - sill;
    return tall <= height ? 1 : (Math.asin(Math.pow(height / tall, 0.93)) * 2) / Math.PI;
  };
  const constant = (z) => () => z;
  /** One pane with its rails, from arch `front` to arch `back`, on both sides. */
  const pane = (kit, front, back, steps, rail) => {
    const z = (v, t) => lerp(front(t), back(t), v);
    for (const side of SIDES) {
      const flip = side < 0;
      const clear = [],
        painted = [],
        inner = [];
      for (const v of steps) {
        const cut = railAt(z(v, 0), rail(v));
        clear.push(
          Array.from({ length: T_STEPS + 1 }, (_, i) => {
            const t = lerp(1, cut, i / T_STEPS);
            return glassAt(z(v, t), t);
          }),
        );
        painted.push([1, 0.5, 0].map((f) => glassAt(z(v, cut * f), cut * f, 0.004)));
        inner.push([1, 0.5, 0].map((f) => glassAt(z(v, cut * f), cut * f, -0.02)));
      }
      stripSkin(kit, [{ rows: mirrored(clear, side), material: glass, flip }]);
      stripSkin(kit, [
        { rows: mirrored(painted, side), material: paint, flip },
        { rows: mirrored(inner, side), material: lining, flip: !flip },
        {
          rows: mirrored(
            painted.map((r, i) => [r[0], inner[i][0]]),
            side,
          ),
          material: lining,
          flip: !flip,
        },
        {
          rows: mirrored(
            painted.map((r, i) => [r[2], inner[i][2]]),
            side,
          ),
          material: lining,
          flip,
        },
      ]);
    }
  };
  /** A frame round the arch between two raked planes: painted outside, dark inside. */
  const frame = (kit, front, back) => {
    for (const side of SIDES) {
      const flip = side < 0,
        ts = Array.from({ length: 17 }, (_, i) => 1 - i / 16),
        row = (z, out) => ts.map((t) => glassAt(z(t), t, out)),
        [a, b, a1, b1] = [
          row(front, 0.007),
          row(back, 0.007),
          row(front, -0.026),
          row(back, -0.026),
        ];
      stripSkin(kit, [
        { rows: mirrored([a, b], side), material: paint, flip },
        { rows: mirrored([b, b1, a1, a], side), material: lining, flip },
      ]);
    }
  };
  const shift = (arch, dz) => (t) => arch(t) + dz;
  // The painted rail under the glass deepens toward the frames, rounding the panes' corners.
  const rail = (ends) => (v) =>
    0.145 + 0.06 * (ends[0] * Math.pow(1 - v, 9) + ends[1] * Math.pow(v, 9));
  const even = [0, 0.05, 0.12, 0.24, 0.38, 0.5, 0.62, 0.76, 0.88, 0.95, 1];
  pane(
    d,
    constant(WINDSCREEN),
    BOW,
    [0, 0.03, 0.07, 0.13, 0.22, 0.35, 0.5, 0.66, 0.8, 0.9, 0.96, 1],
    (v) => 0.035 + 0.1 * v + 0.05 * Math.pow(v, 9),
  );
  frame(d, shift(BOW, 0.05), BOW);
  pane(d, REAR_FRAME, GLASS_TAIL, even, rail([1, 1]));
  frame(d, REAR_FRAME, shift(REAR_FRAME, -0.05));
  frame(d, shift(GLASS_TAIL, 0.02), constant(GLASS_END - 0.006));
  // The middle section swings over to starboard on hinges along the right-hand sill, with its own
  // frames and the mirror inside its bow (Red Flag photographs with the canopy open).
  const at = (z) => {
      const [x, y] = sillAt(z);
      return [-x, y, z];
    },
    front = at(BOW(0)),
    back = at(REAR_FRAME(0)),
    hood = group(root, 'canopy-opening', front);
  hood.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), V(front).sub(V(back)).normalize());
  const hd = detailKit(hood, 'Rafale-canopy'),
    turn = hood.quaternion.clone().invert();
  hd.root.quaternion.copy(turn);
  hd.root.position.copy(V(front).negate().applyQuaternion(turn));
  const A = shift(BOW, -0.006),
    B = shift(REAR_FRAME, 0.006);
  pane(hd, A, B, even, rail([1, 1]));
  frame(hd, A, shift(BOW, -0.055));
  frame(hd, shift(REAR_FRAME, 0.05), B);
  // One wide mirror hangs under the middle of the bow (EC 1/4 self-portrait, from the coaming).
  const [, my, mz] = glassAt(BOW(1) - 0.075, 1, -0.081);
  bowMirror(hd, [0, my, mz], [0.25, 0.056], {
    shell: lining,
    glass: mat('Rafale-mirror-glass', '#6f8791', { metalness: 0.5, roughness: 0.18 }),
    foot: [0, my + 0.055, mz + 0.035],
    tilt: [0.16, 0, 0],
    // A wide pane: far enough off its case that rounding on import cannot bury it.
    proud: 0.004,
  });
  hd.finish();
}
