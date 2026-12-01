import {
  at,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_limestone_raw', 0.98),
  crest: surface('roof', 'stone_sandstone_raw', 0.99),
  rubble: surface('trim', 'stone_ashlar', 0.98),
};
const c = palette({
  face: '927d60',
  ground: 'a78e69',
  dust: 'b6a07a',
  rubble: 'ae9570',
  warm: 'a88d63',
  shade: '776146',
});
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function noise(a, b, k) {
  return ((43 * (a + 11) ** 2 + 121 * (b + 19) ** 2 + 139 * k + 73 * (b + k + 5) ** 2) % 941) / 940;
}
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function section({ c, l, r, lY, rY, y, nominal }, j, ring, level) {
  const [l0, r0] = [at(l, lY - 0.55), at(r, rY - 0.55)];
  const topY = Math.max(lY, rY, y) + nominal;
  const side = (p, pY, k) => {
    const broken = noise(j, ring, k);
    const shoulder = at(
      between(p, c, 0.085 + broken * 0.072),
      mix(pY - 0.2, topY, 0.6 + broken * 0.16),
    );
    const top = at(between(p, c, 0.28 + broken * 0.17), topY - 0.11 - broken * 0.41);
    return level < 2 ? [top] : [shoulder, top];
  };
  return {
    left: [l0, ...side(l, lY, 3)],
    right: [r0, ...side(r, rY, 7)],
    crest: at(c, topY),
  };
}

function sideDetail(out, a, b, normal, ring, index, direction, level, color, crown = false) {
  const length = Math.hypot(a[1][0] - b[1][0], a[1][2] - b[1][2]);
  const columns = Math.round(length / (level === 2 ? 0.72 : 0.43));
  const rows = crown ? 3 : level === 2 ? 3 : 6;
  const point = (u, v, rise) => {
    const p = between(between(a[0], b[0], u), between(a[1], b[1], u), v);
    return [p[0] + normal[0] * rise, p[1] + rise * 0.12, p[2] + normal[2] * rise];
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const seed = ring + 7 * row + 19 * direction + (crown ? 17 : 0);
      const r = noise(index + col, seed, 6);
      if (r < (level === 2 ? 0.13 : 0.035)) continue;
      const h = (row + 0.06 + 0.17 * noise(col, seed, index)) / rows;
      const H = (row + 0.76 + 0.17 * noise(col, seed + 3, index)) / rows;
      const stagger = (row % 2) * 0.31;
      const u = (col + 0.023 + r * 0.13 + stagger) / columns;
      const v = Math.min(
        0.994,
        (col + 0.89 + 0.096 * noise(col, seed + 11, index) + stagger) / columns,
      );
      const s = (v - u) * 0.24;
      const depth = 0.018 + r * (crown ? 0.018 : 0.038);
      const polygon = [
        point(u + s, h, depth),
        point(v - s * 0.37, mix(h, H, 0.11), depth),
        point(v, mix(h, H, 0.72), depth),
        point(v - s * 0.74, H, depth),
        point(u, mix(h, H, 0.88), depth * 0.68),
      ];
      face(out, 'rubble', polygon, normal, tone(color, r > 0.56 ? c.dust : c.shade, 0.29 * r));
    }
  }
}

function retainStations(stations, level) {
  if (level > 1) return stations;
  if (level === 1) return stations.filter((p, i) => p.corner || i % 2 === 0);
  return stations.filter((station) => station.corner);
}

function build(out, level) {
  for (const [ring, { segments }] of plan.runs.entries()) {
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
        if (level > 1) sideDetail(out, p, q, normal, ring, j, side, level, c.rubble);
        if (level === 3) {
          sideDetail(out, [p[1], p[2]], [q[1], q[2]], normal, ring, j, side, level, ochre, true);
        }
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

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
