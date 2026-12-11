import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import route from '../route-controls.json' with { type: 'json' };
import grade from '../grade-study.json' with { type: 'json' };

export const surfaces = {
  deck: { slot: 'foundation', graph: 'wood_plain', roughness: 0.92 },
  support: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
};

const boards = ['a7a49c', 'a9a59e', 'a29f98', 'ada9a2', 'a4a199'].map(rgb);
const joists = rgb('7c7d72');
const skirt = rgb('96958b');
const curb = rgb('a3a097');
const width = route.widthStudyMetres;
const length = route.totalLength;
const footprint = route.stations;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (a, b) => {
  const x = b[0] - a[0],
    z = b[1] - a[1];
  const d = Math.hypot(x, z);
  return [x / d, z / d];
};
const y0 = Math.floor(route.terrainLimits[0]);

// Top profile is a terrain fit for the draft. The installed join height is measured from
// the rendered adjoining deck before release.
const deck = footprint.map((s, i, points) => {
  const before = points[(i + points.length - 1) % points.length],
    after = points[(i + 1) % points.length];
  const a = unit(before.point, s.point),
    b = unit(s.point, after.point);
  const tangent = [a[0] + b[0], a[1] + b[1]];
  const len = Math.hypot(...tangent);
  const normal = [-tangent[1] / len, tangent[0] / len];
  const half = width / 2 / Math.max(0.7, normal[0] * -b[1] + normal[1] * b[0]);
  const nativeDeck = Math.max(...s.stockGround) + grade.lowerBoardwalkClearanceMetres;
  const joinDistance = Math.min(s.station, length - s.station);
  const fade = Math.max(0, 1 - joinDistance / grade.rampStudyMetres);
  const height =
    nativeDeck + (grade.join.stockWalkDeck - nativeDeck) * fade * fade * (3 - 2 * fade) - y0;
  const [x, z] = s.point;
  return {
    station: s.station,
    sides: [-1, 1].map((side) => [
      x + normal[0] * half * side,
      height,
      z + normal[1] * half * side,
    ]),
    center: [x, height, z],
    ground: s.stockGround.map((h) => h - y0),
  };
});
function face(output, material, corners, out, color) {
  const order =
    normalFor(...corners.slice(0, 3)).reduce((sum, n, i) => sum + n * out[i], 0) < 0
      ? [...corners].reverse()
      : corners;
  quad(output, material, order, normalFor(...order.slice(0, 3)), color);
}
function section(output, a, b, level, segment) {
  const top = [a.sides[0], a.sides[1], b.sides[1], b.sides[0]];
  const bottom = top.map(([x, y, z]) => [x, y - 0.09, z]);
  const span = (b.station || length) - a.station;
  if (level === 3) {
    const count = Math.ceil(span / 0.23);
    for (let i = 0; i < count; i++) {
      const lo = i / count,
        hi = (i + 1) / count;
      const color = boards[(segment * 13 + i * 3) % boards.length];
      face(
        output,
        'deck',
        [
          mix(top[0], top[3], lo),
          mix(top[1], top[2], lo),
          mix(top[1], top[2], hi),
          mix(top[0], top[3], hi),
        ],
        [0, 1, 0],
        color,
      );
    }
  } else {
    face(output, 'deck', top, [0, 1, 0], boards[segment % 3]);
  }
  if (level > 0) face(output, 'deck', bottom, [0, -1, 0], skirt);
  const spanCenter = mix(a.center, b.center, 0.5);
  for (const [i, j] of [
    [0, 3],
    [1, 2],
  ]) {
    const side = mix(top[i], top[j], 0.5);
    face(
      output,
      'deck',
      [top[i], bottom[i], bottom[j], top[j]],
      [side[0] - spanCenter[0], 0, side[2] - spanCenter[2]],
      skirt,
    );
    if (level >= 2) {
      const p = top[i],
        q = top[j];
      const fromJoin = Math.min(a.station, length - a.station, b.station, length - b.station);
      if (fromJoin > 3)
        beam(
          output,
          'deck',
          [p[0], p[1] + 0.012, p[2]],
          [q[0], q[1] + 0.012, q[2]],
          0.045,
          0.055,
          curb,
        );
      if (level === 3)
        beam(
          output,
          'support',
          [p[0], p[1] - 0.16, p[2]],
          [q[0], q[1] - 0.16, q[2]],
          0.13,
          0.09,
          joists,
        );
    }
  }
}
function supports(output, a, level, i) {
  if (level === 0 || i % (level === 1 ? 4 : level === 2 ? 2 : 1) !== 0) return;
  const [left, right] = a.sides;
  const feet = [mix(left, right, 0.12), mix(left, right, 0.88)];
  for (const [j, p] of feet.entries()) {
    const levelGround = a.ground[j * 2];
    const top = p[1] - 0.07;
    if (top - levelGround < 0.06) continue;
    beam(
      output,
      'support',
      [p[0], levelGround - 0.25, p[2]],
      [p[0], top, p[2]],
      0.16,
      0.16,
      joists,
    );
  }
  if (level >= 2) {
    const p = feet[0],
      q = feet[1];
    beam(
      output,
      'support',
      [p[0], p[1] - 0.125, p[2]],
      [q[0], q[1] - 0.125, q[2]],
      0.11,
      0.14,
      joists,
    );
    if (level === 3 && p[1] - a.ground[0] > 0.9 && i % 2 === 0) {
      beam(
        output,
        'support',
        [p[0], a.ground[0] + 0.18, p[2]],
        [q[0], q[1] - 0.2, q[2]],
        0.09,
        0.09,
        joists,
      );
    }
  }
}
function build(output, level) {
  for (const [i, a] of deck.entries()) {
    const b = deck[(i + 1) % deck.length];
    section(output, a, b, level, i);
    supports(output, a, level, i);
  }
}
export const buildSkyline = (output) => build(output, 0);
export const buildDistrict = (output) => build(output, 1);
export const buildStreet = (output) => build(output, 2);
export const buildCloseup = (output) => build(output, 3);
export const buildMaster = buildCloseup;
