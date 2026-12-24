/** Bell 206B-3, standard low skids. Bell 2005 dimension sheet, p2, and
 * Gabriel Resende Veiga's CC BY-SA 4.0 Bell 206B panel photograph.
 * Mast z=0. Geometry follows the B-3 sheet; the Commons 206A drawing is secondary.
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothSurface } from '../surface-normals.mjs';
import { avionicsStack } from './avionics-units.mjs';
import { contour, lathe, loftUp, partPalette, place, roundedBox, tube } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { consoleBlock, headliner, smoothstep, whiskyCompass } from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { switchPanel } from './heli-cockpit.mjs';
import { partBatch, skinBacking } from './huey.mjs';
import { fuelSignals, instrumentGeometry, JET_FUEL_KG } from './instrument-geometry.mjs';
import {
  crewControl,
  doorCard,
  doorFittings,
  doorLining,
  footPedals,
  heliDials,
  heliSignals,
  instrumentCase,
  overheadPanel,
  placard,
  postTrim,
  treadPlate,
} from './light-heli-cabin.mjs';
import {
  cleanGeometry,
  detailKit,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';
import { pchip } from './transport-kit.mjs';

/** Smooth curve through stations; t runs evenly over the spans between them. */
export const through = (points) => {
  const n = points.length - 1;
  return (t) => {
    const at = Math.max(0, Math.min(n - 1e-9, t * n)),
      i = Math.floor(at),
      u = at - i,
      a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[i + 1],
      e = points[Math.min(n, i + 2)];
    return b.map((v, k) => {
      const m = (c[k] - a[k]) / 2,
        o = (e[k] - v) / 2;
      return v + u * (m + u * (3 * (c[k] - v) - 2 * m - o + u * (2 * (v - c[k]) + m + o)));
    });
  };
};
/**
 * Collects lofts and sheets as one skin. Normals average across all of it, so a flat door wall runs
 * into the rounded roof edge and sill without a step in the shading; each part keeps its material.
 */
export function smoothSkin(d, crease = 40) {
  const parts = [];
  return {
    add: (geometry, material) => {
      parts.push({ geometry, material });
    },
    finish() {
      const merged = mergeGeometries(parts.map((part) => part.geometry)),
        smooth = smoothSurface(merged, crease),
        runs = new Map();
      let start = 0;
      for (const { geometry, material } of parts) {
        const count = geometry.index.count;
        if (!runs.has(material)) runs.set(material, []);
        for (let i = 0; i < count; i++) runs.get(material).push(start + i);
        start += count;
        geometry.dispose();
      }
      for (const [material, index] of runs) {
        const geometry = smooth.clone();
        geometry.setIndex(index);
        d.add(geometry.toNonIndexed(), material);
        geometry.dispose();
      }
      merged.dispose();
      smooth.dispose();
    },
  };
}
/** Rounded corner from a level edge at `from` to an upright one at `to`. */
const corner = ([x0, y0], [x1, y1], spans) =>
  Array.from({ length: spans + 1 }, (_, i) => {
    const a = (i * Math.PI) / 2 / spans;
    return [x0 + (x1 - x0) * Math.sin(a), y1 + (y0 - y1) * Math.cos(a)];
  });
/**
 * The JetRanger family's cabin sections from stations [z, half width, belly, roof]: a level roof and
 * belly rounded into upright sides. `roof` and `belly` are the shares of the half width where the
 * corners start, `lip` and `tuck` their depths. Ring order: roof center, port roof edge (1-6), port
 * sill (7-11), then the same mirrored, so the walls lie between points 6 and 7 and points 16 and 17.
 */
export const bellSections = (stations, { roof, belly, lip, tuck }) =>
  stations.map(([z, w, b, t]) => {
    const depth = (t - b) * 0.22,
      crown = corner([w * roof, t - 0.015], [w, t - Math.min(lip, depth)], 5),
      sill = corner([w * belly, b], [w, b + Math.min(tuck, depth)], 4).reverse(),
      port = [...crown, ...sill];
    return {
      z,
      crown: crown.map((q) => [...q, z]),
      sill: sill.map((q) => [...q, z]),
      points: [[0, t], ...port, ...port.map(([x, y]) => [-x, y]).reverse()],
    };
  });
/** Ring faces of `bellSections`: the two walls, and the sills with the belly between them. */
export const BELL_WALLS = [6, 16];
export const bellBelly = (j) => j > 6 && j < 16;
/** Stations [z, ...values] drawn out to smooth curves at each z of `at`. */
export const faired = (stations, at) => {
  const rows = [...stations].sort((a, b) => a[0] - b[0]),
    zs = rows.map((row) => row[0]),
    curves = rows[0].slice(1).map((_, k) =>
      pchip(
        zs,
        rows.map((row) => row[k + 1]),
      ),
    );
  return at.map((z) => [z, ...curves.map((f) => f(z))]);
};
/** Half width of the walls at z, on the panels between the sections. */
export const wallAt = (sections, z) => {
  const i = Math.max(
      1,
      sections.findIndex((q) => q.z <= z),
    ),
    a = sections[i - 1],
    b = sections[i];
  return a.sill[0][0] + ((b.sill[0][0] - a.sill[0][0]) * (a.z - z)) / (a.z - b.z);
};
/** One curve over several polylines, each taking an equal share of t. */
export const chain =
  (...runs) =>
  (t) => {
    const at = Math.min(runs.length - 1e-9, Math.max(0, t * runs.length)),
      run = runs[Math.floor(at)],
      along = (at - Math.floor(at)) * (run.length - 1),
      // A step landing on a point must give that point, not a neighbor 1e-9 of a span away.
      near = Math.round(along);
    if (Math.abs(along - near) < 1e-6) return run[near];
    const i = Math.floor(along);
    return run[i].map((v, k) => v + (run[i + 1][k] - v) * (along - i));
  };
/** Coons patch: four edge curves shared with the neighboring panels, so seams cannot crack. */
const coons = (low, high, left, right) => {
  const a = low(0),
    b = low(1),
    c = high(0),
    e = high(1);
  return (u, v) => {
    const l = low(u),
      h = high(u),
      p = left(v),
      q = right(v);
    return l.map(
      (_, k) =>
        (1 - v) * l[k] +
        v * h[k] +
        (1 - u) * p[k] +
        u * q[k] -
        (1 - u) * (1 - v) * a[k] -
        u * (1 - v) * b[k] -
        (1 - u) * v * c[k] -
        u * v * e[k],
    );
  };
};
/** Smooth-shaded surface for one side; pick(i, j) names each cell's material. */
function skin(parent, surface, nu, nv, side, pick) {
  const positions = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const [x, y, z] = surface(i / nu, j / nv);
      positions.push(x * side, y, z);
    }
  const cells = new Map();
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 2,
        e = a + nu + 1,
        material = pick(i, j);
      if (!cells.has(material)) cells.set(material, []);
      cells.get(material).push(...(side > 0 ? [a, e, c, a, c, b] : [a, c, e, a, b, c]));
    }
  for (const [material, index] of cells) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    parent.add(new T.Mesh(geometry, material));
  }
}
/**
 * The JetRanger family's forward fuselage, shared by the 206 and 407: a one-piece windscreen that
 * wraps down to the door post, a blunt nose, and chin windows set low. Curves are station points
 * [x, y, z] on the +X side, read from the manufacturer's three views. `roof` and `rear` are curves
 * in thirds, the last of `roof` and the middle of `rear` being the cabin sections' own corners, so
 * the rows and columns below meet the cabin skin point for point.
 */
