/** Named UB Tower and its circular terrace at the northern end of UB City. */
import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, prism, profile, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.76 },
  plinth: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.91 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.6 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.32, roughness: 0.53 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'blue-gray office glazing', roughness: 0.29, metallic: 0.12 },
  spire: { slot: 'roof', graph: 'concrete_plain', roughness: 0.7 },
  sign: { slot: 'trim', localRef: 'palette:#ffffff', name: 'blue rooftop emblem', roughness: 0.5 },
};
const pale = rgb('e2ded5');
const cornice = rgb('ece8df');
const paved = rgb('ada79c');
const stoneBase = rgb('8b8782');
const asphalt = rgb('77797b');
const granite = rgb('5d5e62');
const graniteDark = rgb('45474c');
const spireStone = rgb('b7a27d');
const spirePale = rgb('d3c6aa');
const collar = rgb('3b3a3c');
const signBlue = rgb('27407e');
const shadow = rgb('33475a');
const blue = rgb('55799a');
const blueLight = rgb('6d92ad');
const floorLine = rgb('3f5a72');
const terraceY = 7.85;
// Heights scaled from the 2020 distant photograph of the east-southeast face (mapped as 25.12 m wide), with
// the published 123 m at the tip: granite base, shaft shoulder, upper block, two setbacks, spire.
const Y = { base: 18.9, shoulder: 65.7, middle: 76.8, block: 86.8, setback: 91.1, crown: 94.7, tip: 123 };
const shaftHalf = [11.36, 12.56];
const blockHalf = [9.25, 10.6];
// Half widths of the dark granite bay on each face: outer edge and glass.
const recessBay = { outer: 3.45, inner: 2.02 };
const flushBay = { outer: 3.9, inner: 2.25 };
const recessZ = 8.73;

/**
 * A box on one face: u runs along the face, d is the distance of its two ends from the tower axis. The end toward the
 * axis is buried and not drawn; `ends` false also leaves out top and bottom where a cornice and the base cover them.
 */
