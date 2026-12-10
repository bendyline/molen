/** Public stairs below a folded roof and star-perforated facade. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  screen: { slot: 'trim', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.68, metallic: 0.22 },
  cobalt: { slot: 'roof', graph: 'metal_painted', roughness: 0.65, metallic: 0.16 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.16 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
};

const stone = rgb('a9a79e');
const plaster = rgb('c1bbb0');
const dark = rgb('787168');
const gray = rgb('888a84');
const bronze = ['b19b80', 'bda88d', '92755f', 'a8876b'].map(rgb);
const pearl = ['d6d3c9', 'e0ddd0', 'c3c1b6', 'd1cbc0'].map(rgb);
const cobalt = ['365c7d', '476984', '4c7191', '526c84'].map(rgb);
const rust = ['965e4e', '9a705e', 'a57964', '865954'].map(rgb);
const glazing = ['465a60', '576d72', '607986', '53686c'].map(rgb);
const green = rgb('82916d');
const slabY = 41.75;
export const footingY = -2.75;
const plan = [
  [-84, 43],
  [-80, 46],
  [-55, 46],
  [61, 46],
  [82, 43],
  [85, 37],
  [85, -42],
  [82, -44],
  [-82, -44],
  [-85, -41],
];

const folds = [
  { x: -88, tipZ: 52, tipY: 40.6, foldZ: 20, foldY: 42.24 },
  { x: -62, tipZ: 75, tipY: 47.4, foldZ: 23, foldY: 44.3 },
  { x: -43, tipZ: 61, tipY: 42.7, foldZ: 19, foldY: 42.25 },
  { x: -22, tipZ: 72, tipY: 45.9, foldZ: 22, foldY: 44.7 },
  { x: -2, tipZ: 61, tipY: 43.7, foldZ: 20, foldY: 42.4 },
  { x: 22, tipZ: 71, tipY: 46.4, foldZ: 17, foldY: 43.55 },
  { x: 43, tipZ: 60, tipY: 42.6, foldZ: 19, foldY: 42.3 },
  { x: 64, tipZ: 69, tipY: 44.5, foldZ: 18, foldY: 43.9 },
  { x: 88, tipZ: 53, tipY: 41.4, foldZ: 17, foldY: 42.15 },
];

const levels = {
  skyline: { screenCell: 21, rows: 2, curtainCell: 14, roofPanels: 1, steps: 5 },
  district: { screenCell: 8.6, rows: 3, curtainCell: 6.5, roofPanels: 3, steps: 8 },
  street: { screenCell: 3.7, rows: 6, curtainCell: 3.2, roofPanels: 5, steps: 11 },
  closeup: { screenCell: 2.8, rows: 8, curtainCell: 2.5, roofPanels: 7, steps: 14 },
};
const tone = (palette, index) => palette[index % palette.length];
const blend = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const lower = ([x, y, z], depth) => [x, y - depth, z];

function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function face(out, slot, F, x0, x1, y0, y1, depth, color) {
  quad(
    out,
    slot,
    F.P(x0, y0, depth),
    F.P(x1, y0, depth),
    F.P(x1, y1, depth),
    F.P(x0, y1, depth),
    color,
  );
}

function curtain(out, F, options, fine, entrance) {
  const inset = entrance ? -1.9 : -0.6;
  face(out, 'wall', F, 0, F.length, 1.68, 16.4, inset - 0.02, dark);
  const count = Math.max(1, Math.round(F.length / options.curtainCell));
  const rows = fine ? 4 : 2;
  const h = entrance ? 14.4 : 10.7;
  for (let j = 0; j < count; j++) {
    const x0 = j * (F.length / count);
    const x1 = (j + 1) * (F.length / count);
    const border = fine ? 0.09 : 0.14;
    for (let k = 0; k < rows; k++) {
      const y0 = 1.76 + (h * k) / rows;
      const y1 = 1.76 + (h * (k + 1)) / rows;
      face(
        out,
        'glazing',
        F,
        x0 + border,
        x1 - border,
        y0 + 0.09,
        y1 - 0.09,
        inset,
        tone(glazing, j + k * 2),
      );
      if (fine && j === 0 && k > 0) {
        fbox(out, 'edge', F, 0, F.length, y0 - 0.08, y0 + 0.08, inset - 0.02, inset + 0.15, gray);
      }
    }
    if (fine && j > 0)
      fbox(out, 'edge', F, x0 - 0.07, x0 + 0.07, 1.76, 1.76 + h, inset - 0.02, inset + 0.15, gray);
  }
  for (let x = 0.28; x < F.length - 0.5; x += 10.4) {
    fbox(out, 'screen', F, x, x + 0.45, 1.68, 16.38, inset - 0.01, 0.32, pearl[2]);
  }
}

function starScreen(out, F, options, index, front) {
  const minY = front ? 16.4 : 20.3;
  const maxY = front ? 36.65 : 35.5;
  const height = (maxY - minY) / options.rows;
  const count = Math.max(1, Math.round(F.length / options.screenCell));
  const width = F.length / count;
  const backing = index === 3 || index === 4 ? bronze[2] : dark;
  face(out, 'bronze', F, 0, F.length, minY, maxY, 0.065, backing);
  if (options.rows === 2) {
    for (let i = 0; i < count; i++) {
      face(
        out,
        'screen',
        F,
        i * width + 0.1,
        (i + 1) * width - 0.1,
        minY,
        maxY,
        0.13,
        tone(pearl, i + index),
      );
    }
    return;
  }
  for (let k = 0; k < options.rows; k++) {
    for (let j = 0; j < count; j++) {
      const project = (x, y, d) => F.P((j + x) * width, minY + (k + y) * height, d);
      const a = project(0.035, 0.035, 0.08);
      const b = project(0.965, 0.035, 0.08);
      const c = project(0.965, 0.965, 0.08);
      const d = project(0.035, 0.965, 0.08);
      const palette = index === 4 && k % 3 === 1 ? bronze : pearl;
      tri(out, 'screen', a, b, project(0.5, 0.44, 0.73), tone(palette, j + k));
      tri(out, 'screen', b, c, project(0.54, 0.5, 0.73), tone(palette, j + k + 2));
      tri(out, 'screen', c, d, project(0.5, 0.56, 0.73), tone(palette, j + k + 1));
      tri(out, 'screen', d, a, project(0.46, 0.5, 0.73), tone(palette, j + k + 3));
    }
  }
}

function hall(out, options, tier) {
  const fine = tier === 'street' || tier === 'closeup';
  extrude(out, 'ground', plan, footingY, 1.68, stone, { top: false });
  extrude(out, 'wall', plan, 16.4, slabY - 0.64, plaster, { top: false });
  extrude(out, 'edge', plan, slabY - 0.64, slabY, gray, { top: false });
  fan(
    out,
    'edge',
    plan.map(([x, z]) => [x, slabY, z]),
    gray,
  );
  for (let i = 0; i < plan.length; i++) {
    const F = wallFace(plan[i], plan[(i + 1) % plan.length]);
    const front = i < 5;
    if (front || i === 5 || i === 9) {
      curtain(out, F, options, fine, i < 4);
      starScreen(out, F, options, i, front);
    } else {
      face(out, 'wall', F, 0, F.length, 1.68, 16.4, 0, plaster);
      for (const y of [8.75, 19.2, 29.88]) {
        const width = F.length - 6;
        face(out, 'glazing', F, 3, 3 + width, y, y + 1.85, 0.042, glazing[0]);
        if (fine) {
          for (let x = 3.5; x < F.length - 3.5; x += 3.15) {
            fbox(out, 'edge', F, x, x + 0.105, y, y + 1.85, 0.054, 0.125, gray);
          }
        }
      }
    }
    if (front) {
      fbox(out, 'screen', F, 0, F.length, 15.91, 16.41, -0.13, 0.53, pearl[0]);
      if (fine) fbox(out, 'screen', F, 0, F.length, 36.6, 37.1, -0.15, 0.54, pearl[1]);
    }
  }
}

function canopy(out, options, tier) {
  const fine = tier === 'street' || tier === 'closeup';
  for (let i = 0; i < folds.length - 1; i++) {
    const a = folds[i];
    const b = folds[i + 1];
    const frontA = [a.x, a.tipY, a.tipZ];
    const frontB = [b.x, b.tipY, b.tipZ];
    const midA = [a.x, a.foldY, a.foldZ];
    const midB = [b.x, b.foldY, b.foldZ];
    const rearA = [a.x, 41.86, -34];
    const rearB = [b.x, 41.86, -34];
    const faceColor = i < 5 ? cobalt : rust;
    const slot = i < 5 ? 'cobalt' : 'bronze';
    for (let j = 0; j < options.roofPanels; j++) {
      const t0 = j / options.roofPanels;
      const t1 = (j + 1) / options.roofPanels;
      const p = blend(frontA, frontB, t0);
      const q = blend(frontA, frontB, t1);
      const r = blend(midA, midB, t1);
      const s = blend(midA, midB, t0);
      tri(out, slot, p, q, r, tone(faceColor, i + (j % 3 === 0 ? 1 : 0)));
      tri(out, slot, p, r, s, tone(faceColor, i + (j % 3 === 1 ? 1 : 0)));
      quad(out, 'bronze', lower(q, 4.2), lower(p, 4.2), lower(s, 2.2), lower(r, 2.2), bronze[0]);
      quad(
        out,
        slot,
        lower(p, 4.2),
        lower(q, 4.2),
        q,
        p,
        tone(faceColor, i + (j % 3 === 0 ? 1 : 0)),
      );
      if (fine) {
        beam(out, 'edge', lower(p, 3.9), lower(r, 2.04), 0.19, 0.19, gray);
        beam(out, 'edge', lower(q, 3.9), lower(s, 2.04), 0.19, 0.19, gray);
      }
    }
    quad(out, 'cobalt', midA, midB, rearB, rearA, tone(cobalt, i + 1));
    if (i === 0) quad(out, slot, lower(midA, 2.2), lower(frontA, 4.2), frontA, midA, faceColor[0]);
    if (i === folds.length - 2) {
      quad(out, slot, lower(frontB, 4.2), lower(midB, 2.2), midB, frontB, faceColor[0]);
    }
  }
}

function plaza(out, options, tier) {
  const steps = options.steps;
  abox(out, 'ground', [-83, -1.65, 43.2], [83, 0.19, 81], stone);
  abox(out, 'ground', [-82, -1.65, 41.5], [82, 1.68, 55.5], stone);
  const run = 15.3;
  const toe = 70.8;
  for (let i = 0; i < steps; i++) {
    const front = toe - (run * i) / steps;
    const height = 0.19 + (1.49 * (i + 1)) / steps;
    abox(out, 'ground', [-81, 0.16, front - run / steps], [81, height, front], stone);
  }
  abox(out, 'lawn', [-83, -0.24, 71.6], [-68, 0.24, 79], green);
  abox(out, 'lawn', [69, -0.24, 71.6], [83, 0.24, 79], green);
  if (tier === 'street' || tier === 'closeup') {
    for (const x of [-79, -47, -16, 16, 47, 79]) {
      beam(out, 'edge', [x, 1.25, toe], [x, 2.73, toe - run], 0.08, 0.08, gray);
      for (let i = 0; i < 5; i++) {
        const z = toe - (run * i) / 4;
        const y = 0.19 + (1.49 * i) / 4;
        beam(out, 'edge', [x, y, z], [x, y + 1.05, z], 0.08, 0.08, gray);
      }
    }
  }
}

function build(out, tier) {
  const options = levels[tier];
  hall(out, options, tier);
  canopy(out, options, tier);
  plaza(out, options, tier);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
