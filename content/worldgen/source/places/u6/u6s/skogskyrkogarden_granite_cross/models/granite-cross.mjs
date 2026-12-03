import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
};

const {
  shape,
  axes: { u, v },
} = site;
const role = 'granite';
const primitiveFace = facade([0, 0], u);
const point = (x, y, z) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const unevenStone = ['545250', '5f5e59', '625f5a', '5c5b55', '55534f'].map(rgb);
const grooveTone = rgb('474641');
const beamTone = rgb('5d5a55');
const headTone = rgb('55534f');

function block(out, x0, x1, y0, y1, depth, color) {
  fbox(out, role, primitiveFace, x0, x1, y0, y1, -depth * 0.5, depth * 0.5, color, {
    bottom: true,
  });
}

// Most of the photograph-visible edges are square. Small corner chamfers and shallow
// incised joints catch light up close without interrupting the standing stone silhouette.
function ring(y, x, z, bevel) {
  return [
    [-x + bevel, -z],
    [-x, -z + bevel],
    [-x, z - bevel],
    [-x + bevel, z],
    [x - bevel, z],
    [x, z - bevel],
    [x, -z + bevel],
    [x - bevel, -z],
  ].map(([xx, zz]) => point(xx, y, zz));
}

function bands(out, levels) {
  let bottom;
  for (const [y, x, z, bevel, color] of levels) {
    const top = ring(y, x, z, bevel);
    if (bottom) {
      for (let i = 0; i < top.length; i++) {
        const j = (i + 1) % top.length;
        quad4(out, role, bottom[i], bottom[j], top[j], top[i], color);
      }
    } else {
      fan(out, role, top.slice().reverse(), color);
    }
    bottom = top;
  }
  fan(out, role, bottom, levels.at(-1)[4]);
}

function shaft(out, joints, bevel) {
  const z = shape.depth * 0.5;
  const x = shape.stemBase * 0.5;
  const half = (y) => x - 0.038 * ((y - shape.burial) / (shape.beamLow - shape.burial));
  const levels = [[shape.burial, x, z, bevel, unevenStone[0]]];
  for (const [i, y] of [1.62, 3.14, 4.48].entries()) {
    if (joints) {
      levels.push(
        [y - 0.013, half(y), z, bevel, unevenStone[i]],
        [y - 0.005, half(y) - 0.008, z - 0.008, bevel, grooveTone],
        [y + 0.005, half(y) - 0.008, z - 0.008, bevel, grooveTone],
        [y + 0.013, half(y), z, bevel, unevenStone[i + 1]],
      );
    } else {
      levels.push([y, half(y), z, bevel, unevenStone[i]]);
    }
  }
  levels.push([shape.beamLow + 0.012, half(shape.beamLow), z, bevel, unevenStone[3]]);
  bands(out, levels);
}

export function buildSkyline(out) {
  block(out, -0.401, 0.401, shape.burial, shape.beamLow, shape.depth, unevenStone[2]);
  block(out, -shape.span * 0.5, shape.span * 0.5, shape.beamLow, shape.beamHigh, 0.762, beamTone);
  block(out, -0.381, 0.381, shape.beamHigh, shape.height, shape.depth, headTone);
}

export function buildDistrict(out) {
  shaft(out, false, 0.012);
  block(out, -shape.span * 0.5, shape.span * 0.5, shape.beamLow, shape.beamHigh, 0.762, beamTone);
  block(out, -0.381, 0.381, shape.beamHigh, shape.height, shape.depth, headTone);
}

export function buildStreet(out) {
  shaft(out, true, 0.009);
  bands(out, [
    [shape.beamLow, shape.span * 0.5, 0.381, 0.009, beamTone],
    [shape.beamHigh, shape.span * 0.5, 0.381, 0.009, beamTone],
  ]);
  bands(out, [
    [shape.beamHigh - 0.01, 0.381, 0.367, 0.009, headTone],
    [shape.height, 0.381, 0.367, 0.009, headTone],
  ]);
}

export function buildCloseup(out) {
  shaft(out, true, 0.011);
  bands(out, [
    [shape.beamLow, shape.span * 0.5 - 0.008, 0.373, 0.01, beamTone],
    [shape.beamLow + 0.011, shape.span * 0.5, 0.381, 0.011, unevenStone[2]],
    [shape.beamHigh - 0.011, shape.span * 0.5, 0.381, 0.011, beamTone],
    [shape.beamHigh, shape.span * 0.5 - 0.008, 0.373, 0.011, unevenStone[1]],
  ]);
  bands(out, [
    [shape.beamHigh - 0.01, 0.381, 0.367, 0.011, headTone],
    [shape.height - 0.01, 0.381, 0.367, 0.011, headTone],
    [shape.height, 0.371, 0.357, 0.011, unevenStone[1]],
  ]);
}

export const buildMaster = buildCloseup;
