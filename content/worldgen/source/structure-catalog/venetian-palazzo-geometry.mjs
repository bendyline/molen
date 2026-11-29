import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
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
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  shade: { slot: 'door', localRef: 'canal-window-shadow', roughness: 0.58 },
  mooring: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.95 },
};
const C = {
  limestone: rgb('e0d6c4'),
  pale: rgb('e9e0cf'),
  dark: rgb('4f4c46'),
  brick: rgb('b38d73'),
  tile: rgb('926b55'),
  waterline: rgb('a8aa92'),
  blue: rgb('467691'),
};
const xz = ([x, , z]) => [x, z];

function column(out, F, u, low, high, detail) {
  const h = high - low;
  const radius = detail > 1 ? 0.22 : 0.19;
  const center = xz(F.P(u, 0, 0.14));
  const r = [
    [low, radius * 1.27],
    [low + 0.24, radius * 1.22],
    [low + 0.42, radius],
    [low + 0.81 * h, radius * 0.88],
    [high - 0.17, radius * 1.35],
    [high, radius * 1.4],
  ];
  lathe(
    out,
    'ashlar',
    center,
    r.map(([y, v]) => [y, v, v]),
    detail === 3 ? 12 : 8,
    C.pale,
  );
}

function darkArch(out, F, u, base, spring, half, depth, detail, frame = true) {
  opening(out, F, u, base, 2 * half, spring - base + half, {
    head: 'round',
    d: -depth + 0.008,
    glass: C.dark,
    glassSlot: 'shade',
    frameSlot: 'ashlar',
    frame: C.pale,
    frameWidth: frame ? 0.11 : 0,
    frameDepth: depth + 0.034,
    mullions: detail > 1 ? 1 : 0,
    transoms: detail > 1 ? 2 : 0,
    sill: frame,
  });
}

function archReveal(out, F, u, base, spring, half, top, depth, detail) {
  const P = (x, h, d) => F.P(u + x, h, d);
  const profile = roundArch(half, detail > 1 ? 14 : 7);
  for (let j = 1; j < profile.length; j++) {
    const [x, h] = profile[j - 1],
      [v, k] = profile[j];
    quad4(
      out,
      'limestone',
      P(x, spring + h, 0),
      P(v, spring + k, 0),
      P(v, top, 0),
      P(x, top, 0),
      C.limestone,
    );
    quad4(
      out,
      'ashlar',
      P(x, spring + h, -depth),
      P(v, spring + k, -depth),
      P(v, spring + k, 0),
      P(x, spring + h, 0),
      C.pale,
    );
  }
  quad4(
    out,
    'ashlar',
    P(-half, base, -depth),
    P(-half, base, 0),
    P(-half, spring, 0),
    P(-half, spring, -depth),
    C.pale,
  );
  quad4(
    out,
    'ashlar',
    P(half, base, 0),
    P(half, base, -depth),
    P(half, spring, -depth),
    P(half, spring, 0),
    C.pale,
  );
}

function nobleFloor(out, F, width, bottom, top, detail) {
  const bay = width / 7,
    half = bay * 0.329,
    offset = -width / 2;
  const base = bottom + 1.16,
    spring = top - 2.63;
  const depth = detail > 0 ? 0.27 : 0.025;
  fbox(out, 'limestone', F, offset, -offset, bottom, base, -0.36, 0, C.limestone);
  for (let i = 0; i < 7; i++) {
    const x = offset + bay * (i + 0.5);
    const left = i ? x - bay + half : offset;
    fbox(out, 'limestone', F, left, x - half, base, top, -0.31, 0, C.limestone);
    archReveal(out, F, x, base, spring, half, top, depth, detail);
    darkArch(out, F, x, base, spring, half, depth, detail, detail > 0);
    if (detail > 1) {
      for (const u of [x - half - 0.22, x + half + 0.22])
        column(out, F, u, bottom + 0.21, top - 0.29, detail);
      const apex = spring + half;
      fbox(out, 'ashlar', F, x - 0.19, x + 0.19, apex - 0.045, apex + 0.38, -0.02, 0.24, C.pale);
      for (const sign of [-1, 1]) {
        const boss = x + sign * half * 0.75;
        fbox(
          out,
          'ashlar',
          F,
          boss - 0.16,
          boss + 0.16,
          apex + 0.15,
          apex + 0.43,
          -0.025,
          0.14,
          C.pale,
        );
      }
      const band = bottom + 1.09;
      fbox(
        out,
        'ashlar',
        F,
        x - half - 0.09,
        x + half + 0.09,
        band,
        band + 0.13,
        0.048,
        0.31,
        C.pale,
      );
      for (let k = 0; k < (detail === 3 ? 7 : 4); k++) {
        const n = detail === 3 ? 7 : 4,
          u = x + (half * 1.72 * (k + 0.5)) / n - half * 0.86;
        fbox(out, 'ashlar', F, u - 0.041, u + 0.041, bottom + 0.78, band, 0.09, 0.27, C.pale);
      }
    }
  }
  fbox(out, 'limestone', F, -offset - bay / 2 + half, -offset, base, top, -0.31, 0, C.limestone);
  fbox(
    out,
    'ashlar',
    F,
    offset - 0.09,
    -offset + 0.09,
    top - 0.17,
    top + 0.18,
    -0.33,
    0.28,
    C.pale,
  );
}

