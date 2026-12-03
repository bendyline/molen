import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.32, metallic: 0.12 },
  grille: { slot: 'trim', graph: 'metal_stainless', roughness: 0.61 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
};
const colors = {
  glass: ['6f828c', '71858e', '6b808a', '6b7c86', '697c89', '748690'].map(rgb),
  podium: ['8d9895', '91a19d', '8e9a9b', '8b9699', '869399', '8b9695'].map(rgb),
  crown: ['77848a', '778a89', '768584', '738788', '768484', '718486'].map(rgb),
  seam: rgb('919da3'),
  vertical: rgb('809096'),
  roof: rgb('888d8a'),
  stone: rgb('999992'),
  door: rgb('5f7073'),
  trim: rgb('a0a4a0'),
};
const y = (h) => h + site.grade;
const deck = y(4);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const at = ([x, z], Y) => [x, Y, z];
const front = (a, b, c) => normalize(cross(sub(b, a), sub(c, a)));

function drawFace(out, slot, points, tint) {
  const cleaned = points.filter((a, i) => {
    const b = points[(i + 1) % points.length];
    return Math.hypot(...sub(a, b)) > 0.00005;
  });
  if (cleaned.length < 3) return;
  for (let i = 2; i < cleaned.length; i++) {
    const a = sub(cleaned[i - 1], cleaned[0]),
      b = sub(cleaned[i], cleaned[0]);
    if (Math.hypot(...cross(a, b)) > 0.000001)
      tri(out, slot, cleaned[0], cleaned[i - 1], cleaned[i], tint);
  }
}

function clip(points, project, line, side) {
  const result = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const u = side * (project(a) - line),
      v = side * (project(b) - line);
    if (u >= 0) result.push(a);
    if ((u > 0 && v < 0) || (u < 0 && v > 0)) result.push(mix(a, b, u / (u - v)));
  }
  return result;
}

function curtainWall(out, points, podium, level, seed) {
  const vertical = (p) => p[1];
  const [floor, ceiling] = [Math.min, Math.max].map((f) => f(...points.map(vertical)));
  if (ceiling - floor < 0.000025) return;
  const panes = podium ? colors.podium : colors.glass;
  if (!level) {
    drawFace(out, 'glass', points, panes[seed % panes.length]);
    return;
  }
  const h = podium ? 3.93 : 4.42 * (level === 1 ? 4 : 1);
  const normal = front(...points.slice(0, 3));
  const direction = normalize([normal[2], 0, -normal[0]]);
  const horizontal = ([x, , z]) => x * direction[0] + z * direction[2];
  const [left, right] = [Math.min, Math.max].map((f) => f(...points.map(horizontal)));
  const run = right - left;
  const columns = level < 3 ? 1 : Math.max(1, Math.round(run / (podium ? 1.77 : 1.88)));
  const bay = run / columns;
  const groove = level === 3 ? 0.032 : 0;
  const yLine = level === 1 ? 0.082 : 0.09;
  for (let row = Math.floor((floor - deck) / h); deck + row * h < ceiling; row++) {
    const H = deck + row * h;
    const band = clip(clip(points, vertical, H, 1), vertical, H + yLine, -1);
    drawFace(out, 'grille', band, colors.seam);
    const plane = clip(clip(points, vertical, H + yLine, 1), vertical, H + h, -1);
    const tint = !podium && H > y(227) ? colors.crown : panes;
    for (let col = 0; col < columns; col++) {
      const u = left + bay * col;
      const partial = clip(plane, horizontal, u, 1);
      const end = col < columns - 1 ? u + bay - groove : right;
      const pane = clip(partial, horizontal, end + 0.000001, -1);
      const n = (((seed * 3 + row * 7 + col * 11) % tint.length) + tint.length) % tint.length;
      drawFace(out, 'glass', pane, tint[n]);
      if (col < columns - 1) {
        const seam = clip(clip(partial, horizontal, end, 1), horizontal, u + bay, -1);
        drawFace(out, 'grille', seam, colors.vertical);
      }
    }
  }
}

function planes(out, level) {
  const edges = new Map();
  for (const [index, part] of site.parts.entries()) {
    const coords = outwardRing(part.ring);
    const heights = new Map(part.ring.map((p, i) => [p.join(','), y(part.roof[i])]));
    const points = coords.map((p) => at(p, heights.get(p.join(','))));
    if (part.kind === 'crown') drawFace(out, 'roof', points, colors.roof);
    else curtainWall(out, points, part.kind === 'podium', level, index);
    for (let j = 0; j < coords.length; j++) {
      const k = (j + 1) % coords.length;
      const pair = [coords[j].join(','), coords[k].join(',')];
      const id = pair.slice().sort().join(';');
      const edgesHere = edges.get(id) ?? [];
      edgesHere.push({ pair, a: points[j], b: points[k], index, podium: part.kind === 'podium' });
      edges.set(id, edgesHere);
    }
  }
  for (const entries of edges.values()) {
    for (const e of entries) {
      const neighbor = entries.find((other) => other !== e);
      const reverse = neighbor?.pair[0] === e.pair[1];
      const al = neighbor ? (reverse ? neighbor.b : neighbor.a)[1] : deck;
      const bl = neighbor ? (reverse ? neighbor.a : neighbor.b)[1] : deck;
      if (e.a[1] <= al + 0.00001 && e.b[1] <= bl + 0.00001) continue;
      const lowA = [...e.a],
        lowB = [...e.b];
      lowA[1] = Math.min(e.a[1], al);
      lowB[1] = Math.min(e.b[1], bl);
      const panel = [lowA, lowB, e.b, e.a].filter(
        (p, i, points) => Math.hypot(...sub(p, points[(i + 1) % points.length])) > 0.00005,
      );
      curtainWall(out, panel, e.podium, level, e.index);
    }
  }
}

function plinth(out, level) {
  extrude(withFootprintCaps(out), 'stone', site.outline, site.foundation, deck, colors.stone);
  if (!level) return;
  const ring = outwardRing(site.outline);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 5.4) continue;
    const n = Math.ceil(F.length / (level >= 2 ? 2.75 : 5.6));
    const e = F.length / n;
    const bottom = F.length > 20 ? 0.41 : 0.66;
    for (let k = 0; k < n; k++) {
      fbox(
        out,
        'glass',
        F,
        e * k + 0.12,
        e * (k + 1) - 0.12,
        y(bottom),
        y(3.31),
        0.008,
        0.052,
        colors.door,
      );
    }
    if (level >= 2) {
      fbox(out, 'grille', F, 0.07, F.length - 0.07, y(3.3), y(3.42), 0.028, 0.128, colors.trim);
      fbox(
        out,
        'grille',
        F,
        0.07,
        F.length - 0.07,
        y(bottom + 0.11),
        y(bottom + 0.175),
        0.023,
        0.104,
        colors.trim,
      );
    }
  }
}

function build(out, level) {
  planes(out, level);
  plinth(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