export function bellNose(d, s, m) {
  // Outside the detail kit, whose merge would flat-shade these curved panels.
  const shell = group(d.root.parent, 'forward-fuselage');
  const windscreen = coons(through(s.lower), s.roof, through(s.center), through(s.post)),
    bulged = (u, v) => {
      const p = windscreen(u, v),
        swell = s.bulge * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      return [p[0] + swell, p[1] + swell * 0.5, p[2]];
    },
    tip = () => s.nose[0],
    top = coons(
      through(s.belt),
      through([...s.nose, ...s.lower.slice(1)]),
      tip,
      through([s.belt.at(-1), s.post[0]]),
    ),
    under = coons(through(s.belt), through(s.keel), tip, s.rear);
  const [u0, u1, v0, v1] = s.chin,
    nu = 12,
    nv = 12;
  for (const side of [-1, 1]) {
    const flip = (points) => points.map(([x, y, z]) => [x * side, y, z]),
      along = (f, n = 10) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    skin(shell, bulged, 15, 10, side, () => m.glass);
    skin(shell, top, nu, 4, side, () => m.upper);
    skin(shell, under, nu, nv, side, (i, j) =>
      i >= u0 && i < u1 && j >= v0 && j < v1 ? m.glass : m.lower,
    );
    const pane = [
      ...along((t) => under((u0 + (u1 - u0) * t) / nu, v0 / nv)),
      ...along((t) => under(u1 / nu, (v0 + (v1 - v0) * t) / nv)),
      ...along((t) => under((u1 - (u1 - u0) * t) / nu, v1 / nv)),
      ...along((t) => under(u0 / nu, (v1 - (v1 - v0) * t) / nv)),
    ];
    outline(d, flip(pane), 0.012, m.frame);
    outline(d, flip(along(through(s.lower), 16)), 0.014, m.frame, false);
    outline(d, flip(along(s.roof, 15)), 0.017, m.upper, false);
    outline(d, flip(along(through(s.post))), 0.018, m.upper, false);
  }
  outline(
    d,
    Array.from({ length: 11 }, (_, i) => through(s.center)(i / 10)),
    0.018,
    m.upper,
    false,
  );
}
const disc = (r, h, at, rotation = [0, 0, 0], sides = 16) =>
  place(new T.CylinderGeometry(r, r, h, sides), at, rotation);
const ball = (r, at, scale = [1, 1, 1]) =>
  place(new T.SphereGeometry(r, 12, 8), at, [0, 0, 0], scale);
/** A knurled round grip up local +Y from `y`: `ribs` shallow flutes round radius `r`. */
export const fluted = (r, h, ribs = 20, depth = 0.08, y = 0) =>
  loftUp(
    [0, h * 0.06, h * 0.94, h].map((dy, i) => ({
      y: y + dy,
      points: Array.from({ length: ribs * 2 }, (_, j) => {
        const a = (j / (ribs * 2)) * Math.PI * 2,
          rr = r * (j % 2 ? 1 - depth : 1) * (i === 0 || i === 3 ? 0.93 : 1);
        return [Math.cos(a) * rr, Math.sin(a) * rr];
      }),
    })),
    30,
  );
/** A bat toggle on its bushing, standing up local +Y from `at` and tipped toward -Z. */
const toggle = (b, P, at, length = 0.016) => {
  b.add(P.alloy, disc(0.0045, 0.004, [at[0], at[1] + 0.002, at[2]], [0, 0, 0], 12));
  b.add(
    P.alloy,
    place(
      new T.CylinderGeometry(0.0014, 0.0022, length, 10),
      [at[0], at[1] + length / 2, at[2] - 0.003],
      [-0.3, 0, 0],
    ),
  );
};
/**
 * The Bell light-helicopter cyclic grip (206, 407), base at the origin, up +Y, trigger toward +Z:
 * a plain hand-hold swelling into a head cocked forward, the trim hat under the thumb on the
 * crown, the radio/ICS trigger under the forefinger and the red cargo-release button on the left
 * shoulder under its guard. The 407 head adds the float-arm button and a second hat.
 */
export function bellLightGripInto(b, P, variant = '206') {
  const L = (rows) =>
    loftUp(
      rows.map(([y, cz, rx, rz, power = 2.2]) => ({
        y,
        points: contour(0, cz, rx, rz, 18, power),
      })),
    );
  b.add(
    P.alloy,
    lathe(
      [
        [0, -0.018],
        [0.0152, -0.018],
        [0.0162, -0.006],
        [0.0172, 0.004],
        [0.0148, 0.009],
        [0, 0.009],
      ],
      18,
    ),
  );
  const crown = variant === '407' ? 0.136 : 0.13;
  b.add(
    P.grip,
    L([
      [0.004, 0, 0.0162, 0.0172],
      [0.032, 0.001, 0.0172, 0.0182],
      [0.066, 0.002, 0.0178, 0.019],
      [crown - 0.038, 0.006, 0.0184, 0.021],
      [crown - 0.022, 0.012, 0.0196, 0.0245, 2.5],
      [crown - 0.01, 0.016, 0.0188, 0.0245, 2.6],
      [crown - 0.003, 0.017, 0.013, 0.018, 2.4],
      [crown, 0.017, 0.006, 0.008],
    ]),
  );
  b.add(P.black, disc(0.0058, 0.007, [0.001, crown - 0.002, 0.016], [0.3, 0, 0], 14));
  b.add(P.black, ball(0.0046, [0.001, crown + 0.002, 0.017], [1, 0.55, 1]));
  b.add(
    P.black,
    tube(
      [
        [0, crown - 0.03, 0.032],
        [0, crown - 0.039, 0.043],
        [0, crown - 0.052, 0.04],
      ],
      0.0048,
      10,
    ),
  );
  b.add(P.red, disc(0.0042, 0.006, [0.0195, crown - 0.016, 0.012], [0, 0, Math.PI / 2], 12));
  b.add(P.black, place(roundedBox([0.004, 0.014, 0.016], 0.0015), [0.0205, crown - 0.016, 0.004]));
  if (variant === '407') {
    b.add(P.black, disc(0.0042, 0.006, [-0.0195, crown - 0.02, 0.012], [0, 0, Math.PI / 2], 12));
    b.add(P.black, disc(0.004, 0.005, [-0.009, crown - 0.004, 0.006], [0.2, 0, 0], 12));
  }
}
/**
 * A Bell light-helicopter cyclic from its floor pivot: the rubber gaiter at `floor`, the black
 * tube bent through `path` (smoothed, 12-sided) and the Bell grip on its end, aligned with the
 * tube's last run.
 */
