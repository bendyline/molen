import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shelf: surface('trim', 'stone_limestone_weathered', 1.0),
  cut: surface('wall', 'stone_limestone_raw', 1.0),
};

const colors = palette({
  pale: 'c9bdad',
  patina: 'b2a28f',
  fresh: 'bba887',
  warm: 'a28d73',
  sediment: '827568',
});
const up = [0, 1, 0];
const atHeight = ([x, z], y) => [x, y, z];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const midpoint = (a, b) => between(a, b, 0.5);

function grade([x, z]) {
  const { origin, step, resolution, values } = site.localGrade;
  const u = (x - origin) / step;
  const v = (z - origin) / step;
  const a = Math.floor(u);
  const b = Math.floor(v);
  const index = b * resolution + a;
  return mix(
    mix(values[index], values[index + 1], u - a),
    mix(values[index + resolution], values[index + resolution + 1], u - a),
    v - b,
  );
}

function distanceToMargin([x, z]) {
  return Math.min(
    ...site.outline.map(([a, b], i) => {
      const [c, d] = site.outline[(i + 1) % site.outline.length];
      const dx = c - a;
      const dz = d - b;
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - a - t * dx, z - b - t * dz);
    }),
  );
}

function lip(point, detail) {
  const [x, z] = point;
  const inner = Math.min(1, distanceToMargin(point) / 0.64);
  const surfaceRelief = 0.085 + inner * (0.095 + 0.028 * Math.sin(x * 1.53 + z * 2.16));
  const wear = detail < 2 ? 0 : 0.014 * Math.sin(x * 8.7 - z * 4.1) * Math.sin(x * 5.9 + z * 9);
  return atHeight(point, grade(point) + surfaceRelief + wear * inner);
}

function triangulateTop(out, detail) {
  const vertices = [...site.outline];
  const starts = [];
  for (const cut of site.cuts) {
    starts.push(vertices.length);
    vertices.push(...cut.outline);
  }
  const triangles = earcut(vertices.flat(), starts, 2);
  const draw = (a, b, c, remaining) => {
    if (remaining > 0) {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      draw(a, ab, ca, remaining - 1);
      draw(ab, b, bc, remaining - 1);
      draw(ca, bc, c, remaining - 1);
      draw(ab, bc, ca, remaining - 1);
      return;
    }
    const x = (a[0] + b[0] + c[0]) / 3;
    const z = (a[1] + b[1] + c[1]) / 3;
    const patina =
      0.33 + 0.14 * Math.sin(x * 0.87 + z * 0.51) + 0.13 * Math.sin(z * 1.51 - x * 0.42);
    const tint = colors.pale.map((channel, i) => mix(channel, colors.patina[i], patina));
    // Keep one planar metric projection across the continuous bed. Projecting
    // independently off each weathered facet puts a false seam on the stone.
    out.addConvexPolygon(
      'shelf',
      'palette:#ffffff',
      [lip(a, detail), lip(b, detail), lip(c, detail)],
      up,
      ([u, , v]) => [u, v],
      tint,
    );
  };
  for (let i = 0; i < triangles.length; i += 3) {
    draw(vertices[triangles[i]], vertices[triangles[i + 1]], vertices[triangles[i + 2]], detail);
  }
}

function refineRing(points, detail) {
  const segments = [1, 2, 4, 8][detail];
  const ring = [];
  for (const [index, a] of points.entries()) {
    const b = points[(index + 1) % points.length];
    for (let i = 0; i < segments; i++) ring.push(between(a, b, i / segments));
  }
  return ring;
}

function panel(out, slot, a, b, c, d, normal, tint) {
  face(out, slot, [a, b, c], normal, tint);
  face(out, slot, [a, c, d], normal, tint);
}

function shelfEdges(out, detail) {
  const ring = refineRing(site.outline, detail);
  for (const [index, a] of ring.entries()) {
    const b = ring[(index + 1) % ring.length];
    const normal = [b[1] - a[1], 0, a[0] - b[0]];
    panel(
      out,
      'shelf',
      lip(a, detail),
      lip(b, detail),
      atHeight(b, grade(b) - 0.14),
      atHeight(a, grade(a) - 0.14),
      normal,
      colors.patina,
    );
  }
}

function cavity(out, cut, detail, index) {
  const ring = refineRing(cut.outline, detail);
  const profiles = ring.map((p, i) => {
    const top = lip(p, detail);
    const undercut = detail < 2 ? 0.069 : 0.069 + 0.017 * Math.sin(i * 2.13 + index * 1.14);
    return [
      top,
      atHeight(between(p, cut.center, undercut), mix(cut.floor, top[1], 0.74)),
      atHeight(between(p, cut.center, 0.12), cut.floor),
    ];
  });
  const floorCenter = atHeight(cut.center, cut.floor);
  for (const [i, a] of profiles.entries()) {
    const b = profiles[(i + 1) % profiles.length];
    const [x, z] = midpoint(ring[i], ring[(i + 1) % ring.length]);
    const normal = [cut.center[0] - x, 0, cut.center[1] - z];
    if (detail < 1) {
      panel(out, 'cut', a[0], b[0], b[2], a[2], normal, colors.warm);
    } else {
      panel(out, 'cut', a[0], b[0], b[1], a[1], normal, colors.fresh);
      panel(out, 'cut', a[1], b[1], b[2], a[2], normal, colors.warm);
    }
    face(out, 'cut', [floorCenter, a[2], b[2]], up, colors.sediment);
  }
}

function build(out, detail) {
  triangulateTop(out, detail);
  shelfEdges(out, detail);
  for (const [index, cut] of site.cuts.entries()) cavity(out, cut, detail, index);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
