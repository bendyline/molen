import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  cut: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.89 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.97 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', metalness: 0.38, roughness: 0.78 },
};

const ash = [0.436, 0.405, 0.349],
  ochre = [0.74, 0.644, 0.478],
  ivory = [0.796, 0.703, 0.547];
const cut = [0.632, 0.577, 0.471],
  wood = [0.264, 0.183, 0.113],
  grain = [0.382, 0.273, 0.171];
const shadow = [0.11, 0.072, 0.044],
  green = [0.309, 0.327, 0.133],
  gold = [0.819, 0.68, 0.295],
  metal = [0.58, 0.423, 0.222];
const wallTop = 9.75,
  base = 0.145;
const [nw, sw, se, ne] = site.bodyOutline;
const west = wallFace(nw, sw),
  east = wallFace(se, ne);
const north = wallFace(ne, nw),
  south = wallFace(sw, se);
const shade = (c, s) => c.map((v) => v * s);
const noise = (i) => ((i * 63 + (i % 7) * 41 + 11) % 113) / 112;

function surface(out, f, tag, x0, x1, y0, y1, d, color) {
  const p = (x, y) => f.P(x, y, d);
  quad4(out, tag, p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1), color);
}

function opening(door, detail) {
  const { center, y, width, spring, rise } = door;
  const a = center - width / 2,
    b = center + width / 2;
  if (rise === 0)
    return [
      [a, y],
      [b, y],
      [b, spring],
      [a, spring],
    ];
  const n = [3, 8, 13, 20][detail];
  return [
    [a, y],
    [b, y],
    ...Array.from({ length: n + 1 }, (_, i) => [
      center + (Math.cos((Math.PI * i) / n) * width) / 2,
      spring + Math.sin((Math.PI * i) / n) * rise,
    ]),
  ];
}

function wallPart(out, f, tag, from, to, bottom, top, doors, color, detail) {
  let prev = from;
  for (const door of doors) {
    const ring = opening(door, detail);
    const [x0, x1] = [door.center - door.width / 2, door.center + door.width / 2];
    surface(out, f, tag, prev, x0, bottom, top, 0, color);
    if (door.y > bottom) surface(out, f, tag, x0, x1, bottom, door.y, 0, color);
    const arch = ring.slice(2);
    for (let i = 1; i < arch.length; i++) {
      const [a, ya] = arch[i],
        [b, yb] = arch[i - 1];
      quad4(out, tag, f.P(a, ya), f.P(b, yb), f.P(b, top), f.P(a, top), color);
    }
    const depth = door.depth ?? 0.27;
    if (depth > 0) {
      for (const [i, [a, ya]] of ring.entries()) {
        const [b, yb] = ring[(i + 1) % ring.length];
        quad4(
          out,
          'cut',
          f.P(a, ya),
          f.P(b, yb),
          f.P(b, yb, -depth),
          f.P(a, ya, -depth),
          shade(cut, 0.91),
        );
      }
    }
    if (!door.open) {
      const mid = [door.center, (door.y + door.spring) * 0.5];
      for (const [i, p] of ring.entries()) {
        const q = ring[(i + 1) % ring.length];
        tri(
          out,
          'timber',
          f.P(...mid, -depth - 0.012),
          f.P(...p, -depth - 0.012),
          f.P(...q, -depth - 0.012),
          shadow,
        );
      }
    }
    prev = x1;
  }
  surface(out, f, tag, prev, to, bottom, top, 0, color);
}

function clippedLine(p0, p1, poly) {
  let lo = 0,
    hi = 1;
  for (const [i, [a, b]] of poly.entries()) {
    const [c, d] = poly[(i + 1) % poly.length];
    const side = ([x, y]) => (c - a) * (y - b) - (d - b) * (x - a);
    const u = side(p0),
      v = side(p1);
    if (u < 0 && v < 0) return;
    if (u < 0) lo = Math.max(lo, u / (u - v));
    else if (v < 0) hi = Math.min(hi, u / (u - v));
  }
  if (hi - lo < 0.005) return;
  return [lo, hi].map((t) => p0.map((n, i) => n + t * (p1[i] - n)));
}

