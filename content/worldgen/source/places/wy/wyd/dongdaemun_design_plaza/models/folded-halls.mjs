/** Retained roof plan with the raised western shell, low park edge and open Oullim passage. */
import {
  normalize,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from '../model-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  aluminum: { graph: 'metal_stainless', slot: 'wall', metallic: 0.76, roughness: 0.6 },
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  soffit: {
    localRef: 'palette:#ffffff',
    name: 'satin aluminum soffit',
    slot: 'trim',
    metallic: 0.28,
    roughness: 0.67,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.25,
  },
  park: {
    localRef: 'palette:#ffffff',
    name: 'roof meadow',
    slot: 'roof',
    metallic: 0,
    roughness: 0.97,
  },
};
const finish = [0.69, 0.71, 0.72];
const soffit = [0.58, 0.59, 0.595];
const glazing = [0.16, 0.24, 0.27];
const concrete = [0.59, 0.59, 0.56];
const foliage = [0.22, 0.345, 0.13];
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const tint = (rgb, scale) => rgb.map((value) => value * scale);
const edgePairs = (ring) => ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
const areaOf = (ring) =>
  edgePairs(ring).reduce((sum, [[x, z], [a, b]]) => sum + x * b - z * a, 0) / 2;
const forwardRing = (ring) => (areaOf(ring) < 0 ? [...ring].reverse() : ring);

// X station, west limit, east limit of major shell, crest level and western overhang level.
const loft = [
  [-96.3, -46, -46, 5.8, 5.8],
  [-84, -27, -56.5, 11, 7.3],
  [-67, -18.8, -61.3, 19.5, 11.2],
  [-51, -14, -66.2, 23.4, 12.8],
  [-34, -9.3, -67.1, 24.8, 13.4],
  [-9, -2.5, -67.1, 23.6, 13],
  [10, 2.7, -67.1, 19.4, 11.8],
  [24, 4.5, -67.1, 16.8, 10.0],
  [39, -9.8, -66.45, 14.9, 8.9],
  [47, 10.8, -65.5, 16.7, 10.2],
  [57, 31, -63, 21.8, 13.9],
  [68, 42, -58.4, 25.1, 15.0],
  [79, 50.7, -50.2, 26.7, 17.7],
  [90, 58.6, -34.1, 27.4, 18.9],
  [105, 68, -6, 28.5, 18.7],
  [121, 74.4, -8, 29, 18.5],
  [133, 74.2, -12, 28.1, 18.1],
  [144, 70.3, -29, 25.6, 16.3],
  [155, 62.2, -43, 22, 13.7],
  [165, 50.4, -33, 16.2, 10.8],
  [174, 32, -12, 9.3, 6.2],
  [179.5, 11, 11, 4.6, 4.6],
];

function profile(stations, x) {
  const end = stations.findIndex((row) => row[0] > x);
  if (end === -1) return stations.at(-1).slice(1);
  if (end === 0) return stations[0].slice(1);
  const [first, ...low] = stations[end - 1];
  const [last, ...high] = stations[end];
  return low.map((v, i) => mix(v, high[i], (x - first) / (last - first)));
}

function roofHeight(x, z) {
  const [west, east, peak, cantilever] = profile(loft, x);
  const fraction = clamp((z - east) / Math.max(2, west - east));
  const ridge = 0.72;
  const rounded = (s) => Math.sin((clamp(s) * Math.PI) / 2);
  const roof =
    fraction <= ridge
      ? mix(3.1 + 0.1 * peak, peak, rounded(fraction / ridge))
      : mix(cantilever, peak, rounded((1 - fraction) / (1 - ridge)));
  const returnBlend = smooth((x - 99) / 22) * smooth((-z - 5) / 45);
  const returnHeight = profile(
    [
      [106, 4],
      [123, 8.5],
      [134, 10.6],
      [145, 11],
      [155, 10.1],
      [170, 6],
    ],
    x,
  )[0];
  const openingWeight =
    smooth((16 - Math.abs(x - passageAxis(z))) / 5.7) *
    smooth((z + 84) / 11) *
    smooth((17 - z) / 7);
  const openingRoof = mix(-10, passageLevel(z) + 7.6, openingWeight);
  return Math.max(mix(roof, returnHeight, returnBlend), openingRoof);
}

