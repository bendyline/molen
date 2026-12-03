import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  court: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.96 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
};
const C = {
  wall: rgb('9b8a73'),
  court: rgb('a19880'),
  trim: rgb('c8a082'),
  roof: rgb('8b8980'),
  shade: rgb('514d40'),
  wood: rgb('695748'),
  church: rgb('b98970'),
  rose: rgb('a67459'),
  cream: rgb('d1b393'),
  rust: rgb('a4725e'),
  weather: rgb('998975'),
};
const G = site.grade,
  F = facade(site.frame.origin, site.frame.axis);
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const ring = (a, b, c, d) => [xy(a, c), xy(b, c), xy(b, d), xy(a, d)];
const box = (out, s, S, a, b, h, k, d, e, c = C[s]) => fbox(out, s, S, a, b, G + h, G + k, d, e, c);
const faces = (r) => outwardRing(r).map((a, i, rs) => wallFace(a, rs[(i + 1) % rs.length]));
function archPane(out, S, u, y, w, h, level, door = false) {
  const slot = door ? 'wood' : 'shade',
    r = w * 0.5,
    P = (x, k) => S.P(u + x, G + y + k, 0.052);
  if (level >= 2) {
    opening(out, S, u, G + y, w, h, {
      head: 'round',
      frameSlot: 'trim',
      glassSlot: slot,
      frame: C.trim,
      glass: C[slot],
      frameWidth: 0.086,
      frameDepth: 0.116,
      d: 0.05,
      sill: !door,
    });
  } else {
    const arc = roundArch(r, level ? 6 : 4)
      .slice()
      .reverse();
    fan(out, slot, [P(-r, 0), P(r, 0), ...arc.map(([x, k]) => P(x, h - r + k))], C[slot]);
  }
}

function drum(out, level) {
  const center = site.center,
    n = 12,
    steps = 2 * n;
  const P = (i, r, h) => {
    const angle = (i * Math.PI) / n + 0.188;
    return [center[0] + Math.cos(angle) * r, G + h, center[1] + Math.sin(angle) * r];
  };
  const p2 = (i) => {
    const [x, , z] = P(i, 4.43, 0);
    return [x, z];
  };
  const base = Array.from({ length: n }, (_, i) => p2(2 * i));
  extrude(out, 'trim', base, G + 8.93, G + 10.29, C.trim, { top: false });
  for (let i = 0; i < n; i++) {
    const a = 2 * i,
      b = a + 1,
      c = a + 2;
    const S = wallFace(p2(c), p2(a)),
      u = S.length * 0.5;
    const eaves = (i) => P(i, i % 2 === 0 ? 4.74 : 4.27, i % 2 === 0 ? 16.74 : 17.74);
    const A = P(a, 4.43, 10.29),
      B = P(c, 4.43, 10.29),
      D = P(a, 4.43, 16.73),
      E = P(c, 4.43, 16.73);
    quad4(out, 'wall', B, A, D, E, i % 3 === 1 ? C.rose : C.church);
    tri(out, 'wall', E, D, P(b, 4.3, 17.7), C.church);
    const peak = P(0, 0, 22.32);
    tri(out, 'roof', eaves(c), eaves(b), peak, i % 3 === 0 ? C.weather : C.cream);
    tri(out, 'roof', eaves(b), eaves(a), peak, i % 3 === 2 ? C.rust : C.trim);
    if (level === 0 && i % 2 !== 0) continue;
    archPane(out, S, u, 11.6, 0.58, 1.55, Math.min(level, 1));
    if (level >= 1) {
      box(out, 'trim', S, 0.08, S.length - 0.08, 10.32, 10.61, -0.01, 0.145);
      box(out, 'trim', S, 0.07, S.length - 0.07, 15.98, 16.24, -0.02, 0.21);
      for (const v of [0.2, S.length - 0.2])
        box(out, 'trim', S, v - 0.085, v + 0.085, 10.58, 16.25, -0.018, 0.105, C.cream);
    }
    if (level >= 2) {
      const P0 = (v, h) => S.P(v, G + h, 0.116);
      const stones = level === 2 ? 4 : 5;
      for (let row = 0; row < stones; row++) {
        const y = 13.58 + row * 0.41;
        for (let j = 0; j < 3; j++) {
          if ((row + j) % 2 === 1) continue;
          const x = u + (j - 1) * 0.49;
          quad4(
            out,
            'trim',
            P0(x - 0.192, y),
            P0(x + 0.192, y),
            P0(x + 0.192, y + 0.34),
            P0(x - 0.192, y + 0.34),
            C.cream,
          );
        }
      }
      box(out, 'trim', S, u - 0.16, u + 0.16, 16.45, 17.05, 0.018, 0.2, C.trim);
    }
  }
  const ornament = facade(center, site.frame.axis);
  box(out, 'trim', ornament, -0.09, 0.09, 22.18, 23.75, -0.09, 0.09, C.cream);
  box(out, 'trim', ornament, -0.45, 0.45, 23.21, 23.34, -0.08, 0.09, C.cream);
}

