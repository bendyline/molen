import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#dcdcd7', roughness: 0.73 },
};
const C = {
  stucco: rgb('d8cdb4'),
  ivory: rgb('e0d7c7'),
  patch: rgb('c2b08d'),
  weather: rgb('baa987'),
  stone: rgb('777672'),
  grey: rgb('858280'),
  gold: rgb('b8a68a'),
  light: rgb('d3c6ae'),
  brick: rgb('bc8d6f'),
  rust: rgb('a7775d'),
  wood: rgb('52463d'),
  darkWood: rgb('484038'),
  clay: rgb('99694f'),
  tile: rgb('aa7957'),
  metal: rgb('515044'),
  glass: rgb('42494c'),
};
const {
  plan,
  axes: { u, v },
} = site;
const world = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const xWest = -12.47,
  north = -7.19,
  south = plan[5][1],
  east = 9.12,
  base = -1.74;
const archSteps = [4, 6, 9, 15];
function tint(c, i, k = 0.064) {
  const f = 1 + k * ((Math.imul(i + 673, 0x2276d45) >>> 17) / 16384 - 1);
  return c.map((v) => v * f);
}
function sheet(out, F, k, a, b, low, hi, d, c) {
  if (b - a < 0.004 || hi - low < 0.004) return;
  quad4(out, k, F.P(a, low, d), F.P(b, low, d), F.P(b, hi, d), F.P(a, hi, d), c);
}
function top(out, k, a, b, c, color) {
  const d = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, k, a, d > 0 ? c : b, d > 0 ? b : c, color);
}
function arc(out, F, m, half, bottom, spring, upper, left, right, depth, tier, opts = {}) {
  const {
    wall = 'wash',
    dress = 'cut',
    wc = C.stucco,
    dc = C.light,
    door = false,
    pointed = false,
    rings = 1,
  } = opts;
  const rr = pointed
    ? pointedArch(half, half * 1.26, Math.max(3, Math.floor(archSteps[tier] / 2)))
    : roundArch(half, archSteps[tier]);
  const p = ([u, y], d) => F.P(m + u, spring + y, d);
  sheet(out, F, wall, left, m - half, bottom, upper, 0, wc);
  sheet(out, F, wall, m + half, right, bottom, upper, 0, wc);
  if (door) {
    sheet(out, F, 'wood', m - half, m + half, bottom, spring, -depth, C.wood);
    fan(
      out,
      'wood',
      rr
        .slice()
        .reverse()
        .map((q) => p(q, -depth)),
      C.wood,
    );
  }
  for (let i = 1; i < rr.length; i++) {
    const a = rr[i - 1],
      b = rr[i];
    quad4(out, wall, p(a, 0), p(b, 0), F.P(m + b[0], upper), F.P(m + a[0], upper), wc);
    quad4(out, dress, p(a, 0), p(a, -depth), p(b, -depth), p(b, 0), tint(dc, i));
    for (let j = 0; j < rings; j++) {
      const scale = (q, r) => q.map((x) => x * (1 + r / half));
      const t = j * 0.147,
        z = 0.02 + j * 0.034;
      quad4(
        out,
        dress,
        p(scale(a, t), z),
        p(scale(b, t), z),
        p(scale(b, t + 0.141), z),
        p(scale(a, t + 0.141), z),
        tint(dc, i + j * 29, 0.1),
      );
    }
  }
  for (const sign of [-1, 1]) {
    const a = m + sign * half,
      q = [F.P(a, bottom), F.P(a, spring), F.P(a, spring, -depth), F.P(a, bottom, -depth)];
    quad4(out, dress, ...(sign < 0 ? q.reverse() : q), dc);
  }
  if (door && tier >= 2) {
    for (let i = 1; i < 8; i++) {
      const x = m + (i * half) / 4 - half;
      const y = spring + Math.sqrt(half * half - Math.pow(x - m, 2)) - 0.035;
      fbox(
        out,
        'wood',
        F,
        x - 0.01,
        x + 0.01,
        bottom + 0.046,
        y,
        -depth + 0.004,
        -depth + 0.02,
        C.darkWood,
      );
    }
  }
}
function capRoof(out, a, b, c, d, tier, color = C.clay) {
  top(out, 'tile', a, b, c, color);
  top(out, 'tile', a, c, d, color);
  if (tier < 2) return;
  const k = Math.floor(Math.hypot(b[0] - a[0], b[2] - a[2]) / (tier === 3 ? 0.48 : 1.07));
  for (let i = 0; i < k; i++) {
    const f = (i + 0.6) / k,
      p = a.map((q, j) => q + (b[j] - q) * f + (j === 1 ? 0.032 : 0)),
      g = d.map((q, j) => q + (c[j] - q) * f + (j === 1 ? 0.032 : 0));
    beam(out, 'tile', p, g, 0.056, 0.05, tint(C.tile, i, 0.19));
  }
}
function narrowBand(out, k, F, y, tier, c = C.light, x0 = 0, x1 = F.length) {
  if (!tier) return;
  fbox(out, k, F, x0, x1, y - 0.145, y, -0.033, 0.132, c);
  if (tier < 2) return;
  const n = Math.floor((x1 - x0) / 0.65);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    fbox(out, k, F, x - 0.063, x + 0.063, y - 0.28, y - 0.1, 0.011, 0.116, tint(c, i, 0.103));
  }
}
function westFront(out, tier) {
  const entranceX = -13.07,
    a = -0.65,
    b = 3.47,
    front = wallFace([entranceX, a], [entranceX, b]),
    m = front.length * 0.52;
  arc(out, front, m, 0.99, 0.13, 2.43, 4.14, 0, front.length, 0.4, tier, {
    door: true,
    rings: [1, 2, 3, 3][tier],
    wc: C.ivory,
  });
  sheet(out, front, 'wash', 0, front.length, base, 0.13, 0, C.ivory);
  if (tier >= 1) fbox(out, 'stone', front, m - 1.15, m + 1.15, base, 0.131, -0.053, 0.29, C.grey);
  if (tier >= 1) fbox(out, 'stone', front, m - 1.27, m + 1.27, base, -0.013, 0.073, 0.45, C.grey);
  narrowBand(out, 'cut', front, 4.17, tier, C.light, m - 1.28, m + 1.28);
  const F = wallFace([xWest, north], [xWest, south]),
    s0 = 5.53,
    s1 = 10.98,
    eave = 4.63;
  sheet(out, F, 'wash', 0, s0, base, eave, 0, C.ivory);
  sheet(out, F, 'wash', s1, F.length, base, eave, 0, C.ivory);
  sheet(out, F, 'wash', s0, s1, 4.14, 8.4, 0, C.ivory);
  tri(out, 'wash', F.P(0, eave), F.P(s0, eave), F.P(s0, 6.66), C.ivory);
  tri(out, 'wash', F.P(s1, eave), F.P(F.length, eave), F.P(s1, 6.79), C.ivory);
  for (const [z0, z1] of [
    [a - 0.68, a],
    [b, b + 0.73],
  ]) {
    abox(out, 'wash', [entranceX, base, z0], [xWest + 0.17, 4.14, z1], C.ivory, { bottom: false });
  }
  // The old limewash has distinct rain and patch repairs under the projecting bell stage.
  if (tier >= 2) {
    for (const [j, L, R, h] of [
      [0, 6.9, 7.25, 2.14],
      [1, 8.49, 8.91, 1.95],
      [2, 11.32, 11.63, 2.86],
      [3, 1.26, 1.48, 2.08],
    ]) {
      const t = j % 2 ? 0.087 : 0.121;
      quad4(
        out,
        'wash',
        F.P(L, eave - h, 0.01),
        F.P(R, eave - h + 0.11, 0.01),
        F.P(R + t, eave - 0.16, 0.01),
        F.P(L - t, eave - 0.01, 0.01),
        tint(C.patch, j, 0.11),
      );
    }
    opening(out, F, F.length * 0.51, 5.81, 0.52, 1.19, {
      head: 'round',
      glassSlot: 'glass',
      frameSlot: 'cut',
      glass: C.glass,
      frame: C.gold,
      frameWidth: 0.1,
      d: 0.055,
    });
  }
}
function bellGable(out, tier) {
  const a = -2.12,
    b = 3.97,
    x = -12.52,
    front = wallFace([x, a], [x, b]),
    rear = wallFace([x + 0.69, b], [x + 0.69, a]);
  for (const F of [front, rear]) {
    const center = F.length * 0.5,
      band = F.length / 2;
    for (let i = 0; i < 2; i++) {
      arc(
        out,
        F,
        band * (i + 0.5),
        0.615,
        8.52,
        11.34,
        12.54,
        i * band,
        (i + 1) * band,
        0.68,
        tier,
        { wc: C.ivory, dc: C.gold, rings: tier === 0 ? 0 : 1 },
      );
    }
    sheet(out, F, 'wash', 0, F.length, 6.86, 8.52, 0, C.ivory);
    narrowBand(out, 'cut', F, 12.59, tier, C.gold);
    const single = 0.47,
      spring = 13.73,
      m = F.length / 2;
    tri(out, 'wash', F.P(0.06, 12.46), F.P(m - 1.22, 12.46), F.P(m - 1.22, 13.34), C.ivory);
    tri(
      out,
      'wash',
      F.P(m + 1.22, 12.46),
      F.P(F.length - 0.06, 12.46),
      F.P(m + 1.22, 13.34),
      C.ivory,
    );
    arc(out, F, m, single, 12.51, spring, 14.39, m - 1.22, m + 1.22, 0.68, tier, {
      wc: C.ivory,
      dc: C.gold,
      rings: tier === 0 ? 0 : 1,
    });
    tri(out, 'wash', F.P(m - 1.22, 14.38), F.P(m + 1.22, 14.38), F.P(m, 14.75), C.ivory);
    if (tier >= 1) {
      beam(out, 'tile', F.P(0, 12.6), F.P(F.length, 12.6), 0.19, 0.1, C.clay);
      beam(out, 'tile', F.P(m - 1.24, 14.405), F.P(m, 14.77), 0.1, 0.1, C.tile);
      beam(out, 'tile', F.P(m, 14.77), F.P(m + 1.24, 14.405), 0.1, 0.1, C.tile);
    }
    if (tier >= 2 && F === front) {
      const x = F.P(center, 0, -0.2);
      beam(out, 'metal', [x[0], 14.79, x[2]], [x[0], 15.29, x[2]], 0.046, 0.052, C.metal);
      beam(
        out,
        'metal',
        [x[0], 15.08, x[2] - 0.158],
        [x[0], 15.08, x[2] + 0.158],
        0.044,
        0.047,
        C.metal,
      );
    }
  }
  for (const z of [a, b]) {
    const wall = z === a ? wallFace([x + 0.69, z], [x, z]) : wallFace([x, z], [x + 0.69, z]);
    sheet(out, wall, 'wash', 0, wall.length, 6.86, 12.57, 0, C.ivory);
  }
  // Cap the two horizontal bell-wall lips and the upper triplet's narrow pitched crown.
  top(
    out,
    'tile',
    [x - 0.07, 12.6, a - 0.09],
    [x + 0.78, 12.6, a - 0.09],
    [x + 0.78, 12.6, b + 0.09],
    C.clay,
  );
  top(
    out,
    'tile',
    [x - 0.07, 12.6, a - 0.09],
    [x + 0.78, 12.6, b + 0.09],
    [x - 0.07, 12.6, b + 0.09],
    C.clay,
  );
  const center = (a + b) * 0.5;
  for (const z of [center - 1.22, center + 1.22]) {
    const wall = z < center ? wallFace([x + 0.69, z], [x, z]) : wallFace([x, z], [x + 0.69, z]);
    sheet(out, wall, 'wash', 0, wall.length, 12.51, 14.39, 0, C.ivory);
    top(
      out,
      'tile',
      [x - 0.028, 14.405, z],
      [x + 0.727, 14.405, z],
      [x + 0.727, 14.77, center],
      C.clay,
    );
    top(
      out,
      'tile',
      [x - 0.028, 14.405, z],
      [x + 0.727, 14.77, center],
      [x - 0.028, 14.77, center],
      C.clay,
    );
  }
  if (tier >= 1)
    for (const z of [a + (b - a) * 0.25, a + (b - a) * 0.75]) {
      lathe(
        out,
        'metal',
        [x + 0.37, z],
        [
          [9.82, 0.34, 0.34],
          [9.98, 0.32, 0.32],
          [10.15, 0.21, 0.21],
          [10.73, 0.16, 0.16],
          [10.83, 0.12, 0.12],
        ],
        tier === 3 ? 12 : 7,
        C.metal,
        { capBottom: true },
      );
      beam(
        out,
        'wood',
        [x + 0.38, 10.91, z - 0.55],
        [x + 0.38, 10.91, z + 0.55],
        0.12,
        0.13,
        C.wood,
      );
    }
}
function southPortal(out, F, tier) {
  const m = -5.24 - xWest,
    floor = 0.63,
    spring = 2.72;
  arc(out, F, m, 0.95, floor, spring, 4.33, 0, F.length, 0.37, tier, {
    door: true,
    rings: [1, 2, 3, 4][tier],
    dress: 'brick',
    dc: C.brick,
  });
  sheet(out, F, 'stone', 0, F.length, base, floor, 0, C.grey);
  if (tier >= 1) {
    fbox(out, 'stone', F, m - 1.13, m + 1.13, base, floor + 0.012, -0.046, 0.33, C.grey);
    for (const side of [-1, 1]) {
      const z = m + side * 1.45;
      fbox(out, 'brick', F, z - 0.11, z + 0.11, floor, 5.74, -0.04, 0.213, C.brick);
      fbox(out, 'cut', F, z - 0.19, z + 0.19, 4.94, 5.11, 0, 0.183, C.light);
    }
    for (const [y, k, w] of [
      [4.12, 'brick', 1.7],
      [4.36, 'cut', 1.6],
      [4.75, 'brick', 1.67],
      [5.39, 'brick', 1.66],
      [5.58, 'cut', 1.8],
    ]) {
      fbox(out, k, F, m - w, m + w, y - 0.11, y, 0.02, 0.21, k === 'brick' ? C.brick : C.light);
    }
    const raised = wallFace(
      F.P(m - 1.02, 0, 0.14).filter((_, i) => i !== 1),
      F.P(m + 1.02, 0, 0.14).filter((_, i) => i !== 1),
    );
    fbox(out, 'brick', raised, 0, raised.length, 5.44, 7.26, -0.15, 0.092, C.rust);
    opening(out, raised, raised.length * 0.5, 5.79, 0.67, 1.15, {
      head: 'round',
      glassSlot: 'glass',
      frameSlot: 'brick',
      glass: C.wood,
      frame: C.brick,
      frameWidth: 0.15,
      d: 0.103,
    });
    tri(
      out,
      'brick',
      F.P(m - 1.16, 7.23, 0.25),
      F.P(m + 1.16, 7.23, 0.25),
      F.P(m, 8.04, 0.25),
      C.rust,
    );
    for (const q of [-1, 1]) {
      beam(out, 'brick', F.P(m + q * 1.23, 7.23, 0.26), F.P(m, 8.11, 0.26), 0.097, 0.11, C.brick);
      beam(
        out,
        'brick',
        F.P(m + q * 1.62, 5.46, 0.16),
        F.P(m + q * 0.94, 6.4, 0.15),
        0.13,
        0.15,
        C.rust,
      );
      const p = F.P(m + q * 1.6, 0, 0.18);
      lathe(
        out,
        'brick',
        [p[0], p[2]],
        [
          [5.57, 0.112, 0.112],
          [5.72, 0.087, 0.087],
          [6.07, 0.051, 0.051],
          [6.22, 0.071, 0.071],
          [6.27, 0.018, 0.018],
        ],
        tier === 3 ? 9 : 5,
        C.rust,
      );
    }
    if (tier >= 2) {
      const p = F.P(m, 0, 0.269);
      lathe(
        out,
        'cut',
        [p[0], p[2]],
        [
          [5.88, 0.13, 0.13],
          [6.04, 0.12, 0.12],
          [6.39, 0.145, 0.145],
          [6.56, 0.077, 0.077],
          [6.67, 0.087, 0.087],
          [6.73, 0.046, 0.046],
        ],
        tier === 3 ? 10 : 6,
        C.light,
      );
      const t = F.P(m, 0, 0.25);
      lathe(
        out,
        'brick',
        [t[0], t[2]],
        [
          [8.04, 0.096, 0.096],
          [8.42, 0.062, 0.062],
          [8.51, 0.105, 0.105],
          [8.64, 0.046, 0.046],
        ],
        8,
        C.rust,
      );
    }
    // The adjacent pointed blind doorway has a pale inset, separate from the dressed portal.
    opening(out, F, 11.08, 1.01, 1.75, 2.9, {
      head: 'pointed',
      glassSlot: 'wash',
      frameSlot: 'cut',
      glass: C.patch,
      frame: C.light,
      frameWidth: 0.105,
      d: 0.045,
      rise: 0.92,
    });
  }
}
function nave(out, tier) {
  const wall = wallFace([xWest, south], [3.76, south]),
    z = -0.31;
  abox(out, 'wash', [xWest + 0.02, base, north], [east, 4.68, 8.91], C.stucco, { bottom: false });
  southPortal(out, wall, tier);
  sheet(out, wall, 'wash', 0, wall.length, 4.329, 4.751, 0, C.stucco);
  const westEnd = xWest - 0.02,
    sideTop = 4.75,
    ridgeShoulder = 6.65,
    mainEave = 7.31;
  const sideCore = [
    [xWest + 0.04, north],
    [east, north],
    [east, 8.92],
    [xWest + 0.04, 8.92],
  ];
  const mainZ0 = -3.72,
    mainZ1 = 3.41;
  abox(out, 'wash', [xWest + 0.02, 4.65, mainZ0], [east, mainEave, mainZ1], C.stucco, {
    bottom: false,
  });
  const F = wallFace([xWest, mainZ1], [east, mainZ1]);
  narrowBand(out, 'brick', F, mainEave + 0.022, tier, C.brick);
  gableRoof(out, 'tile', [westEnd, z], [east, z], mainZ1 - mainZ0, mainEave, 9.17, C.tile, {
    overhang: 0.19,
    endSlot: 'wash',
    endColor: C.stucco,
  });
  for (const [f, g] of [
    [north, mainZ0],
    [south, mainZ1],
  ]) {
    const a = [westEnd, sideTop, f],
      b = [east + 0.22, sideTop, f],
      c = [east + 0.22, ridgeShoulder, g],
      d = [westEnd, ridgeShoulder, g];
    capRoof(out, a, b, c, d, tier, C.clay);
    const end = wallFace([east + 0.012, g], [east + 0.012, f]);
    tri(
      out,
      'wash',
      end.P(0, sideTop),
      end.P(end.length, sideTop),
      end.P(0, ridgeShoulder),
      C.stucco,
    );
    const G = f < 0 ? wallFace([east, f], [xWest, f]) : wallFace([xWest, f], [east, f]);
    if (f < 0) sheet(out, G, 'wash', 0, G.length, 4.67, 4.755, 0, C.stucco);
    narrowBand(out, 'brick', G, sideTop + 0.025, tier, C.brick);
  }
  const annex = [plan[24], plan[25], plan[26], plan[27]];
  extrude(out, 'wash', annex, base, 3.83, C.stucco, { top: false });
  const y = 3.81;
  gableRoof(out, 'tile', [-2.2, -9.7], [6.49, -9.7], 5.58, y, 4.94, C.clay, {
    overhang: 0.13,
    endSlot: 'wash',
    endColor: C.stucco,
  });
  // Cap the original stone shoulder adjoining the eastern face of the south aisle.
  extrude(out, 'stone', [plan[7], plan[8], [9.24, 3.69], [3.76, 3.71]], base, 4.62, C.stone, {
    top: false,
  });
  capRoof(
    out,
    [3.76, 4.64, 8.95],
    [9.24, 4.64, 9.04],
    [9.24, 5.44, 5.61],
    [3.76, 5.44, 5.61],
    tier,
    C.clay,
  );
  if (tier >= 1) {
    const G = wallFace(plan[7], plan[8]);
    opening(out, G, G.length * 0.62, 2.23, 0.6, 0.79, {
      head: 'flat',
      glassSlot: 'glass',
      frameSlot: 'cut',
      glass: C.glass,
      frame: C.light,
      d: 0.06,
    });
  }
  for (const [i, a] of sideCore.entries()) {
    const b = sideCore[(i + 1) % sideCore.length];
    const g = wallFace(a, b);
    if (tier >= 1 && i !== 2) fbox(out, 'stone', g, 0, g.length, base, 0.42, -0.042, 0.021, C.grey);
  }
}
function apses(out, tier) {
  const groups = [
    {
      points: [[9.13, -6.7], ...plan.slice(19, 24).reverse(), [9.17, -2.29]],
      axis: [9.16, -4.48],
      y: 4.58,
      h: 1.13,
    },
    {
      points: [[9.12, -2.29], ...plan.slice(12, 20).reverse(), [9.13, 5.42]],
      axis: [9.72, 1.22],
      y: 6.32,
      h: 1.44,
    },
    {
      points: [[9.11, 5.42], ...plan.slice(8, 13).reverse(), [9.08, 9.04]],
      axis: [9.1, 7.35],
      y: 4.74,
      h: 1.02,
    },
  ];
  for (const { points, axis, y, h } of groups) {
    const ring = outwardRing(points);
    extrude(out, 'stone', ring, base, y, C.stone, { top: false });
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        F = wallFace(a, b);
      top(
        out,
        'tile',
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [axis[0], y + h, axis[1]],
        tint(C.tile, i, 0.121),
      );
      if (!tier || Math.min(a[0], b[0]) < 9.17) continue;
      narrowBand(out, 'cut', F, y + 0.025, tier, C.gold);
      if (tier >= 2 && F.length > 1.55 && i % 2 === 0)
        opening(out, F, F.length * 0.51, y * 0.63, 0.4, 0.67, {
          head: 'flat',
          glassSlot: 'glass',
          frameSlot: 'cut',
          glass: C.glass,
          frame: C.gold,
          d: 0.031,
          frameWidth: 0.091,
        });
    }
  }
}
function graniteBlocks(out, k, ref, p, n, uv, col, tier) {
  const [a, b, c, d] = p,
    h = d[1] - a[1],
    w = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const emit = (p, t) => out.addQuad(k, ref, p.map(world), world(n), uv, t);
  if (
    tier < 2 ||
    k !== 'stone' ||
    h < 0.65 ||
    w < 1.03 ||
    Math.abs(n[1]) > 0.002 ||
    Math.abs(a[1] - b[1]) > 0.002 ||
    Math.abs(d[1] - c[1]) > 0.002
  ) {
    emit(p, col);
    return;
  }
  emit(p, C.gold);
  const pos = (x, y) => [
    a[0] + ((b[0] - a[0]) * x) / w + n[0] * 0.0019,
    y,
    a[2] + ((b[2] - a[2]) * x) / w + n[2] * 0.0019,
  ];
  const rows = Math.max(1, Math.round(h / (tier === 3 ? 0.513 : 0.82))),
    step = h / rows,
    unit = tier === 3 ? 0.71 : 1.1;
  for (let j = 0; j < rows; j++) {
    const y0 = a[1] + j * step + 0.025,
      y1 = a[1] + (j + 1) * step - 0.025,
      seed = Math.round(a[0] * 28 + a[2] * 19 + a[1] * 39) + j * 101,
      px = (j % 2) * unit * 0.5;
    const shift = (i) => 0.121 * ((Math.imul(seed + i + 72, 0x2f27c1d) >>> 17) / 16384 - 1);
    for (let i = -1; i * unit + px < w; i++) {
      const x0 = Math.max(0.023, i * unit + px + shift(i) + 0.027),
        x1 = Math.min(w - 0.023, (i + 1) * unit + px + shift(i + 1) - 0.025);
      if (x1 - x0 < 0.065) continue;
      emit([pos(x0, y0), pos(x1, y0), pos(x1, y1), pos(x0, y1)], tint(col, seed + i, 0.154));
    }
  }
}
function build(out, tier) {
  const o = {
    addQuad: (k, r, p, n, uv, c) => graniteBlocks(out, k, r, p, n, uv, c, tier),
    addTriangle: (k, r, p, n, uv, c) => out.addTriangle(k, r, p.map(world), world(n), uv, c),
    addConvexPolygon: (k, r, p, n, uv, c) =>
      out.addConvexPolygon(k, r, p.map(world), world(n), uv, c),
  };
  nave(o, tier);
  westFront(o, tier);
  bellGable(o, tier);
  apses(o, tier);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
