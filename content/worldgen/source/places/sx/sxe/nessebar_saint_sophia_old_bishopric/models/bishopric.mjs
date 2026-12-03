import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };

export const surfaces = {
  core: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.93 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  shell: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
};

const { across, east } = plan.axis;
const point = (u, v) => [u * across[0] + v * east[0], u * across[1] + v * east[1]];
const pp = (u, y, v) => {
  const [x, z] = point(u, v);
  return [x, y, z];
};
const palette = {
  limestone: 'c9bda3',
  warm: 'd6c9b1',
  shadow: 'a99778',
  rim: 'd1c6ab',
  floor: '8e8978',
  mortar: '8f7662',
  red: '994f39',
  brickTop: 'ab694e',
  dome: 'bc8d70',
  fresh: 'b5a99d',
};
for (const key of Object.keys(palette)) palette[key] = rgb(palette[key]);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const floorY = 0.91,
  apseV = 8.82,
  radius = 3.52,
  apseRise = 3.0,
  spring = 4.92;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const box = (out, u0, u1, y0, y1, v0, v1, tone = palette.limestone, slot = 'core') => {
  fbox(out, slot, facade(point(0, 0), across), u0, u1, y0, y1, v0, v1, tone);
};

function prism(out, slot, F, a, b, c, d, thickness, color) {
  const p = ([u, y], depth) => F.P(u, y, depth);
  const h = thickness / 2;
  quad4(out, slot, p(a, h), p(b, h), p(c, h), p(d, h), color);
  quad4(out, slot, p(b, -h), p(a, -h), p(d, -h), p(c, -h), color);
  quad4(out, slot, p(a, -h), p(b, -h), p(b, h), p(a, h), color);
  quad4(out, slot, p(d, h), p(c, h), p(c, -h), p(d, -h), color);
  quad4(out, slot, p(b, h), p(b, -h), p(c, -h), p(c, h), color);
  quad4(out, slot, p(a, -h), p(a, h), p(d, h), p(d, -h), color);
}

function archCurve(opening, lod, extra = 0) {
  const { x, r, y, rise } = opening;
  const count = [3, 5, 12, 18][lod];
  return range(count + 1, (i) => {
    const a = (Math.PI * i) / count;
    return [x - Math.cos(a) * (r + extra), y + Math.sin(a) * (rise + extra)];
  });
}

function arch(out, F, opening, thickness, lod, trim = 0.225) {
  const inner = archCurve(opening, lod),
    outer = archCurve(opening, lod, trim);
  if (lod === 0) return outer;
  const count = inner.length - 1;
  const { x, r, y, rise } = opening;
  const position = (a, offset = 0) => [
    x - Math.cos(a) * (r + offset),
    y + Math.sin(a) * (rise + offset),
  ];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * i) / count,
      b = (Math.PI * (i + 1)) / count;
    const rim =
      lod >= 2
        ? [
            position(a + 0.021 * (b - a)),
            position(b - 0.021 * (b - a)),
            position(b - 0.021 * (b - a), trim),
            position(a + 0.021 * (b - a), trim),
          ]
        : [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    const tone = mix(palette.red, palette.brickTop, ((i * 13) % 17) * 0.047);
    for (const side of [-1, 1]) {
      const face = rim.map(([u, v]) => F.P(u, v, side * (thickness / 2 + 0.026)));
      quad4(out, 'brick', ...(side > 0 ? face : face.reverse()), tone);
    }
  }
  return outer;
}

function pierCourses(out, F, x0, x1, y0, top, thickness, lod) {
  if (lod === 0) return;
  for (const [j, h] of (lod === 1 ? [1.56, 4.1] : [0.56, 1.56, 3.52, 5.6, 7.02]).entries()) {
    const y = y0 + h;
    if (y + 0.16 >= top) continue;
    for (let row = 0; row < (lod === 1 ? 1 : lod === 3 ? 3 : 2); row++) {
      const low = y + row * 0.074;
      fbox(
        out,
        'brick',
        F,
        x0 + 0.016,
        x1 - 0.019,
        low,
        low + 0.051,
        -thickness / 2 - 0.018,
        thickness / 2 + 0.018,
        j % 2 === 0 ? palette.red : palette.brickTop,
      );
    }
  }
  if (lod < 2) return;
  const step = lod === 2 ? 0.54 : 0.33;
  for (let i = 0; i < Math.floor((top - y0 - 0.28) / step); i++) {
    const y = y0 + i * step + 0.11;
    const t = ((i * 19 + Math.round(Math.abs(x0) * 13)) % 47) / 47;
    const a = x0 + 0.034 + t * 0.07,
      b = x1 - (0.04 + t * 0.048);
    if (b - a < 0.13) continue;
    const mids = lod === 3 && b - a > 0.65 ? [a, a + (b - a) * (0.38 + t * 0.2), b] : [a, b];
    for (let k = 0; k < mids.length - 1; k++)
      for (const side of [-1, 1]) {
        const u0 = mids[k] + 0.012,
          u1 = mids[k + 1] - 0.018,
          v = side * (thickness * 0.5 + 0.024 + t * 0.03);
        const p = [
          F.P(u0, y, v),
          F.P(u1, y, v),
          F.P(u1, y + step * 0.73, v),
          F.P(u0, y + step * 0.71, v),
        ];
        quad4(
          out,
          'core',
          ...(side > 0 ? p : p.reverse()),
          mix(palette.shadow, palette.warm, 0.48 + t * 0.37),
        );
      }
  }
}

