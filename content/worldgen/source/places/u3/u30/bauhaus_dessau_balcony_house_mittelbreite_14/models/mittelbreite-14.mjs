import {
  facade,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  foundation: { slot: 'foundation', graph: 'brick', roughness: 0.96 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.88 },
};
const warmBrick = rgb('a96e5d');
const darkerBrick = rgb('6d4741');
const lightConcrete = rgb('b8a88f');
const pavement = rgb('8e8576');
const roof = rgb('494e4b');
const whiteWood = rgb('c4c6be');
const steel = rgb('767b72');
const darkSteel = rgb('404540');
const wineRed = rgb('584037');
const glass = ['485858', '4b574d', '52605d', '425252', '556360', '4c5e60'].map(rgb);
const blurredTowerGlass = ['7c8986', '728785', '7b8d8b', '698080'].map(rgb);
const light = rgb('bfab7c');
const {
  plan,
  axes: { u, v },
} = site;
const local = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const [west, east] = [plan[11][0], plan[10][0]];
const [westGallery, eastGallery] = [plan[2][0], plan[7][0]];
const front = (plan[0][1] + plan[9][1]) / 2;
const gallery = (plan[2][1] + plan[7][1]) / 2;
const south = (plan[10][1] + plan[11][1]) / 2;
const towerWest = (plan[3][0] + plan[4][0]) / 2;
const towerEast = (plan[5][0] + plan[6][0]) / 2;
const towerNorth = (plan[4][1] + plan[5][1]) / 2;
const bottom = -1;
const galleryLevels = [1.12, 3.94, 6.76];
const ceiling = 9.38;
const towerRoof = 9.69;
const towerEntry = 0.31;
const faces = {
  north: (z) =>
    facade(
      local(0, z),
      u.map((x) => -x),
    ),
  south: (z) => facade(local(0, z), u),
  west: (x) => facade(local(x, 0), v),
  east: (x) =>
    facade(
      local(x, 0),
      v.map((x) => -x),
    ),
};
const box = (out, role, [x0, x1, y0, y1, z0, z1], tint) =>
  fbox(out, role, faces.south(z1), x0, x1, y0, y1, z0 - z1, 0, tint, { bottom: true });