function onFace(out, face, slot, [u0, u1], [y0, y1], [d0, d1], color, ends = true) {
  const at = {
    front: (u, y, d) => [u, y, d],
    back: (u, y, d) => [-u, y, -d],
    right: (u, y, d) => [d, y, -u],
    left: (u, y, d) => [-d, y, u],
  }[face];
  const sides = [
    [[u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]],
    [[u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]],
    [[u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]],
  ];
  if (ends)
    sides.push(
      [[u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]],
      [[u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]],
    );
  for (const side of sides) {
    const points = side.map((p) => at(...p));
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
}
const faces = [
  ['front', 0, 1, recessBay],
  ['back', 0, 1, flushBay],
  ['right', 1, 0, flushBay],
  ['left', 1, 0, flushBay],
];
/** Piers of one wall section from the bay to the corner, as fractions of its length. */
const shaftPiers = [[0.175, 0.28], [0.525, 0.63], [0.785, 1]];
const blockPiers = [[0, 0.13], [0.2, 0.31], [0.69, 0.8], [0.87, 1]];

function walls(out, detail) {
  const [sx, sz] = shaftHalf;
  const [bx, bz] = blockHalf;
  const inset = 0.42;
  // Glass bodies. The front bay is a slot between the two halves of the front, open from the base to the top.
  box(out, 'glass', [-sx + inset, Y.base - 0.4, -sz + inset], [sx - inset, Y.shoulder - 0.3, recessZ], blue);
  box(out, 'glass', [-bx + inset, Y.shoulder - 0.4, -bz + inset], [bx - inset, Y.block - 0.3, recessZ + 0.02], blueLight);
  for (const s of [-1, 1]) {
    const [a, b] = [s * (recessBay.outer - 0.5), s * (sx - inset)].sort((p, q) => p - q);
    box(out, 'glass', [a, Y.base - 0.4, recessZ - 0.3], [b, Y.shoulder - 0.3, sz - inset], blue);
    const [c, d] = [s * (recessBay.outer - 0.5), s * (bx - inset)].sort((p, q) => p - q);
    box(out, 'glass', [c, Y.shoulder - 0.4, recessZ - 0.3], [d, Y.block - 0.3, bz - inset], blueLight);
  }
  for (const [face, along, across, bay] of faces) {
    const lower = { half: shaftHalf[along], depth: shaftHalf[across] };
    const upper = { half: blockHalf[along], depth: blockHalf[across] };
    const recessed = bay === recessBay;
    for (const s of [-1, 1]) {
      const span = (half, [u, v]) =>
        [bay.outer + (half - bay.outer) * u, bay.outer + (half - bay.outer) * v].map((n) => n * s).sort((p, q) => p - q);
      // The far level has two wider piers with the same share of white as the three near ones.
      const plan = detail ? shaftPiers : [[0.3, 0.56], [0.74, 1]];
      for (const [i, pier] of plan.entries()) {
        const corner = i === plan.length - 1;
        // Side faces carry the corner itself, so no two piers share a corner plane.
        const [u0, u1] = span(lower.half, pier);
        const trim = corner && along === 0 ? 0.015 : 0;
        onFace(out, face, 'stone', s > 0 ? [u0, u1 - trim] : [u0 + trim, u1], [Y.base, Y.shoulder - 0.3], [lower.depth - 1.2, lower.depth], pale, false);
      }
      if (detail) {
        for (const [i, pier] of blockPiers.entries()) {
          const corner = i === blockPiers.length - 1;
          const [u0, u1] = span(upper.half, pier);
          const trim = corner && along === 0 ? 0.015 : 0;
          onFace(out, face, 'stone', s > 0 ? [u0, u1 - trim] : [u0 + trim, u1], [Y.shoulder, Y.block - 0.3], [upper.depth - 1.2, upper.depth], pale, false);
        }
      } else onFace(out, face, 'stone', span(upper.half, [0.5, 1]), [Y.shoulder, Y.block - 0.3], [upper.depth - 1.2, upper.depth - (along === 0 ? 0 : 0.015)], pale, false);
      // Cornices stop at the granite bay on both sides.
      const band = (half, y0, y1, depth, reach) => {
        const [u0, u1] = [bay.outer - 0.02, half + reach - (along === 0 ? 0.015 : 0)].map((n) => n * s).sort((p, q) => p - q);
        onFace(out, face, 'stone', [u0, u1], [y0, y1], [depth - 1.6, depth + reach], cornice);
      };
      band(lower.half, Y.shoulder - 1.5, Y.shoulder, lower.depth, 0.32);
      if (detail) band(upper.half, Y.middle - 0.65, Y.middle + 0.65, upper.depth, 0.45);
      band(upper.half, Y.block - 2.85, Y.block, upper.depth, 0.55);
      // Granite jambs of the middle bay.
      // Far away, one dark panel behind the glass stands for both jambs of a flush bay.
      if (!detail && !recessed && s < 0) continue;
      const jamb = detail || recessed ? [bay.inner * s, bay.outer * s].sort((p, q) => p - q) : [-bay.outer, bay.outer];
      onFace(out, face, 'granite', jamb, [Y.base, Y.shoulder + (recessed ? 0.12 : 0.5)], [recessed ? recessZ - 0.1 : lower.depth - 1.2, lower.depth + 0.12], graniteDark);
      onFace(out, face, 'granite', jamb, [Y.shoulder, Y.block + (recessed ? 0.1 : 0.7)], [recessed ? recessZ - 0.1 : upper.depth - 1.2, upper.depth + (recessed ? -0.35 : 0.12)], graniteDark);
    }
    if (!recessed) {
      const head = [-bay.inner - 0.1, bay.inner + 0.1];
      if (detail) onFace(out, face, 'granite', head, [Y.block - 2.1, Y.block + 0.68], [upper.depth - 1.2, upper.depth + 0.1], graniteDark);
      onFace(out, face, 'glass', head, [Y.base, Y.shoulder + 0.3], [lower.depth - 1.2, lower.depth + (detail ? -0.18 : 0.2)], blue, false);
      onFace(out, face, 'glass', head, [Y.shoulder, Y.block - 2], [upper.depth - 1.2, upper.depth + (detail ? -0.18 : 0.2)], blueLight, false);
    }
    if (!detail) continue;
    // One dark spandrel line a floor, behind the piers: twelve floors of the shaft, five of the block.
    const lines = (count, y0, y1, half, depth) => {
      const step = detail === 1 ? 2 : 1;
      for (let i = step; i < count; i += step) {
        const y = y0 + ((y1 - y0) * i) / count;
        const d = [depth - inset - 0.2, depth - inset + 0.07];
        if (recessed) for (const s of [-1, 1]) onFace(out, face, 'glass', [bay.outer * s, (half - 0.5) * s].sort((p, q) => p - q), [y - 0.24, y + 0.24], d, floorLine);
        else onFace(out, face, 'glass', [-half + 0.5, half - 0.5], [y - 0.24, y + 0.24], d, floorLine);
        const at = recessed ? recessZ : depth - 0.18;
        onFace(out, face, 'glass', [-bay.inner - 0.05, bay.inner + 0.05], [y - 0.24, y + 0.24], [at - 0.3, at + 0.07], floorLine);
      }
    };
    lines(12, Y.base, Y.shoulder - 1.5, lower.half, lower.depth);
    lines(5, Y.shoulder, Y.block - 2.85, upper.half, upper.depth);
    if (detail < 3) continue;
    // Mullions halve the wide windows and the middle bay.
    for (const [half, depth, y0, y1, wide] of [
      [lower.half, lower.depth, Y.base, Y.shoulder - 1.4, [0.4, 0.4]],
      [upper.half, upper.depth, Y.shoulder, Y.block - 2.7, [0.5, 0.5]],
    ]) {
      for (const s of [-1, 1]) {
        const u = s * (bay.outer + (half - bay.outer) * wide[0]);
        onFace(out, face, 'frame', [u - 0.05, u + 0.05], [y0, y1], [depth - inset - 0.1, depth - inset + 0.12], floorLine);
      }
      const at = recessed ? recessZ : depth - 0.18;
      for (const u of [-0.67, 0.67]) onFace(out, face, 'frame', [u - 0.05, u + 0.05], [y0, y1], [at - 0.1, at + 0.12], floorLine);
    }
  }
}

function granitePodium(out, detail) {
  const [sx, sz] = shaftHalf;
  const floor = terraceY + 0.12;
  box(out, 'granite', [-sx - 1.6, terraceY - 0.3, -sz - 1.6], [sx + 1.6, floor + 0.3, sz + 3.4], paved);
  prism(out, 'glass', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * (sx - 1.55), b * (sz - 1.55)]), floor, 16.2, shadow);
  box(out, 'granite', [-sx - 0.45, 15.6, -sz - 0.45], [sx + 0.45, Y.base - 0.55, sz + 0.45], granite);
  box(out, 'granite', [-sx - 0.8, Y.base - 0.6, -sz - 0.8], [sx + 0.8, Y.base, sz + 0.8], graniteDark);
  const pier = (x, z, w, d, top = 15.8) =>
    box(out, 'granite', [x - w / 2, floor, z - d / 2], [x + w / 2, top, z + d / 2], granite);
  for (const x of [-1, 1]) for (const z of [-1, 1]) pier(x * (sx - 1), z * (sz - 1), 2.7, 2.7);
  if (!detail) return;
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    pier(x * 4.1, z * (sz - 0.75), 1.6, 1.9);
    pier(x * 7.0, z * (sz - 0.75), 1.1, 1.9);
    pier(x * (sx - 0.75), z * 4.4, 1.9, 1.6);
    pier(x * (sx - 0.75), z * 7.6, 1.9, 1.1);
  }
  // The low granite wing along the east-southeast side, with three glazed doors.
  box(out, 'granite', [sx + 0.2, terraceY - 0.25, -12.2], [sx + 4.4, 14.2, 5.4], granite);
  box(out, 'granite', [sx + 0.1, 14.1, -12.7], [sx + 4.9, 14.75, 5.9], graniteDark);
  for (const z of [-9.2, -3.4, 2.4])
    box(out, 'glass', [sx + 4.2, floor + 0.3, z - 1.3], [sx + 4.48, 12.6, z + 1.3], blueLight);
}