function wallExtrusion(out, F, contour, holes, depth, lod) {
  const h = depth / 2;
  const cap = withFootprintCaps({
    addTriangle(slot, ref, points, n, uv, color) {
      const p = points.map(([u, , v]) => F.P(u, v, h));
      const q = points.map(([u, , v]) => F.P(u, v, -h));
      tri(out, slot, p[0], p[2], p[1], color);
      tri(out, slot, q[0], q[1], q[2], color);
    },
  });
  if (
    !cap.addCap(
      'core',
      'palette:#ffffff',
      contour,
      holes,
      () => 0,
      [0, 1, 0],
      (v) => v,
      palette.limestone,
    )
  )
    throw new Error('Could not triangulate the roofless arcade');
  for (const outline of [contour, ...holes])
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        b = outline[(i + 1) % outline.length];
      if (lod === 0 && !(outline === contour && a[0] > b[0])) continue;
      quad4(out, 'core', F.P(...a, -h), F.P(...b, -h), F.P(...b, h), F.P(...a, h), palette.shadow);
    }
}

function wallWithOpenings(
  out,
  F,
  extent,
  base,
  crest,
  depth,
  openings,
  lod,
  { courses = true, archLip = 0.225 } = {},
) {
  const contour = [[extent[0], base]],
    holes = [];
  let pos = extent[0];
  for (const entry of openings) {
    const { x, r, sill = base } = entry;
    const cut = [[x - r, sill], ...archCurve(entry, lod), [x + r, sill]];
    if (sill - base < 0.015) contour.push(...cut);
    else holes.push(cut);
    arch(out, F, entry, depth, lod, archLip);
    const left = x - r - archLip;
    if (courses && left > pos + 0.18)
      pierCourses(out, F, pos, left, base, Math.min(crest(pos), crest(left)), depth, lod);
    pos = x + r + archLip;
  }
  const [a, b] = extent;
  if (courses && b > pos + 0.18)
    pierCourses(out, F, pos, b, base, Math.min(crest(pos), crest(b)), depth, lod);
  const segments = lod === 0 ? 2 : Math.max(3, Math.ceil((b - a) / (lod === 1 ? 2.7 : 1.31)));
  contour.push(
    [b, base],
    ...range(segments + 1, (i) => {
      const u = b + ((a - b) * i) / segments;
      return [u, crest(u)];
    }),
  );
  wallExtrusion(out, F, contour, holes, depth, lod);
}

