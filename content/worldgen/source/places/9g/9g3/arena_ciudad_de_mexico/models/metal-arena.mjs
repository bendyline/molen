/** Azcapotzalco arena: a tilted grey box with a dark screen, lifted over a set-back glass lobby. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.84 },
  apron: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  sheets: { graph: 'metal_painted', slot: 'wall', metallic: 0.3, roughness: 0.55 },
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.65 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'plaza glazing',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.26,
  },
  led: {
    localRef: 'palette:#ffffff',
    name: 'unlit exterior LED surface',
    slot: 'wall',
    metallic: 0.19,
    roughness: 0.57,
  },
};
const concrete = rgb('92908a');
const paleConcrete = rgb('c4c3bd');
const mullion = rgb('c3c9ca');
const underside = rgb('3a3b3b');
const beam = rgb('54575a');
const roof = rgb('c1c3bf');
const darkSheet = rgb('686b6e');
const lightSheet = rgb('b4babe');
const rearSheet = rgb('a3a9ad');
const slot = rgb('3d464c');
const seam = rgb('55585b');
const screenBack = rgb('32373c');
const screenLine = rgb('484e54');
const portal = rgb('6f6963');
const opening = rgb('2c2b2a');
const beige = rgb('b9a88c');
const glassLow = ['7b9499', '83999d', '738e94'].map(rgb);
const glassHigh = ['3e5058', '455860', '394a52'].map(rgb);
const pier = rgb('9fa7a6');

// Mapped plan (way 284698840): the main box, then a narrower rear part. Front = +Z, Granjas.
const south = -73.8;
const north = 74.82;
const step = -54.5;
const front = 91.87;
const rearRing = [
  [70.6, step],
  [70.6, -86.97],
  [68.71, -86.97],
  [68.71, -91.88],
  [-69.74, -91.88],
  [-69.74, step],
];
// Heights solved from four street photographs, scaled to the published 45 m at the front edge.
const lean = 1; // the tilted front face stands 1 m further out at its foot
const roofY = (z) => 45 - (front - z) * 0.0376;
const footY = (z) => 19.3 - (front + lean - z) * 0.0495;
const rearDrop = 1.3;
const screenEnd = 67;
const wallDepth = 1.2;
const lobby = [
  [-69.9, 68.7],
  [70.9, 68.7],
  [65.2, -78],
  [-66.2, -78],
];
const lobbyFront = 68.7;
const ceiling = 22.3;
const terrace = 3;
const foundation = -4.8;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (colors, i) => colors[i % colors.length];

// Panels of one long side, 21 columns from the rear step to the screen, read from photographs.
// Each entry: first color, then slot heights from the top; a letter after a height starts a new color.
const mosaic = [
  'L .11 .21 .35 .71',
  'L .285D .46L .6D .85',
  'D .115L .22 .53D .71',
  'L .18 .355D .46L .6 .845D',
  'D .115L .425D .71',
  'L .18 .285D .53L .845D',
  'L .215D .46 .705',
  'L .115 .355D .6L .77D',
  'D .285L .455 .7D',
  'L .18D .425 .595',
  'D .115L .7D .84',
  'D .285 .455 .765',
  'L .21D .35',
  'D .87',
  'L .28D .59',
  'D .18 .76',
  'D .69',
  'L .11D',
  'D .83',
  'D .42',
  'D',
].map((line) => {
  const [first, ...rest] = line.split(' ');
  return { first, slots: rest.map((s) => ({ t: 1 - Number.parseFloat(s), next: /[LD]$/.exec(s)?.[0] })) };
});

function face(out, key, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, j) => sum + v * want[j], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}

function cap(out, key, ring, edgeHeight, normal, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => {
      const [x, z] = ring[index];
      return [x, edgeHeight(x, z), z];
    });
    face(out, key, points, normal, color);
  }
}

/** Flat four-cornered wall addressed by s along the foot and t from foot to top. */
function wall(foot0, foot1, top0, top1, normal) {
  const at = (s, t, d = 0) =>
    [0, 1, 2].map(
      (k) => mix(mix(foot0[k], foot1[k], s), mix(top0[k], top1[k], s), t) + normal[k] * d,
    );
  return (out, key, s0, s1, t0, t1, color, d = 0) =>
    face(out, key, [at(s0, t0, d), at(s1, t0, d), at(s1, t1, d), at(s0, t1, d)], normal, color);
}
const sideWall = (x, z0, z1, drop, foot1 = 0) =>
  wall(
    [x, footY(z0), z0],
    [x, footY(z1 + foot1), z1 + foot1],
    [x, roofY(z0) - drop, z0],
    [x, roofY(z1) - drop, z1],
    [Math.sign(x), 0, 0],
  );