const passageAxis = (z) => 39 - z * 0.245;
export const approachProfile = [
  [-94, 0.25],
  [-86, 0],
  [-76, -0.9],
  [-58, -1.42],
  [-37, -2.05],
  [-10, -2.05],
  [0, -1.4],
  [8, 0.05],
  [17, 2.1],
  [25, 3.7],
  [35, 4.1],
];
const passageLevel = (z) => profile(approachProfile, z)[0];
const roofNormal = (x, z) =>
  normalize([
    roofHeight(x - 0.12, z) - roofHeight(x + 0.12, z),
    0.24,
    roofHeight(x, z - 0.12) - roofHeight(x, z + 0.12),
  ]);
const within = ([x, z], outline) =>
  edgePairs(outline).reduce(
    (inside, [[a, b], [c, d]]) =>
      b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !inside : inside,
    false,
  );

function simplify(ring, tolerance) {
  let points = [...ring];
  for (;;) {
    const distances = points.map((p, index) => {
      const a = points.at(index - 1),
        b = points[(index + 1) % points.length];
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      return Math.abs(dx * (a[1] - p[1]) - dz * (a[0] - p[0])) / Math.hypot(dx, dz);
    });
    const least = Math.min(...distances);
    if (least > tolerance || points.length < 20) return points;
    points = points.filter((_, index) => index !== distances.indexOf(least));
  }
}

/** Interpolates the eave along each mapped span. The roof and fascia share this edge. */
function roofHeightAtBoundary(ring) {
  const segments = edgePairs(ring).map(([a, b]) => ({
    a,
    b,
    y0: roofHeight(...a),
    y1: roofHeight(...b),
    bounds: boxOf([a, b]),
  }));
  return (x, z) => {
    for (const {
      a,
      b,
      y0,
      y1,
      bounds: [left, top, right, bottom],
    } of segments) {
      if (x < left - 1e-6 || x > right + 1e-6 || z < top - 1e-6 || z > bottom + 1e-6) continue;
      if (Math.abs(sideOf(a, b, [x, z])) > 1e-6) continue;
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      const position = Math.abs(dx) > Math.abs(dz) ? (x - a[0]) / dx : (z - a[1]) / dz;
      return mix(y0, y1, clamp(position));
    }
    return roofHeight(x, z);
  };
}

function clipZ(ring, limit, direction) {
  const result = [];
  for (const [a, b] of edgePairs(ring)) {
    const insideA = direction * (a[1] - limit) >= 0;
    const insideB = direction * (b[1] - limit) >= 0;
    if (insideA) result.push(a);
    if (insideA !== insideB) result.push([mix(a[0], b[0], (limit - a[1]) / (b[1] - a[1])), limit]);
  }
  return result;
}

