import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.95),
  crown: surface('trim', 'stone_limestone_raw', 0.93),
};
const tint = palette({
  rubble: 'a29a85',
  buff: 'b6aa91',
  pale: 'beb49e',
  honey: 'b4a387',
  gray: 'aca591',
});
const stoneTints = [tint.buff, tint.pale, tint.honey, tint.gray, tint.buff];
const interpolate = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function build(out, detail) {
  for (const [run, points] of site.pathsEastSouthGrade.entries()) {
    const lastIndex = points.length - 1;
    const normalAt = points.map((_, index) => {
      const a = points[Math.max(0, index - 1)];
      const b = points[Math.min(index + 1, lastIndex)];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      return [dz / length, -dx / length];
    });
    const width = site.widthMetres[run];
    const relief = site.retainedReliefMetres[run];
    const heightAt = (index) => {
      const end = Math.min(index, lastIndex - index);
      return relief * (0.56 + 0.44 * Math.min(end, 1)) + Math.sin((index + 3) * 1.7 + run) * 0.022;
    };
    for (let i = 0; i < lastIndex; i++) {
      const a = points[i],
        b = points[i + 1];
      const point = (t, across, height) => {
        const [x, z, grade] = interpolate(a, b, t);
        const [nx, nz] = interpolate(normalAt[i], normalAt[i + 1], t);
        return [x + nx * across, grade + height, z + nz * across];
      };
      const ring = (start, end, halfWidth, height, taper = 0) => [
        point(start, halfWidth + taper, height(start)),
        point(start, -halfWidth, height(start)),
        point(end, -halfWidth - taper * 0.8, height(end)),
        point(end, halfWidth, height(end)),
      ];
      const coreHeight = (t) => mix(heightAt(i), heightAt(i + 1), t);
      const count = detail + 1;
      const gap = detail === 0 ? 0 : 0.003;
      const division = (j) => {
        const shift = j > 0 && j < count ? Math.sin(j * 3.89 + i * 1.65 + run) * 0.23 : 0;
        return (j + shift) / count;
      };
      for (let j = 0; j < count; j++) {
        const seed = 7 * run + 13 * i + j;
        const start = division(j) + gap;
        const end = division(j + 1) - gap;
        const loss = detail > 1 && seed % 11 === 6 ? 0.052 : 0;
        const wear = detail > 0 ? Math.sin(seed * 2.53) * 0.035 - loss : 0;
        const top = (t) => coreHeight(t) + wear;
        const color = stoneTints[seed % stoneTints.length];
        if (detail < 2) {
          loft(
            out,
            'rubble',
            [ring(start, end, width / 2, () => -0.065), ring(start, end, width / 2, top)],
            color,
          );
          continue;
        }
        const band = (t) => top(t) * 0.43;
        loft(
          out,
          'rubble',
          [ring(start, end, width / 2, () => -0.065), ring(start, end, width / 2, band)],
          tint.rubble,
        );
        const inset = detail === 3 ? 0.032 : 0.014;
        const taper = detail === 3 ? Math.sin(seed * 1.39 + 0.5) * 0.018 : 0.008;
        loft(
          out,
          'crown',
          [
            ring(start, end, width / 2 - inset, (t) => band(t) - 0.018),
            ring(start, end, width / 2 - inset, (t) => top(t) - 0.026),
            ring(start + gap, end - gap, width / 2 - inset - 0.025, top, taper),
          ],
          color,
        );
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
