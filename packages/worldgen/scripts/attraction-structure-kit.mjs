/**
 * Meter-scale construction vocabulary for the reusable park attraction structures (bandstand,
 * fountain, pavilion). Builders name semantic components; the generator maps each component to a
 * shared material graph, slot and metric UVs, so this file never chooses textures or slots.
 * Colors are authored as sRGB hex and converted here to the linear values COLOR_0 stores.
 */
import './install-deterministic-math.mjs';
import earcut from 'earcut';
import { normalFor, normalize } from './authored-structure-mesh.mjs';
import { quad } from './structure-mesh.mjs';

/** Closed axis-aligned cuboid `box(out, component, [x0, y0, z0], [x1, y1, z1], color)`, and a
 * faceted round bar `tube(out, component, a, b, radius, color, sides = 6)` between two points. */
export { box, tube } from './structure-mesh.mjs';

const ref = 'palette:#ffffff';
const uv3 = [
  [0, 0],
  [1, 0],
  [0, 1],
];

/** sRGB hex ('#rrggbb') to the linear RGB a GLB vertex color holds. */
export function linear(hex) {
  return hex
    .replace('#', '')
    .match(/../g)
    .map((pair) => {
      const value = Number.parseInt(pair, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
}

/** Regular polygon in XZ. The default offset puts flat faces toward +X, +Z, -X and -Z. */
export function ring(y, radius, sides, offset = Math.PI / sides, center = [0, 0]) {
  return Array.from({ length: sides }, (_, i) => {
    const a = offset - (i / sides) * Math.PI * 2;
    return [center[0] + Math.cos(a) * radius, y, center[1] + Math.sin(a) * radius];
  });
}

/** Circumradius of a regular polygon whose flat faces stand `apothem` meters from its center. */
export const circumradius = (apothem, sides) => apothem / Math.cos(Math.PI / sides);

export function triangle(out, component, points, color) {
  out.addTriangle(component, ref, points, normalFor(...points), uv3, color);
}

/**
 * Surface of revolution with flat facets. `profile` lists [radius, y, component?, color?]; the
 * optional fields restyle the segment that ends at that entry. Trace the cross-section
 * counterclockwise (radius to the right, y up) and every facet faces outward; a radius of zero
 * closes the surface on its axis.
 */
export function lathe(out, component, profile, sides, color, options = {}) {
  const { offset = Math.PI / sides, center = [0, 0] } = options;
  const rings = profile.map(([radius, y]) =>
    radius > 1e-6 ? ring(y, radius, sides, offset, center) : undefined,
  );
  for (let j = 1; j < profile.length; j++) {
    const lower = rings[j - 1],
      upper = rings[j];
    const part = profile[j][2] ?? component,
      tint = profile[j][3] ?? color;
    const apex = (y) => [center[0], y, center[1]];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      if (lower && upper) {
        const points = [lower[i], lower[k], upper[k], upper[i]];
        quad(out, part, points, normalFor(points[0], points[1], points[2]), tint);
      } else if (lower) triangle(out, part, [lower[i], lower[k], apex(profile[j][1])], tint);
      else if (upper) triangle(out, part, [apex(profile[j - 1][1]), upper[k], upper[i]], tint);
    }
  }
}

/** Upright prism on a regular polygon, with both caps. */
export function polygonPrism(out, component, apothem, sides, y0, y1, color, center = [0, 0]) {
  const r = circumradius(apothem, sides);
  lathe(
    out,
    component,
    [
      [0, y0],
      [r, y0],
      [r, y1],
      [0, y1],
    ],
    sides,
    color,
    { center },
  );
}

/** The four side faces of an upright square post; its ends are hidden in rails or beams. */
export function postSides(out, component, x, z, y0, y1, width, depth, color) {
  const w = width / 2,
    d = depth / 2;
  const corners = [
    [x - w, z - d],
    [x + w, z - d],
    [x + w, z + d],
    [x - w, z + d],
  ];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = corners[i],
      [bx, bz] = corners[(i + 1) % 4];
    quad(
      out,
      component,
      [
        [ax, y0, az],
        [bx, y0, bz],
        [bx, y1, bz],
        [ax, y1, az],
      ],
      normalize([bz - az, 0, ax - bx]),
      color,
    );
  }
}

/** A vertical frame: local x runs along `tangent`, y is world up, offsets run along `normal`. */
export function verticalFrame(origin, normal) {
  const n = normalize(normal);
  const tangent = [-n[2], 0, n[0]];
  return {
    point: (x, y, offset = 0) => [
      origin[0] + tangent[0] * x + n[0] * offset,
      origin[1] + y,
      origin[2] + tangent[2] * x + n[2] * offset,
    ],
    normal: n,
    tangent,
  };
}

function insideRings(rings, [x, y]) {
  let inside = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i],
        [bx, by] = ring[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
  return inside;
}

/**
 * A flat plate of `thickness` centered on a vertical frame: an outline in local (x, y) with
 * optional holes, both faces and every edge. Used for pierced spandrels, valances and cheeks.
 */
export function plate(out, component, frame, outline, holes, thickness, color) {
  const rings = [outline, ...holes];
  const flat = rings.flat();
  const holeStarts = [];
  let count = outline.length;
  for (const hole of holes) {
    holeStarts.push(count);
    count += hole.length;
  }
  const triangles = earcut(flat.flat(), holeStarts);
  const half = thickness / 2;
  const back = frame.normal.map((v) => -v);
  for (let i = 0; i < triangles.length; i += 3) {
    const corners = [triangles[i], triangles[i + 1], triangles[i + 2]].map((k) => flat[k]);
    out.addTriangle(
      component,
      ref,
      corners.map(([x, y]) => frame.point(x, y, half)),
      frame.normal,
      uv3,
      color,
    );
    out.addTriangle(
      component,
      ref,
      corners.map(([x, y]) => frame.point(x, y, -half)),
      back,
      uv3,
      color,
    );
  }
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 1e-6) continue;
      let edge = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
      const probe = [
        (a[0] + b[0]) / 2 + edge[0] * 1e-4 * Math.max(1, length),
        (a[1] + b[1]) / 2 + edge[1] * 1e-4 * Math.max(1, length),
      ];
      if (insideRings(rings, probe)) edge = [-edge[0], -edge[1]];
      const normal = normalize(
        [0, 1, 2].map((axis) => frame.tangent[axis] * edge[0] + (axis === 1 ? edge[1] : 0)),
      );
      quad(
        out,
        component,
        [
          frame.point(a[0], a[1], half),
          frame.point(b[0], b[1], half),
          frame.point(b[0], b[1], -half),
          frame.point(a[0], a[1], -half),
        ],
        normal,
        color,
      );
    }
}

