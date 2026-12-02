import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  abox,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  chimney: { slot: 'wall', graph: 'brick', roughness: 0.96 },
};
const C = Object.fromEntries(
  Object.entries({
    stone: 'ece6dc',
    trim: 'eee8dc',
    reveal: 'aaa290',
    blueStone: '979a9b',
    base: 'a8aaa8',
    white: 'dce0df',
    upper: '7d8b93',
    darkGlass: '47545c',
    iron: '343a39',
    wood: '875c43',
    panel: '9f6c4a',
    tile: '9b665b',
    brick: '947264',
    skylight: '546470',
  }).map(([name, tint]) => [name, rgb(tint)]),
);

const { u, v } = site.axes;
const { plan, foundation, eave } = site;
const { frontX, frontZ, width, doorX, officeSplit, officeRear } = site.thresholds;
const world = ([x, z]) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const pt = ([x, y, z]) => {
  const [a, b] = world([x, z]);
  return [a, y, b];
};
const face = (a, b) => wallFace(world(a), world(b));
const south = face([frontX, frontZ], [frontX + width, frontZ]);
const box = (o, s, F, a, b, y0, y1, d0, d1, c, cap = false) =>
  fbox(o, s, F, a, b, y0, y1, d0, d1, c, { bottom: cap });
const flat = (o, s, F, a, b, y0, y1, d, c) =>
  quad4(o, s, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);

function cornice(out, F, a, b, y, stage, d = 0.34) {
  box(out, 'stone', F, a, b, y - 0.26, y, -0.045, d, C.trim, true);
  if (!stage) return;
  box(out, 'stone', F, a, b, y - 0.43, y - 0.27, -0.03, d * 0.66, C.reveal, true);
  box(out, 'stone', F, a, b, y - 0.54, y - 0.44, -0.03, d * 0.4, C.trim, true);
  if (stage < 2) return;
  const count = Math.max(1, Math.floor((b - a) / 0.3));
  for (let i = 0; i < count; i++) {
    const x = a + ((b - a) * (i + 0.5)) / count;
    box(out, 'stone', F, x - 0.044, x + 0.044, y - 0.51, y - 0.29, -0.02, d * 0.77, C.trim, true);
  }
}

function roof(out) {
  for (const {
    rings: [outer, ...holes],
  } of site.roof) {
    const builder = new MeshBufferBuilder(),
      toHorizontal = (r) => r.map(([x, , z]) => [x, z]);
    if (
      !builder.addCap(
        'tile',
        'palette:#ffffff',
        toHorizontal(outer),
        holes.map(toHorizontal),
        () => 0,
        [0, 1, 0],
        (p) => p,
        C.tile,
      )
    )
      continue;
    const { positions, indices } = builder.finalize(),
      all = [...outer, ...holes.flat()];
    const vertex = (i) => {
      const x = positions[i * 3],
        z = positions[i * 3 + 2];
      const match = all.find((p) => Math.abs(p[0] - x) < 1e-5 && Math.abs(p[2] - z) < 1e-5);
      if (!match) throw Error('Clipped roof point is missing a source height');
      return pt(match);
    };
    for (let i = 0; i < indices.length; i += 3)
      tri(out, 'tile', vertex(indices[i]), vertex(indices[i + 1]), vertex(indices[i + 2]), C.tile);
  }
  const party = face([officeSplit, frontZ], [officeSplit, officeRear]);
  box(out, 'wall', party, 0, party.length, eave.office - 0.04, eave.corner, -0.16, 0.03, C.stone);
  const rear = face([officeSplit, officeRear], [4.99, officeRear]);
  box(out, 'wall', rear, 0, rear.length, eave.office - 0.04, eave.rear, -0.13, 0.02, C.stone);
}

const arch = (w, base, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * i) / n - 1;
    return [(w * t) / 2, base + rise * Math.sqrt(Math.max(0, 1 - t * t))];
  });