function lattice(out, f, door, detail) {
  const { center: x, y, width, spring, rise, depth = 0.27 } = door;
  const a = x - width * 0.5,
    b = x + width * 0.5;
  const ring = opening(door, detail);
  const at = (u, h) => f.P(u, h, -depth + 0.05);
  const h = spring - y + rise;
  if (detail === 0) {
    for (let i = 1; i < door.bays; i++) {
      const u = a + (width * i) / door.bays;
      surface(out, f, 'timber', u - 0.07, u + 0.07, y, spring, -depth + 0.06, grain);
    }
    surface(out, f, 'timber', a, b, y + h * 0.4, y + h * 0.4 + 0.072, -depth + 0.065, grain);
    return;
  }
  if (detail > 0) {
    const pitch = [0, 0.48, 0.29, 0.206][detail];
    for (const slope of [-1, 1]) {
      for (let k = -Math.ceil(h / pitch); k <= Math.ceil((width + h) / pitch); k++) {
        const u = a + k * pitch;
        const segment = clippedLine([u, y], [u + h * slope, y + h], ring);
        if (!segment) continue;
        const [[ai, ay], [bi, by]] = segment;
        const w = 0.025 + (detail < 2 ? 0.014 : 0);
        quad4(
          out,
          'timber',
          at(ai - w, ay),
          at(ai + w, ay),
          at(bi + w, by),
          at(bi - w, by),
          shade(grain, 0.91 + 0.15 * noise(k + 63)),
        );
      }
    }
  }
  for (let i = 1; i < door.bays; i++) {
    const u = a + (width * i) / door.bays;
    const top = spring + rise * Math.sqrt(1 - (((u - x) * 2) / width) ** 2);
    fbox(out, 'timber', f, u - 0.054, u + 0.054, y, top, -depth + 0.025, -depth + 0.104, grain);
  }
  for (const t of [0.38, 0.75]) {
    const atY = y + t * (spring - y + rise * 0.32);
    fbox(out, 'timber', f, a, b, atY - 0.052, atY + 0.052, -depth + 0.023, -depth + 0.114, grain);
  }
}

function strip(out, f, a, b, y, d, tint = ivory) {
  fbox(out, 'cut', f, a, b, y, y + 0.114, -0.18, d, tint);
}

function merlon(out, f, center, width, foot, top, detail, color, depth = 0.48) {
  if (detail === 0) {
    const left = center - width * 0.5,
      right = center + width * 0.5;
    const points = [
      [left, foot],
      [right, foot],
      [right, top - 0.2],
      [center, top],
      [left, top - 0.2],
    ];
    const outer = points.map(([x, y]) => f.P(x, y, 0.018));
    out.addConvexPolygon(
      'plaster',
      'palette:#ffffff',
      outer,
      [f.normal[0], 0, f.normal[1]],
      () => [0, 0],
      color,
    );
    const inner = points.map(([x, y]) => f.P(x, y, -depth));
    quad4(out, 'cut', inner[1], inner[2], outer[2], outer[1], color);
    quad4(out, 'cut', inner[2], inner[3], outer[3], outer[2], color);
    quad4(out, 'cut', inner[3], inner[4], outer[4], outer[3], color);
    quad4(out, 'cut', inner[4], inner[0], outer[0], outer[4], color);
    return;
  }
  const y = top - width * 0.38;
  const ring = opening(
    { center, width, y: foot, spring: y, rise: top - y },
    detail - 1 < 0 ? 0 : detail - 1,
  );
  const c = [center, foot + (top - foot) * 0.45];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    tri(out, 'plaster', f.P(...c, 0.018), f.P(...a, 0.018), f.P(...b, 0.018), color);
    if (detail > 0)
      tri(out, 'plaster', f.P(...c, -depth), f.P(...b, -depth), f.P(...a, -depth), color);
    quad4(
      out,
      'cut',
      f.P(...a, -depth),
      f.P(...b, -depth),
      f.P(...b, 0.018),
      f.P(...a, 0.018),
      ivory,
    );
  }
}