function panel(out, F, a, b, lo, hi, d, role, tint) {
  if (b - a < 0.001 || hi - lo < 0.001) return;
  const p = F.P;
  const corners = [p(a, lo, d), p(b, lo, d), p(b, hi, d), p(a, hi, d)];
  // Sample the pane interior; each authentic frame and mullion is separate geometry.
  if (role === 'glazing') {
    const uv = [
      [0.35, 0.38],
      [0.66, 0.38],
      [0.66, 0.63],
      [0.35, 0.63],
    ];
    out.addQuad(role, 'metric:uv', corners, [F.normal[0], 0, F.normal[1]], uv, tint);
  } else quad4(out, role, ...corners, tint);
}
function casing(out, F, w, d, detail) {
  const { a, b, lo, hi, role, tint, trim } = w;
  const bar = (x, y, A, B, c = trim) =>
    detail === 1
      ? panel(out, F, x, y, A, B, d + 0.012, 'frame', c)
      : fbox(out, 'frame', F, x, y, A, B, d, d + 0.032, c);
  const width = role === 'door' ? 0.065 : 0.047;
  panel(out, F, a, b, lo, hi, d, role, tint);
  bar(a, a + width, lo, hi);
  bar(b - width, b, lo, hi);
  bar(a + width, b - width, lo, lo + width);
  bar(a + width, b - width, hi - width, hi);
  if (detail > 1 && role === 'glazing') {
    for (let j = 1; j < 3; j++) {
      const c = a + ((b - a) * j) / 3;
      bar(c - 0.021, c + 0.021, lo + width, hi - width);
    }
    const y = lo + (hi - lo) * 0.77;
    bar(a + width, b - width, y - 0.018, y + 0.018);
  }
  if (detail > 1 && role === 'door') {
    bar(b - 0.222, b - 0.124, lo + 0.96, lo + 0.994, steel);
    if (detail === 3) {
      bar(a + width, b - width, lo + 0.44, lo + 0.459, wineRed);
      bar(a + width, b - width, lo + 1.43, lo + 1.449, wineRed);
    }
  }
}
function wall(out, F, from, to, lo, hi, windows, detail, role = 'brick', tint = warmBrick) {
  if (detail === 0) {
    panel(out, F, from, to, lo, hi, 0, role, tint);
    for (const w of windows)
      if (w.role !== 'passage') panel(out, F, w.a, w.b, w.lo, w.hi, 0.008, w.role, w.tint);
    return;
  }
  const breaks = [...new Set([from, to, ...windows.flatMap((w) => [w.a, w.b])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < breaks.length; i++) {
    const a = breaks[i - 1],
      b = breaks[i],
      m = (a + b) / 2;
    let base = lo;
    for (const w of windows.filter((w) => w.a < m && w.b > m).sort((a, b) => a.lo - b.lo)) {
      panel(out, F, a, b, base, w.lo, 0, role, tint);
      base = w.hi;
    }
    panel(out, F, a, b, base, hi, 0, role, tint);
  }
  for (const w of windows) {
    const { a, b, lo, hi } = w;
    const d = w.role === 'passage' ? -0.26 : w.role === 'door' ? -0.13 : -0.16;
    const p = F.P;
    quad4(out, role, p(a, lo, 0), p(a, lo, d), p(a, hi, d), p(a, hi, 0), tint);
    quad4(out, role, p(b, lo, d), p(b, lo, 0), p(b, hi, 0), p(b, hi, d), tint);
    quad4(out, role, p(a, lo, 0), p(b, lo, 0), p(b, lo, d), p(a, lo, d), tint);
    quad4(out, role, p(a, hi, d), p(b, hi, d), p(b, hi, 0), p(a, hi, 0), tint);
    if (w.role === 'passage') continue;
    casing(out, F, w, d + 0.005, detail);
    if (w.role === 'glazing' && detail > 1)
      fbox(
        out,
        'concrete',
        F,
        a - 0.075,
        b + 0.075,
        lo - 0.052,
        lo + 0.014,
        d - 0.009,
        0.089,
        lightConcrete,
      );
  }
}
const windowAt = (x, y, width, height, tint, index = 0) => ({
  a: x - width / 2,
  b: x + width / 2,
  lo: y,
  hi: y + height,
  role: 'glazing',
  tint: tint[index % tint.length],
  trim: whiteWood,
});
const doorAt = (x, y, width = 0.9) => ({
  a: x - width / 2,
  b: x + width / 2,
  lo: y,
  hi: y + 2.04,
  role: 'door',
  tint: wineRed,
  trim: darkSteel,
});
function frontRanges(out, detail) {
  const F = faces.north(front),
    N = faces.north(gallery);
  const bayWidths = (eastGallery - westGallery) / 6;
  const north = galleryLevels.flatMap((y) =>
    Array.from({ length: 6 }, (_, i) => {
      const x = westGallery + bayWidths * (i + 0.5);
      return [doorAt(-x - 2.25, y + 0.021), windowAt(-x + 1.58, y + 0.73, 1.48, 1.34, glass, i)];
    }).flat(),
  );
  wall(out, F, -eastGallery, -westGallery, galleryLevels[0] - 0.15, ceiling, north, detail);
  wall(
    out,
    N,
    -eastGallery,
    -westGallery,
    bottom,
    galleryLevels[0] - 0.2,
    [],
    detail,
    'foundation',
    darkerBrick,
  );
  for (const [a, b] of [
    [west, westGallery],
    [eastGallery, east],
  ]) {
    const windows = galleryLevels.map((y, i) =>
      windowAt(-(a + b) / 2, y + 0.78, 1.49, 1.36, glass, i + 1),
    );
    wall(out, F, -b, -a, galleryLevels[0] - 0.17, ceiling, windows, detail);
    wall(out, F, -b, -a, bottom, galleryLevels[0] - 0.17, [], detail, 'foundation', darkerBrick);
  }
  wall(
    out,
    faces.west(westGallery),
    gallery,
    front,
    bottom,
    galleryLevels[0] - 0.215,
    [],
    detail,
    'foundation',
    darkerBrick,
  );
  wall(
    out,
    faces.east(eastGallery),
    -front,
    -gallery,
    bottom,
    galleryLevels[0] - 0.215,
    [],
    detail,
    'foundation',
    darkerBrick,
  );
  const storage = faces.north(gallery);
  for (let i = 0; i < 12; i++) {
    const x = westGallery + ((eastGallery - westGallery) * (i + 0.5)) / 12;
    if (detail > 0 && (x < towerWest - 0.75 || x > towerEast + 0.75)) {
      panel(
        out,
        storage,
        -x - 1.14,
        -x + 1.14,
        0.08,
        galleryLevels[0] - 0.27,
        0.019,
        'door',
        wineRed,
      );
      panel(
        out,
        storage,
        -x - 1.23,
        -x + 1.23,
        galleryLevels[0] - 0.31,
        galleryLevels[0] - 0.26,
        0.024,
        'frame',
        steel,
      );
      if (detail > 1)
        for (const dx of [-0.62, 0.54])
          panel(out, storage, -x + dx, -x + dx + 0.085, 0.58, 0.618, 0.029, 'frame', steel);
    }
  }
  for (const x of [west, east]) {
    const W = x === west ? faces.west(x) : faces.east(x);
    const [a, b] = x === west ? [front, south] : [-south, -front];
    wall(out, W, a, b, bottom, ceiling, [], detail);
  }
  const S = faces.south(south);
  const windows = galleryLevels.flatMap((y) =>
    Array.from({ length: 6 }, (_, i) => {
      const x = west + ((east - west) * (i + 0.5)) / 6;
      return [
        windowAt(x - 1.74, y + 0.75, 2.6, 1.62, glass, i + 2),
        windowAt(x + 1.26, y + 0.87, 1.33, 1.38, glass, i),
      ];
    }).flat(),
  );
  wall(out, S, west, east, galleryLevels[0] - 0.16, ceiling, windows, detail);
  const cellar = Array.from({ length: 6 }, (_, i) =>
    windowAt(west + ((east - west) * (i + 0.47)) / 6, 0.38, 1.02, 0.38, glass, i),
  );
  wall(
    out,
    S,
    west,
    east,
    bottom,
    galleryLevels[0] - 0.16,
    cellar,
    detail,
    'foundation',
    darkerBrick,
  );
  for (const y of galleryLevels) {
    fbox(
      out,
      'concrete',
      S,
      west + 0.03,
      east - 0.03,
      y + 2.34,
      y + 2.49,
      -0.012,
      0.023,
      lightConcrete,
    );
    fbox(out, 'concrete', F, -east, -eastGallery, y + 2.16, y + 2.33, -0.008, 0.036, lightConcrete);
    fbox(out, 'concrete', F, -westGallery, -west, y + 2.16, y + 2.33, -0.008, 0.036, lightConcrete);
  }
}
function northRails(out, a, b, y, detail) {
  const F = faces.north(gallery - 0.052);
  const lo = y + 0.1,
    hi = y + 0.96;
  for (const h of [lo, hi])
    fbox(out, 'frame', F, -b, -a, h - 0.021, h + 0.022, -0.008, 0.028, steel);
  const bays = Math.ceil((b - a) / (detail === 1 ? 1.72 : 1.32));
  for (let i = 0; i <= bays; i++) {
    const x = a + ((b - a) * i) / bays;
    fbox(out, 'frame', F, -x - 0.019, -x + 0.019, y + 0.011, hi + 0.018, -0.022, 0.028, steel);
  }
  if (detail > 0) {
    for (let i = 0; i < bays; i++) {
      if (y < 2 ? i % 7 > 5 : y < 5 ? i % 13 > 1 : i % 8 > 2) continue;
      const edge = -b + ((b - a) * i) / bays;
      const far = -b + ((b - a) * (i + 1)) / bays;
      panel(out, F, edge + 0.02, far - 0.02, lo + 0.02, hi - 0.04, -0.019, 'frame', steel);
    }
  }
  if (detail >= 2) {
    const bars = Math.round((b - a) / (detail === 3 ? 0.104 : 0.24));
    for (let i = 1; i < bars; i++) {
      const x = -a - ((b - a) * i) / bars;
      panel(out, F, x - 0.005, x + 0.005, lo, hi, 0.018, 'frame', steel);
    }
    for (let j = 1; j < (detail === 3 ? 8 : 4); j++) {
      const y = lo + ((hi - lo) * j) / (detail === 3 ? 8 : 4);
      panel(out, F, -b, -a, y - 0.004, y + 0.004, 0.021, 'frame', steel);
    }
  }
}
function galleries(out, detail) {
  const floorStart = galleryLevels[0];
  box(
    out,
    'concrete',
    [westGallery, eastGallery, floorStart - 0.23, floorStart, gallery - 0.045, front + 0.01],
    lightConcrete,
  );
  for (const y of galleryLevels.slice(1))
    box(
      out,
      'concrete',
      [westGallery, eastGallery, y - 0.21, y, gallery - 0.045, front + 0.01],
      lightConcrete,
    );
  for (const y of galleryLevels) {
    const radius = 0.53;
    const corner = Array.from({ length: 6 }, (_, i) => {
      const angle = Math.PI * (0.5 + i / 10);
      return local(
        westGallery + radius + Math.cos(angle) * radius,
        gallery + radius - Math.sin(angle) * radius,
      );
    });
    for (let i = 1; i < corner.length; i++) {
      const F = wallFace(corner[i], corner[i - 1]);
      if (detail <= 1) panel(out, F, 0, F.length, y + 0.13, y + 0.79, 0, 'frame', steel);
      else
        for (const h of [y + 0.1, y + 0.96])
          fbox(out, 'frame', F, 0, F.length, h - 0.018, h + 0.018, -0.008, 0.024, steel);
    }
    const cornerReturn = faces.west(westGallery + 0.012);
    if (detail > 1) {
      for (const h of [y + 0.1, y + 0.96])
        fbox(
          out,
          'frame',
          cornerReturn,
          gallery + radius,
          front,
          h - 0.018,
          h + 0.018,
          -0.008,
          0.024,
          steel,
        );
      fbox(
        out,
        'frame',
        cornerReturn,
        front - 0.016,
        front + 0.016,
        y + 0.016,
        y + 0.972,
        -0.016,
        0.025,
        steel,
      );
    }
    for (const x of [eastGallery - 0.012]) {
      const F = x < 0 ? faces.west(x) : faces.east(x);
      const [a, b] = x < 0 ? [gallery, front] : [-front, -gallery];
      if (detail === 0) panel(out, F, a, b, y + 0.13, y + 0.79, 0.012, 'frame', steel);
      else {
        for (const h of [y + 0.1, y + 0.96])
          fbox(out, 'frame', F, a, b, h - 0.021, h + 0.021, -0.008, 0.026, steel);
        fbox(out, 'frame', F, a - 0.02, a + 0.02, y + 0.016, y + 0.98, -0.02, 0.03, steel);
        fbox(out, 'frame', F, b - 0.02, b + 0.02, y + 0.016, y + 0.98, -0.02, 0.03, steel);
      }
    }
    for (const [a, b] of [
      [westGallery + 0.53, towerWest],
      [towerEast, eastGallery],
    ]) {
      if (detail > 0) northRails(out, a, b, y, detail);
      else panel(out, faces.north(gallery - 0.052), -b, -a, y + 0.13, y + 0.79, 0, 'frame', steel);
    }
    if (detail >= 2)
      for (let i = 0; i < 6; i++) {
        const x = westGallery + ((eastGallery - westGallery) * (i + 0.45)) / 6;
        if (x < towerWest - 0.2 || x > towerEast + 0.2)
          box(
            out,
            'concrete',
            [x - 0.12, x + 0.12, y + 2.57, y + 2.61, gallery + 0.77, gallery + 0.96],
            light,
          );
      }
  }
  const westScreen = faces.east(eastGallery - 0.1);
  for (const y of galleryLevels) {
    const a = -front + 0.082,
      b = -gallery - 0.08;
    panel(out, westScreen, a, b, y + 0.075, y + 2.52, 0, 'glazing', blurredTowerGlass[1]);
    panel(
      out,
      faces.west(eastGallery - 0.11),
      -b,
      -a,
      y + 0.075,
      y + 2.52,
      0,
      'glazing',
      blurredTowerGlass[1],
    );
    if (detail > 0) {
      for (const j of [0, 1, 2, 3]) {
        const z = a + ((b - a) * j) / 3;
        panel(out, westScreen, z - 0.018, z + 0.018, y + 0.075, y + 2.52, 0.009, 'frame', steel);
      }
      for (const j of [0, 1, 2, 3]) {
        const y2 = y + 0.075 + (2.445 * j) / 3;
        panel(out, westScreen, a, b, y2 - 0.018, y2 + 0.018, 0.012, 'frame', steel);
      }
    }
  }
  box(
    out,
    'roof',
    [west - 0.048, east + 0.048, ceiling - 0.025, ceiling + 0.13, front - 0.12, south + 0.085],
    roof,
  );
  box(
    out,
    'roof',
    [
      westGallery - 0.054,
      eastGallery + 0.055,
      ceiling - 0.024,
      ceiling + 0.13,
      gallery - 0.14,
      front - 0.12,
    ],
    roof,
  );
  if (detail > 0) {
    for (const x of [westGallery + 0.08, eastGallery - 0.08])
      box(
        out,
        'frame',
        [x - 0.037, x + 0.037, 0.22, ceiling + 0.047, front - 0.1, front - 0.032],
        darkSteel,
      );
    for (const i of [0, 1, 2, 3, 4, 5]) {
      const x = west + ((east - west) * (i + 0.42)) / 6;
      box(
        out,
        'brick',
        [x - 0.32, x + 0.32, ceiling + 0.08, ceiling + 0.47, south - 1.11, south - 0.66],
        warmBrick,
      );
      box(
        out,
        'concrete',
        [x - 0.36, x + 0.36, ceiling + 0.47, ceiling + 0.52, south - 1.15, south - 0.62],
        lightConcrete,
      );
    }
  }
}
function staircase(out, detail) {
  const F = faces.north(towerNorth);
  const doorCenter = (towerWest + towerEast) / 2 - 0.27;
  const frontDoor = doorAt(-doorCenter, towerEntry + 0.02, 1.29);
  const towerWindows = [1.0, 4.06, 6.89].map((y, i) =>
    windowAt(-towerEast + 0.77, y, 1.11, 0.54, blurredTowerGlass, i),
  );
  wall(out, F, -towerEast, -towerWest, bottom, towerRoof, [frontDoor, ...towerWindows], detail);
  fbox(
    out,
    'concrete',
    F,
    frontDoor.a - 0.13,
    frontDoor.b + 0.13,
    frontDoor.hi + 0.04,
    frontDoor.hi + 0.237,
    -0.04,
    0.085,
    lightConcrete,
  );
  if (detail > 0)
    for (let j = 0; j < 3; j++) {
      const y = towerEntry + 0.84 + j * 0.16;
      fbox(
        out,
        'frame',
        F,
        frontDoor.b + 0.12,
        frontDoor.b + 0.4,
        y,
        y + 0.145,
        -0.013,
        0.077,
        darkSteel,
      );
    }
  const sidePassages = galleryLevels.map((y) => ({
    a: gallery + 0.2,
    b: front - 0.19,
    lo: y,
    hi: y + 2.13,
    role: 'passage',
  }));
  wall(
    out,
    faces.west(towerWest),
    towerNorth,
    front + 0.04,
    bottom,
    towerRoof,
    sidePassages,
    detail,
  );
  wall(
    out,
    faces.east(towerEast),
    -front - 0.04,
    -towerNorth,
    bottom,
    towerRoof,
    sidePassages.map((w) => ({ ...w, a: -w.b, b: -w.a })),
    detail,
  );
  if (detail > 0) {
    for (const y of galleryLevels)
      box(
        out,
        'concrete',
        [towerWest + 0.001, towerEast - 0.001, y - 0.195, y, gallery - 0.48, front + 0.013],
        pavement,
      );
  }
  if (detail > 1) {
    const xMiddle = (towerWest + towerEast) / 2;
    const frontLanding = towerNorth + 1.17,
      rearLanding = gallery - 0.47;
    box(
      out,
      'concrete',
      [
        towerWest + 0.17,
        towerEast - 0.17,
        towerEntry - 0.14,
        towerEntry,
        towerNorth + 0.03,
        frontLanding + 0.012,
      ],
      pavement,
    );
    for (let n = 0; n < galleryLevels.length; n++) {
      const y = galleryLevels[n],
        base = n === 0 ? towerEntry : galleryLevels[n - 1];
      const mid = n === 0 ? base : (base + y) / 2;
      box(
        out,
        'concrete',
        [
          towerWest + 0.13,
          towerEast - 0.13,
          mid - 0.18,
          mid,
          towerNorth + 0.18,
          frontLanding + 0.012,
        ],
        pavement,
      );
      for (const [a, b, start, finish, lo, hi, count] of [
        [towerWest + 0.14, xMiddle - 0.045, frontLanding, rearLanding, mid, y, n === 0 ? 5 : 8],
        ...(n === 0
          ? []
          : [[xMiddle + 0.045, towerEast - 0.14, rearLanding, frontLanding, base, mid, 8]]),
      ])
        for (let j = 0; j < count; j++) {
          const z0 = start + ((finish - start) * j) / count,
            z1 = start + ((finish - start) * (j + 1)) / count;
          const step = lo + ((hi - lo) * (j + 1)) / count;
          box(
            out,
            'concrete',
            [a, b, step - 0.17, step, Math.min(z0, z1) - 0.009, Math.max(z0, z1) + 0.009],
            pavement,
          );
        }
    }
  }
  box(
    out,
    'roof',
    [
      towerWest - 0.05,
      towerEast + 0.05,
      towerRoof - 0.01,
      towerRoof + 0.14,
      towerNorth - 0.07,
      front + 0.04,
    ],
    roof,
  );
  box(
    out,
    'concrete',
    [
      doorCenter - 0.81,
      doorCenter + 0.81,
      towerEntry - 0.16,
      towerEntry,
      towerNorth - 0.46,
      towerNorth + 0.1,
    ],
    pavement,
  );
  const treadCount = detail === 0 ? 2 : 4;
  const terrain =
    Math.min(site.floorControls.perimeter[4], site.floorControls.perimeter[5]) - site.terrainDatum;
  const y0 = terrain - 0.03;
  for (let j = 0; j < treadCount; j++) {
    const run = (j + 1) / treadCount;
    box(
      out,
      'concrete',
      [
        doorCenter - 0.79,
        doorCenter + 0.79,
        y0,
        y0 + (towerEntry - y0) * run,
        towerNorth - 0.93 + run * 0.44,
        towerNorth - 0.46,
      ],
      pavement,
    );
  }
}
function build(out, detail) {
  frontRanges(out, detail);
  galleries(out, detail);
  staircase(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
