/** Connected outlines of the original Ministers' Building, with red and sandstone galleries. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from '../reference-rights/osm-outline.json' with { type: 'json' };
import siteGrade from '../site-grade.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_flemish', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.67 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.81 },
  dark: {
    slot: 'window',
    localRef: 'palette:#62685f',
    name: 'Recoated historic sash and gallery recess',
    roughness: 0.78,
  },
  skylight: {
    slot: 'window',
    localRef: 'palette:#929f96',
    name: 'Shallow modern rooflight',
    roughness: 0.43,
  },
};
const brick = rgb('ac6757'),
  brickDark = rgb('9a584b'),
  rust = rgb('a76558');
const tile = rgb('a96356'),
  tileDark = rgb('915549'),
  cream = rgb('d5be94'),
  light = rgb('ded0ac');
const dark = rgb('5c5d53'),
  glass = rgb('89978c');

const skirtTone = rgb('b5a080');

function gradeOffset(x, z) {
  const [scaleX, scaleZ] = siteGrade.axisScalesMeters;
  const u = x / scaleX;
  const v = z / scaleZ;
  const uu = u * u;
  const vv = v * v;
  const basis = [1, u, v, u * v, uu, vv, uu * u, vv * v, uu * v, u * vv];
  const terrain = siteGrade.gradePolynomial.reduce((sum, value, i) => sum + value * basis[i], 0);
  return terrain - siteGrade.elevation + siteGrade.sillMarginMeters;
}

function adjusted([x, y, z]) {
  if (y >= siteGrade.verticalTransitionMeters) return [x, y, z];
  return [x, y + gradeOffset(x, z) * (1 - Math.max(0, y) / siteGrade.verticalTransitionMeters), z];
}

function gradeFacade(out) {
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      const shaped = points.map(adjusted);
      out.addQuad(
        slot,
        ref,
        shaped,
        normal[1] === 0 ? normal : normalFor(shaped[0], shaped[1], shaped[2]),
        uv,
        color,
      );
    },
    addTriangle(slot, ref, points, normal, uv, color) {
      const shaped = points.map(adjusted);
      out.addTriangle(
        slot,
        ref,
        shaped,
        normal[1] === 0 ? normal : normalFor(shaped[0], shaped[1], shaped[2]),
        uv,
        color,
      );
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      const shaped = points.map(adjusted);
      out.addConvexPolygon(
        slot,
        ref,
        shaped,
        normal[1] === 0 ? normal : normalFor(shaped[0], shaped[1], shaped[2]),
        uv,
        color,
      );
    },
  };
}

function edges(x, z, y, rx, rz) {
  return [
    [x - rx, y, z - rz],
    [x - rx, y, z + rz],
    [x + rx, y, z + rz],
    [x + rx, y, z - rz],
  ];
}
function roof(out, x, z, w, d, y, rise, tint) {
  const rx = w / 2,
    rz = d / 2;
  const ridgeX = Math.max(0.25, rx - rz * 0.82);
  const ridgeZ = Math.max(0.25, rz - rx * 0.82);
  loft(
    out,
    'roof',
    [edges(x, z, y, rx, rz), edges(x, z, y + 0.37, rx, rz), edges(x, z, y + rise, ridgeX, ridgeZ)],
    tint,
  );
}
function trim(out, x, z, y, w, d, h, tint = cream) {
  box(out, 'trim', [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], tint);
}
function wallSections(raw, detail) {
  const out = gradeFacade(raw);
  const segments = plan.modelXZ.slice(0, -1).map((a, i) => [a, plan.modelXZ[i + 1]]);
  for (const [index, [a, b]] of segments.entries()) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz),
      tx = dx / length,
      tz = dz / length;
    const n = [-tz, 0, tx];
    const p = (x, y, front = 0) => [a[0] + tx * x + n[0] * front, y, a[1] + tz * x + n[2] * front];
    const band = (y, top, slot, tint, offset) =>
      quad(
        out,
        slot,
        [p(0, y, offset), p(length, y, offset), p(length, top, offset), p(0, top, offset)],
        n,
        tint,
      );
    const raised = length > 17 && length < 33;
    const height = raised ? 17.3 : 12.35;
    const tint = index % 5 === 0 ? brickDark : brick;
    const foundation = siteGrade.sections[index];
    if (detail === 0) {
      quad(
        raw,
        'wall',
        [
          p(0, foundation.skylineFloorY),
          p(length, foundation.skylineFloorY),
          p(length, height),
          p(0, height),
        ],
        n,
        tint,
      );
    } else {
      band(-0.34, height, 'wall', tint, 0);
      const floorA = adjusted(p(0, -0.34))[1];
      const floorB = adjusted(p(length, -0.34))[1];
      const foot = foundation.skirt;
      const topAt = (k) => [
        foot[k][0],
        floorA + ((floorB - floorA) * k) / (foot.length - 1),
        foot[k][2],
      ];
      for (let k = 1; k < foot.length; k++) {
        quad(raw, 'trim', [foot[k - 1], foot[k], topAt(k), topAt(k - 1)], n, skirtTone);
      }
    }
    if (detail) band(0.05, 0.63, 'trim', cream, 0.04);
    band(5.65, 6.11, 'trim', cream, 0.05);
    if (detail || length > 28) band(11.42, 12.03, 'trim', light, 0.07);
    if (raised && detail) band(16.78, 17.31, 'trim', cream, 0.06);
    const spacing = [13.5, 8.9, 4.9, 4.82][detail];
    const count = Math.floor((length - 0.8) / spacing);
    const step = [3, 3, 7, 9][detail];
    for (let i = 0; i < count; i++) {
      const center = ((i + 0.5) * length) / count;
      const r = (length / count) * [0.31, 0.3, 0.31, 0.31][detail];
      if (!detail) {
        quad(
          out,
          'dark',
          [
            p(center - r, 2.04, 0.083),
            p(center + r, 2.04, 0.083),
            p(center + r, 9.27, 0.083),
            p(center - r, 9.27, 0.083),
          ],
          n,
          dark,
        );
        continue;
      }
      const stories = raised && detail ? [0.86, 6.45, 12.32] : [0.86, 6.45];
      for (const y of stories) {
        const shoulder = y + 2.67;
        const corners = [
          [center - r, y],
          [center + r, y],
          [center + r, shoulder],
        ];
        for (let k = 1; k <= step; k++) {
          const angle = (Math.PI * k) / step;
          corners.push([center + r * Math.cos(angle), shoulder + 1.04 * Math.sin(angle)]);
        }
        out.addConvexPolygon(
          'dark',
          'palette:#ffffff',
          corners.map(([x, y0]) => p(x, y0, 0.085)),
          n,
          (point) => [point[0], point[1]],
          dark,
        );
        if (!detail) continue;
        for (let k = 0; k < step; k++) {
          const t0 = (Math.PI * k) / step,
            t1 = (Math.PI * (k + 1)) / step;
          const arc = (ang, extra) =>
            p(
              center + (r + extra) * Math.cos(ang),
              shoulder + (1.04 + extra) * Math.sin(ang),
              0.104,
            );
          quad(out, 'trim', [arc(t0, 0), arc(t1, 0), arc(t1, 0.23), arc(t0, 0.23)], n, light);
        }
        if (detail > 1) {
          quad(
            out,
            'trim',
            [
              p(center - r - 0.15, y - 0.14, 0.13),
              p(center + r + 0.15, y - 0.14, 0.13),
              p(center + r + 0.15, y + 0.04, 0.13),
              p(center - r - 0.15, y + 0.04, 0.13),
            ],
            n,
            cream,
          );
          quad(
            out,
            'trim',
            [
              p(center - 0.042, y, 0.125),
              p(center + 0.042, y, 0.125),
              p(center + 0.042, shoulder + 1, 0.125),
              p(center - 0.042, shoulder + 1, 0.125),
            ],
            n,
            cream,
          );
        }
      }
    }
  }
}
function porticos(raw, detail) {
  const out = gradeFacade(raw);
  const platform = siteGrade.portico;
  trim(out, -0.9, platform.centerZ, platform.floor, 24.3, platform.depth, 0.72);
  for (const { lo, normal } of platform.landings) {
    const first = lo[0];
    const last = lo.at(-1);
    const y0 = adjusted([first[0], platform.floor, first[2]])[1];
    const y1 = adjusted([last[0], platform.floor, last[2]])[1];
    const points = detail ? lo : [first, last];
    const top = points.map(([x, , z], i) => [x, y0 + ((y1 - y0) * i) / (points.length - 1), z]);
    const bottom = points.map(([x, y, z], i) => [x, Math.min(y, top[i][1] - 0.025), z]);
    for (let i = 1; i < bottom.length; i++) {
      quad(raw, 'trim', [bottom[i - 1], bottom[i], top[i], top[i - 1]], normal, skirtTone);
    }
  }
  trim(out, -0.9, 88.34, 5.95, 23, 4.9, 0.81, light);
  trim(out, -0.9, 82.85, 16.93, 29.4, 7.3, 0.57, light);
  for (const x of [-11.25, -7.17, 5.96, 10.01]) {
    trim(out, x, 89.59, 0.29, 0.98, 1.01, 0.63);
    trim(out, x, 89.59, 0.87, 0.64, 0.69, 4.67, light);
    trim(out, x, 89.59, 5.5, 1.1, 0.97, 0.47);
  }
  if (detail) {
    for (const side of [-1, 1]) {
      const x = side * 43.1;
      const n = [-side, 0, 0];
      for (let i = 0; i < 10; i++) {
        const z = -65 + i * 12.2;
        trim(out, x, z, 0.22, 1.22, 0.68, 5.44, cream);
        const px = x - side * 0.7;
        const points = [
          [px, 5.5, z],
          [px, 5.5, z + 12.2],
          [px, 6.22, z + 12.2],
          [px, 6.22, z],
        ];
        quad(out, 'trim', points, n, light);
      }
    }
  }
}
function complex(out, detail) {
  wallSections(out, detail);
  roof(out, -57.9, -2, 23.7, 161.6, 12.26, 6.06, tileDark);
  roof(out, 56.6, 0, 23.8, 162, 12.26, 6.06, tile);
  roof(out, -0.4, 69.6, 126.3, 23.2, 12.26, 5.68, tile);
  for (const x of [-58.0, 57.7])
    for (const z of [-68.3, 0.2, 69.1]) {
      const width = 26.1,
        depth = z === 0.2 ? 25 : 29.4;
      box(
        out,
        'wall',
        [x - width / 2, 12.21, z - depth / 2],
        [x + width / 2, 17.33, z + depth / 2],
        brickDark,
      );
      trim(out, x, z, 16.98, width + 0.48, depth + 0.48, 0.34);
      roof(out, x, z, width + 1.65, depth + 1.16, 17.35, 8.7, tile);
      if (detail > 1) {
        trim(out, x, z, 25.61, 2.48, 2.6, 0.35, cream);
        roof(out, x, z, 2.7, 2.76, 25.97, 0.63, tileDark);
      }
    }
  box(out, 'wall', [-14.84, 12.23, 54.15], [13.43, 21.19, 86.82], brickDark);
  trim(out, -0.68, 70.47, 20.87, 29.64, 34.08, 0.42);
  roof(out, -0.68, 70.5, 29.5, 33.67, 21.43, 5.49, tileDark);
  loft(
    out,
    'skylight',
    [edges(-0.68, 70.5, 26.37, 3.6, 4.1), edges(-0.68, 70.5, 27.2, 2.8, 3.2)],
    glass,
  );
  porticos(out, detail);
}
export const buildSkyline = outward((out) => complex(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => complex(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => complex(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => complex(out, 3), { grade: -4 });