function headRibbon(out, F, x, profile, h, d, color) {
  for (let i = 1; i < profile.length; i++) {
    const [a, y0] = profile[i - 1],
      [b, y1] = profile[i];
    quad4(
      out,
      'stone',
      F.P(x + a, y0, d),
      F.P(x + b, y1, d),
      F.P(x + b, y1 + h, d),
      F.P(x + a, y0 + h, d),
      color,
    );
  }
}
function sash(
  out,
  F,
  x,
  y,
  w,
  h,
  stage,
  { d = 0.019, glass = C.darkGlass, frame = C.white, top = 0.23, mullions = 1, stone = true } = {},
) {
  const a = x - w / 2,
    b = x + w / 2,
    spring = y + h - top,
    n = stage > 1 ? 8 : 4;
  const profile = arch(w, spring, top, n);
  flat(out, 'paint', F, a, b, y, spring, d, glass);
  for (let i = 1; i < profile.length; i++) {
    const [p0, h0] = profile[i - 1],
      [p1, h1] = profile[i];
    tri(out, 'paint', F.P(x, spring, d), F.P(x + p1, h1, d), F.P(x + p0, h0, d), glass);
  }
  if (!stage) return;
  const s = 0.038;
  for (const p of [a + s, b - s]) {
    box(out, 'paint', F, p - s, p + s, y, spring, d, d + 0.055, frame);
    if (stone)
      box(out, 'stone', F, p - s - 0.08, p + s + 0.08, y, spring, -0.015, d + 0.023, C.trim);
  }
  box(out, 'paint', F, a, b, y, y + 2 * s, d, d + 0.05, frame);
  for (let i = 1; i <= mullions; i++) {
    const p = a + (w * i) / (mullions + 1);
    box(out, 'paint', F, p - s * 0.8, p + s * 0.8, y, spring + top * 0.42, d, d + 0.065, frame);
  }
  box(out, 'paint', F, a, b, spring - 0.265, spring - 0.202, d, d + 0.062, frame);
  if (stone) {
    headRibbon(
      out,
      F,
      x,
      arch(w + 0.2, spring - 0.025, top + 0.125, n),
      0.088,
      d + 0.045,
      C.reveal,
    );
    headRibbon(out, F, x, arch(w + 0.27, spring + 0.042, top + 0.141, n), 0.092, d + 0.085, C.trim);
    box(out, 'stone', F, a - 0.1, b + 0.1, y - 0.11, y, -0.028, d + 0.154, C.trim, true);
  }
}

function rail(out, F, x, w, y, d, stage, c = C.white) {
  if (!stage) return;
  const a = x - w / 2,
    b = x + w / 2,
    top = y + 0.49;
  const count = stage === 1 ? 4 : Math.max(7, Math.floor(w / 0.118));
  for (const h of [y + 0.038, top]) box(out, 'paint', F, a, b, h, h + 0.035, d, d + 0.039, c);
  for (let i = 0; i <= count; i++) {
    const p = a + (w * i) / count;
    box(out, 'paint', F, p - 0.015, p + 0.015, y + 0.038, top, d, d + 0.035, c);
  }
  if (stage !== 3) return;
  const curlCount = Math.max(2, Math.floor(w / 0.31));
  for (let i = 0; i < curlCount; i++) {
    const p = a + (w * (i + 0.5)) / curlCount,
      rx = (w * 0.43) / curlCount;
    const shape = Array.from({ length: 9 }, (_, j) => {
      const t = (j / 8) * Math.PI * 2;
      return [p + rx * Math.cos(t), y + 0.25 + 0.159 * Math.sin(t)];
    });
    for (let j = 1; j < shape.length; j++) {
      const [a, h0] = shape[j - 1],
        [b, h1] = shape[j];
      if (Math.abs(a - b) < 0.001) continue;
      const p0 = F.P(a, h0 - 0.012, d + 0.046),
        p1 = F.P(b, h1 - 0.012, d + 0.046);
      const p2 = F.P(b, h1 + 0.012, d + 0.046),
        p3 = F.P(a, h0 + 0.012, d + 0.046);
      quad4(out, 'paint', ...(b > a ? [p0, p1, p2, p3] : [p1, p0, p3, p2]), c);
    }
  }
}

