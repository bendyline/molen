/** Interlocking Sandton office wings with rounded curtain walls and slate base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  slate: { graph: 'slate', slot: 'foundation', metallic: 0, roughness: 0.88 },
  floorband: { graph: 'metal_painted', slot: 'wall', metallic: 0.22, roughness: 0.64 },
  reveals: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.57 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.87 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray reflective glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.24,
  },
};
const slate = [0.31, 0.32, 0.3],
  spandrel = [0.091, 0.128, 0.144],
  silver = [0.44, 0.49, 0.49];
const glass = [0.14, 0.29, 0.35],
  azure = [0.23, 0.37, 0.4],
  roof = [0.45, 0.48, 0.47];
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, points, dir, c) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      c,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), c);
}
const upward = [0, 1, 0];

function podium(out, tier) {
  for (const [i, a] of site.terrace.entries()) {
    const b = site.terrace[(i + 1) % site.terrace.length];
    face(
      out,
      'slate',
      [
        [a.x, a.bottom, a.z],
        [b.x, b.bottom, b.z],
        [b.x, b.top, b.z],
        [a.x, a.top, a.z],
      ],
      [b.z - a.z, 0, a.x - b.x],
      tint(slate, 0.89 + 0.055 * (i % 6)),
    );
  }
  for (const points of tier === 0 ? site.terraceCoarse : site.terraceFine) {
    face(out, 'slate', points, upward, tint(slate, 1.05));
  }
  const steps = tier === 0 ? 3 : 6;
  for (const [i, a] of site.steps.slice(0, -1).entries()) {
    const b = site.steps[i + 1];
    for (let j = 0; j < steps; j++) {
      const start = j / steps,
        end = (j + 1) / steps;
      const at = (row, t) => row.front + t * (row.edge - row.front);
      const atY = (row, j) => row.first + ((row.y - row.first) * j) / (steps - 1);
      const ay = atY(a, j),
        by = atY(b, j);
      const aFront = [a.x, ay, at(a, start)],
        bFront = [b.x, by, at(b, start)];
      face(
        out,
        'slate',
        [aFront, bFront, [b.x, by, at(b, end)], [a.x, ay, at(a, end)]],
        upward,
        tint(slate, 1.26),
      );
      face(
        out,
        'slate',
        [
          [a.x, j === 0 ? a.base : atY(a, j - 1), aFront[2]],
          [b.x, j === 0 ? b.base : atY(b, j - 1), bFront[2]],
          bFront,
          aFront,
        ],
        [0, 0, 1],
        tint(slate, 1.11),
      );
    }
  }
}

function glassVolumes(out, tier) {
  const height = 47;
  const levels = [2, 7, 10][tier];
  for (const [i, a] of site.glass.entries()) {
    const b = site.glass[(i + 1) % site.glass.length];
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      length = Math.hypot(dx, dz);
    const normal = [dz / length, 0, -dx / length];
    const at = (t, y, offset = 0) => [
      a[0] + t * dx + normal[0] * offset,
      y,
      a[2] + t * dz + normal[2] * offset,
    ];
    const edge = (slot, left, right, lo, hi, pigment, offset = 0.0) =>
      face(
        out,
        slot,
        [at(left, lo, offset), at(right, lo, offset), at(right, hi, offset), at(left, hi, offset)],
        normal,
        pigment,
      );
    const bays = tier === 0 ? 1 : Math.max(1, Math.round(length / (tier === 1 ? 9.2 : 3.6)));
    const baseColor = tint(glass, 0.71 + 0.04 * (i % 4));
    const foot = (t) => a[1] + t * (b[1] - a[1]);
    const lowGlass = (start, end) =>
      face(
        out,
        'glazing',
        [at(start, foot(start)), at(end, foot(end)), at(end, 12.6), at(start, 12.6)],
        normal,
        baseColor,
      );
    const entryFace = a[0] >= 0 && b[0] < 0 && a[2] > 40 && b[2] > 40;
    if (tier > 0 && entryFace) {
      const left = 0.12,
        right = 0.7;
      const entryHead = Math.max(foot(left), foot(right)) + 4.35;
      lowGlass(0, left);
      lowGlass(right, 1);
      edge('glazing', left, right, entryHead, 12.6, baseColor);
      face(
        out,
        'glazing',
        [
          at(left, foot(left), -0.19),
          at(right, foot(right), -0.19),
          at(right, entryHead, -0.19),
          at(left, entryHead, -0.19),
        ],
        normal,
        tint(glass, 0.3),
      );
      edge('reveals', left, right, entryHead - 0.16, entryHead, silver, 0.03);
      for (const trim of [left, 0.41, right]) {
        edge('reveals', trim - 0.007, trim + 0.007, foot(trim), entryHead, silver, 0.03);
      }
    } else {
      lowGlass(0, 1);
    }
    edge('floorband', 0, 1, 12.6, 13.02, spandrel);
    for (let storey = 0; storey < levels; storey++) {
      const sea = 13.02 + ((height - 13.02) * storey) / levels;
      const cap = 13.02 + ((height - 13.02) * (storey + 1)) / levels;
      const mullion = cap - Math.min(1.03, (cap - sea) * 0.24);
      for (let j = 0; j < bays; j++) {
        const pigment = tint(
          (i + storey) % 5 === 1 ? azure : glass,
          0.86 + 0.058 * ((j + storey + i) % 6),
        );
        edge('glazing', j / bays, (j + 1) / bays, sea, mullion, pigment);
        if (tier === 2 && bays > 1 && j > 0) {
          const half = 0.027 / length;
          edge('reveals', j / bays - half, j / bays + half, sea, mullion, silver, 0.028);
        }
      }
      edge('floorband', 0, 1, mullion, cap, tint(spandrel, 0.93 + 0.045 * ((i + storey) % 4)));
    }
  }
  for (let i = 0; i < site.upperIndices.length; i += 3) {
    const points = site.upperIndices.slice(i, i + 3).map((index) => {
      const [x, , z] = site.glass[index];
      return [x, height, z];
    });
    face(out, 'roof', points, upward, roof);
  }
}

function build(out, tier) {
  podium(out, tier);
  glassVolumes(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