function roofStrips(ring, sizeX, sizeZ, write) {
  const allX = ring.map((point) => point[0]);
  const [low, high] = [Math.min(...allX), Math.max(...allX)];
  const stations = [...allX];
  for (let x = Math.ceil(low / sizeX) * sizeX; x < high; x += sizeX) stations.push(x);
  const unique = [...new Set(stations)].sort((a, b) => a - b);
  const edges = edgePairs(ring);
  for (let i = 0; i < unique.length - 1; i++) {
    const [a, b] = unique.slice(i, i + 2);
    if (b - a < 0.005) continue;
    const middle = (a + b) / 2;
    const active = edges
      .flatMap(([[x0, z0], [x1, z1]]) => {
        if (middle <= Math.min(x0, x1) || middle >= Math.max(x0, x1)) return [];
        return [(x) => mix(z0, z1, (x - x0) / (x1 - x0))];
      })
      .sort((u, v) => u(middle) - v(middle));
    for (let k = 0; k + 1 < active.length; k += 2) {
      const [east, west] = active.slice(k, k + 2);
      const slab = [
        [a, east(a)],
        [a, west(a)],
        [b, west(b)],
        [b, east(b)],
      ];
      const floor = Math.floor(Math.min(east(a), east(b)) / sizeZ) * sizeZ;
      const ceiling = Math.max(west(a), west(b));
      for (let z = floor; z < ceiling; z += sizeZ) {
        const clipped = clipZ(clipZ(slab, z, 1), z + sizeZ, -1);
        if (clipped.length < 3) continue;
        const clean = clipped.filter((p, j) => near(p, clipped.at(j - 1)) > 1e-5);
        for (let j = 1; j + 1 < clean.length; j++) {
          const tri = [clean[0], clean[j], clean[j + 1]];
          if (Math.abs(areaOf(tri)) > 1e-4) write(tri);
        }
      }
    }
  }
}

const boxOf = (ring) => {
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
};
const overlaps = ([a, b, c, d], [e, f, g, h]) => !(a > g || c < e || b > h || d < f);
const sideOf = ([a, b], [c, d], [x, z]) => (c - a) * (z - b) - (d - b) * (x - a);

function clipConvex(subject, clipper) {
  let clipped = subject;
  for (const [edgeA, edgeB] of edgePairs(clipper)) {
    if (!clipped.length) break;
    const result = [];
    for (const [a, b] of edgePairs(clipped)) {
      const da = sideOf(edgeA, edgeB, a),
        db = sideOf(edgeA, edgeB, b);
      if (da >= 0) result.push(a);
      if (da >= 0 !== db >= 0) result.push(a.map((value, i) => mix(value, b[i], da / (da - db))));
    }
    clipped = result;
  }
  return clipped.filter((p, j) => near(p, clipped.at(j - 1)) > 1e-5);
}

function gardenTriangles() {
  return controls.roofGardens.flatMap((ring) => {
    const cut = earcut(ring.flat()),
      triangles = [];
    for (let i = 0; i < cut.length; i += 3) {
      const triangle = cut.slice(i, i + 3).map((index) => ring[index]);
      triangles.push({ triangle, bounds: boxOf(triangle) });
    }
    return triangles;
  });
}

function roof(out, ring, step, heightAt) {
  const gardens = step > 14 ? [] : gardenTriangles();
  roofStrips(ring, step, step, (triangle) => {
    const center = [0, 1].map((axis) => triangle.reduce((sum, p) => sum + p[axis], 0) / 3);
    const [x, z] = center;
    const planted =
      !gardens.length && controls.roofGardens.some((garden) => within(center, garden));
    const shade = 0.989 + (Math.abs(Math.round(x / 3) * 11 + Math.round(z / 3) * 7) % 13) / 520;
    const positions = triangle.map(([u, v]) => [u, heightAt(u, v), v]);
    const normal = roofNormal(x, z);
    out.addTriangle(
      planted ? 'park' : 'aluminum',
      'palette:#ffffff',
      positions,
      normal,
      triangle,
      planted ? tint(foliage, shade) : tint(finish, shade),
    );
    if (!gardens.length) return;
    const bounds = boxOf(triangle);
    const shell = forwardRing(triangle);
    const [p, q, r] = triangle;
    const det = sideOf(p, q, r);
    for (const garden of gardens) {
      if (!overlaps(bounds, garden.bounds)) continue;
      const clipped = clipConvex(garden.triangle, shell);
      if (clipped.length < 3 || Math.abs(areaOf(clipped)) < 0.002) continue;
      const overlay = clipped.map((point) => {
        const u = sideOf(p, point, r) / det,
          v = sideOf(p, q, point) / det;
        const y = positions[0][1] * (1 - u - v) + positions[1][1] * u + positions[2][1] * v;
        return [point[0], y + 0.028, point[1]];
      });
      out.addConvexPolygon(
        'park',
        'palette:#ffffff',
        overlay,
        normal,
        (p) => [p[0], p[2]],
        tint(foliage, shade),
      );
    }
  });
}