export function bellCyclic(
  d,
  { path, floor = 0, radius = 0.0125, tubeMaterial, palette, grip = '206' },
) {
  const P = partPalette(palette);
  const b = partBatch(),
    curve = through(path),
    points = Array.from({ length: 15 }, (_, i) => curve(i / 14));
  b.add(tubeMaterial ?? P.black, tube(points, radius, 12));
  b.add(
    P.tread,
    lathe(
      [
        [0, floor],
        [0.046, floor],
        [0.044, floor + 0.008],
        [0.031, floor + 0.016],
        [0.029, floor + 0.026],
        [0.021, floor + 0.034],
        [0.02, floor + 0.044],
        [radius * 1.35, floor + 0.064],
        [radius * 1.3, floor + 0.072],
        [0, floor + 0.072],
      ],
      18,
      28,
    ),
  );
  b.emit(d);
  const top = points.at(-1),
    back = points.at(-3);
  bellLightGripInto(b, P, grip);
  b.emit(d, top, [Math.atan2(top[2] - back[2], top[1] - back[1]), 0, 0]);
}
/**
 * A Bell light-helicopter collective from its pivot beside the seat, lying forward and up to
 * `end` ([0, rise, run]): the black lever tube with its friction collar at the root, the knurled
 * twist-grip throttle and its idle-release button, and the switch box on the tip. The 206 box
 * carries the governor-RPM and landing-light switches on top and the starter trigger beneath;
 * the 407's taller FADEC box adds a starter button, a guarded float switch and a third switch.
 */