function entrance(out, x, stage) {
  const clear = 1.48,
    spring = 3.36,
    top = 3.78,
    doorFloor = 0.48,
    depth = -0.53;
  const a = x - clear / 2,
    b = x + clear / 2;
  const profile = arch(clear, spring, top - spring, stage > 1 ? 8 : 4);
  flat(out, 'wood', south, a, b, doorFloor, spring, depth, C.wood);
  for (let i = 1; i < profile.length; i++) {
    const [p0, h0] = profile[i - 1],
      [p1, h1] = profile[i];
    tri(
      out,
      'wood',
      south.P(x, spring, depth),
      south.P(x + p1, h1, depth),
      south.P(x + p0, h0, depth),
      C.wood,
    );
    quad4(
      out,
      'wall',
      south.P(x + p0, h0, 0),
      south.P(x + p1, h1, 0),
      south.P(x + p1, top + 0.09, 0),
      south.P(x + p0, top + 0.09, 0),
      C.stone,
    );
    quad4(
      out,
      'stone',
      south.P(x + p0, h0, depth - 0.02),
      south.P(x + p1, h1, depth - 0.02),
      south.P(x + p1, h1, 0.055),
      south.P(x + p0, h0, 0.055),
      C.reveal,
    );
  }
  for (const q of [a - 0.1, b + 0.1]) {
    box(
      out,
      'stone',
      south,
      q - 0.125,
      q + 0.125,
      foundation,
      spring,
      depth - 0.03,
      0.183,
      C.blueStone,
    );
  }
  headRibbon(out, south, x, profile, 0.14, 0.177, C.trim);
  for (const [i, d] of [1.0, 0.67, 0.35].entries()) {
    box(
      out,
      'stone',
      south,
      a - 0.13 + i * 0.028,
      b + 0.13 - i * 0.028,
      foundation,
      0.16 * (i + 1),
      depth - 0.025,
      d,
      C.blueStone,
    );
  }
  sash(out, south, x, 3.98, 1.22, 0.92, stage, { glass: C.upper, top: 0.23, mullions: 3 });
  if (stage < 2) return;
  for (const sign of [-1, 1]) {
    const p = x + sign * 1.07,
      [px, , pz] = south.P(p, 0, 0.24);
    const shaft = [
      [0.52, 0.159],
      [0.66, 0.18],
      [2.95, 0.168],
      [3.56, 0.129],
      [3.74, 0.177],
    ];
    lathe(
      out,
      'stone',
      [px, pz],
      shaft.map(([y, r]) => [y, r, r]),
      stage === 3 ? 9 : 6,
      C.blueStone,
      { capTop: false },
    );
    lathe(
      out,
      'paint',
      [px, pz],
      [
        [3.73, 0.185, 0.185],
        [3.91, 0.159, 0.159],
        [4.04, 0, 0],
      ],
      stage === 3 ? 9 : 6,
      C.iron,
    );
  }
  for (const p of [-0.39, 0.38]) {
    box(
      out,
      'wood',
      south,
      x + p - 0.261,
      x + p + 0.261,
      0.65,
      2.62,
      depth - 0.01,
      depth + 0.063,
      C.panel,
    );
    box(
      out,
      'paint',
      south,
      x + p - 0.235,
      x + p + 0.235,
      2.64,
      3.43,
      depth - 0.01,
      depth + 0.037,
      C.darkGlass,
    );
  }
}

