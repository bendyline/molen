/** Long arched train hall, silver passenger shell with its clock and the saw-tooth north wing. */
import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import design from '../design-and-placement.json' with { type: 'json' };
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73, metallic: 0.15 },
  canopy: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.13 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.71, metallic: 0 },
};

const slate = ['7a868d', '7f8b92'].map(rgb);
const strip = rgb('b4bcbf');
const eave = rgb('c9ccca');
const soffit = rgb('8d9496');
const shell = ['c4c8c7', 'bec3c3'].map(rgb);
const white = rgb('d9dcdb');
const green = ['55757a', '5b7b80', '507076'].map(rgb);
const deep = rgb('2f5552');
const night = rgb('333e44');
const deck = rgb('8b9496');
const belt = rgb('a5adb2');
const foundation = rgb('aaa89f');
const support = rgb('9da3a4');
const dial = rgb('ece8da');
const ink = rgb('2f3436');

const end = 272.74;
const side = 73.74;
const eastLine = 121.9;
const [hallSouth, wingSouth] = [-113.97, 57.5];
const bays = 33;
const bay = (2 * end) / bays;
const eaveOut = 5.8;
const tipOut = 8.6;

const detail = {
  skyline: { step: 5.5, shell: 9, clock: 12, teeth: 7 },
  district: { step: 3, shell: 18, clock: 20, teeth: 7 },
  street: { step: 1, shell: 34, clock: 32, teeth: 7, lines: 4 },
  closeup: { step: 1, shell: 48, clock: 48, teeth: 7, lines: 8, fine: true },
};

const mix = (a, b, t) => a + (b - a) * t;
const tone = (colors, i) => colors[i % colors.length];
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};

/** Height of the main roof along the building: one arch, then a level stretch in the north. */
function crown(x) {
  if (x < -85) return 43 - 16.5 * ((x + 85) / (tipOut + end - 85)) ** 2;
  if (x < 90) return 43 - 15 * ((x + 85) / 200) ** 2;
  const start = 43 - 15 * (175 / 200) ** 2;
  if (x < 126) return mix(28, start, ((126 - x) / 36) ** 2);
  return 28;
}

/** Cross lines of the roof with the height between two lines read off the straight panel. */
function ribs({ step }) {
  const lines = [-end - tipOut];
  for (let k = 0; k < bays - 0.01; k += step) lines.push(-end + k * bay);
  lines.push(end, end + tipOut);
  const heights = lines.map(crown);
  const at = (x) => {
    let i = 0;
    while (i < lines.length - 2 && lines[i + 1] < x) i++;
    return mix(heights[i], heights[i + 1], (x - lines[i]) / (lines[i + 1] - lines[i]));
  };
  return { lines, at };
}

function mainRoof(out, roof, options) {
  const { lines, at } = roof;
  const z = side + eaveOut;
  for (let i = 0; i + 1 < lines.length; i++) {
    const [a, b] = [lines[i], lines[i + 1]];
    const [A, B] = [at(a), at(b)];
    const [p, q] = [i === 0 ? 1.3 : 2.8, i === lines.length - 2 ? 1.3 : 2.8];
    quad(out, 'roof', [a, A, z], [b, B, z], [b, B, -z], [a, A, -z], tone(slate, i));
    for (const s of [-1, 1]) {
      quad(out, 'canopy', [a, A - 1.3, s * z], [b, B - 1.3, s * z], [b, B, s * z], [a, A, s * z], eave);
      quad(out, 'canopy', [a, A - 1.3, s * z], [a, A - p, s * side], [b, B - q, s * side], [b, B - 1.3, s * z], soffit);
    }
    if (i === 0 || i === lines.length - 2)
      quad(out, 'canopy', [a, A - p, side], [a, A - p, -side], [b, B - q, -side], [b, B - q, side], soffit);
  }
  for (const s of [-1, 1]) {
    const x = s * (end + tipOut);
    const y = at(x);
    quad(out, 'canopy', [x, y - 1.3, -z], [x, y - 1.3, z], [x, y, z], [x, y, -z], eave);
  }
  if (!options.lines) return;
  // Pale strips across the slate roof, clear in open satellite pictures.
  for (const x of [-end + 6, -64, 122, end - 14]) {
    const [y, Y] = [at(x - 1.3), at(x + 1.3)];
    quad(out, 'canopy', [x - 1.3, y + 0.09, z], [x + 1.3, Y + 0.09, z], [x + 1.3, Y + 0.09, -z], [x - 1.3, y + 0.09, -z], strip);
  }
}

