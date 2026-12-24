/** An-124-100: individual Ruslan stations, ten main struts and six-place analog flight deck.
 * See reference-review.json for diagram discrepancies and estimated cockpit dimensions. */
import { bar, lathe, place, roundedBox, tube } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { consolePanels, controlPanel, hazardArt } from './console-panels.mjs';
import {
  artArc,
  artBox,
  artDisc,
  artLine,
  artText,
  artTick,
  faceDisc,
  facePlate,
  polar,
  printed,
} from './gauge-atlas.mjs';
import { bezelGeometry, dialArt, GAUGE_STYLES, needleParts } from './gauge-faces.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  bulkhead,
  coaming,
  deckFloor,
  deckSkin,
  deepSill,
  dialRows,
  fittings,
  grille,
  lid,
  roofFrame,
  roofHousing,
  rubberTray,
  seatColours,
  shareSides,
  sideConsole,
  stowageLid,
  surface,
} from './heavy-deck.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

export const an124Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 3.7,
  cy: 6.2,
  ry: 4.1,
  cabinZ: 27.33,
  cabinWidth: 3.0,
  eye: [0.98, 9.38, 27.33],
  panelZ: 28.2,
  floor: 8.01,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
function hinge(root, name, stations, material, bindings, source, scale) {
  const a = stations[0],
    b = stations.at(-1),
    mount = group(root, `${name}-mount`, a.slice(0, 3)),
    g = group(mount, name);
  mount.quaternion.setFromUnitVectors(
    new T.Vector3(1, 0, 0),
    new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
  );
  const inv = new T.Matrix4()
      .compose(mount.position, mount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    temp = new T.Group(),
    d = detailKit(temp, name);
  wing(d, stations, material);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) m.geometry.applyMatrix4(inv);
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
}
/** A loft target whose faces point inward: intake lips and ducts are seen from inside, where an
 * outward-facing, single-sided lip was culled and showed the cowl's inner skin instead. */
