import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.7, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.73, metallic: 0.24 },
  fascia: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.2 },
  brass: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.55, metallic: 0.39 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.19 },
};
const marble = [0.83, 0.82, 0.73];
const cream = [0.96, 0.92, 0.81];
const gray = [0.58, 0.56, 0.47];
const gold = [0.69, 0.47, 0.24];
const fascia = [0.25, 0.28, 0.23];
const roof = [0.41, 0.43, 0.34];
const glass = [0.21, 0.31, 0.28];
const shadowGlass = [0.14, 0.23, 0.22];
const deck = 3.72;

function outline(radius) {
  return Array.from({ length: 8 }, (_, i) => {
    const theta = ((i + 0.5) * Math.PI) / 4;
    return [Math.cos(theta) * radius, Math.sin(theta) * radius];
  });
}

function point(a, b, t, y) {
  return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
}

function edge(out, slot, a, b, y0, y1, tint) {
  const p = [
    [b[0], y0, b[1]],
    [a[0], y0, a[1]],
    [a[0], y1, a[1]],
    [b[0], y1, b[1]],
  ];
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function glazedHall(out, detail) {
  const walls = outline(31.83);
  prism(out, 'base', outline(36.8), 0, 2.8, gray);
  prism(out, 'marble', outline(40.12), 2.78, deck, marble);
  prism(out, 'fascia', outline(31.58), deck - 0.05, deck + 1.03, fascia);
  prism(out, 'marble', outline(31.88), 22.61, 24.8, cream);
  for (let i = 0; i < 8; i++) {
    const a = walls[i],
      b = walls[(i + 1) % 8];
    edge(out, 'glass', a, b, deck + 0.82, 22.62, i % 2 === 0 ? glass : shadowGlass);
    if (detail === 0) continue;
    const grid = detail === 2 ? 16 : 5;
    for (let j = 0; j <= grid; j++) {
      const t = j / grid;
      beam(out, 'fascia', point(a, b, t, deck + 0.82), point(a, b, t, 22.62), 0.11, 0.145, fascia);
    }
    for (const y of [8.66, 13.57, 18.59])
      beam(out, 'fascia', point(a, b, 0, y), point(a, b, 1, y), 0.18, 0.19, fascia);
  }
  for (const u of [-1, 1]) {
    const x = u * 6.7;
    box(out, 'fascia', [x - 5.91, deck - 0.14, 28.81], [x + 5.91, 8.29, 29.91], fascia);
    box(out, 'glass', [x - 5.63, deck + 0.12, 29.87], [x + 5.63, 8.04, 29.96], shadowGlass);
  }
}

function columns(out, detail) {
  const posts = outline(38.91);
  for (let i = 0; i < 8; i++) {
    const a = posts[i],
      b = posts[(i + 1) % 8];
    for (let j = 0; j < 5; j++) {
      const [x, , z] = point(a, b, (j + 0.45) / 5, deck);
      if (detail === 0) {
        box(out, 'marble', [x - 0.62, deck, z - 0.61], [x + 0.62, 25.72, z + 0.61], cream);
        continue;
      }
      profile(
        out,
        [
          [deck, 0.91, 0.91],
          [deck + 0.24, 0.91, 0.91, 'marble', cream],
          [deck + 0.49, 0.65, 0.65, 'marble', cream],
          [24.35, 0.56, 0.56, 'marble', marble],
          [24.59, 0.65, 0.65, 'marble', cream],
          [25.19, 0.79, 0.79, 'brass', gold],
          [25.77, 0.8, 0.8, 'fascia', fascia],
        ],
        detail === 2 ? 14 : 5,
        [x, z],
      );
    }
  }
}

function roofPlate(out, detail) {
  const eaves = outline(43.8);
  const inner = outline(37.38);
  prism(out, 'fascia', eaves, 25.64, 26.2, fascia);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const p = [
      point(eaves[i], eaves[i], 0, 26.2),
      point(eaves[j], eaves[j], 0, 26.2),
      point(inner[j], inner[j], 0, 27.88),
      point(inner[i], inner[i], 0, 27.88),
    ];
    const underside = [...p].reverse();
    quad(out, 'roof', underside, normalFor(...underside.slice(0, 3)), roof);
    if (detail === 2) {
      for (let rib = 1; rib < 15; rib++) {
        const t = rib / 15;
        beam(
          out,
          'roof',
          point(eaves[i], eaves[j], t, 26.22),
          point(inner[i], inner[j], t, 27.92),
          0.051,
          0.055,
          roof,
        );
      }
    }
  }
  prism(out, 'roof', inner, 27.66, 28, roof);
}

function entrance(out, detail) {
  const steps = detail === 0 ? 5 : 17;
  const halfWidth = 13.7;
  for (let step = 0; step < steps; step++) {
    const t = step / steps;
    box(
      out,
      'base',
      [-halfWidth, deck * t, 34.3],
      [halfWidth, deck * ((step + 1) / steps), 45.2 - 8.35 * t],
      gray,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * (halfWidth + 0.36);
    beam(out, 'marble', [x, 0.31, 45.2], [x, deck + 0.36, 36.84], 0.75, 0.73, marble);
  }
}

function build(out, detail) {
  glazedHall(out, detail);
  columns(out, detail);
  roofPlate(out, detail);
  entrance(out, detail);
}

export const buildMaster = layered((out) => build(out, 2));
export const buildDistrict = layered((out) => build(out, 1));
export const buildSkyline = layered((out) => build(out, 0));