function longSide(out, x, detail) {
  const put = sideWall(x, step, screenEnd, 0);
  const wide = 1 / mosaic.length;
  mosaic.forEach(({ first, slots }, i) => {
    const s0 = i * wide;
    const s1 = s0 + wide;
    let color = first;
    let from = 1;
    for (const { t, next } of slots) {
      if (next && next !== color) {
        put(out, 'sheets', s0, s1, t, from, color === 'L' ? lightSheet : darkSheet);
        color = next;
        from = t;
      }
      if (detail) put(out, 'glazing', s0 + 0.0012, s1 - 0.0012, t - 0.014, t + 0.014, slot, 0.06);
    }
    put(out, 'sheets', s0, s1, 0, from, color === 'L' ? lightSheet : darkSheet);
    if (detail && i) put(out, 'fins', s0 - 0.0008, s0 + 0.0008, 0, 1, seam, 0.04);
  });
}

function screen(out, put, columns, rows, detail) {
  put(out, 'led', 0, 1, 0, 1, screenBack);
  if (!rows) return;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    put(out, 'led', 0, 1, Math.max(0, t - 0.006), Math.min(1, t + 0.006), screenLine, 0.06);
  }
  if (detail)
    for (let i = 1; i < columns; i++)
      put(out, 'led', (i - 0.02) / columns, (i + 0.02) / columns, 0, 1, screenLine, 0.1);
}

function upperShell(out, rows, detail) {
  for (const x of [south, north]) {
    longSide(out, x, detail);
    screen(out, sideWall(x, screenEnd, front, 0, lean), 4, rows, detail);
  }
  const toe = front + lean;
  const face1 = wall(
    [south, footY(toe), toe],
    [north, footY(toe), toe],
    [south, 45, front],
    [north, 45, front],
    [0, 0, 1],
  );
  screen(out, face1, 24, rows, detail);
  // Narrower rear part in plain light sheets, a little below the main roof.
  for (let i = 0; i + 1 < rearRing.length; i++) {
    const [a, b] = [rearRing[i], rearRing[i + 1]];
    const frame = wallFace(a, b);
    const put = wall(
      [a[0], footY(a[1]), a[1]],
      [b[0], footY(b[1]), b[1]],
      [a[0], roofY(a[1]) - rearDrop, a[1]],
      [b[0], roofY(b[1]) - rearDrop, b[1]],
      [frame.normal[0], 0, frame.normal[1]],
    );
    put(out, 'sheets', 0, 1, 0, 1, rearSheet);
    const bays = Math.round(frame.length / 5.8);
    if (detail)
      for (let j = 1; j < bays; j++)
        put(out, 'fins', j / bays - 0.05 / frame.length, j / bays + 0.05 / frame.length, 0, 1, seam, 0.04);
  }
  const rear = [0, 0, -1];
  const sill = roofY(step) - rearDrop;
  const low = footY(step);
  const across = (x0, x1, y0, y1, color) =>
    face(
      out,
      'sheets',
      [
        [x0, y0, step],
        [x1, y0, step],
        [x1, y1, step],
        [x0, y1, step],
      ],
      rear,
      color,
    );
  across(south, -69.74, low, sill, lightSheet);
  across(70.6, north, low, sill, lightSheet);
  across(south, north, sill, roofY(step), lightSheet);
  const main = [
    [south, step],
    [north, step],
    [north, front],
    [south, front],
  ];
  cap(out, 'roof', main, (_x, z) => roofY(z), [0, 1, 0], roof);
  cap(out, 'roof', rearRing, (_x, z) => roofY(z) - rearDrop, [0, 1, 0], roof);
  const under = [
    [south, step],
    [north, step],
    [north, lobbyFront],
    [south, lobbyFront],
  ];
  cap(out, 'apron', under, (_x, z) => footY(z), [0, -1, 0], paleConcrete);
  cap(out, 'apron', rearRing, (_x, z) => footY(z), [0, -1, 0], paleConcrete);
}

