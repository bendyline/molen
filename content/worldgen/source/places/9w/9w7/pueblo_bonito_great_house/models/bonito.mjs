import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../landmark-plan.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95, doubleSided: true },
  crown: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99, doubleSided: true },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 1, doubleSided: true },
};
const sandstone = ['b49c81', 'b9a284', 'bca88d', 'b39e89', 'c2ad91'].map(rgb);
const brokenStone = rgb('c0ac90');
const excavatedSoil = rgb('c5b69a');
const base = { outer: site.outline };
const independent = { outer: site.kivaOutline };
const trails = Object.values(site.roads)
  .flat()
  .flatMap((line) => line.slice(1).map((p, j) => [line[j], p]));
const rasters = site.localTerrain;
const lerp = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const fullTurn = 2 * Math.PI;

function height(x, z) {
  const u = (x - rasters.origin[0]) / rasters.step,
    v = (z - rasters.origin[1]) / rasters.step;
  const i = Math.floor(u),
    j = Math.floor(v);
  const k = j * rasters.cols + i;
  const { values, cols } = rasters;
  return lerp(
    lerp(values[k], values[k + 1], u - i),
    lerp(values[k + cols], values[k + cols + 1], u - i),
    v - j,
  );
}
function lineGap([x, z], [a, b], [c, d]) {
  const dx = c - a,
    dz = d - b;
  const t = Math.min(
    1,
    Math.max(0, ((x - a) * dx + (z - b) * dz) / Math.max(1e-9, dx * dx + dz * dz)),
  );
  return Math.hypot(x - a - dx * t, z - b - dz * t);
}
const canPlace = (p) =>
  pointInPolygon(p, base) &&
  !pointInPolygon(p, independent) &&
  trails.every(([a, b]) => lineGap(p, a, b) > 1.02) &&
  site.tracedInteriorCircles.every(
    ({ center, outerRadius }) =>
      Math.hypot(p[0] - center[0], p[1] - center[1]) > outerRadius + 0.33,
  );
