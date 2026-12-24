import {
  at,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.98),
  crest: surface('roof', 'stone_limestone_raw', 0.99),
  rubble: surface('trim', 'stone_sandstone_raw', 0.98),
};
const c = palette({
  face: '968668',
  ground: 'a29678',
  dust: 'b2a48a',
  rubble: '9b8562',
  warm: 'ad9977',
  shade: '735e48',
});
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function noise(a, b, k) {
  return ((43 * (a + 11) ** 2 + 121 * (b + 19) ** 2 + 139 * k + 73 * (b + k + 5) ** 2) % 941) / 940;
}
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function section({ c, l, r, lY, rY, y, nominal, lFoundation = 0, rFoundation = 0 }, j, ring, level) {
  const [l0, r0] = [at(l, lY - 0.55 - lFoundation), at(r, rY - 0.55 - rFoundation)];
  const topY = Math.max(lY, rY, y) + nominal;
  const side = (p, pY, k) => {
    const broken = noise(j, ring, k);
    const shoulder = at(
      between(p, c, 0.18 + broken * 0.22),
      mix(pY - 0.2, topY, 0.49 + broken * 0.16),
    );
    const top = at(between(p, c, 0.39 + broken * 0.28), topY - 0.11 - broken * 0.41);
    return level < 2 ? [top] : [shoulder, top];
  };
  return {
    left: [l0, ...side(l, lY, 3)],
    right: [r0, ...side(r, rY, 7)],
    originalFoot: [at(l, lY - 0.55), at(r, rY - 0.55)],
    crest: at(c, topY),
  };
}

function sideDetail(out, a, b, normal, ring, index, direction, level, color) {
  const length = Math.hypot(a[1][0] - b[1][0], a[1][2] - b[1][2]);
  const columns = Math.round(length / (level === 2 ? 1.35 : 0.68));
  const rows = level === 2 ? 1 : 3;
  const point = (u, v, rise) => {
    const p = between(between(a[0], b[0], u), between(a[1], b[1], u), v);
    return [p[0] + normal[0] * rise, p[1] + rise * 0.12, p[2] + normal[2] * rise];
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const seed = ring + 7 * row + 19 * direction;
      const r = noise(index + col, seed, 6);
      if (r < (level === 2 ? 0.36 : 0.14)) continue;
      const h = (row + 0.05 + 0.3 * noise(col, seed, index)) / rows;
      const H = (row + 0.61 + 0.33 * noise(col, seed + 3, index)) / rows;
      const u = (col + 0.02 + r * 0.34) / columns;
      const v = (col + 0.58 + 0.4 * noise(col, seed + 11, index)) / columns;
      const s = (v - u) * 0.24;
      const depth = 0.03 + r * 0.075;
      const polygon = [
        point(u + s, h, depth),
        point(v - s * 0.37, mix(h, H, 0.11), depth),
        point(v, mix(h, H, 0.72), depth),
        point(v - s * 0.74, H, depth),
        point(u, H - 0.01, depth),
      ];
      face(out, 'rubble', polygon, normal, tone(color, r > 0.56 ? c.dust : c.shade, 0.31 * r));
    }
  }
}

function footStone(out, station, ring, index, side) {
  const f = noise(index, ring, side === 'left' ? 19 : 53);
  if (f < 0.53) return;
  const [p, y] = side === 'left' ? [station.l, station.lY] : [station.r, station.rY];
  const width = Math.hypot(p[0] - station.c[0], p[1] - station.c[1]);
  const [x, z] = between(station.c, p, 1 + (0.23 + f * 0.3) / width);
  const r = 0.14 + f * 0.34;
  const base = [
    [x - r, z - 0.66 * r],
    [x + 0.74 * r, z - r],
    [x + r, z + 0.62 * r],
    [x - 0.59 * r, z + r],
  ];
  const heights = [0.09, 0.15, 0.045, 0.12].map(
    (h, k) => y + h + 0.14 * noise(index, k + ring, 23),
  );
  const lower = base.map((xz) => at(xz, y - 0.21));
  const upper = base.map((xz, k) => at(between(xz, [x, z], 0.27 + f * 0.2), heights[k]));
  const stone = tone(c.rubble, c.shade, f * 0.27);
  face(out, 'rubble', upper, up, tone(c.dust, stone, f * 0.65));
  for (let k = 0; k < base.length; k++) {
    const next = (k + 1) % base.length;
    const normal = [base[k][0] + base[next][0] - 2 * x, 0, base[k][1] + base[next][1] - 2 * z];
    face(out, 'rubble', [lower[k], lower[next], upper[next], upper[k]], normal, stone);
  }
}