export function bellCollective(d, { end, palette, tubeMaterial, head = '206' }) {
  const P = partPalette(palette);
  const length = Math.hypot(end[1], end[2]),
    pitch = Math.atan2(end[1], end[2]),
    along = [Math.PI / 2, 0, 0],
    b = partBatch(),
    lever = tubeMaterial ?? P.black;
  const cyl = (r, l, z, r2 = r, sides = 16) =>
    place(new T.CylinderGeometry(r2, r, l, sides), [0, 0, z + l / 2], along);
  const grip = length - (head === '407' ? 0.19 : 0.175);
  b.add(
    P.tread,
    lathe(
      [
        [0, -0.03],
        [0.034, -0.03],
        [0.032, -0.018],
        [0.022, -0.006],
        [0.019, 0.014],
        [0, 0.014],
      ],
      16,
    ).rotateX(Math.PI / 2),
  );
  b.add(lever, cyl(0.0155, grip + 0.005, 0, 0.0155, 16));
  b.add(P.steel, place(fluted(0.024, 0.026, 14, 0.12), [0, 0, 0.07], along));
  b.add(P.grip, place(fluted(0.0205, 0.13, 22, 0.07), [0, 0, grip], along));
  b.add(P.white, place(roundedBox([0.0025, 0.002, 0.03], 0.0008), [0, 0.0205, grip + 0.04]));
  b.add(P.black, disc(0.0055, 0.008, [0.018, 0.006, grip + 0.124], [0, 0, Math.PI / 2], 12));
  const tip = grip + 0.13;
  if (head === '407') {
    b.add(P.grip, place(roundedBox([0.054, 0.066, 0.078], 0.013), [0, 0.012, tip + 0.036]));
    for (const x of [-0.014, 0, 0.014]) toggle(b, P, [x, 0.045, tip + 0.03]);
    b.add(P.red, place(roundedBox([0.016, 0.006, 0.022], 0.002), [0.0, 0.049, tip + 0.058]));
    b.add(P.white, disc(0.0062, 0.008, [0, 0.016, tip + 0.076], along, 14));
    b.add(P.black, disc(0.0055, 0.008, [-0.028, 0.02, tip + 0.036], [0, 0, Math.PI / 2], 12));
  } else {
    b.add(P.grip, place(roundedBox([0.05, 0.05, 0.07], 0.012), [0, 0.006, tip + 0.032]));
    for (const x of [-0.011, 0.011]) toggle(b, P, [x, 0.031, tip + 0.03]);
    b.add(P.black, disc(0.006, 0.006, [0, 0.016, tip + 0.068], along, 14));
  }
  // Starter trigger under the box.
  b.add(
    P.black,
    tube(
      [
        [0, -0.014, tip + 0.02],
        [0, -0.03, tip + 0.026],
        [0, -0.032, tip + 0.042],
      ],
      0.0045,
      10,
    ),
  );
  b.emit(d, [0, 0, 0], [-pitch, 0, 0]);
}
export const bell206Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 0.69,
  cy: 1.05,
  ry: 0.74,
  cabinZ: 1.0,
  cabinWidth: 1.32,
  eye: [-0.34, 1.5, 0.98],
  panelZ: 1.73,
  floor: 0.39,
  mainRotorPosition: [0, 2.83, 0],
});
export function buildBell206(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('206-ivory', '#dddeda', { side: T.DoubleSide }),
    blue = mat('206-blue', '#315878', { side: T.DoubleSide }),
    trim = mat('206-gaskets', '#252b2e'),
    glass = mat('206-glass', '#a5bdc2', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    metal = mat('206-alloy', '#8b979b', { metalness: 0.65 });
  const d = detailKit(root, '206-shell');
  // Each section is independently located against the dimensioned side, top and front outlines:
  // the sheet's front view makes the cabin 1.31 m wide and 1.35 m deep. The first section carries
  // only the belly forward of the door post. The bay behind the rear door is faired through its
  // three measured frames.
  const measured = [
    [1.74, 0.655, 0.43, 1.75],
    [1.33, 0.66, 0.4, 1.72],
    [0.35, 0.66, 0.33, 1.69],
    [-0.85, 0.645, 0.32, 1.63],
    [-1.65, 0.43, 0.62, 1.59],
    [-2.35, 0.22, 1.05, 1.58],
  ];
  const sections = bellSections(
    [
      ...measured.slice(0, 4),
      ...faired(measured, [-1.05, -1.25, -1.45, -1.65, -1.88, -2.12, -2.35]),
    ],
    { roof: 0.83, belly: 0.68, lip: 0.12, tuck: 0.13 },
  );
  const p = (i, j) => [...sections[i].points[j], sections[i].z],
    hull = smoothSkin(d);
  loft(hull, sections, paint, {
    caps: false,
    smooth: false,
    skip: (i, j) => (i === 0 && !bellBelly(j)) || (i < 3 && BELL_WALLS.includes(j)),
  });
  // Curved windscreen wrapping down to the door post, around a single center post, over a blunt
  // nose with paired chin windows and an opaque keel. Stations from the B-3 sheet, p. 2.
  const nose = {
    nose: [
      [0, 0.82, 2.83],
      [0, 0.91, 2.76],
      [0, 0.99, 2.57],
      [0, 1.06, 2.36],
    ],
    center: [
      [0, 1.06, 2.36],
      [0, 1.36, 2.09],
      [0, 1.56, 1.89],
      [0, 1.66, 1.69],
      [0, 1.7, 1.49],
      [0, 1.72, 1.33],
    ],
    lower: [
      [0, 1.06, 2.36],
      [0.28, 1.02, 2.35],
      [0.48, 0.98, 2.28],
      [0.6, 0.93, 2.1],
      [0.652, 0.9, 1.68],
    ],
    roof: chain(
      [
        [0, 1.72, 1.33],
        [0.28, 1.715, 1.33],
      ],
      [[0.28, 1.715, 1.33], sections[1].crown[0]],
      sections[1].crown,
    ),
    post: [
      [0.652, 0.9, 1.68],
      [0.655, 1.13, 1.57],
      [0.658, 1.37, 1.45],
      [0.66, 1.6, 1.33],
    ],
    belt: [
      [0, 0.82, 2.83],
      [0.16, 0.82, 2.81],
      [0.3, 0.815, 2.76],
      [0.5, 0.8, 2.62],
      [0.593, 0.79, 2.41],
      [0.64, 0.785, 2.17],
      [0.65, 0.78, 1.97],
      [0.652, 0.78, 1.7],
    ],
    keel: [
      [0, 0.82, 2.83],
      [0, 0.66, 2.61],
      [0, 0.54, 2.33],
      [0, 0.46, 1.95],
      [0, 0.43, 1.74],
    ],
    rear: chain([[0.652, 0.78, 1.7], sections[0].sill[0]], sections[0].sill, [
      sections[0].sill.at(-1),
      [0, 0.43, 1.74],
    ]),
    chin: [2, 9, 2, 10],
    bulge: 0.02,
  };
  bellNose(d, nose, { glass, upper: paint, lower: paint, frame: trim });
  // Front and rear door windows and the doors round them, [z, y].
  const windows = [
    [
      [1.27, 1.5],
      [0.8, 1.48],
      [0.95, 0.92],
      [1.45, 0.96],
    ],
    [
      [0.63, 1.45],
      [-0.18, 1.4],
      [-0.05, 0.84],
      [0.74, 0.9],
    ],
  ];
  const doors = [
    [
      [1.27, 1.56],
      [0.72, 1.53],
      [0.93, 0.53],
      [1.74, 0.58],
    ],
    [
      [0.69, 1.52],
      [-0.26, 1.45],
      [-0.13, 0.58],
      [0.89, 0.52],
    ],
  ];
  d.rod([0, 0.82, 2.82], [0, 0.82, 2.96], 0.007, metal);
  for (const side of [-1, 1]) {
    // Four doors with transparent apertures, window gaskets, handles, hinges and drain seams.
    const j = side === 1 ? 6 : 17,
      k = side === 1 ? 7 : 16;
    const sx = (z) => side * wallAt(sections, z);
    const q = (z, y) => [sx(z), y, z];
    const holes = windows.map((h) => h.map(([z, y]) => q(z, y)));
    sheet(
      hull,
      [
        p(1, j),
        p(2, j),
        p(3, j),
        p(3, k),
        p(2, k),
        p(1, k),
        p(0, k),
        ...[nose.belt.at(-1), ...nose.post.slice(0, -1)].map(([x, y, z]) => [x * side, y, z]),
      ],
      paint,
      [side, 0, 0],
      holes,
    );
    for (const hole of holes) {
      sheet(d, hole, glass, [side, 0, 0]);
      outline(d, hole, 0.014, trim);
    }
    for (const door of doors)
      outline(
        d,
        door.map(([z, y]) => q(z, y)),
        0.005,
        trim,
      );
    // Handles and hinges stand on the skin: centred 1 % out, their inner halves stood through the
    // cabin lining.
    for (const z of [1.04, 0.0])
      d.rod(
        [sx(z) + side * 0.014, 0.83, z - 0.055],
        [sx(z) + side * 0.014, 0.83, z + 0.055],
        0.013,
        metal,
      );
    for (const [z, y] of [
      [1.67, 0.82],
      [1.388, 1.4],
      [0.87, 0.76],
      [0.71, 1.38],
    ])
      d.box([0.026, 0.04, 0.052], [sx(z) + side * 0.014, y, z], metal);
    // Blue lower fuselage stripe on the walls, rising aft in straight runs between the measured
    // frames, as the liveries' own bands do; no photo texture.
    const stripe = sections
        .filter((q) => q.z > -1.66)
        .map(({ z }) => {
          const i = Math.max(
              1,
              measured.findIndex((q) => q[0] <= z + 1e-9),
            ),
            [a, b] = [measured[i - 1], measured[i]];
          return [
            sx(z) + side * 0.003,
            a[2] + ((b[2] - a[2]) * (a[0] - z)) / (a[0] - b[0]) + 0.19,
            z,
          ];
        }),
      band = smoothSkin(d);
    for (let i = 0; i < stripe.length - 1; i++) {
      const a = stripe[i],
        b = stripe[i + 1];
      quad(band, a, b, [b[0], b[1] + 0.095, b[2]], [a[0], a[1] + 0.095, a[2]], blue, [side, 0, 0]);
    }
    band.finish();
    // Baggage hatch behind the rear door, laid along the tapered flank.
    const hatch = (y0, y1) =>
      [-1.04, -1.05, -1.25, -1.45, -1.55].map((z) => [
        sx(z),
        y0 + ((y1 - y0) * (-1.04 - z)) / 0.51,
        z,
      ]);
    outline(d, [...hatch(0.63, 0.72), ...hatch(1.28, 1.26).reverse()], 0.005, trim);
    d.rod(
      [sx(-1.08) + side * 0.012, 0.94, -1.08],
      [sx(-1.18) + side * 0.012, 0.94, -1.18],
      0.012,
      metal,
    );
    for (let j = 0; j < 4; j++) {
      const z = -1.37 - j * 0.055;
      d.rod([side * 0.29, 1.81, z], [side * 0.29, 1.67, z], 0.012, trim);
    }
  }
  hull.finish();
  // Raised transmission/engine roof, with separate intake lip and two upward exhausts.
  const engine = ([z, w, b, t]) => {
    const shoulder = Math.max(b + (t - b) * 0.4, t - 0.12),
      // Flat top with rounded edges over upright sides.
      crown = Array.from({ length: 9 }, (_, k) => {
        const a = (k * Math.PI) / 16;
        return [
          w * Math.pow(Math.sin(a), 2 / 3.2),
          shoulder + (t - shoulder) * Math.pow(Math.cos(a), 2 / 3.2),
        ];
      });
    return {
      z,
      points: [
        ...crown,
        [w, b],
        [-w, b],
        ...crown
          .slice(1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  };
  loft(
    d,
    faired(
      [
        [1.23, 0.18, 1.72, 1.73],
        [0.93, 0.29, 1.71, 1.96],
        [0.62, 0.35, 1.7, 2.06],
        [-0.7, 0.39, 1.64, 2.0],
        [-1.37, 0.3, 1.59, 1.93],
        [-2.35, 0.19, 1.57, 1.6],
      ],
      [
        1.23, 1.08, 0.93, 0.78, 0.62, 0.3, -0.2, -0.7, -0.92, -1.15, -1.37, -1.62, -1.86, -2.1,
        -2.35,
      ],
    ).map(engine),
    paint,
  );
  for (const side of [-1, 1]) {
    d.rod([side * 0.31, 1.94, -0.78], [side * 0.39, 2.1, -0.78], 0.072, metal);
    // The dark mouth lies in the stack's own raked end. Level, and 4 cm up, it hovered over it.
    const rake = new T.Vector3(side * 0.08, 0.16, 0).normalize();
    d.add(new T.CircleGeometry(0.058, 16), trim, [
      side * 0.39 + rake.x * 0.003,
      2.1 + rake.y * 0.003,
      -0.78,
    ]).quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), rake);
    d.box([0.014, 0.09, 0.25], [side * 0.355, 1.85, 0.6], trim);
  }
  // Tail boom and the swept dorsal/ventral fin share the B-3 station geometry.
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return [Math.sin(a) * w, y + Math.cos(a) * h];
    }),
  });
  loft(
    d,
    [
      boom(-2.35, 0.22, 1.32, 0.26),
      boom(-4.8, 0.12, 1.43, 0.15),
      boom(-5.85, 0.08, 1.48, 0.11),
      boom(-6.3, 0.025, 1.4, 0.025),
    ],
    paint,
  );
  // Close the aft fuselage round the boom root. Its last frame is open (no loft cap) and the
  // boom's own cap covers only the boom section, so from astern the cabin showed through the
  // corners between the two.
  const boomRoot = boom(-2.35, 0.22, 1.32, 0.26).points;
  sheet(
    d,
    sections.at(-1).points.map(([x, y]) => [x, y, -2.35]),
    paint,
    [0, 0, -1],
    [boomRoot.map(([x, y]) => [x * 0.98, 1.32 + (y - 1.32) * 0.98, -2.35])],
  );
  for (const z of [-3, -4, -5]) {
    const u = (-z - 2.35) / 3.5,
      q = boom(z, 0.22 - 0.14 * u, 1.32 + 0.16 * u, 0.26 - 0.15 * u);
    outline(
      d,
      q.points.map((p) => [...p, z]),
      0.0035,
      trim,
    );
  }
  const fin = [
    [-0.035, 1.48, -5.65],
    [-0.035, 2.52, -6.02],
    [-0.035, 2.52, -6.45],
    [-0.035, 1.52, -6.05],
    [-0.035, 0.73, -6.42],
    [-0.035, 0.72, -6.08],
    [-0.035, 1.32, -5.65],
  ];
  sheet(d, fin, paint, [-1, 0, 0]);
  sheet(
    d,
    fin.map((p) => [-p[0], p[1], p[2]]),
    paint,
    [1, 0, 0],
  );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(d, a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]], paint, [0, 1, 0]);
  }
  d.rod([0, 0.73, -6.42], [0, 0.38, -6.98], 0.018, metal);
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.12, 1.43, -3.57, -4.2],
        [side * 0.98, 1.43, -3.59, -4.21],
      ],
      paint,
      0.045,
    );
    d.box([0.03, 0.02, 0.07], [side * 0.96, 1.46, -3.71], side < 0 ? d.green : d.red);
  }
  // Standard low skids: 1.92 m outside span and 2.47 m rearward measured rail run.
  for (const side of [-1, 1]) {
    outline(
      d,
      [
        [side * 0.92, 0.18, 1.68],
        [side * 0.92, 0.055, 1.48],
        [side * 0.92, 0.045, -0.79],
      ],
      0.04,
      metal,
      false,
    );
    for (const z of [1.03, -0.53])
      outline(
        d,
        [
          [0, 0.39, z],
          [side * 0.63, 0.39, z],
          [side * 0.82, 0.25, z],
          [side * 0.92, 0.07, z - 0.06],
        ],
        0.033,
        metal,
        false,
      );
    d.rod([side * 0.68, 0.5, 0.67], [side * 0.88, 0.5, 0.67], 0.018, metal);
  }
  // Mast is pitched forward five degrees; spinning child retains a local vertical axis.
  const mast = group(root, '206-mast', [0, 2.83, 0]);
  mast.rotation.x = (5 * Math.PI) / 180;
  const md = detailKit(mast, '206-mast');
  md.rod([0, -0.79, 0], [0, -0.02, 0], 0.036, metal);
  md.ring(0.14, 0.025, [0, -0.49, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.128, 0.128, 0.03, 16), metal, [0, -0.49, 0]);
  for (const side of [-1, 1])
    md.rod([side * 0.12, -0.48, 0], [side * 0.16, -0.04, 0], 0.012, metal);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, '206-rotor');
  rd.box([0.54, 0.09, 0.18], [0, 0, 0], metal);
  for (const side of [-1, 1]) {
    wing(
      rd,
      [
        [side * 0.24, 0, 0.12, -0.14],
        [side * 0.62, 0.015, 0.16, -0.17],
        [side * 5.08, 0.075, 0.14, -0.19],
      ],
      trim,
      0.02,
    );
    rd.box([0.14, 0.007, 0.32], [side * 4.98, 0.084, -0.02], d.ivory);
  }
  rd.finish();
  const tail = group(root, 'tail-rotor', [0.16, 1.48, -5.86]),
    td = detailKit(tail, '206-tail-rotor');
  td.rod([-0.12, 0, 0], [0.12, 0, 0], 0.038, metal);
  // The yoke across the hub that both blade roots bolt to: the blades used to start 4 cm clear
  // of the shaft with nothing between.
  td.box([0.034, 0.18, 0.05], [0.02, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.025, 0.7, 0.1], [0.02, side * 0.43, 0], trim);
    td.box([0.027, 0.08, 0.1], [0.02, side * 0.75, 0], d.ivory);
  }
  td.finish();
  // Maintenance rivet rows and anticollision beacon. Titles and registrations are livery
  // lettering (liveries/aircraft/bell-206b.mjs).
  for (const side of [-1, 1])
    for (let i = 0; i < 22; i++)
      d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [side * 0.662, 0.52, 1.46 - i * 0.1]);
  d.box([0.045, 0.045, 0.055], [0, 2.55, -6.2], d.red);
  d.finish();
  const { stations: controlStations, ...interior } = bell206Cockpit(root, {
    doors,
    paint,
    trim,
    metal,
    sections,
    nose,
    holes: windows,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...bell206Frame(), controlStations },
    enginePoints: [],
    visual: {
      rotors: [
        { node: 'main-rotor', axis: 'y', multiplier: 1 },
        { node: 'tail-rotor', axis: 'x', multiplier: 5 },
      ],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings: [] },
      interior,
    },
  };
}