function squarePortal(out, F, x, y, half, height, depth) {
  const P = (u, h, d) => F.P(x + u, y + h, d);
  quad4(
    out,
    'ashlar',
    P(-half, 0, -depth),
    P(-half, 0, 0),
    P(-half, height, 0),
    P(-half, height, -depth),
    C.pale,
  );
  quad4(
    out,
    'ashlar',
    P(half, 0, 0),
    P(half, 0, -depth),
    P(half, height, -depth),
    P(half, height, 0),
    C.pale,
  );
  quad4(
    out,
    'ashlar',
    P(half, height, 0),
    P(-half, height, 0),
    P(-half, height, -depth),
    P(half, height, -depth),
    C.pale,
  );
  opening(out, F, x, y, half * 2, height, {
    d: -depth + 0.017,
    glassSlot: 'shade',
    glass: C.dark,
    frameWidth: 0,
    sill: false,
  });
}

function waterStorey(out, site, F, top, detail) {
  const { grade: y, width, variant } = site,
    pesaro = variant === 'pesaro';
  const extent = width / 2,
    bay = width / (pesaro ? 8 : 7);
  const entries = pesaro ? [-bay * 0.94, bay * 0.94] : [-bay, 0, bay];
  const half = bay * (pesaro ? 0.57 : 0.375);
  const panel = (u0, u1) => {
    fbox(out, 'limestone', F, u0, u1, y, top, -0.42, 0, C.limestone);
    const count = detail > 1 ? 11 : 5,
      step = (top - y) / count;
    for (let i = 1; i < count; i++) {
      fbox(
        out,
        'ashlar',
        F,
        u0 + 0.017,
        u1 - 0.017,
        y + step * i - 0.055,
        y + step * i + 0.18,
        -0.12,
        pesaro ? 0.14 : 0.105,
        C.pale,
      );
    }
  };
  let cursor = -extent;
  for (const x of entries) {
    panel(cursor, x - half);
    if (pesaro) {
      const spring = top - half - 0.67;
      archReveal(out, F, x, y + 0.52, spring, half, top, 1.64, detail);
      darkArch(out, F, x, y + 0.52, spring, half, 1.64, 0, detail > 0);
    } else {
      const height = top - y - 0.98;
      fbox(out, 'limestone', F, x - half, x + half, y + height, top, -1.59, 0, C.limestone);
      squarePortal(out, F, x, y, half, height, 1.58);
    }
    cursor = x + half;
  }
  panel(cursor, extent);
  for (const sign of [-1, 1])
    for (const offset of [0.65, 0.835]) {
      const u = sign * extent * offset;
      for (const [h, height] of [
        [0.94, 2.36],
        [3.96, 1.15],
      ])
        opening(out, F, u, y + h, bay * 0.435, height, {
          d: 0.16,
          glassSlot: 'shade',
          glass: C.dark,
          frameSlot: 'ashlar',
          frameWidth: detail ? 0.075 : 0,
          frame: C.pale,
          sill: detail > 1,
          mullions: detail > 1 ? 1 : 0,
        });
    }
  fbox(
    out,
    'ashlar',
    F,
    -extent - 0.06,
    extent + 0.06,
    top - 0.24,
    top + 0.16,
    -0.42,
    0.39,
    C.pale,
  );
}

function attic(out, F, width, y, top, rezzonico, detail) {
  fbox(out, 'limestone', F, -width / 2, width / 2, y, top, -0.35, 0, C.limestone);
  if (detail)
    for (let i = 0; i < 7; i++) {
      const x = width * ((i + 0.5) / 7 - 0.5),
        h = (y + top) / 2;
      const sides = detail === 3 ? 16 : 10;
      const ellipse = (a, b, d) =>
        Array.from({ length: sides }, (_, j) => {
          const angle = (j * Math.PI * 2) / sides;
          return F.P(x + a * Math.cos(angle), h + b * Math.sin(angle), d);
        });
      fan(out, 'ashlar', ellipse(rezzonico ? 0.85 : 0.43, 0.38, 0.055), C.pale);
      if (rezzonico) fan(out, 'shade', ellipse(0.69, 0.241, 0.076), C.dark);
    }
  fbox(
    out,
    'ashlar',
    F,
    -width / 2 - 0.2,
    width / 2 + 0.2,
    top - 0.17,
    top + 0.13,
    -0.72,
    0.5,
    C.pale,
    { bottom: true },
  );
}

