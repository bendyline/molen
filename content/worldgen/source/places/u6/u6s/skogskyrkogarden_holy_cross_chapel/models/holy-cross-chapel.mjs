import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  chapel: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  annex: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.93, metallic: 0.025 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.82, alphaMode: 'OPAQUE' },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

const {
  axes: { u, v },
  plan,
  terrainDatum,
  floorControls,
  entrance,
} = site;
const XZ = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const P = (x, z, y) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const colors = {
  stone: rgb('b6a685'),
  upper: rgb('c0b094'),
  base: rgb('777569'),
  joint: rgb('a2957c'),
  rough: rgb('ad9f86'),
  annex: rgb('bbaa8d'),
  rust: rgb('826950'),
  roof: rgb('4b534c'),
  trim: rgb('4e5950'),
  lead: rgb('575f57'),
  course: rgb('475149'),
  glass: rgb('4b5149'),
  gray: rgb('5a5e53'),
  dark: rgb('383c35'),
  frame: rgb('45483e'),
  wood: rgb('4b412f'),
  sill: rgb('92846c'),
};
const stoneTints = ['b3a586', 'b5a789', 'bcad91', 'b7a98b', 'b8aa8a', 'b2a386', 'b4a588'].map(rgb);
const roofTints = ['4b554c', '4e5650', '4c544c', '4a544c', '505950', '4c554e', '4d564f'].map(rgb);
const mainIndexes = [0, 1, 2, 3, 4, 5, 6, 7, 12],
  annexIndexes = [7, 8, 9, 10, 11, 12];
const shelf = entrance.headElevation + 0.48,
  vaultRise = 2.69;
const sideBase = 3.52;
const foundation = (i) => floorControls.perimeter[i] - terrainDatum;

function roofY(x, z) {
  const center = mix(entrance.westX, 2.08, Math.max(0, Math.min(1, (z + 16.14) / 33.6)));
  const half = x < center ? Math.max(9.55, 11.05 - (z + 16.14) * 0.047) : 11.12;
  const across = Math.max(0, 1 - ((x - center) / half) ** 2);
  const east = Math.max(0, Math.min(1, (z - 8.25) / 9.2));
  return shelf + vaultRise * Math.sqrt(across) * (1 - 0.48 * east * east);
}

function roundedOutline(detail) {
  if (detail === 0) return mainIndexes.map((i) => [...plan[i], foundation(i)]);
  const output = [];
  const blend = (a, b, t) => lerp(a, b, t);
  const n = detail === 1 ? 3 : detail === 2 ? 5 : 7;
  for (let i = 0; i < mainIndexes.length; i++) {
    const j = mainIndexes[i];
    const center = [...plan[j], foundation(j)];
    if (j < 2 || j > 6) {
      output.push(center);
      continue;
    }
    const l = mainIndexes[i - 1],
      r = mainIndexes[i + 1];
    const lo = blend(center, [...plan[l], foundation(l)], 0.16),
      hi = blend(center, [...plan[r], foundation(r)], 0.16);
    for (let step = 0; step <= n; step++) {
      const t = step / n;
      output.push(blend(blend(lo, center, t), blend(center, hi, t), t));
    }
  }
  return output;
}

function clipped(points, dim, level, positive) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const av = (a[dim] - level) * positive,
      bv = (b[dim] - level) * positive;
    if (av >= 0) out.push(a);
    if (av * bv < 0) out.push(lerp(a, b, av / (av - bv)));
  }
  return out;
}

