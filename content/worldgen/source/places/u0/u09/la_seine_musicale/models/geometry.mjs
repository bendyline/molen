/** River-edge concert hall, glazed timber egg and curved solar sail. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { auditoriumShell, deckSections, entranceStairs } from './registered-plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  pavers: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.26 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Timber auditorium glazing and photovoltaic surface',
    roughness: 0.39,
    metallic: 0.31,
  },
};
const white = rgb('dedbd2');
const stone = rgb('d1cfc7');
const edge = rgb('c5c0b1');
const shade = rgb('304751');
const timber = rgb('ab8d64');
const screen = rgb('3b4951');
const green = ['718352', '768855', '718657', '7b8a5b'].map(rgb);
const eggglass = ['92a4a3', 'a7b3ac', '82969a', 'b9b7a5'].map(rgb);
const solar = ['304a5a', '344f5e', '3e5665', '47606a'].map(rgb);
const bottom = -7.6;
const silver = rgb('c9cfce');
const deckPoint = ([z, lx, rx, ly, ry], x) => [x, ly + ((ry - ly) * (x - lx)) / (rx - lx), z];

function terraceHeight(x, z) {
  const next = deckSections.findIndex(section => section[0] >= z);
  const before = deckSections[next - 1];
  const after = deckSections[next];
  const low = deckPoint(before, x)[1];
  const high = deckPoint(after, x)[1];
  return low + ((high - low) * (z - before[0])) / (after[0] - before[0]);
}

function shellPoint(x, y, z) {
  const { center, rotation } = auditoriumShell;
  const c = Math.cos(rotation), s = Math.sin(rotation);
  return [center[0] + x * c + z * s, y, center[1] - x * s + z * c];
}

function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function deck(out, detail) {
  for (let i = 1; i < deckSections.length; i++) {
    const start = deckSections[i - 1], end = deckSections[i];
    const [z, lx, rx, ly, ry] = start;
    const [nz, nlx, nrx, nly, nry] = end;
    const a = [lx, ly, z], b = [nlx, nly, nz];
    const c = [nrx, nry, nz], d = [rx, ry, z];
    quad(out, 'wall', [lx, bottom, z], [nlx, bottom, nz], b, a, stone);
    quad(out, 'wall', [nrx, bottom, nz], [rx, bottom, z], d, c, white);
    const wells = entranceStairs.filter(stair => z >= stair.upperZ);
    let left = a, nextLeft = b;
    for (const stair of wells) {
      const low = deckPoint(start, stair.left), nextLow = deckPoint(end, stair.left);
      const high = deckPoint(start, stair.right), nextHigh = deckPoint(end, stair.right);
      const beforeDoor = i === deckSections.length - 1 && stair === entranceStairs[1];
      if (!beforeDoor) quad(out, 'pavers', left, nextLeft, nextLow, low, edge);
      quad(out, 'wall', low, nextLow, [stair.left, bottom, nz], [stair.left, bottom, z], stone);
      quad(out, 'wall', nextHigh, high, [stair.right, bottom, z], [stair.right, bottom, nz], white);
      left = high;
      nextLeft = nextHigh;
    }
    if (z >= -13 && nz <= 94.5) {
      const leftGrass = deckPoint(start, lx + 5.4), nextLeftGrass = deckPoint(end, nlx + 5.4);
      const rightGrass = deckPoint(start, rx - 7.0), nextRightGrass = deckPoint(end, nrx - 7.0);
      quad(out, 'pavers', left, nextLeft, nextLeftGrass, leftGrass, white);
      quad(out, 'roof', leftGrass, nextLeftGrass, nextRightGrass, rightGrass, green[i % green.length]);
      quad(out, 'pavers', rightGrass, nextRightGrass, c, d, white);
    } else {
      quad(out, 'pavers', left, nextLeft, c, d, nz < 5 ? white : edge);
    }
    if (detail === 0) continue;
    beam(out, 'pavers', [lx, ly + 0.15, z], [nlx, nly + 0.15, nz], 0.36, 0.26, white);
    beam(out, 'pavers', [rx, ry + 0.15, z], [nrx, nry + 0.15, nz], 0.36, 0.26, white);
    const southWindows = z >= -97.5 && z < 34.3;
    if (southWindows) {
      const count = detail === 1 ? 2 : 4;
      for (let j = 0; j < count; j++) {
        const at = (t,y) => [lx + (nlx - lx) * t - 0.09, y, z + (nz - z) * t];
        const u = (j + 0.37) / count, v = (j + 0.74) / count;
        const height = t => Math.min(3.5, ly + (nly - ly) * t - 0.7);
        const sill = Math.min(-0.9, height(u) - 1.15);
        quad(out, 'glass', at(u, sill), at(v, sill), at(v, height(v)), at(u, height(u)), shade);
      }
    }
    if (z < -30 || z > 116.7) continue;
    const length = Math.hypot(nrx - rx, nz - z);
    const windows = Math.ceil(length / (detail === 1 ? 8 : 3));
    for (let pane = 0; pane < windows; pane++) {
      const at = (t, y) => [rx + (nrx - rx) * t + 0.07, y, z + (nz - z) * t];
      const u = (pane + 0.08) / windows, v = (pane + 0.89) / windows;
      const head = t => Math.min(7.2, ry + (nry - ry) * t - 0.40);
      quad(out, 'glass', at(v, 1.0), at(u, 1.0), at(u, head(u)), at(v, head(v)), shade);
    }
  }
  const [startZ, sl, sr, sly, sry] = deckSections[0];
  const [lastZ, el, er, ely, ery] = deckSections.at(-1);
  quad(out, 'wall', [sl, bottom, startZ], [sl, sly, startZ], [sr, sry, startZ], [sr, bottom, startZ], stone);
  let end = er;
  for (const stair of entranceStairs.toReversed()) {
    const pos = x => [x, ely + ((x - el) / (er - el)) * (ery - ely), lastZ];
    if (stair !== entranceStairs[0])
      quad(out, 'wall', [end, bottom, lastZ], pos(end), pos(stair.right), [stair.right, bottom, lastZ], white);
    end = stair.left;
  }
  const x = ely + ((end - el) / (er - el)) * (ery - ely);
  quad(out, 'wall', [end, bottom, lastZ], [end, x, lastZ], [el, ely, lastZ], [el, bottom, lastZ], white);
}

function stairFlight(out, detail, { left, right, lowerZ, upperZ, lower, upper }) {
  const steps = [4, 10, 18, 25][detail];
  for (let i = 0; i < steps; i++) {
    const a = lowerZ + ((upperZ - lowerZ) * i) / steps;
    const b = lowerZ + ((upperZ - lowerZ) * (i + 1)) / steps;
    const y = lower + ((upper - lower) * (i + 1)) / steps;
    box(out, 'pavers', [left, lower - 0.7, Math.min(a, b)], [right, y, Math.max(a, b)], white);
  }
}

function belliniGarden(out, detail) {
  const segments = [10, 18, 26, 38][detail];
  const ringAt = (angle, radius, height) => [-9 + 29 * radius * Math.cos(angle), height, 59 + 37 * radius * Math.sin(angle)];
  const ringFoot = angle => {
    const [x, , z] = ringAt(angle, 1, 0);
    return [x, terraceHeight(x, z) - 0.32, z];
  };
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments;
    const b = ((i + 1) * 2 * Math.PI) / segments;
    const pa = ringAt(a, 0.87, 20.6), pb = ringAt(b, 0.87, 20.6);
    const pc = ringFoot(b), pd = ringFoot(a);
    quad(out, 'roof', pc, pd, pa, pb, green[0]);
    quad(out, 'pavers', pb, pa, ringAt(a, 0.81, 20.56), ringAt(b, 0.81, 20.56), edge);
    quad(out, 'roof', ringAt(b, 0.81, 20.56), ringAt(a, 0.81, 20.56), ringAt(a, 0.38, 23.4), ringAt(b, 0.38, 23.4), green[1]);
    tri(out, 'roof', ringAt(b, 0.38, 23.4), ringAt(a, 0.38, 23.4), [-9, 24, 59], green[1]);
  }
}

function terracedApproach(out, detail) {
  deck(out, detail);
  belliniGarden(out, detail);
  stairFlight(out, detail, { left: -8.6, right: 8.5, lowerZ: -181.5, upperZ: -159, lower: -6.85, upper: 0.16 });
  for (const stair of entranceStairs) stairFlight(out, detail, stair);
  box(out, 'wall', [-22.2, -0.44, 103.8], [23.7, 14.45, 141.6], white);
  box(out, 'glass', [-17.45, 0.18, 141.58], [21.7, 4.45, 141.82], shade);
  box(out, 'metal', [-17.5, 4.40, 141.61], [21.76, 4.58, 141.88], silver);
  box(out, 'metal', [-12.4, 5.63, 141.7], [19.26, 13.19, 142.1], screen);
  box(out, 'pavers', [-21.5, 13.33, 140.8], [24.8, 14.5, 143.0], white);
  if (!detail) return;
  const mullions = detail === 1 ? 9 : 18;
  for (let i = 0; i <= mullions; i++) {
    const x = -17.8 + (38.8 * i) / mullions;
    beam(out, 'metal', [x, 0.18, 141.86], [x, 4.38, 141.86], 0.13, 0.18, edge);
  }
}

function auditorium(out, detail) {
  const n = [12, 18, 28, 42][detail],
    m = [6, 9, 12, 15][detail];
  const { width, length, base, height } = auditoriumShell;
  function pt(i, j) {
    const q = (Math.PI * (i + 0.32)) / (m + 0.64);
    const a = (2 * Math.PI * (j + 0.5 * (i % 2))) / n;
    const r = Math.pow(Math.sin(q), 0.70);
    const y = base + height * (1 - Math.cos(q)) * 0.5;
    return shellPoint((width / 2) * r * Math.cos(a), y, (length / 2) * r * Math.sin(a));
  }
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const a = pt(i, j),
        b = pt(i, j + 1),
        c = pt(i + 1, j + 1),
        d = pt(i + 1, j);
      quad(out, 'glass', a, d, c, b, eggglass[(i * 3 + j) % 4]);
      if (detail && ((i + j) % 2 === 0 || detail >= 2)) {
        beam(out, 'wood', a, d, 0.31, 0.21, timber);
        if (detail >= 2) {
          beam(out, 'wood', a, i % 2 === 0 ? pt(i + 1, j - 1) : c, 0.29, 0.19, timber);
          if (detail === 3) beam(out, 'wood', a, b, 0.26, 0.16, timber);
        }
      }
      if (i === 0) tri(out, 'glass', shellPoint(0, base, 0), a, b, eggglass[0]);
      if (i === m - 1) tri(out, 'glass', shellPoint(0, base + height, 0), c, d, eggglass[1]);
    }
  }
}

function solarSail(out, detail) {
  const across = [9, 16, 22, 30][detail],
    rise = [6, 9, 13, 17][detail];
  function pt(u, v) {
    const width = 0.99 + 2.32 * Math.pow(1 - v, 0.89);
    const a = -0.83 + 0.53 * v + (u - 0.52) * width;
    const r = 28.1 - 12.5 * Math.pow(v, 1.47) + 1.1 * Math.sin(Math.PI * v);
    return shellPoint(r * Math.cos(a), 5.9 + 39.1 * v, r * 1.18 * Math.sin(a));
  }
  const edgeBands = i => [Math.floor((i / rise) * across * 0.52), across - 2 - Math.floor((i / rise) * across * 0.25)];
  for (let i = 0; i < rise; i++) {
    const [first, last] = edgeBands(i);
    for (let j = first; j <= last; j++) {
      const a = pt(j / across, i / rise),
        b = pt((j + 1) / across, i / rise),
        c = pt((j + 1) / across, (i + 1) / rise),
        d = pt(j / across, (i + 1) / rise);
      quad(out, 'glass', a, b, c, d, solar[(i * 3 + j) % 4]);
      const rear = ([x, y, z]) => [x - 0.2, y, z + 0.12];
      quad(out, 'metal', rear(a), rear(d), rear(c), rear(b), solar[(i + j + 1) % 4]);
      if (detail > 0 && (j === first || j === last || (detail >= 2 && j % 4 === 0))) {
        beam(out, 'metal', rear(a), rear(d), 0.23, 0.19, silver);
        if (detail >= 2) beam(out, 'metal', rear(a), rear(b), 0.125, 0.10, silver);
      }
    }
  }
  for (const u of [0.19, 0.44, 0.67, 0.81]) {
    const [x, y, z] = pt(u, 0);
    const floor = shellPoint(22.7 * (u - 0.5), 1.25, 40 * (u - 0.5));
    beam(out, 'metal', floor, [x, y + 0.4, z], 0.62, 0.56, silver);
  }
  let prior = pt(0, 0);
  for (let j = 1; j <= across; j++) {
    const p = pt(j / across, 0);
    beam(out, 'metal', prior, p, 0.4, 0.43, shade);
    prior = p;
  }
}

function venue(out, detail) {
  terracedApproach(out, detail);
  auditorium(out, detail);
  solarSail(out, detail);
}
export const buildSkyline = outward((out) => venue(out, 0), { grade: -8, maxTriangles: 1000 });
export const buildDistrict = outward((out) => venue(out, 1), { grade: -8 });
export const buildStreet = outward((out) => venue(out, 2), { grade: -8 });
export const buildCloseup = outward((out) => venue(out, 3), { grade: -8 });
