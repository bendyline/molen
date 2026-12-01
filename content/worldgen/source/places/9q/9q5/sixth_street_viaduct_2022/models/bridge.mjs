import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const colors = {
  concrete: rgb('c1c3bc'),
  pier: rgb('b1b5ac'),
  deck: rgb('6b7373'),
  silver: rgb('8f9b9a'),
  white: rgb('c4cccc'),
};
const joints = [-564, -465, -373, -270, -150, -7, 112, 204, 312, 408, 502.8];
const spanRise = [10.3, 10.9, 12.4, 15.1, 18.3, 17.6, 12.7, 12.8, 11.4, 10.0];
const deckY = 14;
function span(out, x0, x1, rise, detail) {
  const count = [4, 10, 24][detail];
  const hangerCount = [0, 4, 10][detail];
  const mid = (x0 + x1) / 2;
  const path = (t, direction) => {
    const u = Math.sin(Math.PI * t);
    return [x0 + (x1 - x0) * t, deckY + rise * u, direction * (13.55 + u * rise * 0.22)];
  };
  for (const direction of [-1, 1]) {
    const points = Array.from({ length: count + 1 }, (_, i) => path(i / count, direction));
    beamPath(out, 'concrete', points, detail ? 2.55 : 3.08, detail ? 2.05 : 2.7, colors.concrete);
    for (let i = 1; i <= hangerCount; i++) {
      const t = i / (hangerCount + 1);
      const at = path(t, direction);
      if (Math.abs(at[0] - mid) > (x1 - x0) * 0.45) continue;
      beam(
        out,
        'stays',
        at,
        [at[0], deckY + 0.13, direction * 12.65],
        detail === 1 ? 0.27 : 0.155,
        detail === 1 ? 0.27 : 0.155,
        colors.white,
      );
    }
  }
}
function supports(out, detail) {
  for (let i = 0; i < joints.length; i++) {
    if (!detail && i % 2) continue;
    const x = joints[i];
    const bottom = i === 4 || i === 5 || i === 6 ? -7 : -3;
    B(out, 'tower', x, bottom, 0, 4.8, 10.4 - bottom, 6.4, colors.pier);
    if (!detail) continue;
    for (const sign of [-1, 1])
      beam(
        out,
        'tower',
        [x, 6.6, sign * 2.13],
        [x, deckY - 1.03, sign * 13.7],
        4.02,
        4.35,
        colors.pier,
      );
    if (detail === 2) B(out, 'concrete', x, deckY - 2.4, 0, 4.75, 1.42, 28.1, colors.concrete);
  }
}
function ramp(out, detail) {
  if (!detail) return;
  const x0 = 193;
  const z0 = 32;
  const rise = deckY - 0.2;
  const n = detail === 2 ? 46 : 23;
  const a0 = -Math.PI / 2;
  const steps = 1.64;
  const at = (t, r) => [
    x0 + r * Math.cos(a0 + steps * 2 * Math.PI * t),
    deckY - t * rise,
    z0 + r * Math.sin(a0 + steps * 2 * Math.PI * t),
  ];
  const rampPoints = Array.from({ length: n + 1 }, (_, i) => at(i / n, 15.4));
  beamPath(out, 'concrete', rampPoints, 5.1, 0.85, colors.concrete);
  if (detail === 2) {
    for (const side of [-1, 1]) {
      const railing = rampPoints.map(([, y], i) => {
        const [x, , z] = at(i / n, 15.4 + 2.35 * side);
        return [x, y + 1.1, z];
      });
      beamPath(out, 'trim', railing, 0.12, 0.12, colors.silver);
    }
  }
  for (let i = 0; i < 6; i++) {
    const [x, y, z] = at((i + 0.25) / 7, 15.4);
    if (y > 2) beam(out, 'tower', [x, -1.0, z], [x, y - 0.18, z], 1.0, 1.08, colors.pier);
  }
}
function build(out, detail) {
  supports(out, detail);
  for (let i = 0; i < spanRise.length; i++) {
    const start = joints[i];
    const end = joints[i + 1];
    const center = (start + end) / 2;
    const length = end - start;
    B(out, 'concrete', center, deckY - 2.5, 0, length, 2.5, 30.48, colors.concrete);
    if (detail) {
      B(out, 'deck', center, deckY, 0, length, 0.11, 21.8, colors.deck);
      for (const side of [-1, 1]) {
        B(out, 'concrete', center, deckY, side * 12.7, length, 0.15, 3.62, colors.concrete);
      }
    }
    span(out, start, end, spanRise[i], detail);
  }
  if (detail) {
    const length = joints.at(-1) - joints[0];
    const center = (joints.at(-1) + joints[0]) / 2;
    for (const side of [-1, 1])
      B(out, 'trim', center, deckY + 0.64, side * 15.03, length, 0.18, 0.27, colors.silver);
  }
  ramp(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