function skin(out, ring, detail) {
  const points = forwardRing(ring);
  const corners = points.map(([x, z], i) => {
    const previous = points.at(i - 1),
      next = points[(i + 1) % points.length];
    const inwardA = normalize([previous[1] - z, 0, x - previous[0]]);
    const inwardB = normalize([z - next[1], 0, next[0] - x]);
    const [dx, , dz] = normalize([inwardA[0] + inwardB[0], 0, inwardA[2] + inwardB[2]]);
    const west = smooth((z + 9) / 19);
    const setback = mix(2.45, 4.5, west);
    const top = roofHeight(x, z);
    const arch =
      smooth((16 - Math.abs(x - passageAxis(z))) / 5.7) *
      smooth((z + 84) / 11) *
      smooth((17 - z) / 7);
    const clearance = mix(-6.2, passageLevel(z) + 6.5, arch);
    return {
      edge: [x, top, z],
      mid: [
        x + dx * setback * 0.34,
        Math.max(clearance + 0.38, top - mix(2, 3.1, west)),
        z + dz * setback * 0.34,
      ],
      knee: [
        x + dx * setback,
        Math.max(clearance + 0.16, top - mix(4.2, 7.3, west)),
        z + dz * setback,
      ],
      foot: [x + dx * setback, -9.2, z + dz * setback],
    };
  });
  for (const [a, b] of edgePairs(corners)) {
    const [x, , z] = a.edge,
      [u, , v] = b.edge;
    const length = Math.hypot(u - x, v - z);
    if (length < 0.08) continue;
    const edgeCenter = [(x + u) / 2, (z + v) / 2];
    const open =
      Math.abs(edgeCenter[0] - passageAxis(edgeCenter[1])) < 10.7 &&
      edgeCenter[1] > -74 &&
      edgeCenter[1] < 11;
    const west = edgeCenter[1] > -0.3;
    const nx = -(v - z) / length,
      nz = (u - x) / length;
    const normal = [-nx, 0, -nz];
    if (detail) {
      sidePanel(
        out,
        'aluminum',
        [a.edge, a.mid, b.mid, b.edge],
        normalize([-nx, -0.31, -nz]),
        finish,
      );
      sidePanel(
        out,
        'soffit',
        [a.mid, a.knee, b.knee, b.mid],
        normalize([-nx, -0.59, -nz]),
        soffit,
      );
    } else
      sidePanel(
        out,
        'aluminum',
        [a.edge, a.knee, b.knee, b.edge],
        normalize([-nx, -0.38, -nz]),
        finish,
      );
    if (!open) {
      const panel = [a.knee, a.foot, b.foot, b.knee];
      quad(
        out,
        west || edgeCenter[0] < -34 ? 'glass' : 'paving',
        panel,
        normal,
        west ? glazing : concrete,
      );
    }
  }
}

function sidePanel(out, slot, [a, b, c, d], facing, color) {
  for (const points of [
    [a, b, c],
    [a, c, d],
  ]) {
    const normal = normalFor(...points);
    const dot = normal.reduce((sum, value, i) => sum + value * facing[i], 0);
    if (Math.abs(dot) < 1e-6) continue;
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      dot < 0 ? normal.map((value) => -value) : normal,
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      color,
    );
  }
}