function officeOriel(out, x, stage) {
  const w = 3.0,
    a = x - w / 2,
    b = x + w / 2,
    sill = 7.22,
    spring = 10.96;
  const bow = (q) => 0.071 + (stage ? 0.43 : 0.31) * (1 - Math.pow((q - x) / (w / 2), 2));
  const point = (q, h, d) => south.P(q, h, bow(q) + d);
  const count = stage === 3 ? 12 : stage > 0 ? 8 : 4,
    crown = arch(w, spring, 0.46, count);
  for (let i = 1; i < crown.length; i++) {
    const [p0, h0] = crown[i - 1],
      [p1, h1] = crown[i],
      x0 = x + p0,
      x1 = x + p1;
    quad4(
      out,
      'paint',
      point(x0, sill, 0),
      point(x1, sill, 0),
      point(x1, h1, 0),
      point(x0, h0, 0),
      C.upper,
    );
    quad4(
      out,
      'stone',
      point(x0, sill - 0.19, 0.075),
      point(x1, sill - 0.19, 0.075),
      point(x1, sill, 0.075),
      point(x0, sill, 0.075),
      C.trim,
    );
    quad4(
      out,
      'stone',
      point(x0, h0, 0.045),
      point(x1, h1, 0.045),
      point(x1, h1 + 0.15, 0.045),
      point(x0, h0 + 0.15, 0.045),
      C.reveal,
    );
    if (!stage) continue;
    for (const h of [sill + 0.02, sill + 2.29]) {
      quad4(
        out,
        'paint',
        point(x0, h, 0.021),
        point(x1, h, 0.021),
        point(x1, h + 0.075, 0.021),
        point(x0, h + 0.075, 0.021),
        C.white,
      );
    }
  }
  if (stage) {
    for (const [segments, y0, y1] of [
      [3, sill + 0.07, sill + 2.29],
      [6, sill + 2.29, spring + 0.069],
    ]) {
      for (let i = 0; i <= segments; i++) {
        const p = a + (w * i) / segments,
          cur = bow(p);
        box(out, 'paint', south, p - 0.043, p + 0.043, y0, y1, cur - 0.016, cur + 0.063, C.white);
      }
    }
    if (stage === 1) rail(out, south, x, w + 0.1, sill - 0.08, 0.54, stage);
    else {
      const bottom = sill - 0.04;
      const top = bottom + 0.36;
      for (let i = 1; i < crown.length; i++) {
        const x0 = x + crown[i - 1][0];
        const x1 = x + crown[i][0];
        for (const h of [bottom, top])
          quad4(
            out,
            'paint',
            point(x0, h, 0.082),
            point(x1, h, 0.082),
            point(x1, h + 0.027, 0.082),
            point(x0, h + 0.027, 0.082),
            C.white,
          );
      }
      const bars = Math.floor(w / 0.139);
      for (let i = 0; i <= bars; i++) {
        const p = a + (i * w) / bars,
          depth = bow(p) + 0.075;
        box(out, 'paint', south, p - 0.013, p + 0.013, bottom, top, depth, depth + 0.022, C.white);
      }
    }
  }
  const topShape = arch(w + 0.45, spring + 0.08, 0.51, stage > 1 ? 10 : 6);
  headRibbon(out, south, x, topShape, 0.17, 0.123, C.trim);
  for (const sign of [-1, 1]) {
    const side = x + sign * (w / 2 + 0.18);
    sash(out, south, side, 10.11, 0.42, 1.25, stage, { top: 0.19, mullions: 0, glass: C.upper });
  }
  if (stage > 1) {
    for (const f of [-0.77, 0, 0.77])
      box(
        out,
        'stone',
        south,
        x + f - 0.112,
        x + f + 0.112,
        sill - 0.51,
        sill - 0.25,
        -0.05,
        0.202,
        C.reveal,
        true,
      );
  }
}

function office(out, x, stage) {
  const width = 2.95;
  sash(out, south, x, 3.19, width, 3.06, stage, { top: 0.47, mullions: 2 });
  box(
    out,
    'stone',
    south,
    x - width * 0.6,
    x + width * 0.6,
    2.97,
    3.19,
    -0.035,
    0.38,
    C.blueStone,
    true,
  );
  rail(out, south, x, width + 0.09, 3.17, 0.32, stage);
  sash(out, south, x, 0.42, 2.68, 1.66, stage, {
    d: 0.058,
    top: 0.39,
    mullions: 3,
    glass: C.darkGlass,
  });
  if (stage > 1) {
    for (let i = 0; i < 13; i++) {
      const dx = (i - 6) * 0.185;
      box(
        out,
        'paint',
        south,
        x + dx - 0.019,
        x + dx + 0.019,
        0.46,
        1.7 + 0.205 * Math.sqrt(1 - Math.pow(dx / 1.25, 2)),
        0.078,
        0.133,
        C.white,
      );
    }
  }
  officeOriel(out, x, stage);
}

function southWall(out, stage) {
  const door = doorX - frontX,
    left = officeSplit - frontX,
    officeCenter = (width + left) / 2;
  const open = 0.75;
  for (const [a, b] of [
    [0, door - open],
    [door + open, left],
  ]) {
    box(out, 'wall', south, a, b, foundation, eave.corner, -0.38, 0, C.stone);
    box(out, 'stone', south, a, b, foundation, 1.45, -0.058, 0.047, C.base);
  }
  box(out, 'wall', south, door - open, door + open, 3.87, eave.corner, -0.38, 0, C.stone);
  box(out, 'wall', south, left, width, foundation, eave.office, -0.38, 0, C.stone);
  box(out, 'stone', south, left, width, foundation, 2.29, -0.051, 0.045, C.base);
  cornice(out, south, -0.18, left + 0.088, eave.corner, stage);
  cornice(out, south, left, width - 0.013, eave.office, stage, 0.37);
  sash(out, south, door, 5.15, 1.34, 2.78, stage, { glass: C.upper, top: 0.25 });
  rail(out, south, door, 1.34, 5.18, 0.123, stage);
  sash(out, south, door, 9.48, 1.29, 2.63, stage, { glass: C.upper, top: 0.24 });
  entrance(out, door, stage);
  office(out, officeCenter, stage);
  if (stage > 1) {
    const boundary = width - 0.14;
    box(out, 'stone', south, boundary - 0.102, boundary + 0.095, 1.85, 12.97, -0.025, 0.14, C.trim);
    box(
      out,
      'stone',
      south,
      left - 0.012,
      left + 0.093,
      1.5,
      eave.corner - 0.51,
      -0.034,
      0.093,
      C.trim,
    );
  }
}