/** One long side: glass over white mullions and dark decks, gray belts and a pier at each bay. */
function flank(out, roof, options, front, start) {
  const xs = roof.lines.slice(1, -1).filter((x) => x > start + 1);
  const points = [start, ...xs];
  const z = front ? side : -side;
  const F = front ? wallFace([0, z], [1, z]) : wallFace([0, z], [-1, z]);
  const s = front ? 1 : -1;
  const low = start > -end + 1 ? 14.3 : 0.64;
  const face = (slot, a, b, y0, y1, Y0, Y1, color, d = 0) => {
    const [u, v] = front ? [a, b] : [-b, -a];
    const [l0, l1, r0, r1] = front ? [y0, y1, Y0, Y1] : [Y0, Y1, y0, y1];
    quad(out, slot, F.P(u, l0, d), F.P(v, r0, d), F.P(v, r1, d), F.P(u, l1, d), color);
  };
  const flat = (slot, a, b, y, Y, color, d) => face(slot, a, b, y, Y, y, Y, color, d);
  const box = (slot, a, b, y, Y, d, color) =>
    fbox(out, slot, F, Math.min(a * s, b * s), Math.max(a * s, b * s), y, Y, -0.2, d, color, { bottom: true });
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (low < 1) {
      flat('glass', a, b, 0.64, 8, i % 5 === 3 ? belt : tone(green, i));
      flat('glass', a, b, 8, 14.3, night);
    }
    flat('glass', a, b, 14.3, 17.5, night);
    flat('glass', a, b, 17.5, 20.4, deck);
    flat('glass', a, b, 20.4, 22.4, night);
    face('glass', a, b, 22.4, roof.at(a) - 2.8, 22.4, roof.at(b) - 2.8, tone(green, i * 2));
  }
  if (low < 1) {
    box('concrete', start, end, 8, 9.6, 0.35, belt);
    box('concrete', start, end, 11.6, 14.3, 0.45, belt);
  }
  if (!options.lines) {
    for (let k = 1; k < bays; k += 2) {
      const x = -end + k * bay;
      if (x > start) flat('glass', x, x + bay * 0.5, 14.3, 22.4, deck, 0.12);
    }
    return;
  }
  const count = bays * options.lines;
  const bar = options.fine ? 0.34 : 0.5;
  for (let k = 0; k <= count; k++) {
    const x = Math.min(end - bar, -end + (k * bay) / options.lines);
    if (x < start) continue;
    if (options.fine) box('trim', x, x + bar, 14.3, 22.4, 0.24, white);
    else flat('trim', x, x + bar, 14.3, 22.4, white, 0.1);
    const Y = Math.min(roof.at(x), roof.at(x + 0.16)) - 2.9;
    if (options.fine) flat('trim', x, x + 0.16, 22.4, Y, belt, 0.07);
    if (low < 1) flat('trim', x, x + bar * 1.4, 9.6, 11.6, belt, 0.1);
    if (options.fine && low < 1) flat('trim', x, x + 0.2, 0.64, 8, belt, 0.08);
  }
  for (const y of [17.4, 20.4, 22.3]) flat('trim', start, end, y, y + 0.3, white, options.fine ? 0.27 : 0.14);
  const rows = options.fine ? 2.4 : 4.8;
  for (let y = 22.4 + rows; y < 39.4; y += rows) {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]];
      if (Math.min(roof.at(a), roof.at(b)) - 3.1 > y) flat('trim', a, b, y, y + 0.17, belt, 0.1);
    }
  }
  for (let k = 0; k <= bays; k++) {
    const x = Math.min(end - 1.3, Math.max(-end, -end + k * bay - 0.65));
    if (x > start - 1) box('concrete', x, x + 1.3, low, Math.min(25.4, roof.at(x) - 2.9), 0.6, support);
  }
}