function flank(out, site, ring, detail, outside) {
  const visited = new Set(site.front.map((p) => p.join(',')));
  const first = site.grade,
    crest = first + site.top;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (outside && visited.has(a.join(',')) && visited.has(b.join(','))) continue;
    const W = wallFace(a, b);
    if (W.length < 0.001) continue;
    const dressed =
      outside &&
      site.variant === 'pesaro' &&
      W.length > 4 &&
      W.normal[0] * site.axis[0] + W.normal[1] * site.axis[1] > 0.72;
    fbox(
      out,
      dressed ? 'limestone' : 'brick',
      W,
      0,
      W.length,
      first,
      crest,
      -0.24,
      0,
      dressed ? C.limestone : C.brick,
    );
    if (detail < 1) continue;
    const count = Math.floor(W.length / (dressed ? 3.9 : 4.8));
    for (const h of [3.23, 9.08, 15.43])
      for (let j = 0; j < count; j++) {
        opening(out, W, (W.length * (j + 0.5)) / count, first + h, 1.21, h > 7 ? 2.58 : 2.06, {
          head: dressed && detail > 1 ? 'round' : 'flat',
          d: 0.029,
          glass: C.dark,
          glassSlot: 'shade',
          frameSlot: 'ashlar',
          frame: C.pale,
          frameWidth: detail > 1 ? 0.095 : 0,
          frameDepth: 0.125,
          sill: detail === 3,
        });
      }
  }
}

function build(output, site, detail) {
  const out = withFootprintCaps(output),
    outer = outwardRing(site.outline);
  const court = outwardRing(site.court).reverse(),
    F = facade(site.origin, site.axis);
  const { grade, foundation, width, top } = site,
    crest = grade + top,
    pesaro = site.variant === 'pesaro';
  const split = pesaro ? [6.83, 14.72, top - 1.86] : [6.74, 14.83, top - 2.61];
  if (detail === 0) {
    extrude(out, 'limestone', outer, foundation, crest, C.limestone, {
      holes: [court],
      topSlot: 'tiles',
      topColor: C.tile,
    });
    for (let j = 0; j < 7; j++) {
      const u = width * ((j + 0.5) / 7 - 0.5);
      for (const h of [split[0], split[1]])
        opening(out, F, u, grade + h + 0.92, width * 0.092, 4.67, {
          head: 'round',
          d: 0.085,
          glassSlot: 'shade',
          glass: C.dark,
          frameWidth: 0,
          sill: false,
        });
    }
    const entrances = pesaro ? [-0.12, 0.12] : [-0.141, 0, 0.141];
    for (const u of entrances)
      opening(out, F, u * width, grade + 0.58, width * 0.105, 4.92, {
        head: pesaro ? 'round' : 'flat',
        d: 0.09,
        glassSlot: 'shade',
        glass: C.dark,
        frameWidth: 0,
        sill: false,
      });
    for (const h of [...split, top])
      fbox(
        out,
        'ashlar',
        F,
        -width / 2,
        width / 2,
        grade + h - 0.12,
        grade + h + 0.15,
        -0.19,
        0.19,
        C.pale,
      );
    return;
  }
  extrude(out, 'limestone', outer, foundation, grade, C.waterline, { holes: [court], top: false });
  flank(out, site, outer, detail, true);
  flank(out, site, court, detail, false);
  extrude(out, 'tiles', outer, crest - 0.14, crest, C.tile, { holes: [court] });
  if (detail) {
    const length = width * 0.43,
      depth = -5.71;
    gableRoof(
      out,
      'tiles',
      xz(F.P(-length, 0, depth)),
      xz(F.P(length, 0, depth)),
      7.25,
      crest + 0.012,
      crest + 1.31,
      C.tile,
      { overhang: 0.13, endSlot: 'brick', endColor: C.brick },
    );
  }
  waterStorey(out, site, F, grade + split[0], detail);
  nobleFloor(out, F, width, grade + split[0], grade + split[1], detail);
  nobleFloor(out, F, width, grade + split[1], grade + split[2], detail);
  attic(out, F, width, grade + split[2], crest, !pesaro, detail);
  if (detail > 1)
    for (const f of [-0.41, -0.14, 0.19, 0.38]) {
      lathe(
        out,
        'mooring',
        xz(F.P(width * f, 0, 1.48)),
        [
          [site.sea - 0.68, 0.13, 0.13],
          [grade + 1.8, 0.105, 0.105],
          [grade + 1.94, 0.06, 0.06],
        ],
        8,
        C.blue,
      );
    }
}

export function palazzoBuilders(site) {
  return {
    buildSkyline: (out) => build(out, site, 0),
    buildDistrict: (out) => build(out, site, 1),
    buildStreet: (out) => build(out, site, 2),
    buildCloseup: (out) => build(out, site, 3),
    buildMaster: (out) => build(out, site, 3),
  };
}