/**
 * The inside of a JetRanger family cabin, from its sections and nose curves (see `bellNose`):
 * `ring` gives the roof edge at a station and `half` the wall's half width there.
 */
export function bellInside(sections) {
  const ring = (z) => {
    const i = Math.max(
        1,
        sections.findIndex((q) => q.z <= z),
      ),
      [a, b] = [sections[i - 1], sections[i]],
      t = (a.z - z) / (a.z - b.z);
    return a.crown.map((p, k) => p.map((v, c) => v + (b.crown[k][c] - v) * t));
  };
  const half = (z) => wallAt(sections, Math.min(z, sections[0].z));
  return {
    ring,
    half,
    /** One ceiling through the stations `zs`, 24 mm under the roof and rounded into the walls,
     * which it meets `edge` inside the skin (behind the doors' lining). */
    ceiling(d, zs, material, edge = 0.024) {
      headliner(
        d,
        zs.map((z) => {
          const crown = ring(z);
          return {
            z,
            half: [
              [0, crown[0][1] - 0.01],
              ...crown.map(([x, y], k) => {
                const a = (k * Math.PI) / 10;
                return [x - edge * Math.sin(a), y - 0.024 * Math.cos(a)];
              }),
              [half(z) - edge, crown[5][1] - 0.03],
            ],
          };
        }),
        material,
      );
    },
    /** The wall across the cabin at `z`, down to `foot`. */
    bulkhead(d, z, foot, material) {
      const crown = ring(z - 0.015),
        w = half(z);
      sheet(
        d,
        [
          [0, crown[0][1]],
          ...crown,
          [w, foot + 0.11],
          [w * 0.8, foot],
          [-w * 0.8, foot],
          [-w, foot + 0.11],
          ...crown.toReversed().map(([x, y]) => [-x, y]),
        ].map(([x, y]) => [x * 0.985, 1 + (y - 1) * 0.985, z - 0.01]),
        material,
        [0, 0, 1],
      );
    },
  };
}
/** Trim over the airframe's painted windscreen tubes: posts and header in the doors' colour
 * `wall`, the sill in the nose's `dark`. `foot` carries the door posts on down to the floor. */