/** The open ends: two levels of tracks leave between eight piers under the roof. */
function trackEnd(out, roof, options, s) {
  const x = s * end;
  const F = s < 0 ? wallFace([x, -side], [x, side]) : wallFace([x, side], [x, -side]);
  const L = F.length;
  const top = roof.at(x) - 2.8;
  const wall = (y, Y, color, d = 0) =>
    quad4(out, 'glass', F.P(0, y, d), F.P(L, y, d), F.P(L, Y, d), F.P(0, Y, d), color);
  wall(0.64, 10.7, green[1]);
  if (!options.lines) {
    wall(10.7, top, night);
    for (const [y, Y] of [[10.6, 13.6], [18, 20.4]])
      fbox(out, 'concrete', F, 0, L, y, Y, -0.2, 0.5, belt, { bottom: true });
    return;
  }
  wall(10.7, top, night, -7);
  for (const [y, Y] of [[10.6, 13.6], [18, 20.4]])
    fbox(out, 'concrete', F, 0, L, y, Y, -7.1, 0.5, belt, { bottom: true });
  for (let i = 0; i <= 7; i++) {
    const u = Math.min(L - 1.7, Math.max(0, (L * i) / 7 - 0.85));
    fbox(out, 'concrete', F, u, u + 1.7, 0.64, top, -7.1, 0.3, support);
    const foot = F.P(u + 0.85, 20.6, 0.4);
    const head = F.P(u + 0.85, roof.at(s * (end + 6.4)) - 1.7, 6.2);
    beam(out, 'trim', foot, head, 0.42, 0.42, white);
  }
  if (!options.fine) return;
  for (let u = L / 42; u < L - 1; u += L / 42)
    quad4(out, 'trim', F.P(u, 0.64, 0.08), F.P(u + 0.2, 0.64, 0.08), F.P(u + 0.2, 10.6, 0.08), F.P(u, 10.6, 0.08), belt);
}

