import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import {
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../landmark-plan.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95, doubleSided: true },
  crown: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99, doubleSided: true },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 1, doubleSided: true },
};
const sandstone = ['c0a483', 'c5aa87', 'c8b08f', 'c1a88b', 'ccb594'].map(rgb);
const brokenStone = rgb('c0ac90');
const excavatedSoil = rgb('c5b69a');
const openingShade = rgb('4a3d31');
const base = { outer: site.outline };
const independent = { outer: site.kivaOutline };
const trails = Object.values(site.roads)
  .flat()
  .flatMap((line) => line.slice(1).map((p, j) => [line[j], p]));
const rasters = site.localTerrain;
/**
 * Meters a wall goes on below the sampled ground, for terrain that lies lower: up to 1.9 m along the
 * cliff behind the north arc and at the northeast corner, half a meter elsewhere.
 */
const footing = ([x, z]) => (z < -34 || (x > 48 && z < -6) ? 2.1 : 0.6);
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
const outlineEdges = site.outline.map((p, i) => [p, site.outline[(i + 1) % site.outline.length]]);
/** The outer walls stand on the mapped outline itself, which counts as inside. */
const onHouse = (p) =>
  pointInPolygon(p, base) || outlineEdges.some(([a, b]) => lineGap(p, a, b) < 0.8);
const canPlace = (p) =>
  onHouse(p) &&
  !pointInPolygon(p, independent) &&
  trails.every(([a, b]) => lineGap(p, a, b) > 1.02) &&
  site.tracedInteriorCircles.every(
    ({ center, outerRadius }) =>
      Math.hypot(p[0] - center[0], p[1] - center[1]) > outerRadius + 0.33,
  );
function emitWall(out, a, b, thickness, ya, yb, shade, closeEnds, sheet = false, ends = {}) {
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
  // At a bend both pieces share one mitred edge, so that no slit opens between them.
  const reach = { a: ends.a ?? [ox, oz], b: ends.b ?? [ox, oz] };
  const vertex = (p, y, sign) => {
    const [mx, mz] = p === a ? reach.a : reach.b;
    return [p[0] + sign * mx, y, p[1] + sign * mz];
  };
  const a0 = vertex(a, bottomA - footing(a), 1),
    b0 = vertex(b, bottomB - footing(b), 1),
    a1 = vertex(a, topA, 1),
    b1 = vertex(b, topB, 1);
  const c0 = vertex(a, bottomA - footing(a), -1),
    d0 = vertex(b, bottomB - footing(b), -1),
    c1 = vertex(a, topA, -1),
    d1 = vertex(b, topB, -1);
  if (sheet) {
    const mid = (p, q) => p.map((v, i) => (v + q[i]) / 2);
    quad4(out, 'wall', mid(b0, d0), mid(a0, c0), mid(a1, c1), mid(b1, d1), shade);
    return;
  }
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
    // Far away the wall lines are drawn whole, so that the D of the plan stays closed.
    if (detail > 0 && (!canPlace(p) || !canPlace(q) || !canPlace(between(p, q, 0.5)))) continue;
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
      detail === 0,
    );
  }
}
const noise = (n) => {
  const v = Math.sin(n * 12.9898) * 437.5453;
  return v - Math.floor(v);
};
/** Dark doors, windows and beam holes, 4 cm before the wall face. */
function openings(out, a, b, thickness, spots, sides) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const nx = dz / length,
    nz = -dx / length;
  for (const { at, low, w, h } of spots) {
    for (const side of sides) {
      const d = side * (thickness / 2 + 0.04);
      const corner = (u, y) => {
        const x = a[0] + (dx / length) * u,
          z = a[1] + (dz / length) * u;
        return [x + nx * d, y, z + nz * d];
      };
      const y = height(a[0] + (dx * at) / length, a[1] + (dz * at) / length) + low;
      const l = at - (side * w) / 2,
        m = at + (side * w) / 2;
      quad4(
        out,
        'wall',
        corner(m, y),
        corner(l, y),
        corner(l, y + h),
        corner(m, y + h),
        openingShade,
      );
    }
  }
}
/**
 * A high wall that still stands in one piece. Each point is [x, z, meters above the ground]; the
 * broken top follows those heights, and near levels roughen it.
 */