/** The open bay behind the screen: a dark ceiling, wall backs, foot rims and roof beams. */
function frontBay(out, beams) {
  const toe = front + lean;
  const [x0, x1, z1] = [south + wallDepth, north - wallDepth, front - 1];
  const flat = (y) => () => y;
  const rect = (a, b, c, d) => [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ];
  const slope = (_x, z) => footY(z);
  cap(out, 'fins', rect(x0, x1, lobbyFront, z1), flat(ceiling), [0, -1, 0], underside);
  cap(out, 'fins', rect(south, north, z1, toe), slope, [0, -1, 0], beam);
  cap(out, 'fins', rect(south, x0, lobbyFront, z1), slope, [0, -1, 0], beam);
  cap(out, 'fins', rect(x1, north, lobbyFront, z1), slope, [0, -1, 0], beam);
  const back = (points, normal) => face(out, 'fins', points, normal, underside);
  back(
    [
      [x0, footY(z1), z1],
      [x1, footY(z1), z1],
      [x1, ceiling, z1],
      [x0, ceiling, z1],
    ],
    [0, 0, -1],
  );
  for (const [x, n] of [
    [x0, 1],
    [x1, -1],
  ])
    back(
      [
        [x, footY(lobbyFront), lobbyFront],
        [x, footY(z1), z1],
        [x, ceiling, z1],
        [x, ceiling, lobbyFront],
      ],
      [n, 0, 0],
    );
  for (const [a, b] of [
    [x0, lobby[0][0]],
    [lobby[1][0], x1],
  ])
    back(
      [
        [a, footY(lobbyFront), lobbyFront],
        [b, footY(lobbyFront), lobbyFront],
        [b, ceiling, lobbyFront],
        [a, ceiling, lobbyFront],
      ],
      [0, 0, 1],
    );
  for (let i = 0; i < beams; i++) {
    const x = -48.8 + (120 * i) / Math.max(1, beams - 1);
    box(out, 'fins', [x - 0.55, 20.3, lobbyFront - 0.2], [x + 0.55, 21.5, z1 + 0.2], beam);
  }
}

function facadePanel(out, key, frame, u0, u1, low, high, color, depth = 0) {
  const vertices = [
    frame.P(u0, low(u0), depth),
    frame.P(u1, low(u1), depth),
    frame.P(u1, high(u1), depth),
    frame.P(u0, high(u0), depth),
  ];
  face(out, key, vertices, [frame.normal[0], 0, frame.normal[1]], color);
}

