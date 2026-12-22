/** C-5M: explicit Galaxy stations and AMP flight deck, +Z nose.
 * General-arrangement proportions are checked against the cited drawings/photos;
 * the older drawing's TF39 engines are replaced by CF6/F138 nacelles. */
import {
  bar,
  lathe,
  loftUp,
  place,
  roundedBox,
  contour as superEllipse,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import {
  artBox,
  artText,
  block,
  consolePanels,
  controlPanel,
  hazardArt,
  ON_TOP,
} from './console-panels.mjs';
import { printed } from './gauge-atlas.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  breakerRows,
  bulkhead,
  coaming,
  deckFloor,
  deckSkin,
  deepSill,
  dialRows,
  fittings,
  grille,
  keyboardDisplay,
  lid,
  roofFrame,
  roofHousing,
  rubberTray,
  seatColours,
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

export const c5Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 3.55,
  cy: 5.6,
  ry: 4.1,
  cabinZ: 31.25,
  cabinWidth: 3.1,
  eye: [0.86, 8.76, 31.25],
  panelZ: 32.1,
  floor: 7.45,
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
  return g;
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
export function buildC5M(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('C5-airframe', '#939b9e', { side: T.DoubleSide }),
    dark = mat('C5-trim', '#283137', { side: T.DoubleSide }),
    metal = mat('C5-alloy', '#a7afb0', { metalness: 0.7 }),
    seam = mat('C5-seam', '#637076'),
    rubber = mat('C5-tires', '#171e23'),
    glass = mat('C5-glass', '#b8cdd1', {
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    });
  const d = detailKit(root, 'C5-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side drawing nose15, aftmost tail1075; uniform75.31m calibration. Plan widths follow the
  // Commons 3-view: ogival nose and a 7.24m barrel that stays wide past the ramp hinge. The
  // nose is the broad, blunt visor of the head-on photographs; its upper line follows the side
  // drawing's fuller crown (6.4m high 1m behind the tip) over the unchanged chin.
  const ppm = 1060 / 75.31,
    sz = (u) => 37.655 - (u - 15) / ppm,
    sy = (v) => (308 - v) / ppm;
  const stations = [
    [15, 0.025, 238, 235],
    [28, 1.75, 254, 220],
    [55, 2.75, 266, 203],
    [80, 3.2, 273, 189],
    [105, 3.45, 277, 174],
    [140, 3.6, 282, 171],
    [200, 3.62, 286, 171],
    [300, 3.62, 288, 172],
    [430, 3.62, 289, 174],
    [580, 3.62, 292, 176],
    [650, 3.62, 283, 171],
    [730, 3.55, 268, 167],
    [800, 3.3, 252, 166],
    [865, 2.75, 232, 166],
    [925, 1.85, 214, 173],
    [972, 0.95, 205, 184],
    [999, 0.05, 197, 195],
  ];
  // Egg-shaped Galaxy section (head-on photographs): widest below mid-height, a rounded crown
  // and full lower corners; the nose rings are rounder still. Index order is unchanged.
  const section = (i, w, bottom, top) => {
    const [crown, belly, k] =
        i < 5 ? [2.1, 2.5, 0.42] : i < 13 ? [2.6, 3.2, 0.48] : [2.4, 2.6, 0.5],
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
  const rings = stations.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z],
    lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // Blunt visor tip: domed rings between the tip and the first station instead of a cone point.
  const tip = rings[0],
    first = rings[1],
    tipY = (tip.points[0][1] + tip.points[7][1]) / 2,
    firstY = (first.points[0][1] + first.points[7][1]) / 2,
    dome = [0.02, 0.08, 0.25, 0.52].map((f) => {
      const s = Math.sqrt(1 - (1 - f) * (1 - f)),
        y = tipY + (firstY - tipY) * f;
      return {
        z: tip.z + (first.z - tip.z) * f,
        points: first.points.map(([x, yy]) => [x * s, y + (yy - firstY) * s]),
      };
    });
  const glazed = (i, j) =>
    (i === 3 && [0, 1, 12, 13].includes(j)) || (i === 4 && [1, 12].includes(j));
  loft(d, [tip, ...dome, ...rings.slice(1)], paint, {
    skip: (i, j) => glazed(i - dome.length, j),
  });
  // Glazing is cut into the skin facets themselves, so it follows the rounded crown: two front
  // panes either side of a center post, a quarter pane and two side panes on each side. The cut
  // facet is triangulated in its own (u, v) space with normals blended from the neighbouring
  // stations, so it keeps the shell's smooth shading instead of reading as a flat pale patch.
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
      outline(d, pane, 0.024, dark);
    }
    return at;
  };
  for (const side of [-1, 1]) {
    // The front and quarter panes end at a header about 50 degrees above the pilot's eye (side
    // photograph: the pane's top corner just ahead of and above his head), not over his head.
    const front = glaze(3, 0, side, [[0.06, 0.94, 0.1, 0.76]]);
    glaze(3, 1, side, [[0.06, 0.52, 0.3, 0.78]]);
    glaze(4, 1, side, [
      [0.1, 0.5, 0.05, 0.45],
      [0.1, 0.5, 0.53, 0.92],
    ]);
    // Wiper parked along the sill below the front pane, off the glass the pilot looks through.
    const lift = (q) => [q[0], q[1] + 0.02, q[2] + 0.012];
    d.rod(lift(front(0.22, 0.065)), lift(front(0.47, 0.065)), 0.013, dark);
    d.rod(lift(front(0.47, 0.065)), lift(front(0.72, 0.06)), 0.011, dark);
  }
  // Main plane with five degrees of anhedral, sweep and rounded outer corners.
  const ws = [
    [0, 9.56, 16.2, 2.35, 0.56],
    [3.55, 9.32, 15.0, 2.2, 0.53],
    [11.85, 8.67, 10.75, 0.47, 0.42],
    [18.65, 8.12, 7.1, -1.05, 0.3],
    [31.4, 7.05, 0.5, -4.6, 0.14],
    [33.945, 6.82, -2.45, -5.0, 0.07],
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
    return [side * xx, y, le + (te - le) * 0.74, te, h * 0.3];
  };
  const flaps = [
      [0, 3.56, 11.8],
      [1, 11.84, 20.1],
      [2, 20.14, 27.2],
    ],
    aileron = [27.24, 31.4, 33.945];
  // The fixed wing as lofted: the planform rows and one between each pair of hinged surfaces,
  // and where it ends at each. Each flap is one straight panel, so at a planform kink inside a
  // flap's span the wing ends on that flap's own hinge line, and its edge turns between
  // surfaces. At 0.74 of the chord at the outboard engine's kink, the wing stopped 4 cm short
  // of the middle flap, with sky along its hinge line.
  const hingedSpans = [...flaps.map(([, lo, hi]) => [lo, hi]), aileron],
    lofted = [
      ...ws,
      ...hingedSpans.slice(1).map((span, k) => station((hingedSpans[k].at(-1) + span[0]) / 2)),
    ].sort((a, b) => a[0] - b[0]),
    wingEnd = lofted.map(([x, , le, te]) => {
      const span = hingedSpans.find((s) => x > s[0] && x < s.at(-1));
      if (!span) return le + (te - le) * 0.74;
      const k = span.findIndex((v) => v >= x),
        [a, b] = [span[k - 1], span[k]].map((v) => cut(v, 1)[2]);
      return a + ((b - a) * (x - span[k - 1])) / (span[k] - span[k - 1]);
    });
  const wingBack = (x) => {
    const i = Math.max(
        1,
        lofted.findIndex((a) => a[0] >= x),
      ),
      a = lofted[i - 1][0];
    return wingEnd[i - 1] + ((wingEnd[i] - wingEnd[i - 1]) * (x - a)) / (lofted[i][0] - a);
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
      lofted.map(([x, y, le, , h], i) => [side * x, y, le, wingEnd[i], h]),
      paint,
    );
    for (const [j, lo, hi] of flaps)
      hinge(
        root,
        `C5-flap-${side}-${j}`,
        [lo, hi].map((x) => cut(x, side)),
        paint,
        bindings,
        'flapPosition',
        -side * 0.6,
      );
    hinge(
      root,
      `C5-aileron-${side}`,
      aileron.map((x) => cut(x, side)),
      paint,
      bindings,
      'rollInput',
      -0.3,
    );
    // Seam lines and their fasteners lie on the upper skin of the fixed wing. They were drawn at
    // fixed fractions of the section height: the chordwise rod ran straight from 0.4 m above
    // the leading edge to above the flap, and the aft spanwise line stood up to 0.23 m clear.
    for (const x of [5, 9.3, 14.7, 18.7, 23.5, 27.2, 31.4]) {
      const [, y, le, te] = station(x),
        chord = le - wingBack(x);
      outline(
        d,
        [le - 0.18, le - chord * 0.25, le - chord * 0.75, le - chord + 0.05].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.0045,
          zz,
        ]),
        0.009,
        seam,
        false,
      );
      ellipsoid(d, [side * x, y - 0.08, te - 0.3], [0.1, 0.16, 0.78], paint, 10);
      for (let k = 1; k < 8; k++) {
        const zz = le + ((te - le) * k) / 9;
        if (zz > le - chord + 0.05)
          d.add(new T.SphereGeometry(0.01, 5, 3), metal, [side * x, wingTop(x, zz) + 0.002, zz]);
      }
    }
    for (const frac of [0.12, 0.68])
      outline(
        d,
        ws.slice(1).map(([x, , le, te]) => {
          const zz = le + (te - le) * frac;
          return [side * x, wingTop(x, zz) + 0.005, zz];
        }),
        0.01,
        seam,
        false,
      );
    ellipsoid(d, [side * 33.9, 6.88, -3.35], [0.05, 0.06, 0.2], side > 0 ? d.red : d.green, 10);
  }
  // Tall swept fin and a 68ft9in stabilizer; finite thickness at every exposed edge.
  const fin = [
    [0, 10.13, -21.7],
    [0, 17.38, -26.95],
    [0, 19.35, -26.55],
    [0, 19.25, -34.4],
    [0, 18.1, -33.2],
    [0, 9.15, -28.5],
  ];
  const width = (p) => 0.48 - (p[1] - 9) * 0.032;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * width(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-width(a), a[1], a[2]],
      [-width(b), b[1], b[2]],
      [width(b), b[1], b[2]],
      [width(a), a[1], a[2]],
      paint,
      [0, 1, 1],
    );
  }
  const rm = group(root, 'C5-rudder-mount', [0, 9.15, -28.5]),
    rud = group(rm, 'C5-rudder');
  rm.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 8.95, -4.7).normalize(),
  );
  const inv = new T.Matrix4().compose(rm.position, rm.quaternion, new T.Vector3(1, 1, 1)).invert(),
    rd = detailKit(rud, rud.name),
    rp = [
      [0, 9.15, -28.5],
      [0, 18.1, -33.2],
      [0, 18.13, -35.5],
      [0, 8.6, -30.3],
    ];
  for (const side of [-1, 1])
    sheet(
      rd,
      rp.map((p) => new T.Vector3(side * 0.12, p[1], p[2]).applyMatrix4(inv).toArray()),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < 4; i++) {
    const a = rp[i],
      b = rp[(i + 1) % 4],
      q = [
        [-0.12, a[1], a[2]],
        [-0.12, b[1], b[2]],
        [0.12, b[1], b[2]],
        [0.12, a[1], a[2]],
      ].map((p) => new T.Vector3(...p).applyMatrix4(inv).toArray()),
      n = new T.Vector3(...q[1])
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
    [0.25, 19.21, -28.0, -35.1, 0.24],
    [8.9, 18.55, -33.1, -35.9, 0.1],
    [10.4775, 18.43, -35, -36.25, 0.05],
  ];
  for (const side of [-1, 1]) {
    wing(
      d,
      hs.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.72, h]),
      paint,
    );
    hinge(
      root,
      `C5-elevator-${side}`,
      hs.map(([x, y, le, te, h]) => [side * x, y, le + (te - le) * 0.72, te, h * 0.3]),
      paint,
      bindings,
      'pitchInput',
      side * 0.3,
    );
  }
  ellipsoid(d, [0, 19.3, -31.555], [0.38, 0.54, 6.1], paint, 24);
  // CF6-80C2 nacelles: round intake, visible swept fan and separate aft core cone.
  for (const [i, x] of [18.65, 11.85, -11.85, -18.65].entries()) {
    const outer = Math.abs(x) > 15,
      front = outer ? 14.1 : 17.8,
      cy = outer ? 5.12 : 5.68,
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
        [front, 1.34],
        [front - 0.15, 1.48],
        [front - 1.4, 1.55],
        [front - 4.2, 1.43],
        [front - 5.6, 1.12],
      ].map(([z, r]) => ring(z, r)),
      paint,
      { caps: false },
    );
    loft(
      inward(d),
      [ring(front, 1.34), ring(front - 0.15, 1.21), ring(front - 0.85, 1.18)],
      metal,
      {
        caps: false,
      },
    );
    loft(d, [ring(front - 0.85, 1.18), ring(front - 1.1, 1.14)], dark, { caps: false });
    d.add(new T.CircleGeometry(1.18, 32), dark, [x, cy, front - 1.11]);
    const fan = group(root, `C5-engine-fan-${i + 1}`, [x, cy, front - 0.95]),
      fd = detailKit(fan, fan.name);
    for (let j = 0; j < 38; j++) {
      const a = (j * 2 * Math.PI) / 38,
        at = (r, o = 0) => [Math.sin(a + o) * r, Math.cos(a + o) * r, 0];
      sheet(fd, [at(0.27), at(1.16, 0.09), at(1.16, 0.14), at(0.27, 0.1)], metal, [0, 0, 1]);
    }
    ellipsoid(fd, [0, 0, 0.1], [0.28, 0.28, 0.45], dark, 16);
    fd.finish();
    rotors.push({ node: fan.name, axis: 'z', multiplier: 1, engine: id });
    const rear = front - 5.6;
    loft(d, [ring(rear, 1.12), ring(rear - 0.35, 1.03), ring(rear - 0.6, 0.83)], metal, {
      caps: false,
    });
    d.add(new T.CircleGeometry(0.83, 24).rotateY(Math.PI), dark, [x, cy, rear - 0.61]);
    ellipsoid(d, [x, cy, rear - 0.5], [0.43, 0.43, 1.05], dark, 16);
    const [, wy, le, te] = station(Math.abs(x));
    for (const sign of [-1, 1])
      sheet(
        d,
        [
          [x + sign * 0.18, cy + 0.9, rear + 0.6],
          [x + sign * 0.18, wy, te + 0.3],
          [x + sign * 0.18, wy + 0.1, le + 0.4],
          [x + sign * 0.18, cy + 1.35, front - 1.5],
        ],
        paint,
        [sign, 0, 0],
      );
    for (const [z, r] of [
      [front - 0.4, 1.5],
      [front - 3.6, 1.46],
      [front - 4.4, 1.39],
    ])
      d.ring(r, 0.012, [x, cy, z], seam);
    enginePoints.push({ id, position: [x, cy, front - 2.7] });
  }
  const skin = (side, y, z, off = 0.02) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = (a.z - z) / (a.z - b.z),
      rr = a.points.map((p, j) => lerp(p, b.points[j], t));
    for (let j = 0; j < 7; j++) {
      const p = rr[j],
        q = rr[j + 1];
      if (y <= p[1] && y >= q[1]) {
        const f = (y - p[1]) / (q[1] - p[1]);
        return [side * (p[0] + (q[0] - p[0]) * f + off), y, z];
      }
    }
    throw Error('C5 fitting outside skin');
  };
  // Long low gear fairings, rooted in the lower side skin so they read as the broad lower body
  // of the head-on and fly-over photographs. Four tandem bogies, each two wheels forward/four aft.
  // Each fairing's tail runs to a point inside the body's flank, where the lower body curves in
  // under it. It ended in a small disc on the fairing's own axis, 0.4 m clear of the skin.
  const tailX = Math.abs(skin(1, 2.55, -6.9, -0.13)[0]);
  for (const side of [-1, 1]) {
    const sp = [
      [16, 0.15, 2.45, 0.15],
      [14.6, 0.8, 2.3, 0.75],
      [12, 1.12, 2.22, 0.98],
      [3, 1.2, 2.2, 1.0],
      [-3.2, 1.1, 2.25, 0.92],
      [-5.6, 0.62, 2.4, 0.55],
      [-6.9, 0.05, 2.55, 0.05, tailX],
    ].map(([z, rx, cy, ry, cx = 3.45]) => ({
      z,
      points: Array.from({ length: 16 }, (_, j) => [
        side * cx + Math.sin((j * Math.PI) / 8) * rx,
        cy + Math.cos((j * Math.PI) / 8) * ry,
      ]),
    }));
    loft(d, sp, paint);
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.024, 16).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.008),
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.012, [x + side * (w / 2 + 0.012), y, z], dark, 'x');
    }
  };
  for (const side of [-1, 1])
    for (const [j, z] of [7.8, 2.25].entries()) {
      const g = group(root, `C5-main-gear-${side}-${j}`, [side * 4.15, 0, z]),
        dd = detailKit(g, g.name);
      for (const x of [-0.28, 0.28]) wheel(dd, x, 0.61, 0.86, 0.61, 0.43);
      for (const x of [-0.83, -0.28, 0.28, 0.83]) wheel(dd, x, 0.61, -0.86, 0.61, 0.43);
      dd.rod([-0.35, 0.61, 0.86], [0.35, 0.61, 0.86], 0.11, metal);
      dd.rod([-0.9, 0.61, -0.86], [0.9, 0.61, -0.86], 0.11, metal);
      dd.rod([0, 0.7, -0.9], [0, 0.7, 0.9], 0.14, metal);
      dd.rod([0, 0.75, 0], [0, 2.2, 0.1], 0.14, metal);
      dd.rod([0, 1.2, -0.2], [side * -0.8, 2.2, -0.65], 0.065, metal);
      dd.box([0.04, 0.42, 2.6], [side * 0.98, 1.55, 0], paint);
      // The open door arches out from its hinge line in the pod's flank to that plate over the
      // outer wheels, as the ramp photographs show. The plate used to hang by itself, half a
      // metre outside the pod.
      for (const [a, b] of [
        [
          [0.35, 2.4],
          [0.8, 2.15],
        ],
        [
          [0.8, 2.15],
          [0.98, 1.76],
        ],
      ])
        dd.box(
          [0.04, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, 2.6],
          [(side * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2, 0],
          paint,
        ).rotation.z = side * Math.atan2(b[0] - a[0], a[1] - b[1]);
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
  const ng = group(root, 'C5-nose-gear', [0, 0, 26.85]),
    nd = detailKit(ng, ng.name);
  for (const x of [-0.69, -0.23, 0.23, 0.69]) wheel(nd, x, 0.5, 0, 0.5, 0.36);
  nd.rod([-0.75, 0.5, 0], [0.75, 0.5, 0], 0.12, metal);
  nd.rod([0, 0.65, 0], [0, 2.4, -0.2], 0.12, metal);
  nd.rod([0, 1.2, -0.1], [0, 2, -1.25], 0.065, metal);
  for (const side of [-1, 1]) nd.box([0.04, 0.5, 2.1], [side * 0.91, 1.75, -0.35], paint);
  nd.finish();
  bindings.push(
    { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
    { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
  );
  for (const side of [-1, 1]) {
    for (const [z, y, w, h] of [
      [28.9, 3.75, 0.9, 1.9],
      [21.8, 8.35, 0.65, 1.2],
      [-5.1, 8.2, 0.7, 1.25],
      [-5.1, 3.35, 1.0, 1.9],
    ]) {
      outline(
        d,
        [
          [y - h / 2, z - w / 2],
          [y + h / 2, z - w / 2],
          [y + h / 2, z + w / 2],
          [y - h / 2, z + w / 2],
        ].map(([yy, zz]) => skin(side, yy, zz)),
        0.016,
        seam,
      );
      d.rod(skin(side, y, z - 0.15, 0.03), skin(side, y, z + 0.15, 0.03), 0.018, metal);
    }
    // Visor cargo-door seam follows the actual skin; it is not an operating loading mechanism.
    outline(
      d,
      [
        [3.2, 32.15],
        [4.6, 31.5],
        [6.4, 30.7],
        [7.4, 30.3],
      ].map(([y, z]) => skin(side, y, z)),
      0.02,
      seam,
      false,
    );
    outline(
      d,
      rings.slice(10, 16).map((r) => [side * r.points[5][0] * 1.005, r.points[5][1], r.z]),
      0.016,
      seam,
      false,
    );
    // Exterior operator identifiers are supplied by the selected livery.
  }
  for (const index of [6, 8, 10, 12]) {
    const r = rings[index];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.004, y + 0.006, r.z]),
      0.009,
      seam,
    );
    for (let j = 3; j < 12; j++)
      for (let k = 0; k < 4; k++) {
        const a = r.points[j],
          b = r.points[(j + 1) % 14],
          t = k / 4;
        d.add(new T.SphereGeometry(0.012, 5, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.004,
          r.z + 0.05,
        ]);
      }
  }
  for (const z of [23, 10, -8])
    sheet(
      d,
      [
        [0.025, 9.7, z + 0.3],
        [0.025, 10.2, z - 0.2],
        [0.025, 9.7, z - 0.4],
      ],
      dark,
      [1, 0, 0],
    );
  ellipsoid(d, [0, 9.8, 12], [0.12, 0.08, 0.16], d.red, 10);
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    dark,
    metal,
    rubber,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...c5Frame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'C5-cabin'),
    ins = instrumentGeometry(cabin, 'C5', { style: 'military', flange: true }),
    { bindings, derived } = ins;
  const face = mat('C5-panel', '#3d3c3a', { side: T.DoubleSide }),
    // Single-sided: a lining is only ever seen from the cabin.
    liner = mat('C5-liner', '#8a9090'),
    ledge = mat('C5-ledge', '#5d666c'),
    desk = mat('C5-console', '#53595b'),
    carpet = mat('C5-carpet', '#3b4349', { roughness: 0.96 }),
    track = mat('C5-floor-track', '#86a898', { roughness: 0.8 }),
    hood = mat('C5-coaming', '#2c2b29', { roughness: 0.96 }),
    black = mat('C5-console-top', '#33302b', { roughness: 0.92 });
  // What the furniture leaves bare: dark window posts, blue-grey walls and pale padded roof.
  root.userData.cabinLining = {
    frame: '#757c7e',
    ceiling: '#8f9593',
    wall: '#8f9593',
    floor: '#3b4349',
  };
  // White sheepskin covers over blue cloth.
  const seat = seatColours('C5', {
    cushion: '#a19e93',
    trim: '#43536f',
    shell: '#4c5a70',
    pad: '#3c4a61',
    strap: '#3d454d',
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
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // Pixels of the frontal photograph (C-5M_Cockpit.jpg, 1600 wide), 1.5 mm each at the panel: the
  // scale that puts each pilot between his own two displays, as there.
  const floor = 7.45,
    z = 32.1,
    px = (u) => (828 - u) * 0.0015,
    py = (v) => 8.46 - (v - 165) * 0.0015,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const shape = [
    [0, 500],
    [0, 262],
    [60, 215],
    [150, 190],
    [300, 178],
    [430, 165],
    [1226, 165],
    [1356, 178],
    [1506, 190],
    [1596, 215],
    [1656, 262],
    [1656, 500],
    [1190, 500],
    [1190, 530],
    [466, 530],
    [466, 500],
  ];
  sheet(
    d,
    shape.map(([u, v]) => at(u, v)),
    face,
    [0, 0, -1],
  );
  // The panel's lower edge returns forward to the foot-well wall.
  for (const [a, b, v] of [
    [0, 466, 500],
    [466, 1190, 530],
    [1190, 1656, 500],
  ])
    quad(d, at(a, v), at(b, v), at(b, v, 0.19), at(a, v, 0.19), m.dark, [0, -1, 0]);
  // Six portrait displays: map and flight display for each pilot, engines and systems between.
  const tall = [0.222, 0.312],
    middle = [0.218, 0.285];
  for (const [name, u, v, size, page, title] of [
    ['pilot-nd', 180, 338, tall, 'nd'],
    ['pilot-pfd', 360, 338, tall, 'pfd'],
    ['engine', 647, 318, middle, 'engine'],
    ['systems', 828, 318, middle, 'systems', 'SYSTEMS'],
    ['copilot-nd', 1296, 338, tall, 'nd'],
    ['copilot-pfd', 1476, 338, tall, 'pfd'],
  ])
    glassScreen(cabin, `C5-${name}`, {
      at: at(u, v, -0.004),
      size,
      page,
      title,
      style: 'boeing',
      engine: 'turbofan',
      bezel: {
        width: [0.0225, 0.021],
        depth: 0.012,
        colour: '#25282a',
        keyColour: '#5a6063',
        keys: { bottom: 6 },
      },
    });
  // The standby column inboard of the captain's displays.
  glassScreen(cabin, 'C5-standby-display', {
    at: at(518, 244, -0.004),
    size: [0.078, 0.078],
    page: 'standby',
    style: 'boeing',
    bezel: { width: 0.012, depth: 0.012, colour: '#1f2224' },
  });
  ins.dial(
    'standby-speed',
    at(518, 320, -0.008),
    0.036,
    'knots',
    [
      [0, -2.7],
      [100, -1.7],
      [400, 2.4],
    ],
    [0, 100, 200, 300, 400],
    'KT',
    { square: false, minorStep: 20, numeralHeight: 0.18 },
  );
  ins.altimeter('standby-altitude', at(518, 382, -0.008), 0.036, 'feet');
  // Right of the engine displays: climb, brake and hydraulic pressure.
  ins.dial(
    'standby-vsi',
    at(960, 236, -0.008),
    0.048,
    'verticalFpm',
    [
      [-6000, -2.6],
      [0, 0],
      [6000, 2.6],
    ].map(([value, angle]) => [value, angle - Math.PI / 2]),
    [-6000, -4000, -2000, 0, 2000, 4000, 6000],
    'VERT SPEED',
    {
      square: false,
      minorStep: 1000,
      tickLabels: Object.fromEntries(
        [-6, -4, -2, 0, 2, 4, 6].map((v) => [v * 1000, `${Math.abs(v)}`]),
      ),
    },
  );
  const pressure = [
    [0, -2.2],
    [4, 2.2],
  ];
  ins.dial(
    'brake-pressure',
    at(1040, 262, -0.008),
    0.031,
    'engine1',
    pressure,
    [0, 2, 4],
    'BRAKE',
    {
      square: false,
      minorStep: 1,
      reads: [
        [0, 1.6],
        [0.2, 3],
        [1, 3],
      ],
    },
  );
  ins.dial(
    'hydraulic-pressure',
    at(1034, 334, -0.008),
    0.042,
    'engine2',
    pressure,
    [0, 1, 2, 3, 4],
    'HYD PSI',
    {
      square: false,
      minorStep: 0.5,
      bands: [[2.8, 3.2, '#4fae62']],
      reads: [
        [0, 0.1],
        [0.2, 3],
        [1, 3],
      ],
    },
  );
  ins.dial(
    'flaps',
    at(960, 312, -0.008),
    0.036,
    'flapPosition',
    [
      [0, -1.75],
      [1, 1.75],
    ],
    [0, 0.5, 1],
    'FLAP',
    { square: false, minorStep: 0.25, tickLabels: { 0: 'UP', 0.5: '1/2', 1: 'DN' } },
  );
  const plate = { face: '#2b2c2b', line: '#6c6f6c', ink: '#e4e5db', key: '#4b5051' },
    // Lying flat they are lit by the sky alone, which turns a neutral black navy: warm stays black.
    flat = { face: '#35322c', line: '#8b8980', ink: '#ece9de', key: '#5a564c' };
  const board = (parent, name, options) =>
    controlPanel(parent, `C5-${name}`, {
      rotation: [0, 0, 0],
      look: plate,
      density: 0.42,
      ...options,
    });
  board(cabin, 'annunciators', {
    at: at(982, 408, -0.002),
    size: [0.2, 0.07],
    rows: ['c:RAT c:ANTISKID c:HYD', 't:LIGHTS t:SKID k:TEST'],
    legend: 3,
  });
  board(cabin, 'gear-lights', {
    at: at(1118, 228, -0.002),
    size: [0.09, 0.05],
    title: 'GEAR',
    legend: 3,
  });
  const lamps = group(cabin, 'C5-gear-down', at(1118, 232, -0.0066));
  fittings(
    lamps,
    [
      [0, 0.008],
      [-0.026, 0.004],
      [0.026, 0.004],
      [-0.014, -0.01],
      [0.014, -0.01],
    ].map(([x, y]) => [lid(0.012, 0.009, 0.002).translate(x, y, 0), '#5fd37c']),
  );
  bindings.push({
    node: lamps.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Air outlets along the foot of the panel.
  board(cabin, 'panel-foot', {
    at: at(828, 484, -0.002),
    size: [0.9, 0.05],
    draw: (w, h) =>
      Array.from({ length: 7 }, (_, i) => {
        const x = ((i - 3) * w) / 7.4;
        return (
          artBox(x, 0, 92, h - 14, '#0f1112') +
          [-2, -1, 0, 1, 2].map((k) => artBox(x, k * 6.4, 88, 2, '#4a4d4c')).join('')
        );
      }).join(''),
  });
  ins.clock('clock', at(66, 454, -0.008), 0.033);
  board(cabin, 'warnings-L', {
    at: at(50, 312, -0.002),
    size: [0.1, 0.11],
    rows: ['c:FIRE/#571f1b', 'c:STALL t:TEST', 'c:AP_OFF'],
    legend: 3,
  });
  board(cabin, 'warnings-R', {
    at: at(1606, 312, -0.002),
    size: [0.1, 0.11],
    rows: ['c:FIRE/#571f1b', 't:TEST c:STALL', 'c:AP_OFF'],
    legend: 3,
  });
  // The shelf over the centre panel: autopilot units either side of the engine fire handles on
  // their striped plate, and two small boxes standing on top.
  const shelf = 31.975;
  beveledBox(d, [1.42, 0.17, 0.2], [0, 8.545, shelf + 0.103], hood, 0.022);
  for (const [side, title, rows, line] of [
    [1, 'NAV', ['k:NAV b:HDG b:LNAV b:LOC b:APP k:CRS'], 'NAV1 117.30   CRS 255'],
    [-1, 'AUTOPILOT', ['k:SPD b:ATS b:AP b:VNAV b:HOLD k:ALT'], 'IAS 250   ALT 15000'],
  ]) {
    const name = side > 0 ? 'autopilot-L' : 'autopilot-R';
    board(cabin, name, {
      at: [side * 0.475, 8.517, shelf],
      size: [0.31, 0.066],
      rows,
      look: { ...plate, face: '#1d1f1f' },
      density: 0.46,
      legend: 4.4,
    });
    glassScreen(cabin, `C5-${name}-window`, {
      at: [side * 0.475, 8.58, shelf - 0.002],
      size: [0.27, 0.036],
      page: 'text',
      style: 'mono',
      title,
      lines: [line],
      bezel: { width: [0.02, 0.008], depth: 0.006, colour: '#1d1f1f' },
    });
  }
  const pulls = [0.195, 0.065, -0.065, -0.195];
  board(cabin, 'fire-handles', {
    at: [0, 8.545, shelf],
    size: [0.6, 0.12],
    screws: false,
    draw: (w, h) =>
      hazardArt(0, 0, w - 4, h - 4, 13) +
      pulls.map((x) => artBox(x * 1000, 0, 48, h - 14, '#1a1c1c', 'rx="6"')).join('') +
      pulls
        .map((x, i) => artText(`${i + 1}`, -x * 1000, -h / 2 + 15, 11, { fill: '#f1f0e6' }))
        .join('') +
      [-1, 1]
        .map((s) => artBox(s * 262, 6, 62, 46, '#a62c25') + artText('AGENT', s * 262, 6, 11))
        .join(''),
  });
  fittings(cabin, [
    ...pulls.flatMap((x) => [
      [block(0.026, 0.066, 0.03, [x, 8.538, shelf - 0.004], 0.72), '#8c2822'],
      [block(0.036, 0.018, 0.04, [x, 8.514, shelf - 0.004], 0.85), '#a3322a'],
    ]),
    // The standby compass over the centre post, and the warning horn's box beside it.
    [lid(0.085, 0.075, 0.09).translate(0, 8.667, 32.09), '#232627'],
    [lid(0.22, 0.034, 0.1).translate(0.47, 8.647, 32.09), '#232627'],
    ...[-0.075, -0.025, 0.025, 0.075].map((x) => [
      lid(0.036, 0.018, 0.002).translate(0.47 + x, 8.647, 31.99),
      '#4b5051',
    ]),
  ]);
  ins.directional('standby-compass', [0, 8.668, 31.998], 0.03, 'trueHeading');
  // Pedestal: a drum the four throttles stand out of, in pairs at its ends, then keyboard displays,
  // radios and the cursor-control handles. It lies on its back: local +Y runs forward, -Z is up.
  const top = 7.9,
    ped = group(cabin, 'C5-center-console', [0, top, 30.75]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    axis = 0.73,
    radius = 0.235;
  beveledBox(td, [0.94, 2.02, 0.45], [0, -0.035, 0.2252], face, 0.012);
  td.box([0.9, 1.4, 0.006], [0, -0.3, -0.002], black);
  // The worn bare edges of its lid.
  for (const x of [-0.462, 0.462]) td.box([0.012, 1.42, 0.012], [x, -0.3, -0.003], m.metal);
  td.add(new T.CylinderGeometry(radius, radius, 0.84, 26, 1, true).rotateZ(Math.PI / 2), black, [
    0,
    axis,
    0,
  ]);
  for (const x of [-0.426, 0.426])
    td.add(
      new T.CylinderGeometry(radius + 0.012, radius + 0.012, 0.014, 26).rotateZ(Math.PI / 2),
      m.dark,
      [x, axis, 0],
    );
  // A board on the drum's face, `a` radians aft of its top.
  const onDrum = (x, a, r = radius + 0.004) => ({
    at: [x, axis - Math.sin(a) * r, -Math.cos(a) * r],
    rotation: [-a, 0, 0],
  });
  board(ped, 'thrust-control', {
    ...onDrum(0, 0.82),
    size: [0.2, 0.15],
    rows: ['t:RVS1 t:RVS2 t:RVS3 t:RVS4', { row: 'k:PITCH g:GO_ARND/red c:LOCK', h: 1.4 }],
    look: { ...flat, face: '#46352c' },
    legend: 3,
  });
  board(ped, 'trim', {
    ...onDrum(0, 1.42),
    size: [0.2, 0.11],
    rows: ['k:AIL K:RUD_TRIM k:PITCH'],
    look: flat,
    legend: 3,
  });
  const levers = [0.36, 0.272, -0.272, -0.36];
  // Each lever's slot round the drum, and the thrust scale between the two of a pair.
  const round = (width, r, from, to) =>
    // Angles run aft from the drum's top.
    new T.CylinderGeometry(r, r, width, 12, 1, true, Math.PI + from, to - from).rotateZ(
      Math.PI / 2,
    );
  for (const x of levers) td.add(round(0.017, radius + 0.0015, -0.45, 0.9), m.rubber, [x, axis, 0]);
  for (const side of [-1, 1]) {
    const scale = printed(
      round(0.05, radius + 0.002, -0.45, 0.9),
      artBox(0, 0, 2, 2, '#35322c') +
        Array.from({ length: 11 }, (_, k) =>
          [-1, 1].map((q) => artBox(-0.9 + k * 0.18, q * 0.7, 0.03, k % 5 ? 0.4 : 0.6, '#dcdcd0')),
        )
          .flat()
          .join(''),
      [0.2, 0.05],
    );
    scale.position.set(side * 0.316, axis, 0);
    ped.add(scale);
  }
  for (const [i, x] of levers.entries()) {
    const g = group(ped, `C5-throttle-${i + 1}`, [x, axis, 0]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    galaxyThrottle(upright, x > 0 === Math.abs(x) > 0.3 ? 1 : -1);
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.3,
    });
  }
  // The flap handle, a broad square knob in a slot right of the centre block; the spoiler handle
  // (a control station) has the matching slot on the left.
  for (const x of [-0.15, 0.15])
    td.add(round(0.016, radius + 0.0015, -0.3, 1.25), m.rubber, [x, axis, 0]);
  const flap = group(ped, 'C5-flap-lever', [-0.15, axis, 0]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  fittings(fu, [
    [new T.BoxGeometry(0.012, 0.09, 0.016).translate(0, radius + 0.035, 0), '#8f9594'],
    [roundedBox([0.062, 0.02, 0.06], 0.006, 1, 1).translate(0, radius + 0.085, 0), '#cbc6ae'],
  ]);
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.85,
    offset: -0.15,
  });
  for (const [side, name] of [
    [1, 'L'],
    [-1, 'R'],
  ]) {
    keyboardDisplay(ped, `C5-fms-${name}`, {
      at: [side * 0.35, 0.33, -0.008],
      size: [0.2, 0.27],
      title: 'ACT LEGS 1/3',
      lines: ['KDOV', '165  22NM', 'ENO', '224  38NM', 'SWL'],
    });
    board(ped, `cursor-${name}`, {
      at: [side * 0.35, 0.075, -0.006],
      size: [0.2, 0.21],
      title: 'CURSOR CONTROL',
      rows: ['b:SLEW b:PAGE', 'k:RANGE k:TILT'],
      look: flat,
    });
    // A palm grip on a curved arm over each cursor panel.
    fittings(ped, [
      [
        tube(
          [
            [side * 0.29, -0.02, -0.004],
            [side * 0.29, 0.0, -0.07],
            [side * 0.29, 0.05, -0.1],
            [side * 0.29, 0.11, -0.105],
          ],
          0.013,
          7,
        ),
        '#24272a',
      ],
      [
        roundedBox([0.062, 0.036, 0.026], 0.008, 1, 1).translate(side * 0.29, 0.12, -0.107),
        '#2c2f31',
      ],
    ]);
    let y = -0.035;
    for (const [long, title, rows] of side > 0
      ? [
          [0.2, 'ICS', ['k:UHF k:VHF k:HF', 'k:SAT k:NAV k:PA', 'b:1 b:2 b:3 b:4']],
          [0.2, 'RADAR', ['K:MODE k:GAIN k:TILT', 'b:WX b:MAP b:BCN']],
          [0.24, 'LIGHTS', ['k:PANEL k:FLOOD k:CONSOLE', 'k:DISP t:STORM t:DOME']],
          [0.24, 'IFF', [{ row: 'w:1200 w:2541', h: 0.7 }, 'K:MASTER t:M4 t:IDENT']],
        ]
      : [
          [0.2, 'ICS', ['k:UHF k:VHF k:HF', 'k:SAT k:NAV k:PA', 'b:1 b:2 b:3 b:4']],
          [0.2, 'AERIAL DELIVERY', ['g:RED/red t:GREEN', 't:RAMP t:VISOR t:DOOR']],
          [0.24, 'DEFENSE', ['c:READY/green c:FAULT', 'K:MODE g:JETT/yellow t:ARM']],
          [0.24, 'KNEELING', ['t:FWD t:AFT t:LEVEL', 'c:DOWN c:CAMBER', 'k:RATE t:PUMP']],
        ]) {
      board(ped, `pedestal-${name}-${title.replaceAll(' ', '-')}`, {
        at: [side * 0.35, y - long / 2, -0.005],
        size: [0.2, long - 0.004],
        title,
        rows,
        look: flat,
        density: 0.36,
      });
      y -= long;
    }
  }
  for (const [name, y, long, title, rows] of [
    ['radio', 0.405, 0.12, 'VHF - UHF', ['k:VOL k:SQL k:VOL k:SQL', 'K:MODE t:SEC K:MODE t:SEC']],
    ['alert', 0.31, 0.06, undefined, ['c:MSG c:FMS c:SAT c:HF c:DATA/amber c:ILS']],
    [
      'selector',
      0.115,
      0.32,
      'DISPLAY AND NAVIGATION SELECT',
      [
        'k:BARO k:COURSE k:HEADING k:RANGE',
        'b:MAP b:ARC b:ROSE b:PLAN',
        'b:TCN b:VOR b:ILS b:INS',
        'k:DH k:BRG1 k:BRG2 k:BRT',
      ],
    ],
    [
      'comm',
      -0.17,
      0.24,
      'COMMUNICATIONS',
      [{ row: 'w:311.000 w:124.850', h: 0.7 }, 'k:MHZ k:KHZ k:MHZ k:KHZ', 'b:1 b:2 b:3 b:4 b:5'],
    ],
    [
      'tacan',
      -0.38,
      0.17,
      'TACAN - ADF',
      [{ row: 'w:41Y w:362.0', h: 0.7 }, 'k:CHAN K:MODE k:TUNE'],
    ],
    [
      'autoflight',
      -0.59,
      0.24,
      'STABILITY',
      ['t:YAW1 t:YAW2 t:PITCH t:ROLL', 'c:AUG/green c:ALDCS/green c:TRIM', 't:PACS t:STALL k:GAIN'],
    ],
    ['data', -0.81, 0.19, 'DATA LINK', ['b:A b:B b:C b:D b:E b:F', 'b:1 b:2 b:3 b:4 b:5 b:6']],
  ])
    board(ped, `pedestal-${name}`, {
      at: [0, y, -0.005],
      size: [0.494, long - 0.004],
      title,
      rows,
      look: flat,
      density: 0.36,
    });
  td.finish();
  // Between the drum and the panel, the engine start shelf: fuel levers (stations) stand on it.
  beveledBox(d, [0.94, 0.46, 0.4], [0, 7.69, 31.92], face, 0.012);
  board(cabin, 'engine-start', {
    at: [0, 7.922, 31.86],
    rotation: ON_TOP,
    size: [0.86, 0.17],
    title: 'FUEL AND START IGNITION',
    rows: ['c:START c:VALVE x x x x c:START c:VALVE'],
    look: flat,
  });
  // Overhead: rows of toggles and amber captions sloping up aft from the windscreen header, the
  // engine start handles along its front edge, and the breaker panel behind.
  const slope = 0.16,
    over = group(cabin, 'C5-overhead', [0, 9.245, 30.78]);
  over.rotation.x = slope - Math.PI / 2;
  const od = detailKit(over, over.name);
  beveledBox(od, [1.24, 1.32, 0.08], [0, 0, 0.02], hood);
  od.finish();
  const overheadLook = {
    face: '#292a28',
    line: '#777a74',
    ink: '#e8e9df',
    knob: '#5b6062',
    metal: '#d6d8d2',
    key: '#8d9390',
  };
  for (const [title, x, y, w, h, rows] of [
    [
      'START',
      0,
      -0.585,
      1.2,
      0.13,
      ['k:1/green k:2/green k:3/green k:4/green x k:1/red k:2/red k:3/red k:4/red'],
    ],
    [
      'ELECTRICAL',
      0.4,
      -0.31,
      0.4,
      0.4,
      ['t:GEN1 t:GEN2 t:GEN3 t:GEN4', 'c:OFF c:OFF c:OFF c:OFF', 'k:BATT t:APU1 t:APU2 t:EXT'],
    ],
    [
      'FUEL',
      0,
      -0.31,
      0.4,
      0.4,
      [
        't:MAIN1 t:MAIN2 t:MAIN3 t:MAIN4',
        'c:LOW c:LOW c:LOW c:LOW',
        't:AUX1 k:XFEED k:XFEED t:AUX4',
      ],
    ],
    [
      'HYDRAULICS',
      -0.4,
      -0.31,
      0.4,
      0.4,
      ['t:SYS1 t:SYS2 t:SYS3 t:SYS4', 'c:PRESS c:PRESS c:PRESS c:PRESS', 't:PTU t:PTU g:RAT t:ATM'],
    ],
    [
      'LIGHTING',
      0.4,
      0.09,
      0.4,
      0.4,
      ['t:LAND t:TAXI t:WING t:NAV', 't:STROBE t:BCN t:FORM t:REFUEL', 'k:DOME k:STORM'],
    ],
    [
      'ICE PROTECTION',
      0,
      0.09,
      0.4,
      0.4,
      ['t:ENG1 t:ENG2 t:ENG3 t:ENG4', 'c:ON c:ON c:ON c:ON', 'k:WIPER t:PITOT t:WSHLD k:WIPER'],
    ],
    [
      'AIR CONDITIONING',
      -0.4,
      0.09,
      0.4,
      0.4,
      ['t:PACK1 t:PACK2 t:APU t:ISOL', 'k:DECK k:TROOP k:CARGO', 'k:RATE g:DUMP t:MAN'],
    ],
    [
      'CALL AND OXYGEN',
      0,
      0.47,
      1.2,
      0.34,
      [
        'K:MODE t:FLOW t:CALL t:BELL k:VOL k:VOL t:HORN t:PA k:PSI',
        'c:OXY c:DOOR c:VISOR c:RAMP c:SMOKE c:CALL',
      ],
    ],
  ])
    controlPanel(over, `C5-overhead-${title.replaceAll(' ', '-')}`, {
      at: [x, y, -0.021],
      rotation: [0, 0, 0],
      size: [w - 0.004, h - 0.004],
      title,
      rows,
      look: overheadLook,
      legend: 9,
      density: 0.27,
    });
  controlPanel(cabin, 'C5-circuit-breakers', {
    at: [0, 9.42, 29.68],
    rotation: [0.06 - Math.PI / 2, 0, 0],
    size: [1.2, 0.72],
    draw: breakerRows(8, 22),
    look: { face: '#2c2d2b', line: '#777a74' },
    thick: 0.03,
    density: 0.25,
  });
  // Columns, handwheels and pedals.
  for (const side of [-1, 1]) {
    const x = side * 0.86,
      col = group(cabin, `C5-column-${side}`, [x, floor + 0.01, 31.65]);
    // A square-section column out of a big pleated boot.
    fittings(col, [
      [
        lathe(
          [
            [0.135, 0],
            [0.13, 0.03],
            [0.098, 0.05],
            [0.104, 0.075],
            [0.077, 0.1],
            [0.083, 0.125],
            [0.058, 0.15],
            [0.052, 0.19],
          ],
          14,
          28,
        ),
        '#1d1f20',
      ],
      [place(new T.BoxGeometry(0.075, 0.46, 0.085), [0, 0.39, 0.011], [0.03, 0, 0]), '#2a2c2d'],
      [place(new T.BoxGeometry(0.05, 0.1, 0.002), [0, 0.47, -0.034], [0.03, 0, 0]), '#8d9392'],
    ]);
    bindings.push({
      node: col.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.18,
    });
    const yoke = group(col, `C5-yoke-${side}`, [0, 0.65, 0.02]);
    galaxyYoke(yoke, side);
    bindings.push({
      node: yoke.name,
      source: 'rollInput',
      property: 'rotation',
      axis: 'z',
      scale: 0.65,
    });
    for (const dx of [-0.18, 0.18]) {
      const pg = group(cabin, `C5-pedal-${side}-${Math.sign(dx)}`, [x + dx, 7.64, 31.99]);
      galaxyPedal(pg, Math.sign(dx));
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.055,
      });
      // The rail its heel slides on.
      d.box([0.06, 0.075, 0.3], [x + dx, floor + 0.038, 32.0], m.dark);
      // The pale green foot tracks leading to each pedal.
      d.box([0.15, 0.006, 0.72], [x + dx * 1.35, floor + 0.004, 31.62], track);
    }
    crewSeat(d, 'airline', {
      at: [x, 7.98, 31.0],
      floor: 0.52,
      width: 0.5,
      armrests: 'both',
      palette: seat,
    });
  }
  // The cargo floor under the flight deck.
  d.box([5.75, 0.06, 31], [0, 2.7, 10], liner);

  // Fit. The deck's trim stands well inboard of the wide hull: deep sills under the side windows,
  // consoles along them, and a bulkhead with the door to the relief crew's compartment.
  const fit = detailKit(cabin, 'C5-fit'),
    // Under this name the console and wall fittings stand in for the fleet's own window-sill bins.
    inside = group(cabin, 'cockpit-side-trim'),
    skin = deckSkin(root),
    aft = 26.95,
    wall = 1.95,
    sill = (q) => Math.min(8.7, 8.34 + 0.17 * (31.14 - q));
  sheet(fit, rect(0, 7.72, 3.4, 0.56, 32.28), m.dark, [0, 0, -1]);
  // The coaming follows the panel's arched top, then turns back and down to the sidewalls.
  const arch = [
    [0, 8.46],
    [0.6, 8.46],
    [0.792, 8.44],
    [1.017, 8.4225],
    [1.152, 8.385],
    [1.242, 8.315],
    [1.72, 8.15],
    [2.26, 8.0],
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
  const across = [0, 0.4, 0.66, 0.74, 0.9, 1.017, 1.152, 1.242, 1.4, 1.56, 1.72, 1.98, 2.26],
    turned = (a) => (a > 1.242 ? (a - 1.242) * 0.44 : 0);
  coaming(fit, hood, {
    thick: 0.055,
    xs: [
      ...across
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...across,
    ],
    at: (x) => {
      const a = Math.abs(x),
        edge = along(arch, a),
        back = turned(a);
      return {
        under: [edge - 0.012, z - 0.003 - back],
        lip: [edge + 0.062, z - 0.085 - back],
        crest: [edge + 0.075, z + 0.06 - back],
        fore: [
          along(
            [
              [0, 8.5],
              [0.1, 8.5],
              [1.5, 8.13],
              [2.26, 7.95],
            ],
            a,
          ),
          along(
            [
              [0, 32.95],
              [1.3, 32.9],
              [1.5, 32.7],
              [1.72, 32.3],
              [2.26, 31.95],
            ],
            a,
          ),
        ],
      };
    },
  });
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R';
    // Outboard of the displays the panel turns toward the pilot and runs into the sidewall.
    surface(
      fit,
      [py(500), 8.02, 1].map((y) =>
        [1.242, 1.48, 1.72, 2.0, 2.3].map((a) => [
          side * a,
          y === 1 ? along(arch, Math.min(a, 2.26)) : y,
          z - turned(a),
        ]),
      ),
      face,
      () => [-side * 0.4, 0, -1],
    );
    const turn = Math.atan(0.44),
      on = (a, y, out = 0.003) => [
        side * (a - Math.sin(turn) * out),
        y,
        z - turned(a) - Math.cos(turn) * out,
      ];
    board(cabin, `oxygen-${L}`, {
      at: on(1.4, 8.135),
      rotation: [0, side * turn, 0],
      size: [0.22, 0.19],
      title: 'OXYGEN',
      rows: ['d:PSI d:FLOW', 'g:EMER/red t:100 t:ON'],
    });
    board(cabin, `interphone-${L}`, {
      at: on(1.65, 8.075),
      rotation: [0, side * turn, 0],
      size: [0.21, 0.09],
      rows: ['k:ICS k:HOT K:CALL'],
    });
    const top = 8.02;
    sideConsole(fit, skin, {
      side,
      inner: 1.42,
      top,
      floor,
      aft: 29.95,
      fore: 32.26,
      material: desk,
      edge: ledge,
    });
    consolePanels(
      inside,
      `C5-console-${L}`,
      { x: side * 1.575, y: top + 0.001, front: 31.78, width: 0.25, look: flat },
      [
        [0.24, { title: 'NOSEWHEEL', rows: ['k:STEER t:ARM', 'c:READY/green'] }],
        [0.24, { title: 'MASK LIGHT', rows: ['k:MAP k:CONSOLE', 't:FLOOD t:STORM'] }],
        [0.32, { draw: rubberTray(), screws: false, density: 0.3 }],
        [0.36, { title: 'CREW OXYGEN', rows: ['d:PSI o', 'k:FLOW o'] }],
      ],
    );
    for (const [q, long] of [
      [31.4, 0.42],
      [30.95, 0.44],
      [30.38, 0.6],
    ])
      stowageLid(fit, inside, {
        at: [side * 1.825, top, q],
        size: [0.2, long],
        material: ledge,
      });
    deepSill(fit, skin, {
      side,
      x: wall,
      from: aft + 0.02,
      to: 31.84,
      base: (q) => (q > 29.94 ? top : floor),
      sill,
      wall: liner,
      ledge,
    });
    grille(inside, {
      at: [side * (wall - 0.005), 8.24, 30.45],
      rotation: [0, side * Math.PI * 0.5, 0],
      size: [0.26, 0.17],
      slats: 7,
    });
  }
  roofHousing(fit, skin, {
    half: 0.585,
    zs: [29.36, 29.7, 30.06, 30.5, 31.0, 31.38],
    bottom: (q) => (q < 30.1 ? 9.43 + (29.68 - q) * 0.06 : 9.29 + (30.78 - q) * 0.16),
    from: 8.3,
    to: 9.9,
    material: ledge,
  });
  // Overhead of each pilot: a smoked visor folded up behind the windscreen, a light and vent
  // panel, a grab handle and a loudspeaker.
  const roof = (name, x, q, inset = 0.012) =>
    roofFrame(cabin, `C5-${name}`, skin, { x, z: q, inset, from: 8.3, to: 9.9 });
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R',
      visor = roof(`visor-${L}`, side * 0.86, 31.42, 0.02);
    fittings(visor, [
      [lid(0.46, 0.15, 0.01), '#59655e'],
      [lid(0.5, 0.014, 0.02).translate(0, -0.082, 0), '#4b5254'],
      ...[-0.238, 0.238].map((x) => [lid(0.014, 0.165, 0.016).translate(x, 0, 0), '#4b5254']),
    ]);
    board(roof(`light-${L}`, side * 1.02, 31.05), `lights-${L}`, {
      size: [0.24, 0.12],
      rows: ['k:MAP o k:DIM'],
    });
    const rail = roof(`handle-${L}`, side * 1.42, 30.9, 0.012);
    fittings(rail, [
      [
        tube(
          [
            [0, -0.15, 0],
            [0, -0.13, -0.045],
            [0, 0.13, -0.045],
            [0, 0.15, 0],
          ],
          0.01,
          7,
        ),
        '#2a2d2e',
      ],
    ]);
    grille(roof(`speaker-${L}`, side * 1.0, 30.55), {
      at: [0, 0, 0],
      size: [0.24, 0.24],
      slats: 8,
    });
  }
  for (const side of [-1, 1])
    fittings(cabin, [
      [
        lid(0.34, 0.15, 0.035)
          .rotateY((side * Math.PI) / 2)
          .translate(side * (wall - 0.002), 8.2, 31.05),
        '#5d666c',
      ],
      [
        lid(0.31, 0.03, 0.004)
          .rotateY((side * Math.PI) / 2)
          .translate(side * (wall - 0.034), 8.255, 31.05),
        '#23282a',
      ],
    ]);
  const doorway = [
    [-0.42, 7.5],
    [0.42, 7.5],
    [0.42, 9.3],
    [-0.42, 9.3],
  ];
  bulkhead(fit, skin, {
    z: aft,
    floor: 7.2,
    crown: 9.75,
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
      lid(0.05, 1.86, 0.05)
        .rotateY(Math.PI)
        .translate(x, 8.41, aft - 0.02),
      '#6c757a',
    ]),
    [
      lid(0.93, 0.05, 0.05)
        .rotateY(Math.PI)
        .translate(0, 9.33, aft - 0.02),
      '#6c757a',
    ],
    [
      lid(0.03, 0.12, 0.05)
        .rotateY(Math.PI)
        .translate(-0.33, 8.35, aft - 0.045),
      '#b8bdbb',
    ],
  ]);
  deckFloor(fit, skin, { y: floor, from: aft, to: 32.3, material: carpet, most: wall + 0.01 });
  fit.finish();

  // The flight engineer sits behind the copilot, facing the right-hand wall.
  const engineer = group(cabin, 'C5-engineer-station', [-1.92, 0, 28.12]);
  engineer.rotation.y = -Math.PI / 2;
  const ed = detailKit(engineer, engineer.name);
  beveledBox(ed, [1.76, 0.68, 0.06], [0, 8.52, 0.032], face, 0.01);
  beveledBox(ed, [1.76, 0.04, 0.46], [0, 8.16, -0.2], ledge, 0.012);
  beveledBox(ed, [1.76, 0.7, 0.1], [0, 7.8, 0.02], liner, 0.01);
  const lean = 0.52;
  ed.add(new T.BoxGeometry(1.76, 0.5, 0.05).rotateX(-lean), face, [0, 9.07, -0.09]);
  ed.finish();
  const panels = { ...plate, face: '#30312f' };
  for (const [name, x, y, size, options] of [
    [
      'engine',
      0.6,
      8.66,
      [0.5, 0.36],
      { draw: dialRows(4, 6, { labels: ['N1', 'EGT', 'FF', 'OIL'] }) },
    ],
    ['fuel', -0.6, 8.66, [0.5, 0.36], { draw: dialRows(3, 5, { labels: ['MAIN', 'AUX', 'EXT'] }) }],
    [
      'bleed',
      0.6,
      8.33,
      [0.5, 0.26],
      { title: 'BLEED AIR', rows: ['t:ENG1 t:ENG2 t:ENG3 t:ENG4', 'k:PACK k:ISOL K:MODE k:PACK'] },
    ],
    [
      'transfer',
      -0.6,
      8.33,
      [0.5, 0.26],
      {
        title: 'FUEL TRANSFER',
        rows: ['t:1 t:2 t:3 t:4 g:DUMP/red', 'k:XFEED k:XFEED c:OPEN/green k:XFEED'],
      },
    ],
    [
      'power',
      0,
      8.33,
      [0.62, 0.26],
      {
        title: 'ELECTRICAL',
        rows: ['d:VOLTS d:FREQ d:LOAD t:GEN1 t:GEN2', 'c:TIE/green t:GEN3 t:GEN4 t:APU t:BATT'],
      },
    ],
  ])
    board(engineer, `engineer-${name}`, {
      at: [x, y, -0.001],
      size,
      look: panels,
      density: 0.3,
      legend: 5,
      ...options,
    });
  glassScreen(engineer, 'C5-engineer-display', {
    at: [0.145, 8.665, -0.004],
    size: middle,
    page: 'systems',
    title: 'SYSTEMS',
    style: 'boeing',
    engine: 'turbofan',
    bezel: { width: 0.02, depth: 0.012, colour: '#25282a' },
  });
  board(engineer, 'engineer-hydraulics', {
    at: [-0.165, 8.665, -0.001],
    size: [0.29, 0.33],
    draw: dialRows(3, 3, { labels: ['PRESS', 'QTY', 'TEMP'] }),
    look: panels,
    density: 0.3,
  });
  board(engineer, 'engineer-breakers', {
    at: [0, 9.057 - 0.02, -0.115],
    rotation: [-lean, 0, 0],
    size: [1.7, 0.44],
    draw: breakerRows(6, 34),
    look: panels,
    density: 0.24,
  });
  fittings(engineer, [
    [
      new T.PlaneGeometry(0.21, 0.29).rotateX(-Math.PI / 2).translate(-0.35, 8.182, -0.24),
      '#d9d6c8',
    ],
    [new T.PlaneGeometry(0.24, 0.3).rotateX(-Math.PI / 2).translate(0.3, 8.182, -0.23), '#4b5a68'],
  ]);
  crewSeat(d, 'airline', {
    at: [-1.12, 7.98, 28.12],
    rotation: [0, -Math.PI / 2, 0],
    floor: 0.52,
    width: 0.5,
    harness: false,
    palette: seat,
  });
  // An observer's seat behind the captain.
  crewSeat(d, 'airline', {
    at: [1.2, 7.98, 28.7],
    floor: 0.52,
    width: 0.48,
    harness: false,
    armrests: 'none',
    headrest: false,
    palette: seat,
  });
  d.finish();
  // Where the controls are: the gear handle under its lamps right of the engine displays, the
  // parking brake at the captain's outboard edge, the spoiler handle in the drum's left slot, four
  // fuel levers on the start shelf and the APU switch beside them.
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: at(1118, 318, -0.004),
      scale: 1.1,
      label: 'LDG GEAR',
      labelAt: [0, 0.048, -0.002],
    },
    {
      action: 'brake',
      style: 'tee',
      at: at(66, 392, -0.004),
      scale: 1.1,
      label: 'PARK BRK',
      labelAt: [0, 0.03, -0.002],
    },
    { action: 'speedBrake', style: 'lever', at: [0.15, 8.1, 31.36], height: 0.1 },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'start-lever',
      at: [0.15 - i * 0.1, 7.926, 31.85],
      height: 0.06,
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: [0.255, 7.926, 31.85],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.1,
      label: 'APU',
      labelAt: [0, 0.03, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Galaxy throttle: a flat lever out of the drum under a fat cross grip, which meets its
 * neighbour's end to end, with the reverser latch ahead of it. Origin on the drum's axis. */
function galaxyThrottle(parent, side) {
  fittings(parent, [
    [new T.BoxGeometry(0.013, 0.17, 0.032).translate(0, 0.285, 0), '#26282a'],
    [
      new T.CylinderGeometry(0.018, 0.018, 0.084, 12).rotateZ(Math.PI / 2).translate(0, 0.37, 0),
      '#bcbdb6',
    ],
    [
      new T.CylinderGeometry(0.0188, 0.0188, 0.012, 12)
        .rotateZ(Math.PI / 2)
        .translate(side * 0.034, 0.37, 0),
      '#6f7677',
    ],
    [new T.BoxGeometry(0.03, 0.012, 0.012).translate(0, 0.345, 0.024), '#8f9594'],
  ]);
}

/** The Galaxy's handwheel: a broad hub carrying the unit's badge, a swept bar and two upright
 * grips with switch heads (autopilot release inboard). Origin at the column head. */
function galaxyYoke(parent, side) {
  const grip = '#222527',
    parts = [
      [roundedBox([0.13, 0.135, 0.075], 0.03, 1, 1).translate(0, -0.07, -0.012), grip],
      [
        new T.CylinderGeometry(0.043, 0.043, 0.004, 20)
          .rotateX(Math.PI / 2)
          .translate(0, -0.062, -0.051),
        '#c7cbc6',
      ],
      [
        new T.CylinderGeometry(0.038, 0.038, 0.006, 20)
          .rotateX(Math.PI / 2)
          .translate(0, -0.062, -0.051),
        '#2f6aa3',
      ],
    ];
  for (const s of [-1, 1]) {
    parts.push(
      [
        tube(
          [
            [s * 0.05, -0.11, -0.005],
            [s * 0.15, -0.125, -0.01],
            [s * 0.205, -0.095, -0.014],
            [s * 0.225, -0.03, -0.016],
          ],
          0.017,
          9,
        ),
        grip,
      ],
      [
        place(
          loftUp([
            { y: 0, points: superEllipse(0, 0, 0.018, 0.021, 10, 2.2) },
            { y: 0.05, points: superEllipse(0, 0.001, 0.021, 0.024, 10, 2.2) },
            { y: 0.15, points: superEllipse(0, 0, 0.018, 0.021, 10, 2.2) },
          ]),
          [s * 0.225, -0.035, -0.016],
          [0, 0, -s * 0.05],
        ),
        grip,
      ],
      [
        place(
          roundedBox([0.036, 0.032, 0.042], 0.01, 1, 1),
          [s * 0.232, 0.128, -0.02],
          [0, 0, -s * 0.05],
        ),
        grip,
      ],
    );
  }
  parts.push(
    [
      new T.CylinderGeometry(0.007, 0.007, 0.007, 10)
        .rotateX(Math.PI / 2)
        .translate(-side * 0.232, 0.13, -0.043),
      '#c23a31',
    ],
    [new T.BoxGeometry(0.012, 0.012, 0.008).translate(side * 0.232, 0.13, -0.043), '#8f9594'],
  );
  fittings(parent, parts);
}

/** Galaxy rudder pedal: a broad plate with a rubber face, a heel ledge and an arm running forward
 * to the pedal box. */
function galaxyPedal(parent, side) {
  const pad = (g) => place(g, [0, 0, 0], [0.2, 0, 0]);
  fittings(parent, [
    [pad(roundedBox([0.13, 0.21, 0.016], 0.008, 1, 1)), '#6d7577'],
    [pad(new T.BoxGeometry(0.1, 0.16, 0.004).translate(0, 0.006, -0.009)), '#1f2223'],
    ...[-0.05, 0, 0.05].map((y) => [
      pad(new T.BoxGeometry(0.1, 0.006, 0.004).translate(0, y, -0.012)),
      '#3a3f41',
    ]),
    [pad(new T.BoxGeometry(0.12, 0.014, 0.05).translate(0, -0.11, -0.02)), '#6d7577'],
    [pad(bar([side * 0.04, 0.06, 0.008], [side * 0.04, 0.19, 0.12], 0.011, 7)), '#8f9594'],
  ]);
}