function terrace(out, detail) {
  const sides = [16, 28, 44, 56][detail];
  const ring = (y, rx, rz) => radialRing(y, rx, rz, sides, [-0.58,-0.89]);
  loft(out, 'plinth', [ring(0,29.93,29.78), ring(6.05,30.09,30.0),ring(7.18,30.18,30.06)], stoneBase);
  loft(out, 'stone', [ring(7.16,30.26,30.15),ring(terraceY,30.26,30.15)], paved);
  // A low terrace edge stops on either side of the south access ramp.
  const rail = ring(terraceY+0.65,29.55,29.45);
  for (let i = 0; i < rail.length; i++) {
    const a = rail[i];
    const b = rail[(i+1)%rail.length];
    if (Math.abs((a[0]+b[0])/2)<6.5 && a[2]>20 && b[2]>20) continue;
    if (detail === 0) continue;
    beam(out, 'stone', a,b,0.28,0.64,pale);
  }
  box(out, 'plinth', [-5.04,6.98,28.5],[2.64,terraceY,31.65],paved);
}

function roadToTerrace(out, detail) {
  const north = { z: 31.35, y: terraceY, left: -5.30, right: 1.91 };
  const south = { z: 96.85, y: 1.28, left: -8.25, right: -2.17 };
  const stations = detail === 0 ? [north, south] : [north,
    { z: 51.0, y: 6.59, left: -6.18, right: 0.69 },
    { z: 73.0, y: 4.41, left: -7.17, right: -0.68 },
    south,
  ];
  const pier = (from, to) => {
    const z = (from.z + to.z) / 2;
    const y = (from.y + to.y) / 2;
    const x = (from.left + from.right + to.left + to.right) / 4;
    box(out,'plinth',[x-0.64,0,z-1.16],[x+0.64,y-0.58,z+1.16],stoneBase);
  };
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i-1];
    const b = stations[i];
    const leftA = [a.left, a.y, a.z];
    const rightA = [a.right, a.y, a.z];
    const leftB = [b.left, b.y, b.z];
    const rightB = [b.right, b.y, b.z];
    const below = ([x,y,z]) => [x,y-0.56,z];
    const rail = ([x,y,z]) => [x,y+0.47,z];
    for (const [slot,points,tint] of [
      ['plinth',[leftA,leftB,rightB,rightA],asphalt],
      ['plinth',[below(rightA),below(rightB),below(leftB),below(leftA)],stoneBase],
      ['stone',[below(leftA),below(leftB),leftB,leftA],stoneBase],
      ['stone',[below(rightB),below(rightA),rightA,rightB],stoneBase],
    ]) quad(out,slot,points,normalFor(...points.slice(0,3)),tint);
    beam(out,'stone',rail(leftA),rail(leftB),0.24,0.66,paved);
    beam(out,'stone',rail(rightA),rail(rightB),0.24,0.66,paved);
    if (detail > 0) pier(a,b);
  }
}