function standingWall(out, points, detail, { thickness, seed, holes, sheet, sides = [1, -1] }) {
  const normals = points.slice(1).map(([x, z], i) => {
    const dx = x - points[i][0],
      dz = z - points[i][1],
      length = Math.hypot(dx, dz);
    return [dz / length, -dx / length];
  });
  const bend = (i) => {
    const [n, m] = [normals[i - 1], normals[i]];
    if (!n || !m) return undefined;
    const cosine = n[0] * m[0] + n[1] * m[1];
    if (cosine < 0) return undefined;
    return [0, 1].map((k) => ((n[k] + m[k]) / (1 + cosine)) * (thickness / 2));
  };
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az, ha] = points[i],
      [bx, bz, hb] = points[i + 1];
    const length = Math.hypot(bx - ax, bz - az);
    const parts = detail >= 2 ? Math.max(1, Math.round(length / 1.9)) : 1;
    const shade = sandstone[(Math.floor(i / 3) + seed) % sandstone.length];
    const top = (j) =>
      lerp(ha, hb, j / parts) +
      0.16 +
      (detail >= 2 && j > 0 && j < parts ? (noise(seed * 31 + i * 7 + j) - 0.5) * 0.44 : 0);
    for (let j = 0; j < parts; j++) {
      const p = between([ax, az], [bx, bz], j / parts),
        q = between([ax, az], [bx, bz], (j + 1) / parts);
      const ends =
        detail > 0 && ((i === 0 && j === 0) || (i === points.length - 2 && j === parts - 1));
      emitWall(out, p, q, thickness, top(j), top(j + 1), shade, ends, sheet, {
        a: j === 0 ? bend(i) : undefined,
        b: j === parts - 1 ? bend(i + 1) : undefined,
      });
    }
    if (detail < 2 || !holes) continue;
    const lowest = Math.min(ha, hb);
    const spots = [];
    const count = Math.floor(length / holes.every);
    for (let j = 0; j < count; j++) {
      const kind = holes.kinds[(i + j) % holes.kinds.length];
      if (kind.low + kind.h + 0.5 < lowest) spots.push({ at: (length * (j + 0.5)) / count, ...kind });
    }
    openings(out, [ax, az], [bx, bz], thickness, spots, sides);
  }
}
const alongOutline = (profile) => profile.map(([x, h]) => [x, northEdge(x), h]);
/** The northern outline as z over x, for the walls whose heights are read from west to east. */
function northEdge(x) {
  for (const [a, b] of outlineEdges) {
    if (a[1] > -20 || b[1] > -20 || (a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  }
  throw new Error(`no northern outline at ${x}`);
}
/** The back of the house: one high wall in the northeast, low courses, then a high fragment. */
function backWall(out, detail) {
  standingWall(out, alongOutline(site.backWall.high), detail, {
    thickness: 0.92,
    seed: 2,
    holes: {
      every: 1.7,
      kinds: [
        { low: 4.3, w: 0.3, h: 0.32 },
        { low: 5.9, w: 0.3, h: 0.32 },
        { low: 2.7, w: 0.62, h: 1.02 },
        { low: 4.3, w: 0.3, h: 0.32 },
      ],
    },
  });
  standingWall(out, alongOutline(site.backWall.low), detail, { thickness: 0.8, seed: 5 });
  standingWall(out, alongOutline(site.backWall.fragment), detail, { thickness: 0.88, seed: 3 });
}
/** Rooms of several storeys around two raised round rooms at the southeast corner. */
function eastBlock(out, detail) {
  for (const [i, { points, far, thickness }] of site.eastBlock.walls.entries()) {
    if (detail === 0 && !far) continue;
    standingWall(out, points, detail, {
      thickness,
      seed: i,
      sheet: detail === 0 && i > 1,
      holes: { every: 4.4, kinds: [{ low: 3.6, w: 0.78, h: 1.05 }, { low: 0.9, w: 0.72, h: 1.4 }] },
    });
  }
}
function wing(out, siteWing, detail, heightBack, heightFront, seed, ownBack = true) {
  const { outside, inside } = siteWing;
  for (let i = 0; i < outside.length - 1; i++) {
    const [a, b] = outside.slice(i, i + 2),
      [c, d] = inside.slice(i, i + 2);
    const phase = (i + seed) % 5;
    if (ownBack)
      retainingWall(
        out,
        a,
        b,
        0.57 + (i % 2) * 0.06,
        heightBack * (phase === 3 ? 0.63 : 1),
        detail,
        seed + i,
      );
    retainingWall(out, c, d, 0.43, heightFront, detail, seed + i);
    if (detail > 0 || !ownBack) {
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
/** Low broken courses where the cliff fell on the northeast rooms. */
function fallenRooms(out, detail) {
  for (const [i, { points, height: h }] of site.eastBlock.fallen.entries()) {
    if (detail === 0 && i > 3) continue;
    for (let j = 0; j < points.length - 1; j++)
      retainingWall(out, points[j], points[j + 1], 0.5, h, detail, i + j);
  }
}
function pit(out, circle, detail, index) {
  const {
    center: [x, z],
    outerRadius: r,
    datumY,
  } = circle;
  // Two round rooms are built into the high southeast block: their walls rise well above the ground.
  const rise = site.eastBlock.raisedRooms.find(([rx, rz]) => Math.hypot(rx - x, rz - z) < 1)?.[2] ?? 0;
  const borderSides = circle.groundOpening.length;
  const sides = borderSides * [1, 1, 3, 4][detail];
  const edgeAngle = fullTurn / borderSides;
  const yFloor = datumY - (r > 5 ? 1.37 : r >= 3 ? 1.04 : 0.58);
  const at = (a, radius, y) => [x + radius * Math.cos(a), y, z + radius * Math.sin(a)];
  const outer = (angle) =>
    (r * Math.cos(edgeAngle / 2)) / Math.cos((angle % edgeAngle) - edgeAngle / 2);
  const groundAt = (a) => height(x + outer(a) * Math.cos(a), z + outer(a) * Math.sin(a));
  const top = (a) => {
    return groundAt(a) + (detail > 0 ? 0.44 : 0.52) + rise + 0.13 * Math.cos(a * 4 + index * 0.46);
  };
  const roundedRim = r * Math.cos(edgeAngle / 2) - 0.021;
  const inner = roundedRim - (rise ? 0.55 : detail >= 2 ? 0.28 : 0.15);
  const rim = (angle) => (detail >= 2 ? roundedRim : outer(angle));
  if (detail === 0) {
    const ring = Array.from({ length: sides }, (_, i) => {
      const a = (-i * fullTurn) / sides;
      return at(a, outer(a + fullTurn) + 0.09, yFloor);
    });
    fan(out, 'earth', ring, excavatedSoil);
  }
  for (let i = 0; i < sides; i++) {
    const a = (i * fullTurn) / sides,
      b = ((i + 1) * fullTurn) / sides;
    const s = sandstone[(i + index) % sandstone.length];
    if (detail > 0) tri(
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
    if (detail > 0 || rise)
      quad4(
        out,
        'crown',
        at(b, rim(b), top(b)),
        at(a, rim(a), top(a)),
        at(a, inner, top(a)),
        at(b, inner, top(b)),
        brokenStone,
      );
    if (rise) {
      const foot = Math.min(groundAt(a), groundAt(b)) - 1.1;
      quad4(
        out,
        'wall',
        at(b, rim(b), foot),
        at(a, rim(a), foot),
        at(a, rim(a), top(a)),
        at(b, rim(b), top(b)),
        s,
      );
    } else if (detail >= 2) {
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
    if (detail >= 1 && !rise) {
      const skirtY = Math.min(yFloor - 0.23, groundAt(a) - 1.1, groundAt(b) - 1.1);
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
  wing(out, site.northRoomWing, detail, 3.1, 1.3, 8, false);
  backWall(out, detail);
  wing(out, site.southRow, detail, 1.1, 0.73, 9);
  eastBlock(out, detail);
  fallenRooms(out, detail);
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