function emitWall(out, a, b, thickness, ya, yb, shade, closeEnds) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  if (length < 0.31) return;
  const ox = ((dz / length) * thickness) / 2,
    oz = ((-dx / length) * thickness) / 2;
  const bottomA = height(...a) - 0.16,
    bottomB = height(...b) - 0.16;
  const topA = bottomA + ya,
    topB = bottomB + yb;
  const vertex = (p, y, sign) => [p[0] + sign * ox, y, p[1] + sign * oz];
  const a0 = vertex(a, bottomA, 1),
    b0 = vertex(b, bottomB, 1),
    a1 = vertex(a, topA, 1),
    b1 = vertex(b, topB, 1);
  const c0 = vertex(a, bottomA, -1),
    d0 = vertex(b, bottomB, -1),
    c1 = vertex(a, topA, -1),
    d1 = vertex(b, topB, -1);
  quad4(out, 'wall', b0, a0, a1, b1, shade);
  quad4(out, 'wall', c0, d0, d1, c1, shade);
  quad4(out, 'crown', b1, a1, c1, d1, brokenStone);
  if (closeEnds) {
    quad4(out, 'wall', a0, c0, c1, a1, shade);
    quad4(out, 'wall', d0, b0, b1, d1, shade);
  }
}
function retainingWall(out, a, b, thickness, top, detail, seed = 0) {
  const parts = Math.max(
    1,
    Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / [25, 6.8, 2.9, 2.0][detail]),
  );
  const shape = ([x, z]) =>
    top * (0.94 + 0.07 * Math.sin(x * 0.41 + z * 0.27 + seed * 0.31)) + 0.13;
  for (let i = 0; i < parts; i++) {
    const u = i / parts,
      v = (i + 1) / parts;
    const p = between(a, b, u),
      q = between(a, b, v);
    if (!canPlace(p) || !canPlace(q) || !canPlace(between(p, q, 0.5))) continue;
    const shade = sandstone[(Math.floor(i / 4) + seed) % sandstone.length];
    emitWall(
      out,
      p,
      q,
      thickness,
      shape(p),
      shape(q),
      shade,
      detail >= 2 && (i === 0 || i === parts - 1),
    );
  }
}
function wing(out, siteWing, detail, heightBack, heightFront, seed) {
  const { outside, inside } = siteWing;
  for (let i = 0; i < outside.length - 1; i++) {
    const [a, b] = outside.slice(i, i + 2),
      [c, d] = inside.slice(i, i + 2);
    const phase = (i + seed) % 5;
    retainingWall(
      out,
      a,
      b,
      (heightBack > 3 ? 0.88 : 0.57) + (i % 2) * 0.06,
      heightBack * (phase === 3 ? 0.63 : 1),
      detail,
      seed + i,
    );
    if (detail > 0) {
      retainingWall(out, c, d, 0.43, heightFront, detail, seed + i);
      const rows = detail >= 2 ? 3 : 2;
      for (let j = 1; j < rows; j++) {
        const u = j / rows;
        retainingWall(
          out,
          between(a, c, u),
          between(b, d, u),
          0.42,
          lerp(heightBack * 0.64, heightFront, u),
          detail,
          seed + i + j,
        );
      }
    }
    if (detail === 0) continue;
    // Room pairs share cross-walls, with occasional open entrances from the court.
    const cellLength = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rooms = Math.max(1, Math.round(cellLength / [9, 6.4, 4.1, 3.6][detail]));
    for (let j = 0; j <= rooms; j++) {
      if (i > 0 && j === 0) continue;
      const u = j / rooms;
      const p = between(a, b, u),
        q = between(c, d, u);
      retainingWall(
        out,
        p,
        between(p, q, j % 3 === 1 ? 0.78 : 1),
        0.48,
        lerp(heightBack, heightFront, 0.63),
        detail,
        seed + i + j,
      );
    }
  }
}
function eastCourts(out, detail) {
  const q = site.eastRoomWing.outline;
  for (let i = 0; i < q.length; i++)
    retainingWall(out, q[i], q[(i + 1) % q.length], 0.62, 1.45 + (i % 3) * 0.31, detail, i);
  if (detail === 0) return;
  const stride = [0, 8.9, 5.3, 4.6][detail];
  const east = { outer: q };
  const inWing = (p) => pointInPolygon(p, east);
  const xs = q.map(([x]) => x),
    zs = q.map(([, z]) => z);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += stride) {
    for (let z = Math.min(...zs); z < Math.max(...zs); z += stride) {
      const a = [x, z],
        b = [x + stride, z],
        c = [x, z + stride];
      const color = Math.floor((x + z + 82) / stride);
      if (inWing(a) && inWing(b))
        retainingWall(out, a, b, 0.49, 0.92 + (color % 4) * 0.17, detail, color);
      if (inWing(a) && inWing(c) && color % 8 !== 7)
        retainingWall(out, a, c, 0.42, 0.84 + (color % 3) * 0.27, detail, color);
    }
  }
}
function pit(out, circle, detail, index) {
  const {
    center: [x, z],
    outerRadius: r,
    datumY,
  } = circle;
  const borderSides = circle.groundOpening.length;
  const sides = borderSides * [1, 2, 3, 4][detail];
  const edgeAngle = fullTurn / borderSides;
  const yFloor = datumY - (r > 5 ? 1.37 : r >= 3 ? 1.04 : 0.58);
  const at = (a, radius, y) => [x + radius * Math.cos(a), y, z + radius * Math.sin(a)];
  const outer = (angle) =>
    (r * Math.cos(edgeAngle / 2)) / Math.cos((angle % edgeAngle) - edgeAngle / 2);
  const groundAt = (a) => height(x + outer(a) * Math.cos(a), z + outer(a) * Math.sin(a));
  const top = (a) => {
    return groundAt(a) + 0.34 + 0.13 * Math.cos(a * 4 + index * 0.46);
  };
  const roundedRim = r * Math.cos(edgeAngle / 2) - 0.021;
  const inner = roundedRim - (detail >= 2 ? 0.28 : 0.15);
  const rim = (angle) => (detail >= 2 ? roundedRim : outer(angle));
  for (let i = 0; i < sides; i++) {
    const a = (i * fullTurn) / sides,
      b = ((i + 1) * fullTurn) / sides;
    const s = sandstone[(i + index) % sandstone.length];
    tri(
      out,
      'earth',
      [x, yFloor, z],
      at(b, outer(b) + 0.09, yFloor),
      at(a, outer(a) + 0.09, yFloor),
      excavatedSoil,
    );
    quad4(
      out,
      'wall',
      at(a, inner, yFloor),
      at(b, inner, yFloor),
      at(b, inner, top(b)),
      at(a, inner, top(a)),
      s,
    );
    quad4(
      out,
      'crown',
      at(b, rim(b), top(b)),
      at(a, rim(a), top(a)),
      at(a, inner, top(a)),
      at(b, inner, top(b)),
      brokenStone,
    );
    if (detail >= 2) {
      quad4(
        out,
        'earth',
        at(b, outer(b), groundAt(b) + 0.045),
        at(a, outer(a), groundAt(a) + 0.045),
        at(a, rim(a), top(a)),
        at(b, rim(b), top(b)),
        excavatedSoil,
      );
    }
    if (detail >= 1) {
      const skirtY = Math.min(yFloor - 0.23, groundAt(a) - 0.61, groundAt(b) - 0.61);
      quad4(
        out,
        'wall',
        at(b, outer(b), skirtY),
        at(a, outer(a), skirtY),
        at(a, outer(a), detail >= 2 ? groundAt(a) + 0.045 : top(a)),
        at(b, outer(b), detail >= 2 ? groundAt(b) + 0.045 : top(b)),
        s,
      );
    }
    if (detail >= 2 && r >= 4.05) {
      const seat = inner - 0.35,
        benchY = yFloor + 0.33;
      quad4(
        out,
        'wall',
        at(a, seat, yFloor),
        at(b, seat, yFloor),
        at(b, seat, benchY),
        at(a, seat, benchY),
        s,
      );
      quad4(
        out,
        'crown',
        at(b, inner, benchY),
        at(a, inner, benchY),
        at(a, seat, benchY),
        at(b, seat, benchY),
        brokenStone,
      );
    }
  }
}
function build(out, detail) {
  wing(out, site.westRoomWing, detail, 2.35, 1.15, 4);
  wing(out, site.northRoomWing, detail, 4.4, 1.67, 8);
  wing(out, site.southRow, detail, 1.1, 0.73, 9);
  eastCourts(out, detail);
  const center = site.centralLowDivider;
  for (let i = 0; i < center.length - 1; i++)
    retainingWall(out, center[i], center[i + 1], 0.5, i === 1 ? 0.65 : 0.89, detail, 13 + i);
  for (const [index, circle] of site.tracedInteriorCircles.entries())
    pit(out, circle, detail, index);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