function sign(out, face, depth, scale, detail) {
  // The operator's blue emblem on two faces, reduced to its letters and three wing blades.
  const at = (u0, u1, y0, y1) =>
    onFace(out, face, 'sign', [u0 * scale, u1 * scale], [91.3 + y0 * scale, 91.3 + y1 * scale], [depth, depth + 0.35], signBlue);
  if (detail < 2) {
    at(-2.4, 2.4, 0, 5.4);
    return;
  }
  at(-2.5, -1.8, 0.7, 3); at(-0.9, -0.2, 0.7, 3); at(-2.5, -0.2, 0, 0.72);
  at(0.2, 0.9, 0, 3); at(0.85, 2.3, 0, 0.62); at(0.85, 2.2, 1.2, 1.8); at(0.85, 2.1, 2.4, 3); at(1.9, 2.5, 0.3, 1.5); at(1.8, 2.35, 1.6, 2.7);
  const blade = (u0, y0, u1, y1, w) => {
    const d = depth + 0.18;
    const p = (u, y) => (face === 'right' ? [d, 91.3 + y * scale, -u * scale] : [u * scale, 91.3 + y * scale, d]);
    beam(out, 'sign', p(u0, y0), p(u1, y1), w, w, signBlue);
  };
  blade(-1.2, 3.5, 2.4, 4.3, 0.85); blade(-0.6, 3.9, -2.5, 5.6, 0.6); blade(-0.3, 4, -1.5, 6.4, 0.55); blade(1.9, 4.3, 2.3, 5.3, 0.6);
}