function outerWalls(out, stage) {
  const ring = outwardRing(plan);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (Math.abs(a[1] - frontZ) < 0.025 && Math.abs(b[1] - frontZ) < 0.025) continue;
    const split = [0, 1];
    for (const [k, q] of [
      [0, officeSplit],
      [1, officeRear],
    ]) {
      const t = (q - a[k]) / (b[k] - a[k]);
      if (t > 0.001 && t < 0.999) split.push(t);
    }
    split.sort((a, b) => a - b);
    for (let j = 1; j < split.length; j++) {
      const endpoint = (t) => a.map((p, k) => p + (b[k] - p) * t),
        p = endpoint(split[j - 1]),
        q = endpoint(split[j]);
      const mid = p.map((x, k) => (x + q[k]) / 2);
      const y = mid[0] < officeSplit ? eave.corner : mid[1] > officeRear ? eave.office : eave.rear;
      const F = face(p, q);
      box(out, 'wall', F, 0, F.length, foundation, y, -0.34, 0, C.stone);
      if (F.length > 0.1 && F.normal[0] < -0.29) {
        box(out, 'stone', F, 0, F.length, foundation, 1.33, -0.06, 0.055, C.base);
        cornice(out, F, 0, F.length, y, stage, 0.309);
      }
      if (stage > 0 && F.length > 4 && F.normal[1] < -0.28 && F.normal[0] < 0.8) {
        for (const f of [0.27, 0.69])
          sash(out, F, F.length * f, 7.72, 1.11, 2.33, stage - 1, { top: 0.2 });
      }
    }
  }
  const returnWall = face(plan[0], plan[18]),
    l = returnWall.length;
  for (const [i, f] of [0.23, 0.68].entries()) {
    const x = l * f,
      w = i === 0 ? 1.49 : 1.2;
    sash(out, returnWall, x, 1.96, w, 2.24, stage, { top: 0.22, mullions: 1 });
    sash(out, returnWall, x, 5.59, w, 2.59, stage, { top: 0.23, mullions: 1, glass: C.upper });
    rail(out, returnWall, x, w, 5.62, 0.15, stage);
    sash(out, returnWall, x, 9.53, w - 0.06, 2.52, stage, {
      top: 0.25,
      mullions: 1,
      glass: C.upper,
    });
    rail(out, returnWall, x, w, 9.56, 0.15, stage);
    if (i === 0 && stage > 1)
      box(
        out,
        'stone',
        returnWall,
        x - w * 0.62,
        x + w * 0.62,
        9.4,
        9.55,
        -0.022,
        0.32,
        C.blueStone,
        true,
      );
  }
  for (const [a, b] of [
    [18, 17],
    [16, 15],
  ]) {
    const F = face(plan[a], plan[b]),
      x = F.length * 0.53,
      w = F.length * 0.63;
    for (const [y, h] of [
      [2.15, 2.31],
      [5.7, 2.61],
      [9.57, 2.58],
    ]) {
      sash(out, F, x, y, w, h, stage, {
        glass: C.upper,
        mullions: 0,
        top: 0.21,
        d: y > 9 ? 0.105 : 0.02,
      });
    }
    if (stage > 0) {
      box(out, 'stone', F, x - w * 0.57, x + w * 0.57, 9.38, 9.58, -0.018, 0.25, C.blueStone, true);
      rail(out, F, x, w, 9.57, 0.18, stage);
    }
  }
}

function chimneys(out, stage) {
  for (const [x, z, top, w] of [
    [-2.05, 4.0, 18.13, 0.82],
    [1.24, 1.72, 17.22, 0.64],
  ]) {
    const F = face([x - w / 2, z], [x + w / 2, z]);
    box(out, 'chimney', F, 0, w, 13.64, top, -0.45, 0.24, C.brick, true);
    if (stage > 0)
      box(out, 'stone', F, -0.06, w + 0.06, top - 0.15, top, -0.52, 0.29, C.reveal, true);
  }
}

function build(out, stage) {
  roof(out);
  outerWalls(out, stage);
  southWall(out, stage);
  chimneys(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