function church(out, level) {
  const r = ring(22.77, 43.28, 37.37, 50.52);
  extrude(out, 'wall', r, site.foundation, G + 8.2, C.church, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const cross = ring(26.28, 36.16, 33.72, 54.22);
  extrude(out, 'wall', cross, G + 0.11, G + 7.8, C.church, { topSlot: 'roof', topColor: C.roof });
  gableRoof(out, 'roof', xy(22.78, 43.94), xy(43.27, 43.94), 13.15, G + 8.21, G + 11.05, C.roof, {
    overhang: 0.19,
    endSlot: 'wall',
    endColor: C.church,
  });
  gableRoof(out, 'roof', xy(31.21, 33.74), xy(31.21, 54.2), 9.88, G + 7.86, G + 10.69, C.roof, {
    overhang: 0.19,
    endSlot: 'wall',
    endColor: C.church,
  });
  const AP = ring(42.15, 46.2, 40.07, 47.82);
  extrude(out, 'wall', AP, G + 0.07, G + 5.69, C.church);
  gableRoof(out, 'roof', xy(43.02, 43.945), xy(46.25, 43.945), 7.71, G + 5.62, G + 7.26, C.roof, {
    overhang: 0.22,
    endSlot: 'wall',
    endColor: C.church,
  });
  for (const S of [...faces(r), ...faces(cross), ...faces(AP)]) {
    const u = S.length * 0.5;
    archPane(out, S, u, 3.22, 0.73, 2.28, level);
    if (level >= 1) {
      box(out, 'trim', S, 0, S.length, 0.16, 0.5, -0.043, 0.19, C.trim);
      for (const offset of [-1.03, 1.03])
        if (S.length > 4.2)
          box(out, 'trim', S, u + offset - 0.06, u + offset + 0.06, 2.7, 6.23, -0.036, 0.13);
    }
  }
  drum(out, level);
}

function belfry(out, level) {
  const center = site.belfry,
    B = facade(center, site.frame.axis);
  const b = ring(17.65, 23.4, 41.22, 46.68),
    E = wallFace(b[0], b[3]);
  extrude(out, 'wall', b, site.foundation, G + 6.66, C.church);
  archPane(out, E, 2.72, 0.22, 1.77, 3.42, level, true);
  for (const [h, k, r] of [
    [6.5, 6.84, 2.98],
    [6.84, 7.16, 2.75],
    [10.89, 11.27, 2.63],
  ])
    box(out, 'trim', B, -r, r, h, k, -r, r, C.trim);
  const n = 8,
    phase = Math.PI / 8;
  for (let i = 0; i < n; i++) {
    const a = phase + (i * Math.PI) / 4,
      p = [center[0] + 2.25 * Math.cos(a), center[1] + 2.25 * Math.sin(a)];
    lathe(
      out,
      'trim',
      p,
      [
        [G + 7.0, 0.34, 0.34],
        [G + 10.9, 0.3, 0.3],
      ],
      level === 0 ? 4 : level === 1 ? 6 : 8,
      C.rose,
    );
    if (level >= 1) {
      lathe(
        out,
        'trim',
        p,
        [
          [G + 10.58, 0.27, 0.27],
          [G + 10.94, 0.41, 0.41],
        ],
        5,
        C.trim,
      );
      lathe(
        out,
        'trim',
        p,
        [
          [G + 7.08, 0.43, 0.43],
          [G + 7.33, 0.36, 0.36],
        ],
        5,
        C.trim,
      );
    }
  }
  lathe(
    out,
    'roof',
    center,
    [
      [G + 11.21, 2.75, 2.75],
      [G + 11.54, 2.57, 2.57],
      [G + 15.67, 0, 0],
    ],
    n,
    C.rose,
  );
  box(out, 'trim', B, -0.058, 0.058, 15.61, 16.42, -0.055, 0.055, C.cream);
  box(out, 'trim', B, -0.35, 0.35, 16.01, 16.12, -0.055, 0.055, C.cream);
}

function gate(out, S, foot, top, level) {
  const u = S.length * 0.49,
    R = 1.22,
    spring = G + 1.77,
    D = 1.21;
  const Y = Math.min(top, spring + R + 1.46),
    Y0 = Math.min(foot, G - 4.6);
  for (const [a, b] of [
    [0, u - R],
    [u + R, S.length],
  ])
    fbox(out, 'wall', S, a, b, Y0, top, -D, 0, C.wall);
  const arc = roundArch(R, [4, 6, 9, 11][level]);
  const P = (p, h, d = 0) => S.P(u + p, h, d);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, h] = arc[i],
      [b, k] = arc[i + 1],
      v = spring + h,
      w = spring + k;
    quad4(out, 'wall', P(a, v), P(b, w), P(b, Y), P(a, Y), C.wall);
    quad4(out, 'wall', P(b, w, -D), P(a, v, -D), P(a, Y, -D), P(b, Y, -D), C.wall);
    quad4(out, 'trim', P(b, w), P(a, v), P(a, v, -D), P(b, w, -D), C.trim);
    if (level >= 1)
      quad4(
        out,
        'trim',
        P(a, v, 0.067),
        P(b, w, 0.067),
        P(b + (0.153 * b) / R, w + 0.168, 0.067),
        P(a + (0.153 * a) / R, v + 0.168, 0.067),
        C.trim,
      );
  }
  fbox(out, 'wall', S, u - R, u + R, Y, top, -1.23, 0.017, C.wall);
  const tread = G - 0.12;
  for (let i = 0; i < 5; i++)
    fbox(
      out,
      'court',
      S,
      u - 1.22,
      u + 1.22,
      tread - 2.7,
      tread - i * 0.36,
      -1.85,
      i * 0.56 + 0.45,
      C.court,
    );
}