function glassLobby(out, bay, lineStep, detail) {
  for (let i = 0; i < lobby.length; i++) {
    const frame = wallFace(lobby[i], lobby[(i + 1) % lobby.length]);
    const spot = (u) => frame.P(u, 0);
    const base = () => terrace;
    const top = (u) => (i === 0 ? ceiling : footY(spot(u)[2]));
    facadePanel(out, 'apron', frame, 0, frame.length, () => foundation, base, concrete);
    const count = Math.max(1, Math.round(frame.length / bay));
    for (let j = 0; j < count; j++) {
      const u = (frame.length * j) / count;
      const v = (frame.length * (j + 1)) / count;
      const split = (w) => mix(base(w), top(w), i === 0 ? 0.42 : 0.6);
      facadePanel(out, 'glazing', frame, u, v, base, split, tint(glassLow, j));
      facadePanel(out, 'glazing', frame, u, v, split, top, tint(glassHigh, j + i));
      // Pale piers of the hall show through the glass in every bay.
      if (detail) facadePanel(out, 'glazing', frame, u + 0.4, u + 1.7, base, top, pier, 0.04);
    }
    for (let y = terrace + lineStep; lineStep && y < ceiling - 0.4; y += lineStep) {
      // A level bar runs only where the glass stands both above the ground line and under the box.
      const inside = Array.from({ length: count + 1 }, (_, j) => (frame.length * j) / count).filter(
        (u) => base(u) < y - 0.1 && top(u) > y + 0.2,
      );
      if (inside.length < 2) continue;
      const [a, b] = [inside[0], inside.at(-1)];
      facadePanel(out, 'fins', frame, a, b, () => y, () => y + 0.13, mullion, 0.09);
    }
  }
}

/** Balcony bar in the south half of the front, with its frame of dark and beige bays. */
function balcony(out, detail) {
  const [a, b, z] = [-49.5, 0.5, lobbyFront];
  box(out, 'apron', [a, 11.7, z - 0.3], [5, 12.7, 75.1], paleConcrete);
  box(out, 'fins', [a + 0.5, 11.55, z - 0.3], [4.5, 11.75, 74.4], underside);
  box(out, 'apron', [a, 12.7, z - 0.3], [b, 18.9, z + 0.5], portal);
  box(out, 'glazing', [a + 1.6, 12.75, z], [-22.5, 16.9, z + 0.58], opening);
  box(out, 'apron', [-21.6, 12.75, z], [b - 1.6, 16.9, z + 0.58], beige);
  if (detail) {
    box(out, 'glazing', [a + 0.1, 12.7, 74.85], [4.9, 13.75, 74.95], tint(glassLow, 1));
    for (let i = 0; i < 6; i++) {
      const x = -48.9 + 9.8 * i;
      box(out, 'fins', [x - 0.08, 12.7, 74.2], [x + 0.08, 15.8, 74.36], beam);
      box(out, 'fins', [x - 0.8, 15.8, 73.5], [x + 0.8, 15.95, 75.1], beige);
    }
  }
}

function ground(out, stairCount) {
  // The doors sit above a broad terrace and a central public stair at Granjas.
  box(out, 'apron', [-70, -1.2, 66], [66, terrace, 93], paleConcrete);
  stair(out, -52, 53, 92.93, 100, stairCount);
  // The smaller Rosario landing has the same level; its rear stair is an estimate.
  box(out, 'apron', [-15, -1.2, -91], [47, terrace, -76], concrete);
  stair(out, -15, 47, -91, -98, stairCount);
}

/** Straight stair from the terrace edge at z0 down to the level ground at z1. */
function stair(out, x0, x1, z0, z1, count) {
  const tread = (z1 - z0) / count;
  for (let i = 0; i < count; i++) {
    const nose = z1 - i * tread;
    const back = nose - tread;
    const high = (terrace * (i + 1)) / (count + 1);
    box(out, 'apron', [x0, -1.2, Math.min(nose, back)], [x1, high, Math.max(nose, back)], concrete);
  }
}

function arena(out, { rows, beams, bay, lineStep, stairs, detail, fine }) {
  upperShell(out, rows, detail);
  frontBay(out, beams);
  glassLobby(out, bay, lineStep, detail);
  balcony(out, fine);
  ground(out, stairs);
}
export const buildSkyline = (out) =>
  arena(out, { rows: 0, beams: 0, bay: 50, lineStep: 0, stairs: 4, detail: false, fine: false });
export const buildDistrict = (out) =>
  arena(out, { rows: 8, beams: 7, bay: 10, lineStep: 2.84, stairs: 8, detail: true, fine: false });
export const buildMaster = (out) =>
  arena(out, { rows: 16, beams: 7, bay: 10, lineStep: 1.42, stairs: 19, detail: true, fine: true });