function crown(out, detail) {
  box(out, 'glass', [-7.05, Y.block - 0.4, -8.55], [7.05, 89.1, 8.55], blueLight);
  box(out, 'stone', [-7.3, 88.7, -8.8], [7.3, Y.setback, 8.8], cornice);
  box(out, 'stone', [-5.5, Y.setback - 0.2, -7.05], [5.5, Y.crown, 7.05], pale);
  // Flared, stepped spire: a cross of thinning fins around a square core, then a tube, a dark collar and the antenna.
  const steps = [[94.5, 4.3, 5.2], [95.7, 3.5, 4.0], [97.2, 2.85, 3.2], [99.6, 2.5, 2.8], [102.8, 2.15, 2.35], [105.9, 1.75, 1.85], [108.6, 1.3, 1.35], [110.9, 0.85, 0.85]];
  if (!detail)
    loft(out, 'spire', [0, 2, 4, 6, 7].map((i) => {
      const [y, wx, wz] = steps[i];
      return [[wx, y, wz], [wx, y, -wz], [-wx, y, -wz], [-wx, y, wz]].map(([a, b, c]) => [a * 0.88, b, c * 0.88]);
    }), spireStone);
  else for (let i = 0; i < steps.length - 1; i++) {
    const [y0, wx, wz] = steps[i];
    const y1 = steps[i + 1][0];
    const fin = 0.3 * wx + 0.25;
    box(out, 'spire', [-wx, y0, -fin], [wx, y1, fin], spireStone);
    box(out, 'spire', [-fin + 0.02, y0, -wz], [fin - 0.02, y1 - 0.02, wz], spireStone);
    box(out, 'spire', [-wx * 0.72, y0, -wz * 0.72], [wx * 0.72, y1 + 0.35, wz * 0.72], spirePale);
  }
  profile(out, [[110.5, 0.5, 0.5, 'spire', spireStone], [116, 0.42, 0.42, 'spire', spireStone], [116, 0.78, 0.78, 'granite', collar],
    [117.8, 0.78, 0.78, 'granite', collar], [118.1, 0.17, 0.17, 'granite', collar], [Y.tip, 0.09, 0.09, 'granite', collar]], detail ? 10 : 5);
  sign(out, 'front', 7.35, 1, detail);
  sign(out, 'right', 5.8, 1.15, detail);
}

function buildTower(out, detail) {
  terrace(out, detail);
  roadToTerrace(out, detail);
  granitePodium(out, detail);
  walls(out, detail);
  crown(out, detail);
}
export const buildSkyline = out => buildTower(out,0);
export const buildDistrict = out => buildTower(out,1);
export const buildStreet = out => buildTower(out,2);
export const buildCloseup = out => buildTower(out,3);