function naveArcades(out, lod) {
  const bays = [-7.94, -4.46, -0.98, 2.53, 5.88];
  for (const sign of [-1, 1]) {
    const F = facade(point(sign * 4.05, 0), east);
    const base = sign === -1 ? floorY - 0.1 : floorY;
    const spine = sign === -1 ? 5.18 : 5.15;
    const bottom = bays.map((x, i) => ({
      x,
      r: [1.04, 1.06, 1.12, 1.08, 0.98][i],
      y: 3.26 - 0.065 * i,
      rise: [1.35, 1.28, 1.23, 1.22, 1.18][i],
    }));
    const upright = (x) => spine - 0.035 * (1 + Math.sin(x * 1.09 + sign));
    wallWithOpenings(out, F, [-10.18, 8.75], base, upright, 0.91, bottom, lod);
    const upper = bays.map((x, i) => ({
      x: x + 0.075 * sign,
      r: [1.24, 1.18, 1.13, 1.16, 1.22][i],
      y: 7.69 - 0.06 * i,
      rise: [1.56, 1.46, 1.44, 1.45, 1.49][i],
      sill: 6.15 + 0.05 * (i % 2),
    }));
    const crest = (x) => 10.02 + 0.15 * Math.sin(x * 0.82 + sign) - 0.09 * Math.cos(x * 2.6 + sign);
    wallWithOpenings(out, F, [-9.83, 8.79], spine - 0.083, crest, 0.78, upper, lod, {
      archLip: 0.242,
    });
    if (lod >= 1)
      for (const h of [5.1, 5.24])
        fbox(out, 'brick', F, -9.84, 8.77, h, h + 0.075, -0.465, 0.466, palette.red);
    // Entrances to the outer aisles survive as low, broken masonry beyond the tall inner arcade.
    const w = sign === 1 ? 8.42 : 8.55;
    const outer = facade(point(w * sign, 0), east);
    const heights = sign === 1 ? [1.7, 2.21, 2.58, 3.32, 2.21] : [2.69, 1.88, 2.62, 3.13, 2.27];
    for (let i = 0; i < heights.length; i++) {
      const from = -11.55 + i * 4.36,
        to = from + 4.35,
        h = heights[i];
      const x = from + 2.11,
        base = floorY - 0.56;
      const ragged = (v) => h + 0.21 * Math.sin(v * 1.67 + i) + 0.08 * Math.sin(v * 5.8);
      const niches =
        lod >= 1 && h > 2.5 ? [{ x, r: 0.53, y: 1.51, rise: 0.55, sill: floorY + 0.12 }] : [];
      wallWithOpenings(out, outer, [from, to], base, ragged, 0.77, niches, lod, { archLip: 0.169 });
      if (niches.length) {
        const y = 1.49 - 0.63;
        fbox(
          out,
          'brick',
          outer,
          x - 0.53,
          x + 0.53,
          y,
          h - 0.27,
          sign * 0.3 - 0.052,
          sign * 0.3 + 0.052,
          palette.mortar,
        );
      }
    }
  }
}