// Far levels drop stations within `tolerance` of the chord in plan and crest (footings at half).
function straighten(stations, tolerance) {
  if (stations.length < 3) return stations;
  const first = stations[0],
    last = stations.at(-1);
  const crest = (s) => Math.max(s.lY, s.rY, s.y) + s.nominal;
  const dx = last.c[0] - first.c[0],
    dz = last.c[1] - first.c[1],
    span = dx * dx + dz * dz;
  let worst = 0,
    split = 0;
  for (let i = 1; i < stations.length - 1; i++) {
    const s = stations[i],
      px = s.c[0] - first.c[0],
      pz = s.c[1] - first.c[1];
    const t = span > 1e-9 ? Math.max(0, Math.min(1, (px * dx + pz * dz) / span)) : 0;
    const off = Math.max(
      Math.hypot(px - t * dx, pz - t * dz),
      Math.abs(crest(s) - mix(crest(first), crest(last), t)),
      2 * Math.abs(s.lY - mix(first.lY, last.lY, t)),
      2 * Math.abs(s.rY - mix(first.rY, last.rY, t)),
    );
    if (off > worst) [worst, split] = [off, i];
  }
  if (worst <= tolerance) return [first, last];
  return [
    ...straighten(stations.slice(0, split + 1), tolerance).slice(0, -1),
    ...straighten(stations.slice(split), tolerance),
  ];
}

function retainStations(stations, level) {
  if (level > 1) return stations;
  if (level === 1)
    return straighten(
      stations.filter((p, i) => p.corner || i % 2 === 0),
      0.05,
    );
  const corners = stations.filter((p) => p.corner);
  return straighten(corners, 1);
}

function build(out, level) {
  for (const [ring, { segments }] of plan.runs.entries()) {
    if (level === 0 && ring >= 5 && ring % 3 === 1) continue;
    const stations = retainStations(segments, level);
    const closed =
      Math.hypot(stations[0].c[0] - stations.at(-1).c[0], stations[0].c[1] - stations.at(-1).c[1]) <
      0.00001;
    const strips = stations.map((p, j) =>
      section(p, closed && j === stations.length - 1 ? 0 : j, ring, level),
    );
    for (let j = 0; j < strips.length - 1; j++) {
      const a = strips[j];
      const b = strips[j + 1];
      const [u, v] = [stations[j].c, stations[j + 1].c];
      const length = Math.hypot(u[0] - v[0], u[1] - v[1]);
      const right = [(u[1] - v[1]) / length, 0, (v[0] - u[0]) / length];
      const left = right.map((value) => -value);
      const wallColor = tone(c.face, c.shade, 0.11 + 0.24 * noise(j, ring, 17));
      const ochre = tone(c.ground, c.warm, 0.22 + 0.61 * noise(j, ring, 4));
      const crown = tone(c.dust, ochre, 0.47 + 0.29 * noise(j, ring, 5));
      for (const [key, normal, side] of [
        ['left', left, 0],
        ['right', right, 1],
      ]) {
        const p = a[key];
        const q = b[key];
        for (let k = 0; k < p.length - 1; k++) {
          face(out, 'wall', [p[k], q[k], q[k + 1], p[k + 1]], normal, k === 0 ? wallColor : ochre);
        }
        if (level === 0) continue;
        face(out, 'crest', [p.at(-1), q.at(-1), b.crest, a.crest], up, crown);
        if (level > 1) {
          sideDetail(out, [a.originalFoot[side], ...p.slice(1)], [b.originalFoot[side], ...q.slice(1)], normal, ring, j, side, level, c.rubble);
        }
        if (level === 3) footStone(out, stations[j], ring, j, key);
      }
      if (level === 0)
        face(out, 'crest', [a.left[1], b.left[1], b.right[1], a.right[1]], up, crown);
    }
    if (!closed) {
      for (const [p, s, t] of [
        [strips[0], stations[0], stations[1]],
        [strips.at(-1), stations.at(-1), stations.at(-2)],
      ]) {
        const n = [s.c[0] - t.c[0], 0, s.c[1] - t.c[1]];
        // These exposed ends are the returns of surviving masonry, including at the mapped entrances.
        face(out, 'wall', [p.left[0], p.right[0], p.right.at(-1), p.left.at(-1)], n, c.face);
        if (level > 0) face(out, 'crest', [p.left.at(-1), p.right.at(-1), p.crest], n, c.ground);
      }
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -7, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -7, maxTriangles: 64000, dropUnseen: true });
export const buildMaster = buildCloseup;