const inward = (d) => ({
  add: (geometry, material, at) => {
    const normal = geometry.getAttribute('normal');
    if (normal)
      for (let i = 0; i < normal.count; i++)
        normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    if (geometry.index) {
      const a = geometry.index.array;
      for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
    } else
      for (const attribute of Object.values(geometry.attributes))
        for (let i = 0; i < attribute.count; i += 3)
          for (let c = 0; c < attribute.itemSize; c++) {
            const t = attribute.array[(i + 1) * attribute.itemSize + c];
            attribute.array[(i + 1) * attribute.itemSize + c] =
              attribute.array[(i + 2) * attribute.itemSize + c];
            attribute.array[(i + 2) * attribute.itemSize + c] = t;
          }
    return d.add(geometry, material, at);
  },
});
export function buildAn124(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('AN124-airframe', '#dce0df', { side: T.DoubleSide }),
    dark = mat('AN124-trim', '#283237', { side: T.DoubleSide }),
    metal = mat('AN124-alloy', '#acb5b8', { metalness: 0.7 }),
    seam = mat('AN124-seam', '#78858c'),
    rubber = mat('AN124-tire', '#171d20'),
    glass = mat('AN124-glass', '#a5c2ca', {
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'AN124-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side coordinates from the cited public-domain drawing; overall length69.1m. Plan widths follow
  // the Commons PD 3-view: blunt ogival nose, 8m barrel and a broad ramp section.
  const ppm = 1074 / 69.1,
    sz = (u) => 34.55 - (u - 866) / ppm,
    sy = (v) => (1042 - v) / ppm;
  // Windshield station and flight-deck roof follow the side photographs: a steep screen rising
  // about 1.1m to a roof level with the barrel (the drawing's sill is lower, but its cupola dips
  // below the barrel and would cut the authored flight deck).
  const sections = [
    [866, 0.025, 970, 969],
    [880, 1.3, 990, 946],
    [920, 2.75, 1001, 923],
    [950, 3.3, 1007, 906],
    [974, 3.6, 1011, 889],
    [990, 3.72, 1013, 888],
    [1040, 3.92, 1017, 889],
    [1168, 4.0, 1018, 890],
    [1305, 4.0, 1019, 889],
    [1440, 4.0, 1018, 888],
    [1570, 3.95, 1008, 888],
    [1680, 3.6, 987, 888],
    [1770, 3.15, 960, 887],
    [1845, 2.2, 934, 887],
    [1904, 0.95, 918, 893],
    [1940, 0.025, 902, 902],
  ];
  // Round Ruslan section (head-on photographs): a circular nose, a broad flat-topped upper deck
  // over the flight deck and a full, flat lower body aft. Index order is unchanged.
  const section = (i, w, bottom, top) => {
    const [crown, belly, k] =
        i < 3
          ? [2.1, 2.3, 0.45]
          : i < 7
            ? [2.45, 2.6, 0.42]
            : i < 10
              ? [2.4, 2.8, 0.45]
              : [2.3, 3, 0.5],
      mid = bottom + k * (top - bottom),
      up = (a) => [
        w * Math.pow(Math.sin(a), 2 / crown),
        mid + (top - mid) * Math.pow(Math.cos(a), 2 / crown),
      ],
      down = (a) => [
        w * Math.pow(Math.sin(a), 2 / belly),
        mid - (mid - bottom) * Math.pow(Math.cos(a), 2 / belly),
      ],
      right = [up(0), up(0.5), up(0.98), up(1.42), down(1.42), down(0.98), down(0.5), down(0)];
    return [
      ...right,
      ...right
        .slice(1, 7)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ];
  };
  const rings = sections.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z],
    lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // Blunt visor and rounded tail-cone ends: domed rings between each tip and its neighbour.
  const domeRings = (tip, next) => {
    const tipY = (tip.points[0][1] + tip.points[7][1]) / 2,
      nextY = (next.points[0][1] + next.points[7][1]) / 2;
    return [0.02, 0.08, 0.25, 0.52].map((f) => {
      const s = Math.sqrt(1 - (1 - f) * (1 - f)),
        y = tipY + (nextY - tipY) * f;
      return {
        z: tip.z + (next.z - tip.z) * f,
        points: next.points.map(([x, yy]) => [x * s, y + (yy - nextY) * s]),
      };
    });
  };
  const nose = domeRings(rings[0], rings[1]),
    tail = domeRings(rings.at(-1), rings.at(-2)).reverse();
  const glazed = (i, j) =>
    (i === 3 && [0, 1, 12, 13].includes(j)) || ([4, 5].includes(i) && [1, 12].includes(j));
  loft(d, [rings[0], ...nose, ...rings.slice(1, -1), ...tail, rings.at(-1)], paint, {
    skip: (i, j) => glazed(i - nose.length, j),
  });
  // Glazing is cut into the skin facets so it follows the crown: two front panes either side of
  // a center post, a quarter pane and two side windows each side. The cut facet is triangulated
  // in its own (u, v) space with normals blended from the neighbouring stations, so it keeps the
  // shell's smooth shading instead of reading as a flat pale patch.
  const normalAt = (i, j) => {
    const q = p(i, j),
      mid = (rings[i].points[0][1] + rings[i].points[7][1]) / 2,
      n = new T.Vector3(...p(i, j + 1))
        .sub(new T.Vector3(...p(i, j - 1)))
        .cross(new T.Vector3(...p(Math.max(i - 1, 0), j)).sub(new T.Vector3(...p(i + 1, j))))
        .normalize();
    return n.dot(new T.Vector3(q[0], q[1] - mid, 0)) < 0 ? n.negate() : n;
  };
  const glaze = (i, j, side, panes) => {
    const m = (q) => [q[0] * side, q[1], q[2]],
      a = m(p(i, j)),
      b = m(p(i + 1, j)),
      c = m(p(i + 1, j + 1)),
      e = m(p(i, j + 1)),
      [na, nb, nc, ne] = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ].map(([ii, jj]) => m(normalAt(ii, jj).toArray())),
      at = (u, v) => lerp(lerp(a, b, v), lerp(e, c, v), u),
      normal = (u, v) => new T.Vector3(...lerp(lerp(na, nb, v), lerp(ne, nc, v), u)).normalize(),
      outer = [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      holes = panes.map(([u0, u1, v0, v1]) => [
        [u0, v0],
        [u0, v1],
        [u1, v1],
        [u1, v0],
      ]),
      uv = [outer, ...holes].flat(),
      index = T.ShapeUtils.triangulateShape(
        outer.map(([u, v]) => new T.Vector2(u, v)),
        holes.map((h) => h.map(([u, v]) => new T.Vector2(u, v))),
      ).flat();
    for (let k = 0; k < index.length; k += 3) {
      const [pa, pb, pc] = index.slice(k, k + 3).map((n) => new T.Vector3(...at(...uv[n])));
      if (
        pb
          .sub(pa)
          .cross(pc.sub(pa))
          .dot(normal(...uv[index[k]])) < 0
      )
        [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => at(...q)),
        3,
      ),
    );
    geometry.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => normal(...q).toArray()),
        3,
      ),
    );
    geometry.setIndex(index);
    d.add(geometry, paint);
    for (const h of holes) {
      const pane = h.map((q) => at(...q));
      sheet(d, pane, glass, normal(0.5, 0.5).toArray());
      outline(d, pane, 0.028, dark);
    }
    return at;
  };
  for (const side of [-1, 1]) {
    const front = glaze(3, 0, side, [[0.05, 0.93, 0.28, 0.95]]);
    glaze(3, 1, side, [[0.04, 0.4, 0.5, 0.95]]);
    glaze(4, 1, side, [[0.06, 0.4, 0.12, 0.88]]);
    glaze(5, 1, side, [[0.06, 0.4, 0.04, 0.28]]);
    // Wiper parked along the sill below the front pane, off the glass the pilot looks through.
    const lift = (q) => [q[0], q[1] + 0.02, q[2] + 0.012];
    d.rod(lift(front(0.2, 0.24)), lift(front(0.45, 0.24)), 0.012, dark);
    d.rod(lift(front(0.45, 0.24)), lift(front(0.68, 0.23)), 0.01, dark);
  }
  // Plan-view calibrated stations. Anhedral (about 5.5 degrees) is matched to a long-lens frontal
  // photograph (Moffett, visor up): the drawing's front view droops the outer panels too far.
  // Main engine span stations use operator dimensions.
  const ws = [
    [0, 9.55, 15.2, 0.5, 0.5],
    [3.7, 9.45, 13.9, -0.2, 0.48],
    [9.932, 8.89, 9.35, -2.25, 0.4],
    [17.688, 8.1, 4.25, -5.55, 0.3],
    [28.5, 7.05, -3.15, -8.75, 0.17],
    [35.1, 6.41, -7.45, -10.8, 0.1],
    [36.65, 6.26, -9.3, -11.5, 0.055],
  ];
  const station = (x) => {
    const i = ws.findIndex((a) => a[0] >= x),
      a = ws[Math.max(0, i - 1)],
      b = ws[Math.max(1, i)],
      t = (x - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => (j === 0 ? x : v + (b[j] - v) * t));
  };
  const cut = (x, side) => {
    const [xx, y, le, te, h] = station(x);
    return [side * xx, y, le + (te - le) * 0.76, te, h * 0.3];
  };
  const flaps = [
    [0, 3.71, 13.2],
    [1, 13.24, 22.5],
    [2, 22.54, 28.4],
  ];
  // The fixed wing as lofted: the planform rows and one between each pair of flaps, and where it
  // ends at each. Each flap is one straight panel, so at a planform kink inside a flap's span
  // the wing ends on that flap's own hinge line, and its edge turns between flaps. At 0.76 of
  // the chord at the kinks, the wing stopped 0.12 m short of the inner flap at the inboard
  // engine, with sky along the hinge line, and ran 0.2 m into the middle flap at the outboard one.
  const lofted = [
      ...ws,
      ...flaps.slice(1).map(([, lo], k) => station((flaps[k][2] + lo) / 2)),
    ].sort((a, b) => a[0] - b[0]),
    back = lofted.map(([x, , le, te]) => {
      const span = flaps.find(([, lo, hi]) => x > lo && x < hi);
      if (!span) return le + (te - le) * 0.76;
      const [a, b] = [span[1], span[2]].map((v) => cut(v, 1)[2]);
      return a + ((b - a) * (x - span[1])) / (span[2] - span[1]);
    });
  const wingBack = (x) => {
    const i = Math.max(
        1,
        lofted.findIndex((a) => a[0] >= x),
      ),
      a = lofted[i - 1][0];
    return back[i - 1] + ((back[i] - back[i - 1]) * (x - a)) / (lofted[i][0] - a);
  };
  // The wing's upper skin at span x and station zz, as `wing` draws the fixed panel: full
  // section height a quarter of the way back, 0.52 of it at three quarters, none at either edge.
  const wingTop = (x, zz) => {
    const [, y, le, , h] = station(x),
      g = Math.min(1, Math.max(0, (le - zz) / (le - wingBack(x)))),
      rise = g < 0.25 ? g / 0.25 : g < 0.75 ? 1 - 0.96 * (g - 0.25) : (0.52 * (1 - g)) / 0.25;
    return y + h * rise;
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      lofted.map(([x, y, le, , h], i) => [side * x, y, le, back[i], h]),
      paint,
    );
    for (const [j, lo, hi] of flaps)
      hinge(
        root,
        `AN124-flap-${side}-${j}`,
        [lo, hi].map((x) => cut(x, side)),
        paint,
        bindings,
        'flapPosition',
        -side * 0.6,
      );
    hinge(
      root,
      `AN124-aileron-${side}`,
      [28.45, 35.1, 36.65].map((x) => cut(x, side)),
      paint,
      bindings,
      'rollInput',
      -0.3,
    );
    // Seam lines and their fasteners lie on the upper skin of the fixed wing. They were drawn at
    // fixed fractions of the section height: the chordwise rod ran straight from 0.4 m above
    // the leading edge to above the flap, and the aft spanwise line stood up to 0.28 m clear.
    for (const x of [5.1, 9.3, 13.2, 17.7, 22.5, 28.4, 33]) {
      const [, y, le, te] = station(x),
        chord = le - wingBack(x);
      outline(
        d,
        [le - 0.12, le - chord * 0.25, le - chord * 0.75, le - chord + 0.05].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.004,
          zz,
        ]),
        0.008,
        seam,
        false,
      );
      ellipsoid(d, [side * x, y - 0.14, te - 0.25], [0.11, 0.22, 0.7], paint, 8);
      for (let j = 1; j < 8; j++) {
        const zz = le + ((te - le) * j) / 9;
        if (zz > le - chord + 0.05)
          d.add(new T.SphereGeometry(0.011, 5, 3), metal, [side * x, wingTop(x, zz) + 0.002, zz]);
      }
    }
    for (const frac of [0.1, 0.7])
      outline(
        d,
        ws.slice(1).map(([x, , le, te]) => {
          const zz = le + (te - le) * frac;
          return [side * x, wingTop(x, zz) + 0.004, zz];
        }),
        0.009,
        seam,
        false,
      );
    ellipsoid(d, [side * 36.59, 6.35, -10.5], [0.06, 0.07, 0.2], side > 0 ? d.red : d.green, 8);
  }
  // The crown's height at station z.
  const crown = (z) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1];
    return a.points[0][1] + ((b.points[0][1] - a.points[0][1]) * (a.z - z)) / (a.z - b.z);
  };
  // Conventional low horizontal tail, swept tall fin, separate canted rudder hinge.
  // The fin's foot is sunk 0.14 m in the crown, its aft corner on the hinge line produced; at a
  // level 10 m it stood 3 to 9 cm above the crown. The tip cap's underside is level, 2 cm over
  // the rudder: it sloped up aft and left a wedge of sky 0.3 m high over the rudder's top.
  const hingeRun = 3.9 / 10.75,
    finAft = crown(-27.1) - 0.14,
    fin = [
      [0, crown(-17) - 0.14, -17],
      [0, 10.5, -19.2],
      [0, 20.65, -28.6],
      [0, 21.08, -29.7],
      [0, 21.08, -32.8],
      [0, 20.77, -32.8],
      [0, 20.75, -31],
      [0, finAft, -27.1 + (10 - finAft) * hingeRun],
    ],
    fw = (p) => 0.42 - (p[1] - 10) * 0.025;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * fw(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-fw(a), a[1], a[2]],
      [-fw(b), b[1], b[2]],
      [fw(b), b[1], b[2]],
      [fw(a), a[1], a[2]],
      paint,
      [0, 1, 1],
    );
  }
  const rm = group(root, 'AN124-rudder-mount', [0, 10, -27.1]),
    rud = group(rm, 'AN124-rudder');
  rm.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 10.75, -3.9).normalize(),
  );
  const inv = new T.Matrix4().compose(rm.position, rm.quaternion, new T.Vector3(1, 1, 1)).invert(),
    rd = detailKit(rud, rud.name),
    // The rudder's foot follows the tail cone's crown, 3 cm inside it, with a corner where the
    // crown starts to fall. Level at 10 m it stood 3 to 13 cm above the cone.
    rudFore = crown(-27.1) - 0.03,
    cone = rings.at(-3).z,
    rp = [
      [0, rudFore, -27.1 + (10 - rudFore) * hingeRun],
      [0, 20.75, -31],
      [0, 20.75, -32.71],
      [0, crown(-29.6) - 0.03, -29.6],
      [0, crown(cone) - 0.03, cone],
    ];
  for (const side of [-1, 1])
    sheet(
      rd,
      rp.map((p) => new T.Vector3(side * 0.12, p[1], p[2]).applyMatrix4(inv).toArray()),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < rp.length; i++) {
    const a = rp[i],
      b = rp[(i + 1) % rp.length],
      q = [
        [-0.12, a[1], a[2]],
        [-0.12, b[1], b[2]],
        [0.12, b[1], b[2]],
        [0.12, a[1], a[2]],
      ].map((p) => new T.Vector3(...p).applyMatrix4(inv).toArray());
    const n = new T.Vector3(...q[1])
      .sub(new T.Vector3(...q[0]))
      .cross(new T.Vector3(...q[3]).sub(new T.Vector3(...q[0])));
    sheet(rd, q, paint, n.toArray());
  }
  rd.finish();
  bindings.push({
    node: rud.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  const hs = [
    [0.4, 8.3, -21.8, -31.1, 0.28],
    [2.25, 8.35, -22.4, -31.5, 0.26],
    [13.8, 8.8, -31.15, -34.2, 0.09],
    [14.65, 8.84, -32.65, -34.55, 0.045],
  ];
  for (const side of [-1, 1]) {
    wing(
      d,
      hs.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.7, h]),
      paint,
    );
    hinge(
      root,
      `AN124-elevator-${side}`,
      hs.map(([x, y, le, te, h]) => [side * x, y, le + (te - le) * 0.7, te, h * 0.3]),
      paint,
      bindings,
      'pitchInput',
      side * 0.3,
    );
  }
  // D-18T: short round fan cowls, stepped exposed rear core and pylons.
  for (const [i, x] of [17.688, 9.932, -9.932, -17.688].entries()) {
    const outer = Math.abs(x) > 15,
      front = outer ? 10.3 : 14.6,
      // Intake-center heights cross-checked against Massey's frontal photograph.
      // The operator's ambiguous3.3/4m annotations are not treated as centerline heights.
      cy = outer ? 4.65 : 5.25,
      id = `engine-${i + 1}`;
    const ring = (z, r) => ({
      z,
      points: Array.from({ length: 32 }, (_, j) => [
        x + Math.sin((j * Math.PI) / 16) * r,
        cy + Math.cos((j * Math.PI) / 16) * r,
      ]),
    });
    loft(
      d,
      [
        [front, 1.25],
        [front - 0.16, 1.36],
        [front - 1.5, 1.42],
        [front - 4.8, 1.35],
        [front - 5.4, 1.1],
      ].map(([z, r]) => ring(z, r)),
      paint,
      { caps: false },
    );
    // The intake wall runs back past the fan to its backing disc. It used to stop 7 cm ahead of
    // the blades, so fan, spinner and disc hung free inside the cowl with its inside showing.
    loft(
      inward(d),
      [
        ring(front, 1.25),
        ring(front - 0.14, 1.15),
        ring(front - 0.75, 1.12),
        ring(front - 0.91, 1.12),
      ],
      metal,
      {
        caps: false,
      },
    );
    d.add(new T.CircleGeometry(1.12, 32), dark, [x, cy, front - 0.91]);
    const fan = group(root, `AN124-engine-fan-${i + 1}`, [x, cy, front - 0.82]),
      fd = detailKit(fan, fan.name);
    for (let j = 0; j < 33; j++) {
      const a = (j * 2 * Math.PI) / 33,
        p = (r, o = 0) => [Math.sin(a + o) * r, Math.cos(a + o) * r, 0];
      sheet(fd, [p(0.3), p(1.11, 0.08), p(1.11, 0.15), p(0.3, 0.12)], metal, [0, 0, 1]);
    }
    ellipsoid(fd, [0, 0, 0.12], [0.32, 0.32, 0.52], dark, 16);
    fd.finish();
    rotors.push({ node: fan.name, axis: 'z', multiplier: 1, engine: id });
    const rear = front - 5.4;
    loft(d, [ring(rear, 1.1), ring(rear - 0.7, 0.9), ring(rear - 1.25, 0.8)], metal, {
      caps: false,
    });
    d.add(new T.CircleGeometry(0.8, 24).rotateY(Math.PI), dark, [x, cy, rear - 1.26]);
    ellipsoid(d, [x, cy, rear - 1.1], [0.4, 0.4, 0.7], dark, 16);
    const [, wy, le, te] = station(Math.abs(x));
    for (const side of [-1, 1])
      sheet(
        d,
        [
          [x + side * 0.2, cy + 0.9, rear],
          [x + side * 0.2, wy, te + 0.4],
          [x + side * 0.2, wy + 0.05, le + 0.1],
          [x + side * 0.2, cy + 1.3, front - 1.6],
        ],
        paint,
        [side, 0, 0],
      );
    for (const [z, r] of [
      [front - 0.35, 1.39],
      [front - 3.7, 1.39],
      [front - 4.8, 1.36],
    ])
      d.ring(r, 0.013, [x, cy, z], seam);
    enginePoints.push({ id, position: [x, cy, front - 2.8] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.54, r * 0.54, 0.025, 16).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.01),
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.012, [x + side * (w / 2 + 0.015), y, z], dark, 'x');
    }
  };
  const skin = (side, y, z, off = 0.018) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = (a.z - z) / (a.z - b.z),
      rr = a.points.map((p, j) => lerp(p, b.points[j], t));
    for (let j = 0; j < 7; j++) {
      const p = rr[j],
        q = rr[j + 1];
      if (y <= p[1] && y >= q[1])
        return [side * (p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + off), y, z];
    }
    return [side * off, y, z];
  };
  // Five independently suspended twin-wheel axles per side, and two twin-wheel nose struts. The
  // long gear fairings grow out of the lower side skin: the wide lower body seen head-on.
  // Each fairing's tail runs to a point inside the body's flank, where the lower body curves in
  // under it. It ended in a half-metre disc on the fairing's own axis, clear of the skin.
  const tailX = Math.abs(skin(1, 2.95, -10.6, -0.13)[0]);
  for (const side of [-1, 1]) {
    loft(
      d,
      [
        [9.6, 0.2, 2.75, 0.2],
        [8.0, 0.95, 2.5, 0.85],
        [5.6, 1.28, 2.38, 1.12],
        [-4, 1.3, 2.35, 1.15],
        [-8.6, 1.05, 2.5, 0.85],
        [-10.6, 0.06, 2.95, 0.06, tailX],
      ].map(([z, rx, cy, ry, cx = 3.45]) => ({
        z,
        points: Array.from({ length: 16 }, (_, j) => [
          side * cx + Math.sin((j * Math.PI) / 8) * rx,
          cy + Math.cos((j * Math.PI) / 8) * ry,
        ]),
      })),
      paint,
    );
    for (let j = 0; j < 5; j++) {
      const z = 5.35 - j * 1.8,
        g = group(root, `AN124-main-gear-${side}-${j}`, [side * 4, 0, z]),
        dd = detailKit(g, g.name);
      for (const dx of [-0.29, 0.29]) wheel(dd, dx, 0.635, 0, 0.635, 0.48);
      dd.rod([-0.39, 0.635, 0], [0.39, 0.635, 0], 0.13, metal);
      dd.rod([0, 0.72, 0], [0, 2.45, 0.15], 0.14, metal);
      dd.rod([0, 1.25, 0], [-side * 0.65, 2.45, -0.6], 0.07, metal);
      dd.box([0.05, 0.8, 1.55], [side * 0.63, 1.72, 0], paint);
      dd.finish();
      bindings.push(
        {
          node: g.name,
          source: 'gear',
          property: 'position',
          axis: 'y',
          scale: -1.65,
          offset: 1.65,
        },
        { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
      );
    }
    const ng = group(root, `AN124-nose-gear-${side}`, [side * 0.68, 0, 24.65]),
      nd = detailKit(ng, ng.name);
    for (const dx of [-0.25, 0.25]) wheel(nd, dx, 0.5, 0, 0.5, 0.37);
    nd.rod([-0.34, 0.5, 0], [0.34, 0.5, 0], 0.11, metal);
    nd.rod([0, 0.6, 0], [0, 2.5, -0.15], 0.12, metal);
    nd.rod([0, 1.2, -0.1], [0, 2.3, -1], 0.06, metal);
    nd.box([0.04, 0.55, 1.8], [side * 0.58, 1.8, -0.3], paint);
    nd.finish();
    bindings.push(
      { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
      { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  for (const side of [-1, 1]) {
    // Closed visor seam and aft cargo-door boundary follow the skin rather than floating outside it.
    outline(
      d,
      [
        [3.2, 26.7],
        [4.1, 26.7],
        [5.4, 26.7],
        [6.8, 26.7],
        [8.5, 26.7],
        [9.12, 26.65],
      ].map(([y, z]) => skin(side, y, z)),
      0.017,
      seam,
      false,
    );
    outline(
      d,
      [
        [2.4, -3.5],
        [3, -9],
        [3.8, -14],
        [5.4, -21],
        [7.4, -28],
      ].map(([y, z]) => skin(side, y, z)),
      0.017,
      seam,
      false,
    );
    for (const z of [23.1, -5.2, -15.3])
      outline(
        d,
        [
          [3.1, z - 0.55],
          [4.8, z - 0.55],
          [4.8, z + 0.55],
          [3.1, z + 0.55],
        ].map(([y, z]) => skin(side, y, z)),
        0.015,
        seam,
      );
    // Cheatlines, titles and registrations are operator paint: they live in the liveries
    // (packages/entities/scripts/liveries/aircraft/an-124.mjs), not in the geometry.
  }
  for (const i of [6, 7, 9, 11, 13]) {
    const r = rings[i];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.004, y + 0.006, r.z]),
      0.009,
      seam,
    );
    for (let j = 2; j < 13; j++)
      for (let k = 0; k < 4; k++) {
        const a = r.points[j],
          b = r.points[(j + 1) % 14],
          t = k / 4;
        d.add(new T.SphereGeometry(0.012, 5, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.004,
          r.z + 0.045,
        ]);
      }
  }
  // Blade antennas stand 4 cm deep in the crown at their own stations. At one fixed height they
  // hung 0.2 to 0.3 m above it.
  for (const z of [22, 14, -2]) {
    const base = Math.min(crown(z + 0.3), crown(z - 0.5)) - 0.04;
    sheet(
      d,
      [
        [0, base, z + 0.3],
        [0, base + 0.59, z - 0.1],
        [0, base, z - 0.5],
      ],
      dark,
      [1, 0, 0],
    );
  }
  // The beacon sits on the crest of the wing centre section, behind the second blade. It was a
  // red blob on that blade, half a metre above the skin.
  {
    const [, y, le, te, h] = ws[0];
    ellipsoid(d, [0, y + h + 0.04, le - (le - te) * 0.19 - 0.1], [0.14, 0.1, 0.17], d.red, 8);
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, { dark, metal, rubber });
  cleanGeometry(root);
  return {
    root,
    frame: { ...an124Frame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

/** Lamp and caption blocks printed on the panel, as the Ruslan has between its instruments. */
const lampArt = (rows, columns, { lit = [], colour = '#c4372c' } = {}) => {
  let art = artBox(0, 0, 2, 2, '#15191a');
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++)
      art += artBox(
        -1 + (2 * (c + 0.5)) / columns,
        -1 + (2 * (r + 0.5)) / rows,
        1.72 / columns,
        1.5 / rows,
        lit.includes(r * columns + c) ? colour : '#3c4748',
      );
  return art;
};
/** Art for `controlPanel`'s `draw`: ruled groups of printed toggles, for panels seen from afar. */
const switchField =
  (rows, columns, groups = 2) =>
  (w, h) => {
    let art = '';
    const wide = (w - 20) / groups;
    for (let g = 0; g < groups; g++) {
      const left = -w / 2 + 10 + wide * g,
        pitch = (wide - 12) / columns,
        down = (h - 36) / rows;
      art += artBox(
        left + wide / 2,
        6,
        wide - 8,
        h - 26,
        'none',
        'stroke="#dfe6e0" stroke-width="1.6"',
      );
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns; c++) {
          if ((r * 5 + c * 3 + g) % 11 === 7) continue;
          const x = left + 6 + pitch * (c + 0.5),
            y = -h / 2 + 26 + down * (r + 0.5),
            s = Math.min(pitch, down);
          art += artBox(x, y - s * 0.36, s * 0.5, s * 0.09, '#dfe6e0');
          art += artDisc(s * 0.2, '#1b2122', x, y) + artDisc(s * 0.12, '#9aa3a2', x, y);
          art += artLine([x, y], [x, y - s * 0.2 * (c % 3 ? 1 : -1)], s * 0.12, '#1b2122');
        }
    }
    return art;
  };

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'AN124-cabin'),
    ins = instrumentGeometry(cabin, 'AN124', { style: 'soviet' }),
    { bindings, derived } = ins;
  // Soviet turquoise, a blue-green grey rather than a steel blue (both flight-deck photographs).
  const teal = '#60908a',
    face = mat('AN124-panel', teal, { side: T.DoubleSide }),
    // Single-sided: a lining is only ever seen from the cabin.
    liner = mat('AN124-liner', '#a7a69d'),
    roofing = mat('AN124-headliner', '#c0bdb0'),
    ledge = mat('AN124-ledge', '#7e8380'),
    hood = mat('AN124-coaming', '#262725', { roughness: 0.96 }),
    carpet = mat('AN124-carpet', '#333a44', { roughness: 0.96 }),
    walkway = mat('AN124-walkway', '#7f7d73', { roughness: 0.7 }),
    curtain = mat('AN124-curtain', '#33363b', { roughness: 0.97, side: T.DoubleSide }),
    wood = mat('AN124-desktop', '#6e4a31', { roughness: 0.7 });
  root.userData.cabinLining = {
    frame: '#8b8c85',
    ceiling: '#a7a69d',
    wall: '#a7a69d',
    floor: '#333a44',
    inset: 0.014,
  };
  // Dark blue cloth on every crew seat.
  const seat = seatColours('AN124', {
    cushion: '#363c4c',
    trim: '#2d3340',
    shell: '#474c51',
    pad: '#30353f',
    strap: '#7d7d72',
  });
  const sources = Object.fromEntries(
    ['airspeed', 'pitch', 'roll', 'yaw', 'verticalSpeed', 'gearPosition', 'flapPosition'].map(
      (k) => [
        { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
        { component: 'aircraftState', path: [k] },
      ],
    ),
  );
  for (const i of [1, 2, 3, 4])
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    unavailable: { op: 'divide', args: [1, 0] },
    kmh: { op: 'multiply', args: ['trueAirspeed', 3.6] },
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // The crew floor, the pilots' platform 0.46 m above it, and the panel ahead of them. Each pilot's
  // instruments are laid out about his own centreline; the proportions follow the frontal photograph.
  const crewFloor = 7.55,
    floor = 8.01,
    z = 28.2,
    foot = 8.4,
    on = z - 0.008;
  // The top edge of the panel under the glareshield, by distance from the centreline.
  const arch = [
    [0, 9.05],
    [1.1, 9.05],
    [1.32, 8.97],
    [1.5, 8.8],
    [1.9, 8.62],
    [2.45, 8.5],
  ];
  const along = (table, a) => {
    const i = Math.max(
        1,
        table.findIndex(([x]) => x >= a),
      ),
      [x0, y0] = table[i - 1],
      [x1, y1] = table[i];
    return y0 + ((y1 - y0) * (a - x0)) / (x1 - x0);
  };
  const edge = [-1.5, -1.32, -1.1, 1.1, 1.32, 1.5];
  sheet(
    d,
    [...edge.map((x) => [x, along(arch, Math.abs(x)), z]), [1.5, foot, z], [-1.5, foot, z]],
    face,
    [0, 0, -1],
  );
  quad(
    d,
    [-1.5, foot, z],
    [1.5, foot, z],
    [1.5, foot, z + 0.2],
    [-1.5, foot, z + 0.2],
    m.dark,
    [0, -1, 0],
  );
  const slim = { bezel: { segments: 22 } },
    soviet = GAUGE_STYLES.soviet;
  /** An instrument the simulation has no quantity for, its needle resting at a usual reading. */
  const parked = (label, at, r, ticks, reading, caption, options = {}) => {
    const lo = ticks[0],
      hi = ticks.at(-1),
      angle = (v) => -2.35 + (4.7 * (v - lo)) / (hi - lo),
      step = (ticks[1] - lo) / 5,
      frame = group(cabin, `AN124-${label}`, at);
    frame.add(
      printed(
        faceDisc(r, -0.0018, { segments: 28 }),
        dialArt({
          angle,
          major: ticks,
          minor: Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step),
          caption,
          style: 'soviet',
          ...options,
        }),
        r * 2,
      ),
    );
    fittings(frame, [
      [bezelGeometry(r, { segments: 22 }), soviet.bezel],
      ...needleParts(r * 0.84, { style: 'soviet' }).map(([geometry, colour]) => [
        geometry.rotateZ(angle(reading)).translate(0, 0, -0.0045),
        colour,
      ]),
    ]);
  };
  const lamps = (label, x, y, w, h, rows, columns, lit) =>
    ins.plate(label, [x, y, z - 0.004], w, h, lampArt(rows, columns, lit));
  const look = { face: teal, line: '#3f6663', ink: '#eef3ec', key: '#d9dad2', edge: '#4f7f7b' };
  const board = (parent, name, options) =>
    controlPanel(parent, `AN124-${name}`, {
      rotation: [0, 0, 0],
      look,
      density: 0.4,
      ...options,
    });
  for (const [who, x0, side] of [
    ['pilot', 0.955, 1],
    ['copilot', -0.955, -1],
  ]) {
    // Both seats read left to right alike, so `u` runs to the pilot's right on both sides.
    const at = (u, y, dz = 0) => [x0 - u, y, on + dz];
    ins.attitude(`${who}-attitude`, at(0, 8.875), 0.088);
    ins.dial(
      `${who}-speed`,
      at(-0.205, 8.885),
      0.066,
      'kmh',
      [
        [0, -2.4],
        [200, -1.2],
        [500, 0.5],
        [900, 2.4],
      ],
      [0, 200, 400, 600, 800],
      'KM/H',
      { minorStep: 50, bands: [[0, 220, '#c4372c']], ...slim },
    );
    ins.dial(
      `${who}-altitude`,
      at(0.2, 8.885),
      0.066,
      'altitude',
      [
        [0, -2.5],
        [12000, 2.5],
      ],
      [0, 2000, 4000, 6000, 8000, 10000, 12000],
      'KM',
      {
        minorStep: 500,
        tickLabels: Object.fromEntries([0, 2, 4, 6, 8, 10, 12].map((v) => [v * 1000, String(v)])),
        ...slim,
      },
    );
    ins.directional(`${who}-heading`, at(0, 8.69), 0.082, 'trueHeading', { cdi: true });
    ins.dial(
      `${who}-vsi`,
      at(0.2, 8.715),
      0.066,
      'verticalSpeed',
      [
        [-30, -2.6],
        [0, 0],
        [30, 2.6],
      ].map(([value, angle]) => [value, angle - Math.PI / 2]),
      [-30, -20, -10, 0, 10, 20, 30],
      'M/S',
      { minorStep: 5, ...slim },
    );
    ins.dial(
      `${who}-mach`,
      at(-0.205, 8.715),
      0.066,
      'kmh',
      [
        [0, -2.35],
        [1080, 2.2],
      ],
      [216, 432, 648, 864, 1080],
      'M',
      {
        minorStep: 108,
        tickLabels: Object.fromEntries(
          [0.2, 0.4, 0.6, 0.8, 1].map((v) => [Math.round(v * 1080), v.toFixed(1)]),
        ),
        ...slim,
      },
    );
    parked(`${who}-incidence`, at(-0.385, 8.895), 0.05, [-5, 0, 5, 10, 15, 20], 4, 'DEG', {
      bands: [[14, 20, '#c4372c']],
    });
    ins.clock(`${who}-clock`, at(-0.385, 8.55), 0.05, 9.7);
    parked(`${who}-course`, at(-0.385, 8.73), 0.05, [0, 1, 2, 3, 4], 1, 'G', {
      bands: [[2.3, 4, '#c4372c']],
    });
    parked(`${who}-radio-altitude`, at(0.372, 8.9), 0.05, [0, 150, 300, 450, 600, 750], 750, 'M', {
      bands: [[0, 60, '#e8a12e']],
    });
    parked(`${who}-cabin`, at(0.372, 8.735), 0.05, [0, 2, 4, 6, 8], 2.4, 'CABIN KM');
    parked(`${who}-outside`, at(0.372, 8.57), 0.05, [-60, -40, -20, 0, 20, 40, 60], 14, 'C');
    ins.navigation(`${who}-ils`, at(-0.205, 8.55), 0.055, 'ILS');
    parked(`${who}-pressure`, at(0.2, 8.55), 0.055, [0, 60, 120, 180, 240], 210, 'KG/CM2', {
      bands: [[190, 230, '#4fae62']],
    });
    // A column of small gauges fills the panel between each pilot's own and the engines'.
    for (const [i, [caption, ticks, reading]] of [
      ['T 1', [0, 10, 20, 30, 40], 27],
      ['T 2', [0, 10, 20, 30, 40], 25],
      ['OIL C', [0, 40, 80, 120, 160], 74],
    ].entries())
      parked(
        `${who}-inboard-${i}`,
        [side * 0.452, 8.905 - i * 0.165, on],
        0.045,
        ticks,
        reading,
        caption,
      );
    // Caption blocks fill the spaces between the instruments.
    for (const [label, u, y, w, h, rows, columns] of [
      ['a', -0.29, 9.012, 0.14, 0.036, 2, 4],
      ['b', -0.075, 9.012, 0.13, 0.036, 2, 4],
      ['c', 0.1, 9.012, 0.1, 0.036, 2, 3],
      ['d', 0.29, 9.012, 0.13, 0.036, 2, 4],
      ['e', -0.075, 8.545, 0.1, 0.05, 2, 3],
      ['f', 0.06, 8.545, 0.1, 0.05, 2, 3],
      ['g', -0.29, 8.455, 0.15, 0.04, 2, 5],
      ['h', 0.29, 8.455, 0.15, 0.04, 2, 5],
      ['i', 0.5 * side, 8.455, 0.1, 0.04, 2, 3],
    ])
      lamps(`${who}-captions-${label}`, x0 - u, y, w, h, rows, columns, {
        lit: label === 'e' ? [1] : [],
        colour: '#4fae62',
      });
    // A louvred strip at the panel's outer edge, and the white line drawn round the flight group.
    lamps(`${who}-louvre`, x0 + side * 0.495, 8.62, 0.06, 0.19, 9, 1);
    const rule = (u, y, w, h) => [facePlate(w, h, 0).translate(...at(u, y, 0.005)), '#e9ece4'];
    fittings(cabin, [
      rule(-0.292, 8.81, 0.004, 0.34),
      rule(0.286, 8.81, 0.004, 0.34),
      rule(-0.003, 8.98, 0.578, 0.004),
      rule(-0.19, 8.632, 0.2, 0.004),
      rule(0.19, 8.632, 0.19, 0.004),
    ]);
  }
  // The centre: standby horizon and hydraulics to the left, the engines' tapes in the middle, flaps
  // and landing gear to the right; two wide twin-scale gauges, then the two green tubes.
  ins.attitude('standby', [0.315, 8.9, on], 0.056);
  parked('hydraulics', [0.315, 8.745, on], 0.056, [0, 60, 120, 180, 240], 208, 'HYD', {
    bands: [[190, 230, '#4fae62']],
  });
  const tape = { base: 8.8, span: 0.17 };
  // Plate art runs -1 to 1 both ways, so lettering on a long plate is set back to its own width.
  const lettering = (text, x, y, size, aspect) =>
    `<g transform="translate(${x} ${y}) scale(${aspect} 1)">${artText(text, 0, 0, size, { fill: '#f0f1e8' })}</g>`;
  for (const [i, x] of [0.19, 0.13, 0.05, -0.01].entries()) {
    // A vertical scale to each engine, in pairs, its pointer riding on the revolutions.
    ins.plate(
      `rpm-scale-${i + 1}`,
      [x, tape.base + tape.span / 2, z - 0.006],
      0.052,
      0.235,
      artBox(0, 0, 2, 2, '#121516') +
        Array.from({ length: 11 }, (_, k) => {
          const y = ((tape.span / 0.235) * 2 * (5 - k)) / 10;
          return (
            artBox(-0.42, y, k % 2 ? 0.3 : 0.55, 0.012, '#f0f1e8') +
            (k % 2 ? '' : lettering(String(k), 0.42, y, 0.075, 4.5))
          );
        }).join('') +
        artBox(-0.78, -0.62, 0.12, 0.2, '#c4372c') +
        lettering(`N${i + 1}`, 0, -0.9, 0.075, 4.5),
    );
    const g = group(cabin, `AN124-rpm-${i + 1}`, [x, tape.base, z - 0.011]);
    fittings(g, [[lid(0.03, 0.006, 0.003).translate(0.006, 0, 0), '#ff8a2b']]);
    bindings.push({
      node: g.name,
      source: `engine${i + 1}`,
      property: 'position',
      axis: 'y',
      scale: tape.span,
      responseSeconds: 0.15,
    });
    ins.available(`rpm-${i + 1}`, `engine${i + 1}`, g.name);
  }
  // Two housings hold the four scales.
  fittings(cabin, [
    [lid(0.122, 0.255, 0.005).translate(0.16, 8.885, z), '#202526'],
    [lid(0.122, 0.255, 0.005).translate(0.02, 8.885, z), '#202526'],
  ]);
  for (const [label, x, caption] of [
    ['exhaust', 0.13, 'EGT'],
    ['fuel-flow', -0.1, 'FUEL'],
  ]) {
    // A flat window over two arcs with a needle to each engine pair, drawn at cruise.
    const arc = (cx, turn) =>
      `<g transform="translate(${cx} 0.35) scale(0.42 0.8)">${artArc(-1.1, 1.1, 0.95, 0.05, '#f0f1e8')}${artArc(0.5, 1.1, 0.86, 0.1, '#c4372c')}${Array.from({ length: 7 }, (_, k) => artTick(-1.1 + k * 0.367, 0.78, 0.95, 0.05, '#f0f1e8')).join('')}${artLine([0, 0], polar(turn, 0.88), 0.07, '#f5f4ec')}${artDisc(0.1, '#4a5051')}</g>`;
    ins.plate(
      label,
      [x, 8.7, z - 0.006],
      0.21,
      0.095,
      artBox(0, 0, 2, 2, '#121516') +
        arc(-0.5, 0.12) +
        arc(0.5, 0.16) +
        lettering(caption, 0, 0.78, 0.2, 0.45),
    );
    fittings(cabin, [[lid(0.226, 0.111, 0.004).translate(x, 8.7, z), '#202526']]);
  }
  ins.dial(
    'flaps',
    [-0.13, 8.93, on],
    0.045,
    'flapPosition',
    [
      [0, -1.75],
      [1, 1.75],
    ],
    [0, 0.5, 1],
    'FLAPS',
    { minorStep: 0.25, tickLabels: { 0: 'UP', 0.5: '15', 1: '30' }, ...slim },
  );
  lamps('gear-plate', -0.13, 8.825, 0.09, 0.05, 2, 3);
  const down = group(cabin, 'AN124-gear-down', [-0.13, 8.825, z - 0.0048]);
  fittings(
    down,
    [-0.03, 0, 0.03].map((x) => [facePlate(0.024, 0.018, 0).translate(x, 0.0125, 0), '#5fd37c']),
  );
  bindings.push({
    node: down.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  lamps('centre-captions', -0.305, 9.0, 0.13, 0.05, 2, 4);
  lamps('centre-louvre', -0.325, 8.7, 0.12, 0.09, 5, 2);
  lamps('centre-lamps', 0.09, 9.032, 0.26, 0.024, 1, 8);
  // Under it the ground-mapping radar's green tube, and the navigation computer's beside it.
  const tube7 = { depth: 0.012, width: 0.018, colour: '#1c2021', keyColour: '#586061' };
  glassScreen(cabin, 'AN124-radar', {
    at: [0.165, 8.505, z - 0.006],
    size: [0.24, 0.17],
    page: 'hsd',
    title: 'RADAR',
    style: 'mono',
    bezel: { ...tube7, keys: { left: 3 } },
  });
  glassScreen(cabin, 'AN124-navigation', {
    at: [-0.165, 8.505, z - 0.006],
    size: [0.24, 0.17],
    page: 'text',
    title: 'NAV',
    style: 'mono',
    lines: ['UUMU-UNNT', 'WPT 04  212KM', 'TRK 081  DR 2'],
    bezel: { ...tube7, keys: { right: 3 } },
  });
  // On the glareshield: the radio and autopilot heads in one box, the small display on top of it.
  beveledBox(d, [1.26, 0.215, 0.13], [0, 9.153, 28.085], hood, 0.014);
  const shelf = 28.019;
  board(cabin, 'autopilot', {
    at: [0.41, 9.168, shelf],
    size: [0.39, 0.15],
    title: 'AUTOPILOT',
    rows: [
      'c:HDG c:NAV c:ALT c:APP',
      'k:ROLL b:ON b:CMD b:LVL k:PITCH',
      't:LAT t:LONG t:YAW t:ATHR t:TEST',
    ],
    look: { ...look, face: '#1e2223', edge: '#1e2223', line: '#5b6465', key: '#59605f' },
    legend: 6.5,
    density: 0.7,
  });
  glassScreen(cabin, 'AN124-radio', {
    at: [-0.36, 9.2, shelf - 0.003],
    size: [0.36, 0.055],
    page: 'text',
    title: 'VHF',
    style: 'mono',
    lines: ['126.500   118.150'],
    bezel: { ...tube7, width: [0.05, 0.012] },
  });
  board(cabin, 'radio-keys', {
    at: [-0.36, 9.112, shelf],
    size: [0.46, 0.056],
    rows: ['k:VOL b:1 b:2 b:3 b:4 b:M k:SQL'],
    legend: 6.5,
    density: 0.6,
  });
  board(cabin, 'course', {
    at: [0.045, 9.168, shelf],
    size: [0.28, 0.15],
    rows: ['w:081 w:9100', 'k:COURSE t:ARM k:HEIGHT'],
    look: { ...look, face: '#1e2223', edge: '#1e2223', line: '#5b6465' },
    legend: 6.5,
    density: 0.6,
  });
  beveledBox(d, [0.3, 0.1, 0.075], [0, 9.31, 28.06], hood, 0.012);
  board(cabin, 'collision-warning', {
    at: [0, 9.312, 28.0215],
    size: [0.25, 0.07],
    draw: (w, h) =>
      artBox(0, 0, w - 40, h - 14, '#0a1511') +
      artLine([-60, 14], [60, 14], 1.4, '#4fbf74') +
      artLine([0, -22], [0, 22], 1.4, '#4fbf74') +
      artDisc(3.4, '#8ef0a8', 30, -9),
    look: { ...look, face: '#1e2223', edge: '#1e2223' },
    screws: false,
  });
  // The pedestal lies on its back: local +Y runs forward, -Z is up.
  const top = 8.42,
    ped = group(cabin, 'AN124-pedestal', [0, top, 27.3]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name);
  beveledBox(td, [0.76, 1.5, 0.41], [0, 0.13, 0.2052], face, 0.012);
  // Its black padded end, with a grab handle each side.
  beveledBox(td, [0.8, 0.2, 0.34], [0, -0.7, 0.18], hood, 0.03);
  fittings(
    ped,
    [-0.23, 0.23].flatMap((x) => [
      [
        tube(
          [
            [x - 0.075, -0.67, 0.012],
            [x - 0.07, -0.67, -0.035],
            [x + 0.07, -0.67, -0.035],
            [x + 0.075, -0.67, 0.012],
          ],
          0.011,
          7,
        ),
        '#cfcfc4',
      ],
    ]),
  );
  // Four tall levers side by side under ivory barrels, out of a raised quadrant.
  const pivot = 0.36,
    levers = [0.099, 0.033, -0.033, -0.099];
  beveledBox(td, [0.31, 0.34, 0.08], [0, pivot, -0.022], face, 0.02);
  for (const [i, x] of levers.entries()) {
    td.box([0.016, 0.27, 0.004], [x, pivot, -0.0635], m.rubber);
    const g = group(ped, `AN124-throttle-${i + 1}`, [x, pivot, -0.03]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    ruslanThrottle(upright);
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.3,
    });
  }
  const flap = group(ped, 'AN124-flap-lever', [-0.26, 0.42, 0.01]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  fittings(fu, [
    [bar([0, 0, 0], [0, 0.19, 0], 0.008, 8), '#9ea5a3'],
    [new T.SphereGeometry(0.026, 12, 8).translate(0, 0.2, 0), '#dcdacb'],
  ]);
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.55,
    offset: 0.1,
  });
  for (const x of [-0.26, 0.26])
    controlPanel(ped, x < 0 ? 'AN124-flap-gate' : 'AN124-spoiler-gate', {
      at: [x, 0.4, -0.001],
      rotation: [0, 0, 0],
      size: [0.17, 0.32],
      title: x < 0 ? 'FLAPS' : 'SPOILERS',
      rows: ['s:'],
      look,
      density: 0.4,
      legend: 6,
    });
  for (const [name, x, y, size, options] of [
    [
      'start-guards',
      0,
      0.13,
      [0.3, 0.09],
      { rows: ['g:1/yellow g:2/yellow g:3/yellow g:4/yellow'], legend: 5 },
    ],
    [
      'fire',
      -0.265,
      0.12,
      [0.2, 0.2],
      {
        title: 'FUEL CUT-OFF',
        draw: (w) => [-1, 0, 1].map((k) => hazardArt(0, 10 + k * 50, w - 44, 26, 9)).join(''),
      },
    ],
    [
      'trim',
      0.265,
      0.12,
      [0.2, 0.2],
      { title: 'TRIM', rows: ['K:AIL K:STAB', 't:PITCH t:FEEL t:YAW'] },
    ],
    [
      'interphone',
      0.25,
      -0.14,
      [0.23, 0.26],
      {
        title: 'INTERPHONE',
        rows: [
          'k:VHF1 k:VHF2 k:HF',
          'k:ADF1 k:ADF2 k:INT',
          't:1 t:2 t:3 t:4',
          'b:CALL b:MIC b:TEST',
        ],
      },
    ],
    [
      'steering',
      -0.25,
      -0.14,
      [0.23, 0.26],
      {
        title: 'STEERING',
        rows: [
          'g:LEFT/white g:RIGHT/white',
          'k:STEER t:NOSE t:AFT',
          't:1 t:2 t:3 t:4',
          'c:KNEEL c:LOCK/green',
        ],
      },
    ],
    [
      'indicator',
      0,
      -0.045,
      [0.24, 0.12],
      { rows: ['d:RUD d:AIL d:STAB'], look: { ...look, face: '#1e2223', edge: '#1e2223' } },
    ],
    [
      'autopilot-select',
      0,
      -0.44,
      [0.72, 0.26],
      {
        title: 'FLIGHT CONTROL AND LIGHTING',
        rows: [
          't:1 t:2 t:3 t:4 o k:PANEL k:DOME k:MAP k:FLOOD',
          'c:PITCH c:ROLL c:YAW c:NORM/green c:FAIL c:TRIM c:FLAP c:SLAT',
          't:PITCH t:ROLL t:YAW o t:SLAT t:FLAP o b:TEST b:RESET',
        ],
      },
    ],
  ])
    board(ped, `pedestal-${name}`, {
      at: [x, y, -0.001],
      size,
      legend: 5.5,
      density: 0.5,
      ...options,
    });
  // The rudder trim: a broad brown wheel standing on the centreline.
  fittings(ped, [
    [
      new T.CylinderGeometry(0.044, 0.05, 0.03, 20)
        .rotateX(-Math.PI / 2)
        .translate(0, -0.2, -0.016),
      '#8a4526',
    ],
    [roundedBox([0.018, 0.075, 0.022], 0.005, 1, 1).translate(0, -0.2, -0.042), '#1e2223'],
  ]);
  td.finish();

  // Fit. The deck's trim stands inboard of the wide hull: deep sills under the side windows with a
  // console along each, the crew stations on both walls behind, and a low cream headliner.
  const fit = detailKit(cabin, 'AN124-fit'),
    // Under this name the console and wall fittings stand in for the fleet's own window-sill bins.
    inside = group(cabin, 'cockpit-side-trim'),
    skin = deckSkin(root),
    aft = 20.95,
    step = 25.6,
    wall = 2.05,
    range = { from: 8.9, to: 10.1 };
  sheet(fit, rect(0, 8.21, 4.2, 0.42, z + 0.19), m.dark, [0, 0, -1]);
  const turned = (a) => (a > 1.5 ? (a - 1.5) * 0.36 : 0),
    across = [0, 0.4, 0.8, 1.1, 1.21, 1.32, 1.41, 1.5, 1.7, 1.9, 2.15, 2.4];
  coaming(fit, hood, {
    thick: 0.06,
    xs: [
      ...across
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...across,
    ],
    at: (x) => {
      const a = Math.abs(x),
        over = along(arch, a),
        back = turned(a);
      return {
        under: [over - 0.01, z - 0.004 - back],
        lip: [over + 0.075, z - 0.11 - back],
        crest: [over + 0.088, z - 0.03 - back],
        fore: [
          along(
            [
              [0, 8.99],
              [0.1, 8.99],
              [1.7, 8.62],
              [2.4, 8.4],
            ],
            a,
          ),
          along(
            [
              [0, 28.78],
              [1.5, 28.74],
              [1.7, 28.62],
              [2.4, 28.2],
            ],
            a,
          ),
        ],
      };
    },
  });
  // Warning lamps along the glareshield's under edge, four of them red.
  for (const side of [-1, 1])
    ins.plate(
      `warnings-${side}`,
      [side * 0.955, 9.066, z - 0.062],
      0.44,
      0.022,
      lampArt(1, 9, side > 0 ? { lit: [2, 3, 4, 5], colour: '#7c241d' } : {}),
    );
  const sill = (q) => Math.min(8.86, 8.86 - (q - 27.6) * 0.62),
    shelfTop = 8.62;
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R';
    // Outboard of the instruments the panel turns toward the pilot and runs into the sidewall.
    surface(
      fit,
      [0, 0.5, 1].map((t) =>
        [1.5, 1.7, 1.9, 2.15, 2.4].map((a) => [
          side * a,
          foot + (along(arch, a) - foot) * t,
          z - turned(a),
        ]),
      ),
      face,
      () => [-side * 0.4, 0, -1],
    );
    sideConsole(fit, skin, {
      side,
      inner: 1.5,
      top: shelfTop,
      floor,
      aft: 26.3,
      fore: 28.36,
      material: liner,
      edge: ledge,
    });
    consolePanels(
      inside,
      `AN124-console-${L}`,
      { x: side * 1.66, y: shelfTop + 0.001, front: 27.98, width: 0.26, look },
      [
        [0.26, { title: 'OXYGEN', rows: ['d:KG d:FLOW', 'g:EMER/red t:100'], legend: 5 }],
        [0.3, { title: 'LIGHTS', rows: ['k:MAP k:PANEL', 't:FLOOD t:WIPER'], legend: 5 }],
        [0.36, { draw: rubberTray(), screws: false, density: 0.3 }],
        [0.36, { title: 'RADIO', rows: ['w:126.5', 'k:MHZ k:KHZ', 'b:1 b:2 b:3'], legend: 5 }],
        [0.3, { draw: switchField(2, 4, 1), title: 'HEATING' }],
      ],
    );
    for (const [q, long] of [
      [27.6, 0.5],
      [27.06, 0.54],
      [26.58, 0.4],
    ])
      stowageLid(fit, inside, {
        at: [side * 1.925, shelfTop, q],
        size: [0.22, long],
        material: ledge,
      });
    deepSill(fit, skin, {
      side,
      x: wall,
      from: step,
      to: 28.02,
      base: (q) => (q > 26.28 ? shelfTop : floor),
      sill,
      wall: liner,
      ledge,
    });
    grille(inside, {
      at: [side * (wall - 0.004), 8.73, 26.7],
      rotation: [0, (side * Math.PI) / 2, 0],
      size: [0.24, 0.13],
      slats: 6,
    });
  }
  // The pilots' platform and the step up to it, over the crew's metal walkway.
  deckFloor(fit, skin, { y: floor, from: step, to: z + 0.2, material: carpet, most: wall + 0.01 });
  sheet(fit, rect(0, (crewFloor + floor) / 2, 4.4, floor - crewFloor, step), m.dark, [0, 0, -1]);
  beveledBox(d, [1.5, 0.23, 0.32], [0, crewFloor + 0.114, step - 0.16], m.dark, 0.01);
  deckFloor(fit, skin, { y: crewFloor, from: aft, to: step, material: carpet, most: 2.12 });
  d.box([0.86, 0.008, step - 0.32 - aft], [0, crewFloor + 0.005, (aft + step - 0.32) / 2], walkway);
  // The headliner: flat over the aisle, falling to the tops of the stations.
  const eaves = 1.64,
    lining = [
      [-eaves, 9.43],
      [-1.0, 9.56],
      [1.0, 9.56],
      [eaves, 9.43],
    ],
    fore = 26.2;
  for (let i = 0; i < 3; i++)
    surface(
      fit,
      [aft, 22.7, 24.4, fore].map((q) => lining.slice(i, i + 2).map(([x, y]) => [x, y, q])),
      roofing,
      () => [0, -1, 0],
    );
  // Its forward edge closes up to the roof over the pilots.
  roofHousing(fit, skin, {
    half: eaves - 0.02,
    zs: [fore - 0.05, fore],
    bottom: () => 9.425,
    ...range,
    material: roofing,
  });
  fittings(
    cabin,
    [21.9, 23.3, 24.7].flatMap((q) =>
      [-0.42, 0.42].map((x) => [
        new T.CylinderGeometry(0.075, 0.075, 0.014, 16).translate(x, 9.555, q),
        '#e4e1d2',
      ]),
    ),
  );
  for (const side of [-1, 1])
    for (const [i, q] of [21.6, 22.5, 23.4, 24.3, 25.2].entries())
      grille(cabin, {
        at: [side * 1.32, 9.49, q],
        rotation: [-Math.PI / 2, side * -0.2, 0],
        size: [0.34, i % 2 ? 0.34 : 0.5],
        slats: 6,
        colour: '#a5957c',
        dark: '#4a4238',
      });
  const doorway = [
    [-0.42, crewFloor + 0.03],
    [0.42, crewFloor + 0.03],
    [0.42, 9.35],
    [-0.42, 9.35],
  ];
  bulkhead(fit, skin, {
    z: aft,
    floor: crewFloor - 0.2,
    crown: 9.8,
    material: liner,
    facing: 1,
    openings: [doorway],
  });
  sheet(
    fit,
    doorway.map(([x, y]) => [x, y, aft - 0.034]),
    ledge,
    [0, 0, 1],
  );
  fittings(cabin, [
    ...[-0.44, 0.44].map((x) => [
      lid(0.05, 1.82, 0.05)
        .rotateY(Math.PI)
        .translate(x, 8.47, aft - 0.02),
      '#6b7472',
    ]),
    [
      lid(0.93, 0.05, 0.05)
        .rotateY(Math.PI)
        .translate(0, 9.375, aft - 0.02),
      '#6b7472',
    ],
    [
      lid(0.03, 0.12, 0.05)
        .rotateY(Math.PI)
        .translate(-0.33, 8.45, aft - 0.045),
      '#c4c8c2',
    ],
  ]);

  // Overhead panel, sloping down to the windscreen header, a caption strip along its front edge.
  const slope = 0.09,
    over = group(cabin, 'AN124-overhead', [0, 9.65, 27.0]);
  over.rotation.x = slope - Math.PI / 2;
  const od = detailKit(over, over.name);
  beveledBox(od, [1.14, 1.08, 0.05], [0, 0, 0.01], face, 0.012);
  od.finish();
  const roofLook = { ...look, metal: '#e2e4dc' };
  for (const [name, x, y, w, h, options] of [
    [
      'captions',
      0,
      -0.475,
      1.08,
      0.09,
      { rows: ['c: c: c:/#a5622a c: c: c: c:/#a5622a c: c: c:'] },
    ],
    [
      'fire',
      0.35,
      -0.27,
      0.38,
      0.3,
      {
        title: 'FIRE',
        rows: [
          'k:1/red k:2/red k:3/red k:4/red',
          'c:/#a5622a c: c: c:',
          'b:APU t:TEST b:BELL t:GEN',
        ],
        dark: true,
      },
    ],
    [
      'radio',
      0,
      -0.27,
      0.3,
      0.3,
      {
        title: 'HF',
        rows: ['w:8.992', 'k:MHZ k:KHZ', 't:PWR t:SSB t:AM', 'b: b: b: b:'],
        dark: true,
      },
    ],
    [
      'lights',
      -0.35,
      -0.27,
      0.38,
      0.3,
      {
        title: 'LIGHTS',
        rows: [
          't:LAND1 t:LAND2 t:TAXI t:NAV',
          't:BCN t:WING t:LOGO t:TAIL',
          'k:DOME k:PANEL k:FLOOD',
        ],
      },
    ],
    [
      'ice',
      0.35,
      0.05,
      0.38,
      0.32,
      {
        title: 'ANTI-ICE',
        rows: ['c: c: c: c:', 't:1 t:2 t:3 t:4', 't:WING k:GLASS k:GLASS t:PITOT'],
      },
    ],
    [
      'transponder',
      0,
      0.05,
      0.3,
      0.32,
      {
        title: 'ATC',
        rows: ['w:2541', 'k:CODE K:MODE', 't:1 t:2 t:3', 'c:REPLY/green b:IDENT'],
        dark: true,
      },
    ],
    [
      'start',
      -0.35,
      0.05,
      0.38,
      0.32,
      {
        title: 'START',
        rows: ['c: c: c: c:', 't:APU1 t:APU2 t:AIR t:FUEL', 'k:SELECT g:CRANK k:MODE'],
      },
    ],
    ['systems', 0, 0.37, 1.08, 0.3, { draw: switchField(3, 7, 4), title: 'ELECTRICAL' }],
  ]) {
    const { dark, ...rest } = options;
    controlPanel(over, `AN124-overhead-${name}`, {
      at: [x, y, -0.0148],
      rotation: [0, 0, 0],
      size: [w - 0.004, h - 0.004],
      look: dark ? { ...roofLook, face: '#1e2223', edge: '#1e2223', line: '#6b7675' } : roofLook,
      legend: 8,
      density: 0.4,
      ...rest,
    });
  }
  roofHousing(fit, skin, {
    half: 0.55,
    zs: [26.48, 26.8, 27.1, 27.4, 27.52],
    bottom: (q) => 9.665 + (27.0 - q) * slope,
    ...range,
    material: roofing,
  });
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R',
      roof = (name, x, q, inset = 0.012) =>
        roofFrame(cabin, `AN124-${name}-${L}`, skin, { x: side * x, z: q, inset, ...range });
    board(roof('roof-panel', 0.84, 27.3), `roof-switches-${L}`, {
      size: [0.36, 0.2],
      rows: ['t:DE-ICE t:HEAT t:FAN t:LAMP', 'k:DIM t:MAP t:CALL k:FAN'],
      legend: 6.5,
      density: 0.5,
    });
    // The tinted visor stowed under the roof with the crew's cards tucked in it.
    fittings(roof('visor', 1.32, 27.12), [
      [lid(0.36, 0.26, 0.012), '#3b342d'],
      [lid(0.17, 0.12, 0.002).translate(0.03, 0.02, -0.012), '#d8d4c4'],
    ]);
    fittings(roof('speaker', 0.95, 26.65), [
      [new T.CylinderGeometry(0.09, 0.095, 0.02, 18).rotateX(-Math.PI / 2), '#4a4f50'],
      [
        new T.CylinderGeometry(0.075, 0.075, 0.003, 18)
          .rotateX(-Math.PI / 2)
          .translate(0, 0, -0.011),
        '#24282a',
      ],
    ]);
    // The black cooling fans hanging from the overhead panel's edge beside the centre post.
    const hub = [side * 0.36, 9.49, 27.56];
    fittings(cabin, [
      [bar([hub[0], 9.612, 27.53], hub, 0.011, 7), '#8d9492'],
      [new T.SphereGeometry(0.026, 10, 6).translate(...hub), '#1d2122'],
      ...[0, 1, 2].map((k) => {
        const a = (k * Math.PI * 2) / 3 + 0.3;
        return [
          place(
            new T.SphereGeometry(1, 10, 6).scale(0.04, 0.052, 0.008),
            [hub[0] + Math.sin(a) * 0.055, hub[1] + Math.cos(a) * 0.055, hub[2] - 0.012],
            [0.25, 0, -a],
          ),
          '#1d2122',
        ];
      }),
    ]);
    // The curtain drawn back between the pilots and the crew stations, on a rail under the headliner.
    beveledBox(fit, [0.07, 0.085, 0.36], [side * 1.665, 9.3925, step + 0.12], ledge, 0.008);
    surface(
      fit,
      [9.36, 8.9, 8.45, crewFloor + 0.5].map((y, r) =>
        Array.from({ length: 9 }, (_, k) => [
          side * ([1.7, 1.78, 1.9, 1.86][r] - 0.03 * (k % 2)),
          y,
          step - 0.02 + k * 0.035 * [1, 0.8, 0.62, 0.95][r],
        ]),
      ),
      curtain,
      () => [-side, 0, 0],
    );
  }

  // Crew stations on both walls: engineers to the right, navigator and radio to the left. An upright
  // panel over a long desk, and a second leaning in above it, each in five bays.
  const bays = [-1.68, -0.84, 0, 0.84, 1.68],
    lean = 0.62;
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R',
      station = group(cabin, `AN124-station-${L}`, [side * 2.1, 0, 23.4]);
    station.rotation.y = (side * Math.PI) / 2;
    const sd = detailKit(station, station.name);
    beveledBox(sd, [4.3, 0.68, 0.06], [0, 8.61, 0.032], face, 0.01);
    beveledBox(sd, [4.3, 0.04, 0.6], [0, 8.27, -0.28], wood, 0.012);
    beveledBox(sd, [4.3, 0.72, 0.08], [0, 7.9, 0.0], face, 0.01);
    for (const x of [-2.13, 0, 2.13]) sd.box([0.04, 0.7, 0.4], [x, 7.9, -0.2], face);
    sd.add(new T.BoxGeometry(4.3, 0.66, 0.05).rotateX(-lean), face, [0, 9.21, -0.2 + 0.028]);
    sd.finish();
    // The forward end of the wall behind the panels, seen from the pilots' seats.
    sheet(
      fit,
      [
        [2.1, crewFloor],
        [2.1, 8.94],
        [1.72, 9.47],
        [1.95, 9.41],
        [2.4, 9.04],
        [2.6, 8.8],
        [2.6, crewFloor],
      ].map(([x, y]) => [side * x, y, 25.56]),
      ledge,
      [0, 0, 1],
    );
    const small = { density: 0.24, legend: 7 };
    for (const [i, x] of bays.entries()) {
      // The bay nearest the pilots has real switches; the others are printed.
      const near = (side > 0 ? 4 : 0) === i ? 1 : 0,
        across2 = [0.82, 0.62];
      board(station, `station-${L}-${i}`, {
        at: [x, 8.62, -0.001],
        size: across2,
        ...small,
        ...(near
          ? {
              title: side > 0 ? 'NAVIGATION' : 'ENGINES',
              rows: [
                't:1 t:2 t:3 t:4 k:GAIN',
                'd: d: d: d: d:',
                'k:A k:B K:MODE k:C k:D',
                't: t: g: t: t:',
              ],
            }
          : i % 2
            ? { draw: switchField(5, 5, 2) }
            : { draw: dialRows(4, 5, { rim: '#2a3030' }) }),
      });
      board(station, `station-upper-${L}-${i}`, {
        at: [x, 9.21, -0.2],
        rotation: [-lean, 0, 0],
        size: [0.82, 0.6],
        ...small,
        draw: i % 2 ? switchField(5, 5, 2) : switchField(6, 9, 1),
      });
    }
    fittings(station, [
      ...[-1.1, 0.7].flatMap((x) => [
        [
          new T.PlaneGeometry(0.3, 0.21).rotateX(-Math.PI / 2).translate(x, 8.292, -0.38),
          '#dcd9cb',
        ],
        [
          new T.PlaneGeometry(0.22, 0.3).rotateX(-Math.PI / 2).translate(x + 0.36, 8.292, -0.35),
          '#3f6f83',
        ],
      ]),
      // A reading lamp on a bent arm over each half of the desk.
      ...[-0.5, 1.4].flatMap((x) => [
        [
          tube(
            [
              [x, 8.93, -0.03],
              [x, 8.98, -0.16],
              [x, 8.9, -0.27],
            ],
            0.009,
            6,
          ),
          '#23282a',
        ],
        [
          place(new T.CylinderGeometry(0.022, 0.042, 0.075, 12), [x, 8.875, -0.285], [0.5, 0, 0]),
          '#23282a',
        ],
      ]),
    ]);
    for (const q of [24.35, 22.4])
      crewSeat(d, 'airline', {
        at: [side * 1.12, 8.05, q],
        rotation: [0, (side * Math.PI) / 2, 0],
        floor: 0.49,
        width: 0.5,
        harness: false,
        armrests: 'none',
        palette: seat,
      });
  }

  // Columns with their pleated sleeves, handwheels, pedals and the pilots' seats.
  for (const side of [-1, 1]) {
    const x = side * 0.955,
      col = group(cabin, `AN124-column-${side}`, [x, floor - 0.01, 27.8]);
    fittings(col, [
      [
        lathe(
          [
            [0.12, 0],
            [0.118, 0.03],
            [0.075, 0.05],
            [0.07, 0.1],
          ],
          14,
          28,
        ),
        '#303638',
      ],
      [bar([0, 0, 0], [0, 0.36, -0.03], 0.043, 12, 0.04), '#8f9896'],
      [
        place(
          lathe(
            Array.from({ length: 11 }, (_, k) => [k % 2 ? 0.05 : 0.038, k * 0.022]),
            12,
            28,
          ),
          [0, 0.35, -0.029],
          [-0.1, 0, 0],
        ),
        '#1b1f20',
      ],
      [bar([0, 0.55, -0.049], [0, 0.63, -0.057], 0.036, 12), '#1b1f20'],
    ]);
    bindings.push({
      node: col.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.18,
    });
    const yoke = group(col, `AN124-yoke-${side}`, [0, 0.67, -0.06]);
    ruslanYoke(yoke, side);
    bindings.push({
      node: yoke.name,
      source: 'rollInput',
      property: 'rotation',
      axis: 'z',
      scale: 0.65,
    });
    for (const dx of [-0.18, 0.18]) {
      const pg = group(cabin, `AN124-pedal-${side}-${Math.sign(dx)}`, [x + dx, 8.2, 28.07]);
      ruslanPedal(pg);
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.055,
      });
      // The rail its heel slides on.
      d.box([0.06, 0.085, 0.3], [x + dx, floor + 0.042, 28.08], m.dark);
    }
    crewSeat(d, 'airline', {
      at: [side * 0.98, 8.6, 27.08],
      floor: 0.58,
      width: 0.5,
      palette: seat,
    });
  }
  fit.finish();
  d.finish();
  shareSides(bindings, derived, 'copilot-', 'pilot-');
  // Where the controls are: the gear lever on the centre panel under its lamps, the spoiler lever left
  // of the throttles and the parking brake behind it, the four guarded start switches aft of the
  // throttles, and the APU switch beside them.
  const stations = [
    {
      action: 'gear',
      style: 'lever',
      at: [-0.24, 8.86, z - 0.002],
      scale: 1.1,
      label: 'LDG GEAR',
      labelAt: [0, 0.05, -0.002],
    },
    {
      action: 'speedBrake',
      style: 'lever',
      at: [0.26, top + 0.004, 27.3 + 0.42],
      height: 0.15,
      scale: 1.2,
    },
    { action: 'brake', style: 'lever', at: [0.335, top + 0.004, 27.3 + 0.27] },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'guarded',
      at: [0.114 - i * 0.076, top + 0.006, 27.3 + 0.045],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.1,
      label: `ENG ${i + 1}`,
      labelAt: [0, 0.03, -0.002],
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: [-0.335, top + 0.004, 27.3 + 0.27],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.1,
      label: 'APU',
      labelAt: [0, 0.03, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Ruslan throttle: a tall flat lever under a broad ivory barrel, four abreast. */
function ruslanThrottle(parent) {
  fittings(parent, [
    [new T.BoxGeometry(0.01, 0.3, 0.026).translate(0, 0.15, 0), '#2b3031'],
    [
      new T.CylinderGeometry(0.024, 0.024, 0.058, 12).rotateZ(Math.PI / 2).translate(0, 0.31, 0),
      '#d8d6c8',
    ],
    [new T.BoxGeometry(0.03, 0.012, 0.012).translate(0, 0.278, -0.022), '#8d9492'],
  ]);
}

/** The Ruslan's control wheel: a tall hub with the maker's badge, and a bar that curves up each side
 * into a horn, the inboard one with an ivory grip. Origin at the column head. */
function ruslanYoke(parent, side) {
  const black = '#1f2425',
    parts = [
      [roundedBox([0.115, 0.15, 0.075], 0.03, 1, 1).translate(0, 0, -0.012), black],
      [
        new T.CylinderGeometry(0.018, 0.018, 0.005, 14)
          .rotateX(Math.PI / 2)
          .translate(0, 0.02, -0.051),
        '#c9ccc4',
      ],
    ];
  for (const s of [-1, 1]) {
    const inboard = s !== side;
    parts.push([
      tube(
        [
          [s * 0.04, -0.045, -0.008],
          [s * 0.13, -0.075, -0.012],
          [s * 0.19, -0.03, -0.018],
          [s * 0.205, 0.05, -0.024],
          [s * 0.2, inboard ? 0.06 : 0.17, -0.03],
        ],
        0.017,
        8,
      ),
      black,
    ]);
    parts.push([
      place(
        new T.CylinderGeometry(0.021, 0.02, inboard ? 0.13 : 0.03, 12),
        [s * 0.199, inboard ? 0.12 : 0.18, -0.032],
        [-0.06, 0, s * 0.05],
      ),
      inboard ? '#c9c9be' : black,
    ]);
  }
  parts.push(
    [new T.BoxGeometry(0.016, 0.014, 0.012).translate(-side * 0.197, 0.17, -0.055), '#b3342a'],
    [new T.BoxGeometry(0.016, 0.014, 0.012).translate(side * 0.2, 0.182, -0.055), '#8d9492'],
  );
  fittings(parent, parts);
}

/** Antonov rudder pedal: a tread plate in a tubular frame with a strap over the toes. */
function ruslanPedal(parent) {
  const pad = (g) => place(g, [0, 0, 0], [0.26, 0, 0]);
  fittings(parent, [
    [pad(new T.BoxGeometry(0.115, 0.17, 0.01)), '#555c55'],
    ...[-0.06, 0, 0.06].map((y) => [
      pad(new T.BoxGeometry(0.105, 0.012, 0.005).translate(0, y, -0.007)),
      '#1f2425',
    ]),
    [
      pad(
        tube(
          [
            [-0.066, -0.1, 0],
            [-0.066, 0.09, 0],
            [0, 0.115, 0],
            [0.066, 0.09, 0],
            [0.066, -0.1, 0],
          ],
          0.009,
          7,
        ),
      ),
      '#2b3031',
    ],
    [pad(new T.BoxGeometry(0.13, 0.014, 0.05).translate(0, -0.105, -0.018)), '#555c55'],
    [pad(bar([0, 0.06, 0.006], [0, 0.16, 0.1], 0.011, 7)), '#8f9896'],
  ]);
}