function sanctuary(out, lod) {
  const eastWall = facade(point(0, apseV), across);
  const upper = (x) => 10.32 + 1.62 * Math.max(0, 1 - Math.abs(x) / 5.4);
  const windows = [
    { x: -2.92, r: 0.47, y: 9.35, rise: 0.52, sill: 8.73 },
    { x: 0.03, r: 0.57, y: 10.38, rise: 0.68, sill: 8.83 },
    { x: 2.93, r: 0.45, y: 9.37, rise: 0.49, sill: 8.74 },
  ];
  wallWithOpenings(out, eastWall, [-5.25, 5.25], 8.63, upper, 1.01, windows, lod, {
    archLip: 0.178,
  });
  for (const side of [-1, 1]) {
    const left = side < 0 ? -8.97 : 4.18,
      right = side < 0 ? -4.18 : 8.93;
    box(out, left, right, floorY - 0.51, 3.23, 8.35, 9.28);
    const a = side < 0 ? -5.52 : 3.44,
      b = side < 0 ? -3.44 : 5.52;
    const joinA = side < 0 ? -4.24 : 3.44,
      joinB = side < 0 ? -3.44 : 4.24;
    box(out, joinA, joinB, floorY - 0.31, 3.02, 8.34, 9.26, palette.limestone);
    box(out, a, b, 2.94, 8.81, 8.34, 9.24, palette.limestone);
  }
  const soffit = arch(
    out,
    eastWall,
    { x: 0, r: radius, y: spring, rise: apseRise },
    1.22,
    lod,
    0.31,
  );
  const inner = archCurve({ x: 0, r: radius - 0.1, y: spring, rise: apseRise - 0.087 }, lod);
  for (let i = 0; i < soffit.length - 1; i++) {
    const [a, b] = [soffit[i], soffit[i + 1]];
    prism(out, 'brick', eastWall, inner[i], inner[i + 1], b, a, 1.18, palette.mortar);
    prism(out, 'core', eastWall, a, b, [b[0], 8.66], [a[0], 8.66], 0.98, palette.limestone);
  }
  const segments = [6, 12, 24, 36][lod],
    courses = [3, 7, 13, 22][lod];
  const center = (r, theta, y) => pp(r * Math.cos(theta), y, apseV + r * Math.sin(theta));
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * i) / segments,
      b = (Math.PI * (i + 1)) / segments;
    const tone = mix(palette.shadow, palette.warm, ((i * 17) % 23) * 0.035 + 0.12);
    quad4(
      out,
      'core',
      center(radius, a, floorY),
      center(radius, b, floorY),
      center(radius, b, spring),
      center(radius, a, spring),
      tone,
    );
    const outer = (angle) => {
      const facet = Math.PI / 5,
        mid = facet * (Math.floor(angle / facet) + 0.5);
      return ((radius + 0.4) * Math.cos(facet / 2)) / Math.cos(angle - mid);
    };
    quad4(
      out,
      'core',
      center(outer(b), b, floorY - 0.51),
      center(outer(a), a, floorY - 0.51),
      center(outer(a), a, spring - 0.48),
      center(outer(b), b, spring - 0.48),
      tone,
    );
    quad4(
      out,
      'shell',
      center(outer(b), b, spring - 0.48),
      center(outer(a), a, spring - 0.48),
      center(radius + 0.12, a, spring),
      center(radius + 0.12, b, spring),
      palette.fresh,
    );
    for (let j = 0; j < courses; j++) {
      const p = (Math.PI * 0.5 * j) / courses,
        q = (Math.PI * 0.5 * (j + 1)) / courses;
      const shell = (ang, y) => center(radius * Math.cos(y), ang, spring + apseRise * Math.sin(y));
      const shellOuter = (ang, y) =>
        center((radius + 0.12) * Math.cos(y), ang, spring + (apseRise + 0.093) * Math.sin(y));
      const shade = mix(palette.mortar, palette.dome, 0.24 + ((i * 13 + j * 17) % 23) * 0.027);
      if (j + 1 < courses) {
        quad4(out, 'brick', shell(a, p), shell(b, p), shell(b, q), shell(a, q), shade);
        quad4(
          out,
          'shell',
          shellOuter(b, p),
          shellOuter(a, p),
          shellOuter(a, q),
          shellOuter(b, q),
          palette.fresh,
        );
      } else {
        tri(out, 'brick', shell(a, p), shell(b, p), shell(a, q), shade);
        tri(out, 'shell', shellOuter(b, p), shellOuter(a, p), shellOuter(a, q), palette.fresh);
      }
    }
  }
  if (lod > 0) {
    for (const [x, v, heading] of [
      [-2.26, 10.94, -0.78],
      [0, 11.995, 0],
      [2.26, 10.94, 0.78],
    ]) {
      const toward = facade(
        point(x, v),
        across.map((k, i) => -k * Math.cos(heading) + east[i] * Math.sin(heading)),
      );
      const niche = { x: 0, r: 0.49, y: 2.95, rise: 0.54 };
      arch(out, toward, niche, 0.106, lod, 0.173);
      const cut = archCurve(niche, lod);
      const color = mix(palette.mortar, palette.dome, 0.29);
      for (let i = 0; i < cut.length - 1; i++) {
        const [a, b] = [cut[i], cut[i + 1]];
        quad4(
          out,
          'brick',
          toward.P(a[0], 2.35, 0.058),
          toward.P(b[0], 2.35, 0.058),
          toward.P(...b, 0.058),
          toward.P(...a, 0.058),
          color,
        );
      }
    }
  }
}

function build(out, lod) {
  const shell = withFootprintCaps(out);
  const footprint = [
    point(-8.89, -11.98),
    point(-8.94, 8.75),
    point(0, 12.41),
    point(8.89, 8.75),
    point(8.87, -11.98),
  ];
  extrude(shell, 'floor', footprint, -0.66, floorY, palette.floor);
  for (const s of [-1, 1]) {
    const left = s < 0 ? -8.85 : 1.31,
      right = s < 0 ? -1.31 : 8.83;
    const west = facade(point(0, -11.91), across);
    const crest = (u) => 1.95 + 0.19 * Math.sin(u * 1.82) + 0.074 * Math.cos(u * 5.33);
    wallWithOpenings(out, west, [left, right], -0.34, crest, 0.78, [], lod);
    if (lod > 1)
      for (let i = 0; i < 7; i++) {
        const u0 = left + 0.075 + (i * (right - left - 0.14)) / 7,
          u1 = u0 + (right - left - 0.14) / 7 - 0.023;
        const y = crest((u0 + u1) / 2) - 0.135;
        box(
          out,
          u0,
          u1,
          y,
          y + 0.21,
          -12.24,
          -11.51,
          mix(palette.limestone, palette.rim, (i % 3) * 0.16),
        );
      }
  }
  for (let i = 0; i < 3; i++)
    box(
      out,
      -1.32,
      1.31,
      -0.48,
      0.32 + i * 0.3,
      -12.51 + i * 0.221,
      -11.54,
      palette.floor,
      'floor',
    );
  naveArcades(out, lod);
  sanctuary(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
