/** Converging reinforced-concrete spiral bands and open foundation arches. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.87, metallic: 0 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.2 },
};
const warm = [0.68, 0.638, 0.557];
const pale = [0.76, 0.73, 0.665];
const shadow = [0.527, 0.496, 0.431];
const paving = [0.47, 0.452, 0.427];
const metal = [0.316, 0.32, 0.3];

const theta = (run, offset) => offset + 2.8 * Math.PI * run;
const radius = (run) => 0.52 + 6.17 * Math.pow(1 - run, 0.89);
const y = (run) => 2.45 + 15.1 * run;
const polar = (r, height, a) => [r * Math.sin(a), height, r * Math.cos(a)];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function section(run, offset) {
  const r = radius(run);
  const inner = r - 1.76 + 1.55 * run;
  const top = y(run);
  const drop = 1.22 - 0.44 * run;
  const angle = theta(run, offset);
  return [
    polar(r, top, angle),
    polar(inner, top - 0.13, angle),
    polar(inner, top - drop, angle),
    polar(r + 0.04, top - drop, angle),
  ];
}
function ribbon(out, offset, segments, rail) {
  const sections = Array.from({ length: segments + 1 }, (_, i) => section(i / segments, offset));
  for (let step = 0; step < segments; step++) {
    const a = sections[step];
    const b = sections[step + 1];
    for (let i = 0; i < a.length; i++) {
      const next = (i + 1) % a.length;
      face(out, 'concrete', [a[i], b[i], b[next], a[next]], i === 2 ? shadow : warm);
    }
  }
  face(out, 'concrete', sections[0], shadow);
  face(out, 'concrete', sections.at(-1).slice().reverse(), pale);
  if (rail) {
    const railPoints = sections
      .filter((_, i) => i % 2 === 0)
      .map(([p]) => [p[0], p[1] + 0.29, p[2]]);
    tubePath(out, 'rail', railPoints, 0.045, metal, 4);
  }
}
function monument(out, level) {
  const segments = level === 'master' ? 44 : level === 'district' ? 24 : 14;
  tube(out, 'paving', [0, 0, 0], [0, 0.54, 0], 8.48, paving, 18);
  tube(out, 'paving', [0, 0.54, -0.17], [0, 1.13, -0.17], 7.28, pale, 18);
  for (let i = 0; i < 13; i++) {
    const y0 = i * 0.188;
    const outer = 11.3 - i * 0.352;
    box(out, 'paving', [-3.05, y0, 5.55], [3.05, y0 + 0.188, outer], paving);
  }
  box(out, 'paving', [-2.12, 1.13, -7.41], [2.12, 2.18, -5.62], shadow);

  for (const offset of [0, Math.PI]) {
    ribbon(out, offset, segments, level === 'master');
    for (const fraction of [0.04, 0.15, 0.3]) {
      const r = radius(fraction) - 0.45;
      const a = theta(fraction, offset);
      const base = polar(r * 0.87, 0.9, a);
      const landing = polar(r, y(fraction) - 0.72, a);
      tube(out, 'concrete', base, landing, 0.35, shadow, 5);
    }
  }
  tube(out, 'concrete', [0, 1.0, 0], [0, 16.91, 0], 0.57, shadow, 7);
  tube(out, 'concrete', [0, 16.83, 0], [0, 18.11, 0], 0.41, pale, 7);
  tube(out, 'concrete', [0, 18.11, 0], [0, 19.4, 0], 0.17, pale, 7);
}
export const buildMaster = (out) => monument(out, 'master');
export const buildDistrict = (out) => monument(out, 'district');
export const buildSkyline = (out) => monument(out, 'skyline');
