/** The four faceted GFRC halls, glazed public lobby, and five two-storey link bridges. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { joinedPath } from '../../../../../../../../packages/worldgen/scripts/joined-path.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { campus } from './campus-plan.mjs';

export const surfaces = {
  panel: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  lining: { graph: 'wood_plain', slot: 'trim', roughness: 0.8, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.13 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.17 },
  water: { localRef: 'palette:#fffffe', slot: 'foundation', roughness: 0.18, metallic: 0.3 },
};

const chalk = [0.895, 0.895, 0.86];
const lining = [0.47, 0.22, 0.108];
const cream = [0.82, 0.818, 0.775];
const grey = [0.735, 0.75, 0.751];
const zinc = [0.69, 0.708, 0.7];
const sill = [0.43, 0.48, 0.48];
const glass = [0.159, 0.277, 0.31];
const darkGlass = [0.113, 0.199, 0.228];
const glassRoof = [0.225, 0.322, 0.34];
const stone = [0.61, 0.598, 0.553];
const roof = [0.514, 0.535, 0.52];
const pool = [0.088, 0.148, 0.149];
const poolHeight = 0.43;
const tint = (color, scale) => color.map((value) => value * scale);
const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const atHeight = ([x, z], y) => [x, y, z];
const face = (out, slot, vertices, color) =>
  quad(out, slot, vertices, normalFor(vertices[0], vertices[1], vertices[2]), color);

function top(out, slot, ring, heights, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const vertices = triangles
      .slice(i, i + 3)
      .map((index) => atHeight(ring[index], heights[index]));
    if (normalFor(...vertices)[1] < 0) vertices.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      vertices,
      normalFor(...vertices),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function clad(out, tier, hall, index) {
  const { base, roof: outline, heights, windows } = hall;
  const center = outline[0].map(
    (_, axis) => outline.reduce((sum, point) => sum + point[axis], 0) / outline.length,
  );
  const palette = [cream, grey, chalk, zinc];
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const foot = atHeight(base[i], 0);
    const nextFoot = atHeight(base[j], 0);
    const high = atHeight(outline[i], heights[i]);
    const nextHigh = atHeight(outline[j], heights[j]);
    const middle = lerp(foot, nextFoot, 0.5);
    const dx = nextFoot[0] - foot[0];
    const dz = nextFoot[2] - foot[2];
    const length = Math.hypot(dx, dz);
    const reverse = -dz * (middle[0] - center[0]) + dx * (middle[2] - center[1]) < 0;
    const sign = reverse ? -1 : 1;
    const surface = (u, v, offset = 0) => {
      const position = lerp(lerp(foot, nextFoot, u), lerp(high, nextHigh, u), v);
      position[0] -= (dz / length) * offset * sign;
      position[2] += (dx / length) * offset * sign;
      return position;
    };
    const region = (slot, u0, u1, l0, l1, h0, h1, color, offset = 0) => {
      const vertices = [
        surface(u0, l0, offset),
        surface(u1, l1, offset),
        surface(u1, h1, offset),
        surface(u0, h0, offset),
      ];
      face(out, slot, reverse ? vertices.reverse() : vertices, color);
    };
    const color = tint(palette[index], [1, 0.967, 0.915][i % 3]);
    const opening = windows.find(([edge]) => edge === i);
    region('foundation', 0, 1, 0, 0, 0.035, 0.035, stone);
    if (opening) {
      const [, start, end, bottom, ceiling, low = bottom - 0.075, upper = ceiling - 0.11] = opening;
      region('panel', 0, start, 0.035, 0.035, 1, 1, color);
      region('panel', end, 1, 0.035, 0.035, 1, 1, color);
      region('panel', start, end, 0.035, 0.035, low, bottom, color);
      region('panel', start, end, ceiling, upper, 1, 1, color);
      region(
        'glass',
        start,
        end,
        low,
        bottom,
        ceiling,
        upper,
        tint(glass, index === 2 ? 1.16 : 1),
        -0.13,
      );
      for (const [lower, left, right] of [
        [true, low, bottom],
        [false, ceiling, upper],
      ]) {
        const a = surface(start, left);
        const b = surface(end, right);
        const c = surface(end, right, -0.14);
        const d = surface(start, left, -0.14);
        const vertices = [a, b, c, d];
        face(out, 'frame', lower === reverse ? vertices.reverse() : vertices, zinc);
      }
      const divisions =
        tier === 'master' ? Math.max(3, Math.ceil((length * (end - start)) / 2.2)) : 4;
      for (let pane = 1; pane < divisions; pane++) {
        const t = pane / divisions;
        const u = start + (end - start) * t;
        const y0 = low + (bottom - low) * t;
        const y1 = ceiling + (upper - ceiling) * t;
        const half = 0.077 / length;
        region('frame', u - half, u + half, y0, y0, y1, y1, sill, -0.105);
        if (tier === 'master' && i !== 1) {
          const fin = [
            surface(u, y0, -0.1),
            surface(u + 0.19 / length, y0 + 0.025, 0.16),
            surface(u - 0.08 / length, y1 - 0.024, 0.23),
            surface(u, y1, -0.1),
          ];
          face(out, 'frame', fin, chalk);
          face(out, 'frame', fin.reverse(), tint(chalk, 0.85));
        }
      }
    } else if (i === [2, 2, 1, 5][index]) {
      // Estimate the warm inner lining at the bridge landings as a diagonal inset.
      region('panel', 0, 1, 0.035, 0.035, 0.14, 0.38, color);
      region('lining', 0, 1, 0.14, 0.38, 0.91, 0.76, lining);
      region('panel', 0, 1, 0.91, 0.76, 1, 1, color);
    } else {
      region('panel', 0, 1, 0.035, 0.035, 1, 1, color);
    }
    if (tier === 'master' && !opening) {
      const bays = Math.ceil(length / 3.3);
      for (let k = 1; k < bays; k++) {
        const u = k / bays;
        region(
          'panel',
          u - 0.025 / length,
          u + 0.025 / length,
          0.037,
          0.037,
          0.997,
          0.997,
          tint(color, 0.87),
          0.018,
        );
      }
      for (const row of [0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88])
        region(
          'panel',
          0.003,
          0.997,
          row - 0.001,
          row - 0.001,
          row + 0.001,
          row + 0.001,
          tint(color, 0.88),
          0.016,
        );
    }
  }
  top(out, 'roof', outline, heights, cream);
  const inner = outline.map((point) => lerp(point, center, 0.17));
  top(
    out,
    'roof',
    inner,
    heights.map((y) => y + 0.09),
    roof,
  );
  if (tier === 'master') {
    const crown = heights.reduce((sum, value) => sum + value, 0) / heights.length;
    for (const dx of [-4.2, 1.8]) {
      box(
        out,
        'frame',
        [center[0] + dx, crown - 0.45, center[1] - 3.3],
        [center[0] + dx + 2.6, crown + 0.68, center[1] + 2.1],
        zinc,
      );
    }
  }
}

function miteredSides(stations, width) {
  const half = width / 2;
  const section = [
    [half, 0],
    [0, 1],
    [-half, 0],
    [0, -1],
  ];
  const { rings } = joinedPath(
    stations.map((station) => atHeight(station, 0)),
    half,
    4,
    false,
    section,
  );
  return rings.map(([left, , right]) => ({
    left: [left[0], left[2]],
    right: [right[0], right[2]],
  }));
}

function bridge(out, tier, link) {
  const { stations, width, bottom, height } = link;
  const edges = miteredSides(stations, width);
  for (let i = 0; i < stations.length - 1; i++) {
    const a = edges[i];
    const b = edges[i + 1];
    const centerLength = Math.hypot(
      stations[i + 1][0] - stations[i][0],
      stations[i + 1][1] - stations[i][1],
    );
    const panels = Math.max(1, Math.round(centerLength / 5.7));
    for (const side of ['left', 'right']) {
      const pick = (u, y, inset = 0) => {
        const p = lerp(a[side], b[side], u);
        const c = lerp(stations[i], stations[i + 1], u);
        return atHeight(lerp(p, c, inset), bottom + y);
      };
      const skin = (u0, u1, lo, hi, offset, slot, color) => {
        const points = [
          pick(u0, lo, offset),
          pick(u1, lo, offset),
          pick(u1, hi, offset),
          pick(u0, hi, offset),
        ];
        face(out, slot, side === 'left' ? points : points.reverse(), color);
      };
      skin(0, 1, 0.5, height - 0.6, 0.035, 'glass', glass);
      skin(0, 1, 0, 0.54, 0, 'frame', chalk);
      skin(0, 1, height - 0.62, height, 0, 'frame', chalk);
      skin(0, 1, height * 0.44, height * 0.49, 0.026, 'frame', grey);
      for (let panel = 0; panel < panels; panel++) {
        const u = panel / panels;
        const v = (panel + 1) / panels;
        const exterior = link.name === 'river bridge' || link.name === 'station bridge';
        const flip = exterior ? side === 'left' : (panel + i) % 2 === 0;
        const lo = 0.62;
        const hi = height - 0.64;
        const thick = Math.min((exterior ? 0.62 : 0.47) / centerLength, (v - u) / 6);
        const truss = [
          pick(u, flip ? lo : hi),
          pick(u + thick, flip ? lo : hi),
          pick(v, flip ? hi : lo),
          pick(v - thick, flip ? hi : lo),
        ];
        face(out, 'frame', (side === 'left') === flip ? truss : truss.reverse(), chalk);
        if (exterior) skin(u, u + thick * 0.76, lo, hi, 0, 'frame', chalk);
        if (tier !== 'skyline') {
          const mid = (u + v) / 2;
          const half = 0.055 / centerLength;
          skin(mid - half, mid + half, lo, hi, 0.028, 'frame', sill);
          if (tier === 'master') {
            const rail = 0.085 / centerLength;
            skin(v - rail, v, lo, hi, 0.024, 'frame', grey);
          }
        }
      }
    }
    top(out, 'roof', [a.left, b.left, b.right, a.right], Array(4).fill(bottom + height), cream);
    const soffit = [a.left, b.left, b.right, a.right]
      .reverse()
      .map((point) => atHeight(point, bottom));
    if (normalFor(...soffit.slice(0, 3))[1] > 0) soffit.reverse();
    face(out, 'lining', soffit, lining);
  }
}

function lobby(out, tier) {
  const topHeight = 7.38;
  for (const ring of campus.lowerLobby) {
    top(
      out,
      'foundation',
      ring,
      ring.map(() => 0.14),
      stone,
    );
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = tier === 'master' ? Math.ceil(size / 2.6) : Math.ceil(size / 7.5);
      const edge = Array.from({ length: count + 1 }, (_, j) => lerp(a, b, j / count));
      for (let j = 0; j < count; j++) {
        const p = edge[j];
        const q = edge[j + 1];
        face(
          out,
          'glass',
          [atHeight(q, 0.14), atHeight(p, 0.14), atHeight(p, topHeight), atHeight(q, topHeight)],
          tint(darkGlass, 0.95 + ((3 * j + i) % 5) * 0.09),
        );
        if (tier !== 'skyline') {
          tube(out, 'frame', atHeight(p, 0.14), atHeight(p, topHeight), 0.048, zinc, 4);
          const node = lerp(p, q, 0.96);
          face(
            out,
            'frame',
            [atHeight(q, 3.52), atHeight(p, 3.52), atHeight(p, 3.62), atHeight(q, 3.62)],
            sill,
          );
          if (tier === 'master' && j === Math.floor(count / 2)) {
            tube(out, 'frame', atHeight(node, 0.16), atHeight(node, 2.59), 0.075, zinc, 4);
          }
        }
      }
    }
  }
  for (const ring of campus.roofGlazing) {
    top(
      out,
      'glass',
      ring,
      ring.map(() => topHeight + 0.25),
      glassRoof,
    );
    if (tier === 'skyline') continue;
    for (let rail = 1; rail < 8; rail++) {
      const where = rail / 8;
      const a = lerp(ring[1], ring[0], where);
      const b = lerp(ring[1], ring[ring.length - 1], where);
      tube(
        out,
        'frame',
        atHeight(a, topHeight + 0.29),
        atHeight(b, topHeight + 0.29),
        0.089,
        zinc,
        4,
      );
    }
  }
}

function juilliard(out, tier) {
  campus.roofs.forEach((hall, index) => clad(out, tier, hall, index));
  campus.links.forEach((link) => bridge(out, tier, link));
  lobby(out, tier);
  for (const ring of campus.poolEdges) {
    top(
      out,
      'water',
      ring,
      ring.map(() => poolHeight),
      pool,
    );
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      face(
        out,
        'foundation',
        [atHeight(b, 0), atHeight(a, 0), atHeight(a, poolHeight), atHeight(b, poolHeight)],
        stone,
      );
    }
  }
}

export const buildMaster = (out) => juilliard(out, 'master');
export const buildDistrict = (out) => juilliard(out, 'district');
export const buildSkyline = (out) => juilliard(out, 'skyline');