function enclosure(out, level) {
  extrude(out, 'court', site.court, site.foundation, G + 0.16, C.court);
  for (const { a, b, foot, top, gate: isGate } of site.walls) {
    const S = wallFace(b, a);
    if (isGate) gate(out, S, foot, top, level);
    else fbox(out, 'wall', S, 0, S.length, foot, top, -1.45, 0, C.wall);
    fbox(out, 'trim', S, -0.08, S.length + 0.08, top - 0.13, top + 0.23, -1.51, 0.098, C.weather);
  }
  const nodes = [0, 1, 3, 4, 5, 6, 7, 8];
  for (const [j, i] of nodes.entries()) {
    const p = site.compoundOutline[i],
      wall = site.walls[i],
      r = j % 3 === 0 ? 2.97 : 2.29,
      g = wall.top;
    lathe(
      out,
      'wall',
      p,
      [
        [wall.foot - 0.32, r * 1.08, r * 1.08],
        [g + 0.47, r, r],
      ],
      level === 0 ? 5 : level === 1 ? 6 : 10,
      C.wall,
    );
    if (level >= 1)
      lathe(
        out,
        'trim',
        p,
        [
          [g + 0.36, r * 1.04, r * 1.04],
          [g + 0.75, r * 1.04, r * 1.04],
        ],
        level === 1 ? 6 : 10,
        C.weather,
      );
  }
  for (const c of site.cells) {
    extrude(out, 'wall', c.outline, Math.min(site.foundation, c.low), c.high, C.wall, {
      topSlot: 'roof',
      topColor: C.roof,
    });
    const S = wallFace(...c.front),
      n = Math.floor(S.length / (level === 0 ? 7.1 : 3.75));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * S.length) / n;
      archPane(out, S, u, 0.22, 1.11, 2.75, Math.min(level, 2), true);
      if (level >= 1) archPane(out, S, u, 3.59, 1.35, 1.65, Math.min(level, 2));
    }
    if (level >= 1)
      fbox(out, 'trim', S, 0, S.length, c.high - 0.26, c.high - 0.04, -0.14, 0.17, C.weather);
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  enclosure(out, level);
  church(out, level);
  belfry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