function roofTile(out, poly, height, role, tint) {
  if (poly.length < 3) return;
  const facets = earcut(poly.flat());
  for (let i = 0; i < facets.length; i += 3) {
    const [a, b, c] = facets.slice(i, i + 3).map((j) => poly[j]);
    const order =
      (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0 ? [a, b, c] : [a, c, b];
    const [p, q, r] = order.map(([x, z]) => P(x, z, height(x, z)));
    tri(out, role, p, q, r, tint);
  }
}

function vault(out, ring, detail) {
  const bounds = [-10.04, 12.31, -16.15, 17.29];
  const divisions = [
    [9, 5],
    [15, 8],
    [25, 14],
    [35, 18],
  ][detail];
  for (let i = 0; i < divisions[0]; i++) {
    const x0 = mix(bounds[0], bounds[1], i / divisions[0]),
      x1 = mix(bounds[0], bounds[1], (i + 1) / divisions[0]);
    const slice = clipped(clipped(ring, 0, x0, 1), 0, x1, -1);
    for (let j = 0; j < divisions[1]; j++) {
      const z0 = mix(bounds[2], bounds[3], j / divisions[1]),
        z1 = mix(bounds[2], bounds[3], (j + 1) / divisions[1]);
      const panel = clipped(clipped(slice, 1, z0, 1), 1, z1, -1);
      roofTile(
        out,
        panel,
        roofY,
        'roof',
        detail > 1 ? roofTints[(i * 7 + j * 3 + i * j) % roofTints.length] : colors.roof,
      );
    }
    if (detail > 1 && i > 0) {
      const seam = clipped(clipped(ring, 0, x0 - 0.012, 1), 0, x0 + 0.012, -1);
      for (let j = 0; j < divisions[1]; j++) {
        const z0 = mix(bounds[2], bounds[3], j / divisions[1]),
          z1 = mix(bounds[2], bounds[3], (j + 1) / divisions[1]);
        roofTile(
          out,
          clipped(clipped(seam, 1, z0, 1), 1, z1, -1),
          (x, z) => roofY(x, z) + 0.014,
          'roof',
          colors.course,
        );
      }
    }
  }
}

function enclosure(out, ring, detail, wall, roofHeight, skipWest) {
  const boundary = outwardRing(ring);
  for (let i = 0; i < boundary.length; i++) {
    const A = boundary[i],
      B = boundary[(i + 1) % boundary.length];
    if (skipWest && A[1] < entrance.westZ + 0.001 && B[1] < entrance.westZ + 0.001) continue;
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const n = detail > 1 ? Math.ceil(len / 1.42) : Math.ceil(len / 2.9);
    const point = (p, y) => P(p[0], p[1], y);
    for (let j = 0; j < n; j++) {
      const a = lerp(A, B, j / n),
        b = lerp(A, B, (j + 1) / n);
      const capA = roofHeight(a[0], a[1]),
        capB = roofHeight(b[0], b[1]);
      const edgeA = a[2] + 0.23,
        edgeB = b[2] + 0.23;
      quad4(
        out,
        'base',
        point(a, a[2] - 0.25),
        point(b, b[2] - 0.25),
        point(b, edgeB),
        point(a, edgeA),
        colors.base,
      );
      const tint =
        detail > 1 && wall === 'chapel'
          ? stoneTints[(3 * i + j) % stoneTints.length]
          : colors[wall === 'chapel' ? 'stone' : 'annex'];
      quad4(
        out,
        wall,
        point(a, edgeA),
        point(b, edgeB),
        point(b, capB - 0.126),
        point(a, capA - 0.126),
        tint,
      );
      quad4(
        out,
        'roof',
        point(a, capA - 0.126),
        point(b, capB - 0.126),
        point(b, capB),
        point(a, capA),
        colors.trim,
      );
    }
  }
}

const west = facade(XZ(entrance.westX, entrance.westZ), [-u[0], -u[1]]);

function glassFront(out, detail) {
  const full = Math.hypot(plan[0][0] - plan.at(-1)[0], plan[0][1] - plan.at(-1)[1]);
  const width = entrance.width,
    half = width * 0.5;
  const grade = entrance.pavementElevation,
    glassTop = entrance.headElevation - 0.195;
  const centerSection = detail === 0 ? 10 : detail === 1 ? 16 : 32;
  for (let i = 0; i < centerSection; i++) {
    const a = mix(-full * 0.5, full * 0.5, i / centerSection),
      b = mix(-full * 0.5, full * 0.5, (i + 1) / centerSection);
    const ra = roofY(entrance.westX - a, entrance.westZ),
      rb = roofY(entrance.westX - b, entrance.westZ);
    quad4(
      out,
      'chapel',
      west.P(a, glassTop),
      west.P(b, glassTop),
      west.P(b, rb - 0.095),
      west.P(a, ra - 0.095),
      stoneTints[i % stoneTints.length],
    );
    quad4(
      out,
      'roof',
      west.P(a, ra - 0.095, 0.014),
      west.P(b, rb - 0.095, 0.014),
      west.P(b, rb, 0.014),
      west.P(a, ra, 0.014),
      colors.trim,
    );
  }
  fbox(out, 'chapel', west, -full * 0.5, -half, grade - 0.89, glassTop, 0.0, 0.011, colors.stone, {
    bottom: true,
  });
  fbox(out, 'chapel', west, half, full * 0.5, grade - 0.89, glassTop, 0.0, 0.011, colors.stone, {
    bottom: true,
  });
  fbox(out, 'base', west, -half, half, grade - 0.89, grade + 0.062, 0.0, 0.011, colors.base, {
    bottom: true,
  });
  fbox(
    out,
    'chapel',
    west,
    -full * 0.5,
    full * 0.5,
    glassTop - 0.025,
    glassTop + 0.075,
    -0.154,
    0.008,
    colors.upper,
    { bottom: true },
  );
  for (const x of [-half, half]) {
    fbox(
      out,
      'chapel',
      west,
      x - 0.031,
      x + 0.031,
      grade + 0.045,
      glassTop,
      -0.154,
      0.009,
      colors.upper,
      { bottom: true },
    );
  }
  const frame = detail > 0 ? 0.069 : 0.113,
    n = detail > 0 ? 14 : 10;
  const top = glassTop - 0.088,
    low = grade + 0.062,
    dz = -0.135;
  fbox(
    out,
    'glass',
    west,
    -half - 0.044,
    half + 0.044,
    low - 0.13,
    glassTop + 0.09,
    -0.19,
    -0.166,
    colors.dark,
    { bottom: true },
  );
  const portalts = [colors.glass, colors.gray, colors.glass, colors.dark];
  for (let i = 0; i < n; i++) {
    const a = -half + i * (width / n),
      b = -half + (i + 1) * (width / n);
    const frameTop = detail === 0 ? top : low + (top - low) * 0.737;
    quad4(
      out,
      'glass',
      west.P(a, low, dz),
      west.P(b, low, dz),
      west.P(b, frameTop, dz),
      west.P(a, frameTop, dz),
      portalts[i % portalts.length],
    );
    if (detail > 0)
      quad4(
        out,
        'glass',
        west.P(a, frameTop, dz),
        west.P(b, frameTop, dz),
        west.P(b, top, dz),
        west.P(a, top, dz),
        colors.gray,
      );
    fbox(
      out,
      'frame',
      west,
      a - frame * 0.5,
      a + frame * 0.5,
      low,
      top,
      -0.123,
      -0.052,
      colors.frame,
    );
  }
  fbox(out, 'frame', west, -half, half, low, low + 0.064, -0.125, -0.047, colors.frame);
  fbox(out, 'frame', west, -half, half, top, glassTop, -0.125, -0.047, colors.frame);
  fbox(
    out,
    'frame',
    west,
    half - frame * 0.5,
    half + frame * 0.5,
    low,
    top,
    -0.123,
    -0.052,
    colors.frame,
  );
  if (detail > 0)
    fbox(
      out,
      'frame',
      west,
      -half,
      half,
      low + (top - low) * 0.737 - 0.027,
      low + (top - low) * 0.737 + 0.03,
      -0.12,
      -0.065,
      colors.frame,
    );
  if (detail > 1) {
    for (const s of [-3.46, 3.46])
      fbox(
        out,
        'wood',
        west,
        s - 0.1,
        s + 0.1,
        grade + 1.03,
        grade + 1.092,
        -0.025,
        0.015,
        colors.rust,
      );
    fbox(out, 'base', west, -half, half, grade - 0.09, grade + 0.021, -0.17, 0.02, colors.sill);
  }
}

function sideWindow(out, F, center, bottom, w, h, detail) {
  const a = center - w * 0.5,
    b = center + w * 0.5;
  fbox(
    out,
    'frame',
    F,
    a - 0.05,
    b + 0.05,
    bottom - 0.04,
    bottom + h + 0.049,
    0.012,
    0.069,
    colors.frame,
  );
  fbox(out, 'glass', F, a, b, bottom, bottom + h, 0.073, 0.078, colors.glass);
  if (detail < 2) return;
  for (let i = 1; i < 5; i++) {
    const x = mix(a, b, i / 5);
    fbox(out, 'frame', F, x - 0.021, x + 0.021, bottom, bottom + h, 0.077, 0.121, colors.frame);
  }
  fbox(
    out,
    'base',
    F,
    a - 0.072,
    b + 0.072,
    bottom - 0.08,
    bottom - 0.045,
    0.001,
    0.123,
    colors.sill,
  );
}

function wallsAndWindows(builder, ring, detail) {
  // The partition has its own full-height mullion geometry. Sample the dark center of the
  // shared 1 m punched-window pattern so its printed perimeter never crosses those panes.
  const paneUv = [
    [0.35, 0.38],
    [0.66, 0.38],
    [0.66, 0.63],
    [0.35, 0.63],
  ];
  const out = {
    ...builder,
    addQuad(role, ref, points, normal, uv, color) {
      if (role === 'glass') builder.addQuad(role, 'metric:uv', points, normal, paneUv, color);
      else builder.addQuad(role, ref, points, normal, uv, color);
    },
  };
  const wing = annexIndexes.map((i) => [...plan[i], foundation(i)]);
  const wingRoof = (x, z) => sideBase + z * 0.008;
  const outline2 = ring.map(([x, z]) => [x, z]);
  enclosure(out, ring, detail, 'chapel', roofY, true);
  enclosure(out, wing, detail, 'annex', wingRoof, false);
  roofTile(
    out,
    wing.map(([x, z]) => [x, z]),
    wingRoof,
    'roof',
    colors.roof,
  );
  if (detail > 1) {
    for (const z of [-2.9, -1.91, -0.92, 0.087, 1.11, 2.2, 3.23, 4.22, 5.24, 6.25, 7.28, 8.29]) {
      const r = clipped(
        clipped(
          wing.map(([x, z]) => [x, z]),
          1,
          z - 0.014,
          1,
        ),
        1,
        z + 0.014,
        -1,
      );
      roofTile(out, r, (x, z) => wingRoof(x, z) + 0.012, 'roof', colors.lead);
    }
  }
  glassFront(out, detail);
  vault(out, outline2, detail);
  if (detail === 0) return;
  const W = (i, j) => {
    const a = plan[i],
      b = plan[j];
    return wallFace(XZ(...b), XZ(...a));
  };
  const lower = W(9, 10);
  for (const t of [0.19, 0.406, 0.622, 0.824])
    sideWindow(out, lower, t * lower.length, 1.08, 1.01, 1.37, detail);
  for (const [i, j, t] of [
    [10, 11, 0.54],
    [7, 8, 0.56],
    [8, 9, 0.39],
  ]) {
    const F = W(i, j);
    sideWindow(out, F, t * F.length, 1.13, 0.75, 1.12, detail);
  }
  const highSide = W(0, 1);
  for (const t of [0.38, 0.526, 0.672, 0.818])
    sideWindow(out, highSide, t * highSide.length, 3.11, 0.76, 1.55, detail);
  const sideDoor = W(11, 12),
    x = sideDoor.length * 0.42,
    y = foundation(12) + 0.047;
  fbox(out, 'frame', sideDoor, x - 0.67, x + 0.67, y - 0.05, y + 2.31, 0.005, 0.083, colors.frame);
  fbox(out, 'wood', sideDoor, x - 0.62, x + 0.62, y, y + 2.23, 0.085, 0.121, colors.wood);
  if (detail > 2) {
    beam(
      out,
      'frame',
      sideDoor.P(x - 0.52, y + 1.02, 0.145),
      sideDoor.P(x - 0.34, y + 1.02, 0.145),
      0.035,
      0.034,
      colors.trim,
    );
  }
}

export function buildSkyline(out) {
  wallsAndWindows(out, roundedOutline(0), 0);
}
export function buildDistrict(out) {
  wallsAndWindows(out, roundedOutline(1), 1);
}
export function buildStreet(out) {
  wallsAndWindows(out, roundedOutline(2), 2);
}
export function buildCloseup(out) {
  wallsAndWindows(out, roundedOutline(3), 3);
}
export const buildMaster = buildCloseup;
