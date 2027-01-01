/**
 * The mesh of the nearest level: rock whose folds are lit as folds. A recipe that draws into it may give
 * a triangle a color at each corner (`paint`), texture coordinates in repeats and nothing else; the normals
 * are found here, averaged where faces meet at less than their surface's crease angle and left sharp where
 * they meet at more. Water and mist keep the normal they are drawn with. Equal corners are shared.
 */
import { rockMap, rockTint } from './rock-map.mjs';

const CREASE = { wall: 44, roof: 112 };
const ORDER = ['wall', 'roof', 'trim', 'door', 'foundation'];

const cross = (a, b, c) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
};
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((q) => q / l);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class FineMesh {
  /** `slots` turns a recipe's surface names into material slots; `ref` is the materials' reference. */
  constructor(slots, ref) {
    this.slots = slots;
    this.ref = ref;
    this.faces = new Map(ORDER.map((slot) => [slot, []]));
  }

  /** A triangle, counterclockwise seen from the side it faces. `paint(corner, up)` gives its colors. */
  addFace(surface, points, { uv, paint }) {
    const area = cross(...points.map((p) => p.map(Math.fround)));
    if (Math.hypot(...area) < 2e-3) return;
    this.faces.get(this.slots[surface]).push({ points, area, normal: unit(area), uv, paint });
  }

  addTriangle(surface, _ref, points, normal, _uv, color) {
    const area = cross(...points.map((p) => p.map(Math.fround)));
    if (Math.hypot(...area) < 2e-3) return;
    const turned = dot(area, normal) < 0;
    const p = turned ? [points[0], points[2], points[1]] : points;
    this.faces.get(this.slots[surface]).push({
      points: p,
      area: turned ? area.map((v) => -v) : area,
      normal: unit(turned ? area.map((v) => -v) : area),
      lit: normal,
      paint: (corner) =>
        Array.isArray(color[0]) ? color[turned ? [0, 2, 1][corner] : corner] : color,
    });
  }

  finalize() {
    const positions = [],
      normals = [],
      uvs = [],
      colors = [],
      indices = [],
      groups = [];
    for (const slot of ORDER) {
      const faces = this.faces.get(slot);
      if (!faces.length) continue;
      const start = indices.length;
      const crease = CREASE[slot] === undefined ? undefined : Math.cos((CREASE[slot] * Math.PI) / 180);
      const place = (p) => p.map((v) => Math.round(v * 2000)).join(',');
      const meeting = new Map();
      if (crease !== undefined)
        for (const face of faces)
          for (const p of face.points) {
            const key = place(p);
            if (!meeting.has(key)) meeting.set(key, []);
            meeting.get(key).push(face);
          }
      const shared = new Map();
      for (const face of faces) {
        face.points.forEach((p, corner) => {
          let normal = face.lit;
          if (crease !== undefined) {
            const sum = [0, 0, 0];
            for (const other of meeting.get(place(p)))
              if (dot(other.normal, face.normal) >= crease)
                for (let axis = 0; axis < 3; axis++) sum[axis] += other.area[axis];
            normal = unit(sum);
          }
          const rock = slot === 'wall';
          const color = face
            .paint(corner, normal[1])
            .map((v, c) => Math.round(255 * Math.min(1, Math.max(0, rock ? v / rockTint[c] : v))));
          const uv = rock ? (face.uv?.[corner] ?? rockMap(p, face.normal)) : [0, 0];
          const vertex = [
            ...p.map(Math.fround),
            ...normal.map((v) => Math.round(v * 4096) / 4096),
            ...uv.map((v) => Math.round(v * 16384) / 16384),
            ...color,
          ];
          const key = vertex.join(',');
          let index = shared.get(key);
          if (index === undefined) {
            index = positions.length / 3;
            shared.set(key, index);
            positions.push(...p);
            normals.push(...unit(vertex.slice(3, 6)));
            uvs.push(vertex[6], vertex[7]);
            colors.push(...color);
          }
          indices.push(index);
        });
      }
      groups.push({ slot, materialRef: this.ref, start, count: indices.length - start });
    }
    return {
      positions: Float32Array.from(positions),
      normals: Float32Array.from(normals),
      uvs: Float32Array.from(uvs),
      colors: Uint8Array.from(colors),
      indices: Uint32Array.from(indices),
      groups,
      vertexCount: positions.length / 3,
      triangleCount: indices.length / 3,
    };
  }
}