// Upper rim of the passenger shell from south to north: x and height.
const rimLine = [
  [-118, 4.2], [-108, 12.2], [-97, 18.4], [-84, 23.6], [-69, 27.6], [-51, 30], [-32, 30.2],
  [-12, 27.8], [7, 23.4], [25, 18.7], [42, 14.2], [57.5, 10.2],
];
function rim(u) {
  const x = mix(rimLine[0][0], rimLine.at(-1)[0], u);
  let i = 0;
  while (i < rimLine.length - 2 && rimLine[i + 1][0] < x) i++;
  const [p, q] = [rimLine[i], rimLine[i + 1]];
  const slope = (k) => {
    const a = rimLine[Math.max(0, k - 1)];
    const b = rimLine[Math.min(rimLine.length - 1, k + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const w = q[0] - p[0];
  const t = (x - p[0]) / w;
  const y =
    (1 + 2 * t) * (1 - t) ** 2 * p[1] + t * (1 - t) ** 2 * w * slope(i) +
    t * t * (3 - 2 * t) * q[1] - t * t * (1 - t) * w * slope(i + 1);
  return [x, y, 123.4 + 10.8 * Math.sqrt(Math.max(0, 1 - ((x + 30) / 89) ** 2))];
}

function passengerShell(out, options) {
  const n = options.shell;
  const slats = options.lines ? 2.5 : 0;
  const line = Array.from({ length: n + 1 }, (_, i) => rim(i / n));
  const edge = ([x, y, z]) => [x, y, z - slats];
  const back = ([x, y]) => [x, y + 2.6 * (1 - (y / 30.4) ** 2) + 0.3, side];
  const head = ([x, y]) => [x, Math.max(0.7, y - 4.1), eastLine - 0.3];
  const lower = ([x, y, z]) => [x, Math.max(0.65, y - 1.1), z];
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const [p, q] = [edge(a), edge(b)];
    quad(out, 'canopy', p, q, back(b), back(a), tone(shell, i));
    quad(out, 'canopy', lower(p), lower(q), q, p, shell[0]);
    quad(out, 'canopy', lower(p), head(a), head(b), lower(q), soffit);
    const [h, H] = [head(a), head(b)];
    if (b[0] < -101) {
      quad(out, 'concrete', [h[0], 0.64, h[2]], [H[0], 0.64, H[2]], H, h, support);
    } else {
      const recess = a[0] > -82 && b[0] < -9;
      const z = recess ? h[2] - 5 : h[2];
      const color = recess ? deep : tone(green, i);
      quad(out, 'glass', [h[0], 0.64, z], [H[0], 0.64, z], [H[0], H[1] + 0.2, z], [h[0], h[1] + 0.2, z], color);
    }
    if (!options.lines) continue;
    // The outer rim is a beam held off the shell by slats: the sky shows between them.
    const outer = ([x, y, z]) => [x, y - 0.42, z - 0.35];
    beam(out, 'trim', outer(a), outer(b), 0.7, 0.8, eave);
    const [u, v] = [outer(a), edge(a)];
    beam(out, 'trim', u, [v[0], v[1] - 0.45, v[2] - 0.1], 0.3, 0.6, support);
  }
  const south = line[0];
  quad(out, 'canopy', [south[0], 0.3, side], [south[0], 0.3, south[2] - slats], edge(south), back(south), shell[1]);
  if (!options.lines) {
    for (const x of [-82, -9]) shellReturn(out, x, options, line, head);
    stationClock(out, options);
    return;
  }
  for (const x of [-82, -9]) shellReturn(out, x, options, line, head);
  passengerGlass(out, options, line, head);
  for (const x of [-77, -14]) {
    for (const [dx, dz] of [[-5.4, 0.8], [0, 5], [5.4, 0.8]]) {
      const top = heightAt(line.map(head), x + dx) + (dz > 1 ? 1.3 : 0.4);
      beam(out, 'trim', [x + dx * 0.12, 0.6, 121.2], [x + dx, top, 121.2 + dz], 0.85, 0.85, support);
    }
  }
  stationClock(out, options);
}

function heightAt(line, x) {
  let i = 0;
  while (i < line.length - 2 && line[i + 1][0] < x) i++;
  return mix(line[i][1], line[i + 1][1], (x - line[i][0]) / (line[i + 1][0] - line[i][0]));
}

/** Side of the recessed glass, taken at the first shell line inside `x`. */
function shellReturn(out, x, options, line, head) {
  const inside = line.map(head).filter((p) => p[0] > -82 && p[0] < -9);
  const [px, py, pz] = x < -50 ? inside[0] : inside.at(-1);
  quad(out, 'concrete', [px, 0.64, pz], [px, 0.64, pz - 5], [px, py + 0.2, pz - 5], [px, py + 0.2, pz], support);
  const s = x < -50 ? -0.3 : 0.3;
  quad(out, 'concrete', [px + s, 0.64, pz - 5], [px + s, 0.64, pz], [px + s, py + 0.2, pz], [px + s, py + 0.2, pz - 5], support);
}

/** Floor lines and mullions of the hall glass; the recess carries rows of point fixings. */
function passengerGlass(out, options, line, head) {
  const heads = line.map(head);
  const step = options.fine ? 3 : 6;
  for (let x = -99; x < wingSouth - 1; x += step) {
    const top = Math.min(heightAt(heads, x), heightAt(heads, x + 0.2));
    if (top < 2) continue;
    const recess = x > -80 && x < -11;
    const z = eastLine - 0.3 + (recess ? -5 : 0) + 0.09;
    if (!recess) quad4(out, 'trim', [x, 0.64, z], [x + 0.18, 0.64, z], [x + 0.18, top, z], [x, top, z], belt);
    for (let y = 9; y < top - 0.6; y += options.fine ? 2.2 : 4.4) {
      const X = Math.min(x + step, recess ? -11 : wingSouth - 0.2);
      if (!recess && heightAt(heads, X) > y + 0.4)
        quad4(out, 'trim', [x, y, z], [X, y, z], [X, y + 0.16, z], [x, y + 0.16, z], belt);
      if (recess && options.fine && heightAt(heads, X) > y + 1)
        for (const u of [x, x + 1.5])
          quad4(out, 'trim', [u, y, z], [u + 0.22, y, z], [u + 0.22, y + 0.22, z], [u, y + 0.22, z], white);
    }
  }
  // Doors under the entrance canopy.
  for (let x = -74; x < -20; x += 9) {
    const z = eastLine - 5.3 + 0.14;
    quad4(out, 'glass', [x, 0.64, z], [x + 7, 0.64, z], [x + 7, 4.4, z], [x, 4.4, z], night);
  }
}

function stationClock(out, options) {
  const n = options.clock;
  const [x, y] = [-46, 20.4];
  const [back, front] = [eastLine - 5.4, eastLine - 1.9];
  const at = (k, r, z) => {
    const angle = (k * Math.PI * 2) / n;
    return [x + r * Math.cos(angle), y + r * Math.sin(angle), z];
  };
  for (let i = 0; i < n; i++) {
    tri(out, 'clock', [x, y, front - 0.12], at(i, 2.75, front - 0.12), at(i + 1, 2.75, front - 0.12), dial);
    quad(out, 'trim', at(i, 2.75, front - 0.12), at(i, 3, front), at(i + 1, 3, front), at(i + 1, 2.75, front - 0.12), ink);
    quad(out, 'trim', at(i, 3, back), at(i + 1, 3, back), at(i + 1, 3, front), at(i, 3, front), ink);
  }
  const hand = (angle, length, width) => {
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    beam(out, 'clock', [x - dx * 0.4, y - dy * 0.4, front], [x + dx * length, y + dy * length, front], width, 0.1, ink);
  };
  hand(2.21, 1.55, 0.26);
  hand(0.82, 2.2, 0.18);
  if (!options.fine) return;
  for (let i = 0; i < 12; i++) {
    const [dx, dy] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
    beam(out, 'clock', [x + dx * 2.25, y + dy * 2.25, front - 0.05], [x + dx * 2.62, y + dy * 2.62, front - 0.05], 0.16, 0.08, ink);
  }
}

/** Low wing north of the shell, with seven saw-tooth roof lights that rise toward the north. */
function northWing(out, options) {
  const top = 17.4;
  const z = 121.5;
  const F = wallFace([wingSouth, z], [end, z]);
  const L = F.length;
  const count = options.lines ? 13 : 1;
  for (let i = 0; i < count; i++) {
    const [u, v] = [(L * i) / count, (L * (i + 1)) / count];
    quad4(out, 'glass', F.P(u, 0.64), F.P(v, 0.64), F.P(v, top), F.P(u, top), tone(green, i));
  }
  for (const [y, Y, d] of [[8, 9.6, 0.35], [11.6, 13.4, 0.35], [16.2, 17.5, 1.2]])
    fbox(out, 'concrete', F, 0, L, y, Y, -0.2, d, belt, { bottom: true });
  quad4(out, 'glass', [end, 0.64, z], [end, 0.64, side], [end, top, side], [end, top, z], green[1]);
  quad4(out, 'concrete', [wingSouth, 0.64, side], [wingSouth, 0.64, z], [wingSouth, top, z], [wingSouth, top, side], support);
  abox(out, 'canopy', [wingSouth - 0.4, top, side], [end + 0.8, top + 0.45, z + 1.2], shell[0]);
  if (options.lines)
    for (let u = 0; u < L - 0.2; u += options.fine ? 2.75 : 5.5)
      fbox(out, 'trim', F, u, u + 0.24, 0.64, 16.2, -0.1, 0.16, belt);
  const length = (end - wingSouth) / options.teeth;
  for (let i = 0; i < options.teeth; i++) {
    const [x, X] = [wingSouth + i * length + 0.8, wingSouth + (i + 1) * length - 0.8];
    const [n, f] = [82, 117];
    const [y, Y] = [20, 23.4];
    const base = top + 0.4;
    for (const [zz, s] of [[f, 1], [n, -1]]) {
      const pts = [[x, base, zz], [X, base, zz], [X, Y, zz], [x, y, zz]];
      if (s < 0) pts.reverse();
      quad4(out, 'glass', ...pts, green[i % 3]);
      if (!options.lines) continue;
      for (let k = 1; k < (options.fine ? 12 : 6); k++) {
        const u = mix(x, X, k / (options.fine ? 12 : 6));
        const h = mix(y, Y, (u - x) / (X - x));
        const d = zz + s * 0.07;
        const bar = [[u, base, d], [u + 0.2, base, d], [u + 0.2, h, d], [u, h, d]];
        if (s < 0) bar.reverse();
        quad4(out, 'trim', ...bar, belt);
      }
    }
    quad4(out, 'glass', [X, base, f], [X, base, n], [X, Y, n], [X, Y, f], green[0]);
    quad4(out, 'glass', [x, base, n], [x, base, f], [x, y, f], [x, y, n], green[1]);
    // The lid oversails its glass on every side.
    const [a, b, g, h] = [x - 0.7, X + 0.75, n - 1.4, f + 1.6];
    const [l, r] = [y, Y + 0.1];
    const t = 1.1;
    quad4(out, 'canopy', [a, l + t, h], [b, r + t, h], [b, r + t, g], [a, l + t, g], shell[i % 2]);
    quad4(out, 'canopy', [a, l, g], [b, r, g], [b, r, h], [a, l, h], soffit);
    quad4(out, 'canopy', [a, l, h], [b, r, h], [b, r + t, h], [a, l + t, h], eave);
    quad4(out, 'canopy', [b, r, g], [a, l, g], [a, l + t, g], [b, r + t, g], eave);
    quad4(out, 'canopy', [b, r, h], [b, r, g], [b, r + t, g], [b, r + t, h], eave);
    quad4(out, 'canopy', [a, l, g], [a, l, h], [a, l + t, h], [a, l + t, g], eave);
  }
}

/** Thick flat roofs over the drop-off road, on close columns. */
function eastShelters(out, options) {
  for (const { outline } of design.shelters) {
    prism(out, 'canopy', outline, 5.4, 7, eave, { bottom: true });
    if (!options.lines) continue;
    const start = Math.min(...outline.map(([x]) => x));
    const stop = Math.max(...outline.map(([x]) => x));
    const polygon = { outer: outline };
    for (let x = start + 3; x < stop - 2; x += options.fine ? 7.5 : 15) {
      for (const z of [125.5, 133.4, 149.6, 157.6]) {
        if (!pointInPolygon([x, z], polygon)) continue;
        abox(out, 'concrete', [x - 0.35, -2.6, z - 0.35], [x + 0.35, 5.42, z + 0.35], support);
      }
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  const roof = ribs(options);
  abox(out, 'paving', [-end, -2.6, -side], [end, 0.64, side], foundation);
  abox(out, 'paving', [hallSouth, -2.6, side], [end, 0.64, eastLine], foundation);
  abox(out, 'paving', [-89, -0.8, eastLine], [31, 0.42, 134.6], foundation);
  mainRoof(out, roof, options);
  flank(out, roof, options, false, -end);
  flank(out, roof, options, true, -end);
  for (const s of [-1, 1]) trackEnd(out, roof, options, s);
  passengerShell(out, options);
  northWing(out, options);
  eastShelters(out, options);
}

export const buildSkyline = layered(outward((out) => build(out, 'skyline'), { grade: -2, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 'district'), { grade: -2 }));
export const buildStreet = layered(outward((out) => build(out, 'street'), { grade: -2 }));
export const buildCloseup = layered(outward((out) => build(out, 'closeup'), { grade: -2 }));