/** A closed circle approximated by `sides` points, for plate holes. */
export function circle2(cx, cy, radius, sides = 10) {
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
  });
}

/**
 * Overflow from a bowl rim around the Y axis: `count` broad sheets of falling water, each a
 * piece of the surface of revolution under the parabola r = r0 + reach·t, y = y0 − drop·t²,
 * widening from `spread[0]` to `spread[1]` of its share of the circle. Both faces are drawn
 * (1.5 cm apart), so a sheet reads from outside and through the gaps from the far side. An
 * optional `fade` color is reached at the foot of each sheet.
 */
export function veils(out, component, rim, reach, drop, sheets, color) {
  const { count, spread, phase = 0, columns = 3, rows = 5, fade } = sheets;
  const pitch = (Math.PI * 2) / count;
  for (let k = 0; k < count; k++) {
    const center = phase + k * pitch;
    const grid = [];
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const r = rim[0] + reach * t,
        y = rim[1] - drop * t * t;
      const half = (pitch * (spread[0] + (spread[1] - spread[0]) * t)) / 2;
      grid.push(
        Array.from({ length: columns + 1 }, (_, i) => {
          const a = center - half + (2 * half * i) / columns;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        }),
      );
    }
    for (let j = 1; j <= rows; j++)
      for (let i = 0; i < columns; i++) {
        const points = [grid[j - 1][i], grid[j - 1][i + 1], grid[j][i + 1], grid[j][i]];
        // The sheet's outer side: up where it leaves the rim, outward as it falls.
        const t = (j - 0.5) / rows,
          a = center + ((i + 0.5) / columns - 0.5) * pitch;
        const outer = normalize([Math.cos(a) * 2 * drop * t, reach, Math.sin(a) * 2 * drop * t]);
        let normal = normalFor(points[0], points[1], points[2]);
        if (normal.reduce((sum, v, axis) => sum + v * outer[axis], 0) < 0)
          normal = normal.map((v) => -v);
        // White where the sheet breaks over the rim, taking the water's color as it thins.
        const tint = fade ? color.map((v, axis) => v + (fade[axis] - v) * t) : color;
        quad(out, component, points, normal, tint);
        quad(
          out,
          component,
          points.map((p) => p.map((v, axis) => v - outer[axis] * 0.015)),
          normal.map((v) => -v),
          tint,
        );
      }
  }
}

