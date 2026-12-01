/** Open athletics bowl with track, stepped terraces, localized stand cover and approach paths. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  pale: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  cover: { graph: 'metal_painted', slot: 'roof', metallic: 0.19, roughness: 0.67 },
  field: {
    localRef: 'palette:#ffffff',
    name: 'pitch and apron',
    slot: 'roof',
    metallic: 0,
    roughness: 0.94,
  },
  seats: {
    localRef: 'palette:#ffffff',
    name: 'stadium terrace colors',
    slot: 'wall',
    metallic: 0,
    roughness: 0.81,
  },
  track: {
    localRef: 'palette:#ffffff',
    name: 'blue running track',
    slot: 'trim',
    metallic: 0,
    roughness: 0.9,
  },
};
const tau = 2 * Math.PI;
const concrete = [0.57, 0.55, 0.5];
const sandy = [0.64, 0.59, 0.5];
const blue = [0.16, 0.29, 0.42];
const yellow = [0.66, 0.54, 0.29];
const shade = [0.25, 0.3, 0.31];
const chalk = [0.82, 0.83, 0.75];
const turf = [0.13, 0.34, 0.16];
const track = [0.13, 0.31, 0.46];
const tint = (color, value) => color.map((v) => v * value);
function oval(angle, width, depth, y) {
  return [width * Math.cos(angle), y, depth * Math.sin(angle)];
}
function panel(out, slot, points, toward, color) {
  const n = normalFor(...points.slice(0, 3));
  const face =
    n.reduce((sum, x, i) => sum + x * toward[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
}
function trackPoints(divisions, radius, y) {
  const row = [];
  for (const side of [0, 1]) {
    for (let i = 0; i <= divisions; i++) {
      const theta = side * Math.PI + (i * Math.PI) / divisions;
      row.push([radius * Math.cos(theta), y, radius * Math.sin(theta) + (side ? -42.2 : 42.2)]);
    }
  }
  return row;
}
function racetrack(out, count, lanes) {
  const inner = trackPoints(count, 36.5, 0.1);
  const outer = trackPoints(count, 46.3, 0.1);
  const apron = Array.from({ length: count * 2 }, (_, i) =>
    oval((-i * tau) / (count * 2), 53.2, 95.3, 0.085),
  );
  const uv = ([x, , z]) => [x / 70, z / 150];
  out.addConvexPolygon('slab', 'palette:#ffffff', apron, [0, 1, 0], uv, sandy);
  out.addConvexPolygon('field', 'palette:#ffffff', inner.reverse(), [0, 1, 0], uv, turf);
  inner.reverse();
  const join = (a, b, color) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      panel(out, 'track', [a[i], a[j], b[j], b[i]], [0, 1, 0], color);
    }
  };
  join(inner, outer, track);
  if (lanes) {
    for (let i = 0; i <= 8; i++) {
      const r = 36.55 + i * 1.215;
      join(trackPoints(count, r, 0.109), trackPoints(count, r + 0.055, 0.109), chalk);
    }
  }
  const line = (x0, z0, x1, z1) =>
    panel(
      out,
      'field',
      [
        [x0, 0.134, z0],
        [x1, 0.134, z0],
        [x1, 0.134, z1],
        [x0, 0.134, z1],
      ],
      [0, 1, 0],
      chalk,
    );
  for (let i = 0; i < 10; i++) {
    panel(
      out,
      'field',
      [
        [-34, 0.117, i * 10.5 - 52.5],
        [-34, 0.117, (i + 1) * 10.5 - 52.5],
        [34, 0.117, (i + 1) * 10.5 - 52.5],
        [34, 0.117, i * 10.5 - 52.5],
      ],
      [0, 1, 0],
      tint(turf, i % 2 ? 1.15 : 1),
    );
  }
  line(-34, -52.5, -33.85, 52.5);
  line(33.85, -52.5, 34, 52.5);
  line(-34, -52.5, 34, -52.36);
  line(-34, 52.36, 34, 52.5);
  line(-34, -0.07, 34, 0.07);
  for (const sign of [-1, 1]) {
    const z0 = sign > 0 ? 36 : -52.5,
      z1 = sign > 0 ? 52.5 : -36;
    line(-20.15, z0, -20, z1);
    line(20, z0, 20.15, z1);
    const z = sign * 36;
    line(-20.15, z - 0.07, 20.15, z + 0.07);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24,
      b = ((i + 1) * tau) / 24;
    panel(
      out,
      'field',
      [
        oval(a, 9.15, 9.15, 0.134),
        oval(b, 9.15, 9.15, 0.134),
        oval(b, 9.02, 9.02, 0.134),
        oval(a, 9.02, 9.02, 0.134),
      ],
      [0, 1, 0],
      chalk,
    );
  }
}
function bowl(out, segments, terraces, lanes, details) {
  racetrack(out, Math.floor(segments / 2), lanes);
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments,
      mid = (a + b) / 2;
    const dir = [Math.cos(mid), 0, Math.sin(mid)];
    const aisle = i % Math.max(4, Math.round(segments / 16)) === 0;
    const sector = Math.floor(i / Math.max(1, segments / 12));
    const heightA = 21 + 2.9 * Math.cos(2 * a),
      heightB = 21 + 2.9 * Math.cos(2 * b);
    for (let step = 0; step < terraces; step++) {
      const t = step / terraces,
        u = (step + 1) / terraces;
      const width = 53 + 48 * t,
        depth = 95 + 51 * t,
        nextW = 53 + 48 * u,
        nextD = 95 + 51 * u;
      const yA = 0.24 + heightA * t,
        yB = 0.24 + heightB * t;
      const color = aisle
        ? concrete
        : tint(t < 0.45 || sector % 4 === 0 ? blue : yellow, 0.87 + 0.066 * (step % 3));
      const p = oval(a, width, depth, yA),
        q = oval(b, width, depth, yB);
      const r = oval(b, nextW, nextD, yB),
        s = oval(a, nextW, nextD, yA);
      panel(out, 'seats', [p, q, r, s], [0, 1, 0], color);
      panel(
        out,
        'pale',
        [
          s,
          r,
          oval(b, nextW, nextD, 0.24 + heightB * u),
          oval(a, nextW, nextD, 0.24 + heightA * u),
        ],
        dir.map((v) => -v),
        tint(concrete, 0.84),
      );
    }
    const hA = 0.24 + heightA,
      hB = 0.24 + heightB;
    const outerA = oval(a, 105, 150, hA),
      outerB = oval(b, 105, 150, hB);
    panel(
      out,
      'slab',
      [oval(a, 101, 146, hA), oval(b, 101, 146, hB), outerB, outerA],
      [0, 1, 0],
      sandy,
    );
    panel(
      out,
      'pale',
      [oval(a, 103, 148, 0), oval(b, 103, 148, 0), outerB, outerA],
      dir,
      tint(concrete, 0.9 + 0.04 * (i % 4)),
    );
    panel(
      out,
      'cover',
      [oval(a, 105.8, 150.8, hA - 2.6), oval(b, 105.8, 150.8, hB - 2.6), outerB, outerA],
      dir,
      sandy,
    );
    if (Math.cos(mid) < -0.89) {
      const lowA = oval(a, 102, 146, 27.5);
      const roofA = oval(a, 111, 153, 31),
        roofB = oval(b, 111, 153, 31);
      const edgeA = oval(a, 77, 126, 29),
        edgeB = oval(b, 77, 126, 29);
      panel(out, 'cover', [roofA, roofB, edgeB, edgeA], [0, 1, 0], tint(sandy, 1.08));
      panel(
        out,
        'cover',
        [edgeA, edgeB, oval(b, 77, 126, 28.5), oval(a, 77, 126, 28.5)],
        [-dir[0], 0, -dir[2]],
        shade,
      );
      if (details && i % 3 === 0) {
        box(
          out,
          'slab',
          [lowA[0] - 0.27, hA, lowA[2] - 0.27],
          [lowA[0] + 0.27, lowA[1], lowA[2] + 0.27],
          shade,
        );
      }
    }
  }
  // Approximate emergency concourse and floodlight masts in the four corners of the open bowl.
  if (details) {
    for (const x of [-79, 79])
      for (const z of [-117, 117]) {
        box(out, 'slab', [x - 0.72, 0, z - 0.72], [x + 0.72, 0.8, z + 0.72], concrete);
        box(out, 'cover', [x - 0.28, 0.8, z - 0.28], [x + 0.28, 45, z + 0.28], shade);
        box(out, 'cover', [x - 2.85, 43.8, z - 0.6], [x + 2.85, 45.45, z + 0.6], concrete);
      }
  }
}
export const buildSkyline = (out) => bowl(out, 32, 3, false, false);
export const buildDistrict = (out) => bowl(out, 52, 7, true, false);
export const buildMaster = (out) => bowl(out, 96, 14, true, true);