export function bellPosts(d, nose, middle, { wall, dark, foot }) {
  const along = (f, n = 12) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  postTrim(d, along(through(nose.center)), middle, wall, { width: 0.052, depth: 0.028 });
  for (const side of [-1, 1]) {
    const flip = (points) => points.map(([x, y, z]) => [x * side, y, z]);
    postTrim(d, flip([...foot, ...along(through(nose.post))]), middle, wall, {
      width: 0.08,
      depth: 0.038,
      inward: () => [-side, 0, 0.25],
    });
    postTrim(d, flip(along(nose.roof, 15)), middle, wall, {
      width: 0.062,
      depth: 0.03,
      inward: () => [0, -1, -0.35],
    });
    postTrim(d, flip(along(through(nose.lower), 14)), middle, dark, {
      width: 0.05,
      depth: 0.018,
      inward: () => [0, 1, -0.6],
    });
  }
}
function bell206Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    bindings = [],
    parts = partPalette(),
    { sections, nose } = m;
  // Pale gray doors, posts and sills round a black nose, slim black cushions (PT-HUR and TAM
  // photographs).
  const wall = mat('206-cabin-wall', '#969a96', { roughness: 0.9 }),
    ceiling = mat('206-headliner', '#b9b8ae', { roughness: 0.95 }),
    footwell = mat('206-footwell', '#2f3538', { roughness: 0.92 }),
    carpet = mat('206-floor', '#363c3f', { roughness: 0.97 }),
    panel = mat('206-panel', '#868f8d'),
    cushion = mat('206-cushion', '#2b2f32', { roughness: 0.93 }),
    welt = mat('206-cushion-edge', '#3b4043', { roughness: 0.9 }),
    shell = mat('206-seat-shell', '#5a605f', { roughness: 0.7 }),
    tread = mat('206-tread', '#4d5455', { metalness: 0.25, roughness: 0.7 }),
    belt = mat('206-belts', '#6d6f66', { roughness: 0.95 });
  root.userData.cabinLining = {
    frame: '#969a96',
    ceiling: '#b9b8ae',
    wall: '#969a96',
    floor: '#363c3f',
  };
  const middle = [0, 1.3, 1],
    AFT = -0.665;
  const inside = bellInside(sections),
    // The lining is one flat panel; the walls bow a few millimetres either way of this.
    side206 = () => 0.655;

  // The nose round the footwells and the chin windows, and the belly under the floor's edges.
  let d = detailKit(cabin, '206-lining');
  skinBacking(d, root, {
    materials: [m.paint],
    inside: ([x, y, z]) =>
      z > -0.66 && z < 2.9 && (y < 0.56 || (z > 1.66 && y < (Math.abs(x) > 0.03 ? 1.12 : 1.02))),
    lining: () => footwell,
    toward: ([, , z]) => (z > 1.62 ? [0, 0.82, 1.45] : [0, 1.05, z]),
  });
  // Doors, sills and rear quarters: one lining a side, set in from the skin, with window reveals.
  for (const side of [-1, 1])
    doorLining(d, {
      side,
      wall: side206,
      skin: inside.half,
      inset: 0.03,
      edge: [
        [AFT, 1.53],
        [0.35, 1.575],
        [1.33, 1.605],
        [1.45, 1.37],
        [1.57, 1.13],
        [1.68, 0.9],
        [1.73, 0.78],
        [1.74, 0.57],
        [1.4, 0.5],
        [1.2, 0.475],
        [AFT, 0.47],
      ],
      holes: m.holes,
      seams: m.doors,
      material: wall,
      gap: m.trim,
    });
  inside.ceiling(d, [1.315, 1.1, 0.7, 0.35, 0, -0.35, AFT], ceiling);
  bellPosts(d, nose, middle, {
    wall,
    dark: footwell,
    foot: [
      [0.655, 0.56, 1.745],
      [0.652, 0.78, 1.7],
    ],
  });
  inside.bulkhead(d, AFT, 0.34, wall);
  d.finish();

  d = detailKit(cabin, '206-floor');
  // The floor to the walls, dipping into the toe boards that carry the pedals.
  const deck = 0.485;
  sheet(
    d,
    [
      [0.622, deck, AFT],
      [0.622, deck, 1.3],
      [0.585, deck, 1.5],
      [-0.585, deck, 1.5],
      [-0.622, deck, 1.3],
      [-0.622, deck, AFT],
    ],
    carpet,
    [0, 1, 0],
  );
  const toe = (z) => deck + Math.max(0, z - 1.5) * 0.1;
  quad(
    d,
    [0.585, deck, 1.5],
    [-0.585, deck, 1.5],
    [-0.55, toe(1.96), 1.96],
    [0.55, toe(1.96), 1.96],
    carpet,
    [0, 1, 0],
  );
  quad(
    d,
    [0.55, toe(1.96), 1.96],
    [-0.55, toe(1.96), 1.96],
    [-0.55, toe(1.96) - 0.05, 1.965],
    [0.55, toe(1.96) - 0.05, 1.965],
    m.trim,
    [0, 0, 1],
  );
  // The seat structure right across the cabin, and behind it the bulkhead with the control
  // column that takes the push-pull rods up to the rotor.
  consoleBlock(d, {
    profile: [
      [0.66, deck - 0.01],
      [1.2, deck - 0.01],
      [1.17, 0.598],
      [0.66, 0.6],
    ],
    width: 1.236,
    bevel: 0.012,
    material: wall,
  });
  consoleBlock(d, {
    profile: [
      [0.615, deck - 0.01],
      [0.662, deck - 0.01],
      [0.625, 1.06],
      [0.585, 1.06],
    ],
    width: 1.236,
    bevel: 0.012,
    material: wall,
  });
  consoleBlock(d, {
    profile: [
      [0.47, deck - 0.01],
      [0.64, deck - 0.01],
      [0.6, 1.08],
      [0.6, 1.69],
      [0.47, 1.69],
    ],
    width: 0.2,
    bevel: 0.014,
    material: wall,
  });
  for (const side of [-1, 1])
    treadPlate(
      d,
      [
        [side * 0.34 - 0.17, 1.24],
        [side * 0.34 + 0.17, 1.24],
        [side * 0.34 + 0.17, 1.48],
        [side * 0.34 - 0.17, 1.48],
      ],
      deck,
      tread,
      welt,
    );
  for (const side of [-1, 1])
    crewSeat(d, 'bench', {
      at: [side * 0.34, 0.72, 0.87],
      places: 1,
      width: 0.42,
      floor: 0.13,
      back: 0.58,
      headrest: false,
      palette: { cushion, trim: welt, shell, strap: belt },
    });
  crewSeat(d, 'bench', {
    at: [0, 0.72, -0.5],
    places: 3,
    width: 0.385,
    floor: 0.235,
    back: 0.56,
    headrest: false,
    palette: { cushion, trim: welt, shell, strap: belt },
  });
  d.finish();

  // The instrument panel, laid out from the PT-HUR photograph: `at` takes its positions in the
  // half-metre board's own units, 1 across being 0.5 m.
  d = detailKit(cabin, '206-instrument-panel');
  const z = 1.73,
    at = (x, y, dz = -0.004) => [0.0375 + x / 2, 0.52 + y / 2, z + dz],
    board = [
      [0.255, 0.9],
      [0.281, 0.904],
      [0.2875, 0.93],
      [0.2875, 1.235],
      [0.281, 1.27],
      [0.262, 1.293],
      [0.23, 1.304],
      [0, 1.308],
      [-0.218, 1.304],
      [-0.25, 1.293],
      [-0.27, 1.27],
      [-0.277, 1.235],
      [-0.277, 0.93],
      [-0.27, 0.904],
      [-0.245, 0.9],
    ];
  // The hood is a deep shell over the top and all down the copilot's side; on the pilot's side
  // it ends in a rounded corner two thirds of the way down.
  instrumentCase(d, {
    outline: board,
    z,
    deep: 0.16,
    thickness: 0.016,
    face: panel,
    hood: m.trim,
    over: (x, y) =>
      x > 0 ? 0.03 + 0.065 * smoothstep(0.92, 1.0, y) : 0.004 + 0.091 * smoothstep(1.0, 1.09, y),
  });
  // The black strip under the hood with the annunciators.
  sheet(
    d,
    [[0.2865, 1.236], ...board.slice(3, 12).map(([x, y]) => [x * 0.996, y]), [-0.276, 1.236]].map(
      ([x, y]) => [x, y, z - 0.001],
    ),
    m.trim,
    [0, 0, -1],
  );
  switchPanel(cabin, '206-annunciators', {
    at: [-0.018, 1.268, z - 0.004],
    size: [0.375, 0.038],
    rows: [
      [
        '!ENG OUT',
        '!ROTOR LOW',
        'TRANS PRESS',
        'TRANS TEMP',
        'BATT TEMP',
        '!BATT HOT',
        'GEN FAIL',
        'FUEL FILTER',
        'FUEL LOW',
      ],
      [
        'TRANS CHIP',
        'ENG CHIP',
        'T/R CHIP',
        'FUEL PUMP',
        'BAGG DOOR',
        'LITTER DOOR',
        'SC FAIL',
        'ENG ICE',
        'SPARE',
      ],
    ].map((row) => row.map((text) => `A ${text}`)),
    colour: '#1b2022',
    screws: false,
    depth: 0.003,
    detail: 0.65,
  });
  const ins = instrumentGeometry(cabin, '206'),
    signals = heliSignals('206', ins.derived),
    dials = heliDials(ins, signals);
  placard(cabin, '206-radio-call', [0.213, 1.268, z - 0.0025], 0.066, 0.031, {
    face: '#111516',
    ink: '#e6e6dc',
    lines: [
      ['OPERATION', 4.6, -7],
      ['DAY / NIGHT VFR', 6, 5.5],
    ],
  });
  dials.oil('engine-oil', at(0.18, 1.32), 0.032);
  dials.torque('torque', at(0.027, 1.32), 0.032);
  dials.airspeed('airspeed', at(-0.151, 1.303), 0.0405);
  ins.attitude('attitude', at(-0.341, 1.303), 0.0405);
  ins.altimeter('altimeter', at(-0.512, 1.303, -0.004), 0.0385, signals.feet);
  dials.oil('transmission-oil', at(0.18, 1.178), 0.032, {
    caption: 'XMSN OIL',
    pressure: 5.5,
    temperature: 7,
  });
  dials.temperature('turbine-temperature', at(0.027, 1.178), 0.032);
  dials.dualTach('tachometer', at(-0.166, 1.121), 0.0405);
  ins.directional('heading', at(-0.359, 1.121), 0.0405, signals.trueHeading);
  dials.climb('climb', at(-0.518, 1.151), 0.029);
  const sources = fuelSignals('206', ins.derived, { fuelGallons: 1 / JET_FUEL_KG });
  dials.quantity('fuel-quantity', at(0.17, 1.03), 0.034, '206.fuelGallons', {
    caption: 'FUEL GAL',
    max: 100,
    step: 20,
    green: [10, 91],
    limit: 0,
  });
  dials.gasProducer('gas-producer', at(0.02, 1.036), 0.032);
  ins.navigation('vor', at(-0.18, 0.937), 0.0395, 'VOR');
  ins.navigation('adf', at(-0.37, 0.943), 0.0395, 'ADF');
  ins.turnAndSlip('turn', at(-0.518, 1.026), 0.027, {
    turn: signals.rightYawRate,
    slip: 'sideslip',
    coordinator: false,
  });
  dials.steady('fuel-pressure', at(0.16, 0.882), 0.0325, {
    caption: 'FUEL PSI',
    max: 30,
    step: 10,
    reading: 14,
    green: [4, 25],
    limit: 25,
  });
  // The digital clock in its round case.
  d.add(
    place(new T.CylinderGeometry(0.0265, 0.0285, 0.007, 24), at(0.004, 0.888, -0.0035), [
      -Math.PI / 2,
      0,
      0,
    ]),
    m.trim,
  );
  glassScreen(cabin, '206-chronometer', {
    at: at(0.004, 0.9, -0.0085),
    size: [0.034, 0.013],
    page: 'text',
    style: 'mono',
    lines: ['10:24'],
    bezel: {
      width: 0.002,
      depth: 0.002,
      buttons: [
        [-0.009, -0.0155, 0.006, 0.005],
        [0.009, -0.0155, 0.006, 0.005],
      ],
      keyColour: '#3c6f9a',
    },
  });
  // Down the copilot's edge: locator beacon, caution test, the tail rotor and weight placards.
  switchPanel(cabin, '206-elt', {
    at: [0.255, 1.186, z - 0.003],
    size: [0.038, 0.07],
    rows: [['P ELT'], ['G ARM'], ['P 121.5']],
    weights: [0.5, 1.4, 0.4],
    colour: '#1b2022',
    screws: false,
    depth: 0.003,
  });
  switchPanel(cabin, '206-hydraulics', {
    at: [0.206, 1.17, z - 0.003],
    size: [0.044, 0.1],
    rows: [['T HYD SYS'], ['T GOV'], ['B TOT TEST']],
    colour: '#7c8583',
    ink: '#14191a',
    screws: false,
    depth: 0.003,
  });
  placard(cabin, '206-tail-rotor-placard', [0.2275, 1.066, z - 0.0015], 0.1, 0.07, {
    lines: [
      ['DANGER', 9, -26, '#a92a20'],
      ['TAIL ROTOR', 4.6, -15],
    ],
    // The boom and the disc to keep clear of.
    art: `<g fill="none" stroke="#1b1f20" stroke-width="1.3"><ellipse cx="-22" cy="13" rx="17" ry="11"/><path d="M-8 9L26 1M-8 17L26 5"/></g><circle cx="33" cy="4" r="10" fill="none" stroke="#a92a20" stroke-width="3"/>`,
  });
  placard(cabin, '206-limits-placard', [0.2055, 0.964, z - 0.0015], 0.112, 0.044, {
    face: '#9c332a',
    ink: '#efece2',
    lines: [
      ['THIS HELICOPTER MUST BE OPERATED', 3.6, -13],
      ['IN COMPLIANCE WITH THE OPERATING', 3.6, -4.5],
      ['LIMITATIONS IN THE FLIGHT MANUAL', 3.6, 4],
      ['MINIMUM PILOT WEIGHT 170 LB', 3.6, 13],
    ],
  });
  placard(cabin, '206-fuel-valve-plate', [0.0375 - 0.545 / 2, 0.955, z - 0.0008], 0.052, 0.062, {
    face: '#a9afac',
    lines: [],
  });
  d.finish();

  // The T's stem: a console from the foot of the panel to the floor with the radios on its slope.
  d = detailKit(cabin, '206-console');
  const top = [1.7, 0.895],
    foot = [1.43, 0.535],
    lean = Math.atan2(top[0] - foot[0], top[1] - foot[1]);
  consoleBlock(d, {
    profile: [foot, top, [1.86, 0.9], [1.93, 0.7], [1.93, 0.47], [1.415, 0.47]],
    x: 0.018,
    width: 0.196,
    bevel: 0.01,
    material: m.trim,
  });
  const stack = group(cabin, '206-radio-console', [0.018, top[1], top[0]]);
  stack.rotation.x = lean;
  avionicsStack(
    stack,
    '206-radio',
    [
      ['audio', {}],
      ['gns430', {}],
      ['navcom', { lines: ['118.30 121.90  110.50 113.90'] }],
      ['adf', {}],
      ['transponder', {}],
    ],
    { at: [0, -0.018, -0.004], rotation: [0, 0, 0], gap: 0.003, colour: '#1c2022' },
  );
  switchPanel(stack, '206-console-switches', {
    at: [0, -0.345, -0.004],
    size: [0.159, 0.1],
    rows: [
      ['T PITOT HT', 'T ANTI ICE', 'T DEFOG', 'T CAUT DIM'],
      ['C ADF', 'C NAV', 'C COM', 'C XPDR'],
    ],
    detail: 0.5,
  });
  d.finish();

  for (const side of [-1, 1]) {
    const x = side * 0.34;
    // Bent cream-painted cyclic tube out of a floor gaiter, the black Bell grip on top (AB-206B
    // PS-67 cockpit photo).
    crewControl(cabin, bindings, 'cyclic', `206-cyclic-${side}`, [x, 0.44, 1.39], (kit) =>
      bellCyclic(kit, {
        path: [
          [0, 0, 0],
          [0, 0.2, 0.005],
          [0, 0.33, -0.07],
          [0, 0.44, -0.165],
          [0, 0.52, -0.182],
        ],
        floor: 0.045,
        tubeMaterial: parts.white,
        palette: parts,
      }),
    );
    // Collective out of the seat structure at the pilot's left, black twist grip and switch box.
    crewControl(
      cabin,
      bindings,
      'collective',
      `206-collective-${side}`,
      [x + 0.24, 0.63, 0.78],
      (kit) =>
        bellCollective(kit, { end: [0, 0.12, 0.44], tubeMaterial: parts.white, palette: parts }),
    );
    footPedals(cabin, bindings, (k) => `206-pedal-${side}-${k}`, [x, 0.68, 1.84], 0.105, {
      tubular: { drop: 0.14, steel: m.metal, rubber: parts.tread },
    });
  }
  // What the pedals stand in: a low housing across each toe board.
  d = detailKit(cabin, '206-pedal-housings');
  for (const side of [-1, 1])
    d.add(
      place(roundedBox([0.32, 0.055, 0.13], 0.012, 1, 2), [side * 0.34, toe(1.84) + 0.024, 1.85]),
      m.trim,
    );
  d.finish();

  // Door fittings stay below the eye line, clear of the glass.
  d = detailKit(cabin, 'cockpit-side-trim');
  for (const side of [-1, 1]) {
    doorCard(d, {
      side,
      wall: side206,
      inset: 0.03,
      corners: [
        [1.6, 0.6],
        [1.52, 0.8],
        [1.0, 0.79],
        [1.0, 0.56],
      ],
      material: welt,
    });
    doorFittings(d, {
      side,
      wall: side206,
      inset: 0.03,
      pull: [
        [1.2, 0.845],
        [1.02, 0.845],
      ],
      latch: [1.34, 0.86, -0.1],
      pocket: [1.48, 1.12, 0.6, 0.77],
      metal: m.metal,
      dark: m.trim,
      material: welt,
    });
  }
  d.finish();

  // Overhead console between the crew, aft against the control column: breakers and switches.
  d = detailKit(cabin, '206-overhead');
  overheadPanel(cabin, d, '206-overhead-panel', {
    at: [0, 1.638, 0.86],
    size: [0.2, 0.42],
    drop: 0.045,
    box: m.trim,
    title: 'ELECTRICAL',
    rows: [
      ['C START', 'C IGN', 'C FUEL', 'C GEN', 'C XMSN', 'C TRQ'],
      ['C LTS', 'C ANTI', 'C NAV', 'C COM', 'C ICS', 'C XPDR'],
      ['C TEMP', 'C HYD', 'C CAUT', 'C DEFOG', 'C AUX', 'C HOIST'],
      ['T BATT', 'T GEN', 'T AVION', 'T INV'],
      ['T POS LT', 'T A-COLL', 'k INSTR', 'T FUEL PUMP'],
    ],
    weights: [1, 1, 1, 1.25, 1.25],
    detail: 0.34,
  });
  d.finish();
  whiskyCompass(cabin, '206', ins, {
    at: [-0.03, 1.5, 1.86],
    size: 0.027,
    mount: [0, 1.575, 1.86],
    source: signals.trueHeading,
  });
  // The fuel valve switch, guarded under its red cover, on its plate at the instrument panel's
  // lower right corner in front of the pilot (PT-HUR panel photograph; the TH-57C and AB-206
  // photographs agree): the engine runs only with it open.
  const stations = [
    {
      action: 'engine',
      style: 'guarded',
      at: [0.0375 - 0.545 / 2, 0.964, z - 0.004],
      label: 'FUEL VALVE',
      labelAt: [0, -0.024, -0.001],
      labelHeight: 0.0055,
    },
  ];
  return {
    nodes: ['cockpit'],
    bindings: [...ins.bindings, ...bindings],
    derived: ins.derived,
    sources,
    stations,
  };
}