/** Twice the signed area of a 2D ring: positive when it runs counterclockwise. */
function signedArea2(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return sum;
}

/**
 * Upright prism on any simple outline, concave ones included: `outline` lists [x, z] corners
 * (either direction), extruded from y0 to y1 with both caps. Seen from above, +X is right and +Z
 * is toward the viewer. Use it for kerbs, planters, stage decks, pool copings, a building's mass.
 * An entry may add a component and a color, [x, z, component?, color?], to restyle the side wall
 * that ends at it.
 */
export function prism(out, component, outline, y0, y1, color, options = {}) {
  const { top = true, bottom = true } = options;
  // Counterclockwise in the (x, z) chart: the outside of each edge a→b is (dz, -dx).
  const ccw = signedArea2(outline) > 0;
  const ring = ccw ? outline : [...outline].reverse();
  const cut = earcut(ring.flatMap(([x, z]) => [x, z]));
  for (let i = 0; i < cut.length; i += 3) {
    const [a, b, c] = [cut[i], cut[i + 1], cut[i + 2]].map((k) => ring[k]);
    if (top)
      out.addTriangle(
        component,
        ref,
        [a, b, c].map(([x, z]) => [x, y1, z]),
        [0, 1, 0],
        uv3,
        color,
      );
    if (bottom)
      out.addTriangle(
        component,
        ref,
        [a, b, c].map(([x, z]) => [x, y0, z]),
        [0, -1, 0],
        uv3,
        color,
      );
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    const normal = [(b[1] - a[1]) / length, 0, -(b[0] - a[0]) / length];
    const styled = ccw ? b : a;
    quad(
      out,
      styled[2] ?? component,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      normal,
      styled[3] ?? color,
    );
  }
}

/**
 * A cross-section swept straight along X: `profile` is a closed outline of [z, y] points (either
 * direction) drawn in the YZ plane, extruded from x0 to x1 with flat end caps. Ramps, quarter
 * pipes, banks, terraces, bleacher steps and wedge-shaped roofs are all one profile. An entry may
 * add a component and a color, [z, y, component?, color?], to restyle the long face that ends at
 * it (steel coping on a ramp's lip, a painted riser). Pass `caps: false` when the ends butt into
 * something else.
 */
export function sweep(out, component, profile, x0, x1, color, options = {}) {
  const { caps = true, capComponent = component, capColor = color } = options;
  const ccw = signedArea2(profile) > 0;
  const ring = ccw ? profile : [...profile].reverse();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    // In (z, y) counterclockwise, the outside is to the right of each edge: (dy, -dz).
    const normal = [0, -(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const styled = ccw ? b : a;
    quad(
      out,
      styled[2] ?? component,
      [
        [x0, a[1], a[0]],
        [x1, a[1], a[0]],
        [x1, b[1], b[0]],
        [x0, b[1], b[0]],
      ],
      normal,
      styled[3] ?? color,
    );
  }
  if (!caps) return;
  const cut = earcut(ring.flatMap(([z, y]) => [z, y]));
  for (let i = 0; i < cut.length; i += 3) {
    const corners = [cut[i], cut[i + 1], cut[i + 2]].map((k) => ring[k]);
    for (const [x, nx] of [
      [x0, -1],
      [x1, 1],
    ])
      out.addTriangle(
        capComponent,
        ref,
        corners.map(([z, y]) => [x, y, z]),
        [nx, 0, 0],
        uv3,
        capColor,
      );
  }
}