function bellArch(out, detail) {
  const f = west,
    x = f.length * 0.5;
  const door = {
    center: x,
    width: 2.18,
    y: wallTop + 0.04,
    spring: wallTop + 1.09,
    rise: 1.17,
    depth: 0.62,
    open: true,
  };
  const top = wallTop + 2.53;
  wallPart(out, f, 'plaster', x - 1.77, x + 1.77, wallTop - 0.015, top, [door], ochre, detail);
  const back = { P: (u, y, depth = 0) => f.P(2 * x - u, y, -0.62 - depth) };
  wallPart(
    out,
    back,
    'plaster',
    x - 1.77,
    x + 1.77,
    wallTop - 0.015,
    top,
    [{ ...door, depth: 0 }],
    ochre,
    detail,
  );
  fbox(out, 'cut', f, x - 1.77, x - 1.64, wallTop, top, -0.62, 0.03, cut);
  fbox(out, 'cut', f, x + 1.64, x + 1.77, wallTop, top, -0.62, 0.03, cut);
  const crown = [
    [-1.79, 0.09],
    [-1.27, 0.11],
    [-0.7, 0.28],
    [0, 0.36],
    [0.7, 0.28],
    [1.27, 0.11],
    [1.79, 0.09],
  ];
  for (let i = 1; i < crown.length; i++) {
    const [a, h0] = crown[i - 1],
      [b, h1] = crown[i];
    const p = (u, h, d) => f.P(x + u, top + h, d);
    for (const d of [-0.65, 0.04]) {
      const points = [p(a, 0, d), p(b, 0, d), p(b, h1, d), p(a, h0, d)];
      quad4(out, 'cut', ...(d > 0 ? points : points.reverse()), ivory);
    }
    quad4(out, 'cut', p(a, h0, 0.04), p(b, h1, 0.04), p(b, h1, -0.65), p(a, h0, -0.65), ivory);
  }
  const basketBase = top + 0.34;
  const p = (a, y, z = -0.31) => f.P(x + a, y, z);
  if (detail > 0) {
    tube(out, 'bronze', p(0, wallTop + 2.22), p(0, wallTop + 1.69), 0.042, metal, 6);
    tube(
      out,
      'bronze',
      p(-0.4, wallTop + 1.62),
      p(0.4, wallTop + 1.62),
      0.15,
      shade(metal, 0.8),
      7,
    );
  }
  const basketTop = basketBase + 0.65;
  const rods = [4, 9, 12, 16][detail];
  for (let i = 0; i < rods; i++) {
    const theta = (2 * Math.PI * i) / rods;
    const inFrame = (rx, y, rz) => p(rx * Math.cos(theta), y, -0.31 + rz * Math.sin(theta));
    tube(
      out,
      'bronze',
      inFrame(0.35, basketBase + 0.015, 0.35),
      inFrame(0.56, basketTop, 0.52),
      detail === 0 ? 0.048 : 0.035,
      metal,
      detail === 0 ? 4 : 6,
    );
  }
  tube(out, 'bronze', p(0, basketTop - 0.06), p(0, basketTop + 0.76), 0.053, metal, 6);
  tube(out, 'bronze', p(-0.52, basketTop + 0.41), p(0.52, basketTop + 0.41), 0.055, metal, 6);
  if (detail >= 2)
    for (const sign of [-1, 1]) {
      for (const y of [-1, 1])
        tube(
          out,
          'bronze',
          p(0.11 * sign, basketTop + 0.412 + y * 0.11),
          p(0.44 * sign, basketTop + 0.412 + y * 0.36),
          0.035,
          metal,
          6,
        );
      tube(
        out,
        'bronze',
        p(0.51 * sign, basketTop + 0.32),
        p(0.51 * sign, basketTop + 0.5),
        0.03,
        metal,
        7,
      );
    }
}

function front(out, detail) {
  const f = west,
    L = f.length;
  const arches = [
    { center: L * 0.204, width: 3.14 },
    { center: L * 0.5, width: 2.56 },
    { center: L * 0.792, width: 3.12 },
  ].map((a, i) => ({
    ...a,
    y: 1.305,
    spring: 5.12,
    rise: i === 1 ? 1.24 : 1.54,
    depth: 0.31,
    bays: i === 1 ? 2 : 3,
  }));
  wallPart(out, f, 'plaster', 0, L, base, wallTop, arches, ochre, detail);
  for (const a of arches) lattice(out, f, a, detail);
  strip(out, f, -0.09, L + 0.09, 9.53, 0.15);
  strip(out, f, -0.13, L + 0.13, 9.7, 0.21);
  strip(out, f, 1.42, L - 1.42, 7.96, 0.047, shade(ochre, 0.87));
  if (detail >= 1) {
    strip(out, f, 1.42, L - 1.42, 9.02, 0.06, shade(ochre, 0.78));
    fbox(out, 'cut', f, 1.43, 1.5, 8.0, 9.04, 0, 0.065, shade(ochre, 0.82));
    fbox(out, 'cut', f, L - 1.51, L - 1.44, 8.0, 9.04, 0, 0.065, shade(ochre, 0.82));
    for (const a of arches) {
      fbox(out, 'plaster', f, a.center - 0.6, a.center + 0.6, 0.38, 1.07, 0.006, 0.016, green);
      fbox(out, 'plaster', f, a.center - 0.087, a.center + 0.087, 0.48, 0.98, 0.017, 0.028, gold);
      fbox(out, 'plaster', f, a.center - 0.35, a.center + 0.35, 0.644, 0.811, 0.018, 0.028, gold);
    }
  }
  for (const t of [0.077, 0.147, 0.218, 0.289, 0.713, 0.784, 0.855, 0.924])
    merlon(out, f, t * L, 0.73, wallTop, 10.74, detail, ochre);
  for (const a of [0.05, L - 0.73])
    fbox(out, 'cut', f, a, a + 0.68, wallTop, 10.8, -0.63, 0.034, ivory);
  bellArch(out, detail);
}