function passage(out, detail) {
  const stations = [-94, -86, -76, -67, -58, -47, -37, -27, -17, -10, 0, 8, 17, 25, 35];
  const lane = (z, side) => [passageAxis(z) + side, passageLevel(z), z];
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = stations.slice(i - 1, i + 1);
    const points = [lane(a, -10), lane(a, 10), lane(b, 10), lane(b, -10)];
    quad(out, 'paving', points, [0, 1, 0], concrete);
    // Back the recessed walkway with solid curbs down to the fitted grade.
    if (a >= -74 && b <= 12 && detail) {
      for (const edge of [-1, 1]) {
        const u = lane(a, edge * 10),
          v = lane(b, edge * 10);
        const low = ([x, y, z]) => [x, y - 0.48, z];
        quad(out, 'paving', [u, low(u), low(v), v], [edge, 0, edge * 0.245], concrete);
      }
    }
    if (a < -74 || b > 12) {
      for (const edge of [-1, 1]) {
        const start = lane(a, edge * 10),
          end = lane(b, edge * 10);
        const below = ([x, y, z]) => [x, y - 1.32, z];
        quad(
          out,
          'paving',
          [start, below(start), below(end), end],
          [edge, 0, edge * 0.245],
          concrete,
        );
      }
      continue;
    }
    // Recessed walls expose the lower routes through the common silver canopy.
    for (const edge of [-1, 1]) {
      const side = edge * 10.35;
      const lower = [lane(a, side), lane(b, side)];
      const upper = lower.map(([x, y, z]) => [x, y + 5.5, z]);
      const ordered = [lower[0], lower[1], upper[1], upper[0]];
      quad(out, 'glass', ordered, [-edge, 0, -edge * 0.245], glazing);
      if (!detail) continue;
      const panels = Math.ceil((b - a) / 3.5);
      for (let panel = 0; panel < panels; panel++) {
        const z = mix(a, b, panel / panels);
        const sideFace = side - edge * 0.035;
        const sill = lane(z, sideFace);
        const seam = lane(z + 0.1, sideFace);
        quad(
          out,
          'soffit',
          [sill, seam, [seam[0], seam[1] + 5.3, seam[2]], [sill[0], sill[1] + 5.3, sill[2]]],
          [-edge, 0, -edge * 0.245],
          soffit,
        );
      }
    }
  }
}

function passageSoffit(out, ring, heightAt) {
  const west = 10,
    east = -80,
    half = 10.8;
  const corridor = forwardRing([
    [passageAxis(east) - half, east],
    [passageAxis(east) + half, east],
    [passageAxis(west) + half, west],
    [passageAxis(west) - half, west],
  ]);
  roofStrips(ring, 9.5, 12, (triangle) => {
    if (!overlaps(boxOf(triangle), boxOf(corridor))) return;
    const region = clipConvex(triangle, corridor);
    for (let j = 1; j + 1 < region.length; j++) {
      const plan = [region[0], region[j], region[j + 1]];
      if (Math.abs(areaOf(plan)) < 0.003) continue;
      const points = plan.map(([x, z]) => [
        x,
        Math.min(heightAt(x, z) - 0.55, passageLevel(z) + 6.35),
        z,
      ]);
      out.addTriangle('soffit', 'palette:#ffffff', points, [0, -1, 0], plan, soffit);
    }
  });
}

function build(out, step, tolerance, detail) {
  const ring = tolerance ? simplify(controls.outline, tolerance) : controls.outline;
  const heightAt = roofHeightAtBoundary(ring);
  roof(out, ring, step, heightAt);
  skin(out, ring, detail);
  passage(out, detail);
  if (step <= 13) passageSoffit(out, ring, heightAt);
}

export const buildSkyline = outward((out) => build(out, 18, 1.45, false), {
  grade: -5,
  maxTriangles: 1000,
});
export const buildDistrict = outward((out) => build(out, 13, 0.72, false), {
  grade: -5,
  maxTriangles: 4000,
});
export const buildStreet = outward((out) => build(out, 6, 0.12, true), { grade: -5 });
export const buildMaster = outward((out) => build(out, 4.2, 0, true), {
  grade: -5,
  maxTriangles: 16000,
});