function side(out, f, isNorth, detail) {
  const L = f.length;
  const edge = isNorth ? L - 4.0 : 4.0;
  const start = isNorth ? 0 : edge,
    end = isNorth ? edge : L;
  const x = (ratio) => (isNorth ? ratio * end : edge + (L - edge) * ratio);
  const arches = [
    { center: x(0.14), width: 0.57, y: 2.12, spring: 3.48, rise: 0.27, depth: 0.36, bays: 1 },
    { center: x(0.34), width: 1.29, y: base, spring: 1.98, rise: 0.54, depth: 0.42, bays: 1 },
    { center: x(0.59), width: 1.38, y: base, spring: 2.05, rise: 0.6, depth: 0.44, bays: 1 },
    { center: x(0.79), width: 0.72, y: 2.94, spring: 4.18, rise: 0.36, depth: 0.34, bays: 2 },
  ];
  wallPart(
    out,
    f,
    'stone',
    start,
    end,
    base,
    wallTop,
    detail === 0 ? arches.filter((_, i) => i === 2) : arches,
    ash,
    detail,
  );
  if (detail >= 1)
    for (const a of arches.filter((a) => detail === 3 || a.y > base)) lattice(out, f, a, detail);
  const portal = {
    center: isNorth ? L - 2.12 : 2.08,
    width: 1.46,
    y: base,
    spring: 7.46,
    rise: 0,
    depth: 0.29,
    bays: 1,
  };
  wallPart(
    out,
    f,
    'plaster',
    isNorth ? edge : 0,
    isNorth ? L : edge,
    base,
    wallTop,
    [portal],
    ochre,
    detail,
  );
  lattice(out, f, portal, detail);
  strip(out, f, portal.center - 1.08, portal.center + 1.04, 7.62, 0.28, shade(ochre, 0.87));
  strip(out, f, 0, L, wallTop - 0.08, 0.09, shade(ivory, 0.92));
  const n = [8, 16, 25, 28][detail];
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * L) / n;
    merlon(
      out,
      f,
      x,
      Math.min(1.16, (L / n) * 0.65),
      wallTop,
      wallTop + 0.78 + noise(i) * 0.22,
      detail,
      shade(ochre, 0.93 + noise(i + 26) * 0.073),
    );
  }
}

function found(out, f, depth = 1, level = 0) {
  const stepDepth = depth / 2;
  fbox(out, 'cut', f, -0.14, f.length + 0.14, -1.49, -0.115, -0.36, depth, shade(cut, 0.84));
  fbox(out, 'cut', f, -0.063, f.length + 0.064, -0.76, base, -0.38, stepDepth, cut);
  if (level >= 2)
    for (let i = 1; i < Math.floor(f.length / 1.63); i++) {
      const x = i * 1.63;
      surface(out, f, 'cut', x - 0.012, x + 0.014, -0.22, -0.115, depth + 0.003, shade(cut, 0.63));
    }
}

function build(out, detail) {
  extrude(out, 'stone', site.bodyOutline, -1.48, base, shade(ash, 0.96), { top: false });
  extrude(out, 'stone', site.annexOutline, -1.37, 4.2, shade(ash, 1.12), { top: false });
  for (const [outline, y] of [
    [site.bodyOutline, wallTop - 0.42],
    [site.annexOutline, 4.2],
  ]) {
    quad4(out, 'roof', ...outwardRing(outline).map(([x, z]) => [x, y, z]), cut);
  }
  front(out, detail);
  side(out, north, true, detail);
  side(out, south, false, detail);
  const eastWindow = {
    center: east.length * 0.55,
    width: 0.87,
    y: 3.01,
    spring: 4.46,
    rise: 0.4,
    depth: 0.38,
    bays: 1,
  };
  wallPart(out, east, 'stone', 0, east.length, base, wallTop, [eastWindow], ash, detail);
  for (let i = 0; i < [5, 10, 13, 15][detail]; i++) {
    const n = [5, 10, 13, 15][detail];
    merlon(out, east, ((i + 0.5) * east.length) / n, 0.79, wallTop, 10.59, detail, ochre);
  }
  found(out, west, 1.37, detail);
  found(out, north, 0.59, detail);
  found(out, south, 0.46, detail);
  found(out, east, 0.39, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
