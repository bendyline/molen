import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.62 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  detail: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const C = {
  plaster: rgb('dcc9a2'),
  sunlit: rgb('e0d0b3'),
  stone: rgb('baa991'),
  trim: rgb('e4d9bd'),
  base: rgb('aaa08d'),
  rock: rgb('89867b'),
  red: rgb('ba755d'),
  lightRed: rgb('c07e63'),
  paving: rgb('ae8982'),
  cream: rgb('dacebc'),
  green: rgb('839267'),
  hedge: rgb('657b57'),
  canopy: rgb('71885c'),
  glass: rgb('8394a0'),
  recess: rgb('776c59'),
  archGlass: rgb('697c82'),
  wood: rgb('63594b'),
  redFlag: rgb('be4c4c'),
  whiteFlag: rgb('eee8dc'),
  metal: rgb('666863'),
};
const F = facade(site.frame.origin, site.frame.axis);
const point = (u, v) => xz(F.P(u, 0, v));
const xz = ([x, , z]) => [x, z];
const xyz = ([x, z], y) => [x, y, z];
const dot = ([x, z], [a, b]) => x * a + z * b;
const local = (p) => {
  const delta = p.map((n, i) => n - F.origin[i]);
  return [dot(delta, F.along), dot(delta, F.normal)];
};
const levelAt = ([a, b, c], p) => {
  const [u, v] = local(p);
  return a + b * u + c * v;
};
const ground = site.courtGrade;
const plazaHeight = (p) => site.plazaGrade + 0.011 * (local(p)[0] - 18);
const lineFaces = (ring) => ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
const box = (o, slot, u1, u2, y1, y2, v1, v2, color) =>
  fbox(o, slot, F, u1, u2, y1, y2, v1, v2, color);
const rink = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map((p) => point(...p));

function cap(out, slot, rings, height, color) {
  const [ring, ...holes] = rings;
  if (!out.addCap(slot, 'palette:#ffffff', ring, holes, height, [0, 1, 0], (p) => p, color))
    throw Error('Palace terrace did not triangulate');
}

function edgeMap(source, level, outline) {
  const lookup = new Map(source.map((row) => [row.at.join(','), row]));
  const ring = outwardRing(level <= 1 ? outline : source.map((row) => row.at));
  return ring.map((p) => lookup.get(p.join(',')));
}

function retainingDeck(out, level, outline, points, height, { paved = false } = {}) {
  const edge = edgeMap(points, level, outline);
  const upper = (p) => (paved ? plazaHeight(p.at) : p.deck);
  for (const [i, a] of edge.entries()) {
    const b = edge[(i + 1) % edge.length],
      y = upper(a),
      h = upper(b);
    const bottom = (p) => Math.min(p.y - 1.15, upper(p) - 0.74);
    const middle = (p) => Math.min(upper(p) - 0.47, bottom(p) + (upper(p) - bottom(p)) * 0.33);
    if (paved || level === 0) {
      quad4(
        out,
        'base',
        xyz(a.at, bottom(a)),
        xyz(b.at, bottom(b)),
        xyz(b.at, h),
        xyz(a.at, y),
        C.base,
      );
    } else {
      quad4(
        out,
        'limestone',
        xyz(a.at, bottom(a)),
        xyz(b.at, bottom(b)),
        xyz(b.at, middle(b)),
        xyz(a.at, middle(a)),
        C.rock,
      );
      quad4(
        out,
        'base',
        xyz(a.at, middle(a)),
        xyz(b.at, middle(b)),
        xyz(b.at, h),
        xyz(a.at, y),
        C.base,
      );
    }
  }
  const heightByPoint = new Map(points.map((row) => [row.at.join(','), upper(row)]));
  cap(
    out,
    paved ? 'paving' : 'base',
    [outline],
    (p) => heightByPoint.get(p.join(',')) ?? height(p),
    paved ? C.paving : C.base,
  );
}

function starPaving(out, level) {
  const cx = 18.15,
    cz = 27.9;
  const pts = (x, z) => xyz(point(x, z), plazaHeight(point(x, z)) + 0.017);
  const n = level === 0 ? 8 : 12;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = a + Math.PI / n;
    const at = (v, r) => pts(cx + Math.cos(v) * r, cz + Math.sin(v) * r);
    tri(out, 'paving', at(a, 2.25), at(b, 2.25), at(b - 0.27, 12.0), C.cream);
    tri(out, 'paving', pts(cx, cz), at(b, 2.25), at(a, 2.25), C.cream);
  }
}

function base(out, level) {
  retainingDeck(out, level, site.outline, site.boundary, () => 3.8);
  retainingDeck(out, level, site.plaza, site.plazaEdge, plazaHeight, { paved: true });
  starPaving(out, level);
  cap(out, 'paving', site.mainPaving, () => ground, C.cream);
  for (const rings of site.gardenGardens) {
    const [r, ...holes] = rings;
    extrude(out, 'limestone', r, -0.8, 4.87, C.base, {
      holes,
      topSlot: 'detail',
      topColor: C.green,
    });
  }
}

function strictlyOnEdge(c, d, p) {
  const [x, z] = d.map((v, i) => v - c[i]),
    [u, v] = p.map((v, i) => v - c[i]);
  const length = x * x + z * z,
    along = (u * x + v * z) / length;
  return (
    length > 0.00001 &&
    Math.abs(x * v - z * u) < 0.000012 * Math.sqrt(length) &&
    along > -0.0001 &&
    along < 1.0001
  );
}
function rangeShell(out, range, level) {
  const height = range.name === 'west terrace' ? 1.65 : ground - 0.43;
  const wall = range.name === 'west terrace' ? 'limestone' : 'plaster';
  const tint =
    range.name === 'plaza' ? C.plaster : range.name === 'west terrace' ? C.stone : C.sunlit;
  for (const [ring, ...holes] of range.rings) {
    // Lower masonry joins each wing to the terrace on the sloping rock.
    extrude(out, 'base', ring, -10.4, height, C.base, { holes, top: false });
    extrude(out, wall, ring, height, range.eave, tint, { holes, top: false });
    if (level >= 2)
      for (const line of [outwardRing(ring), ...holes.map((h) => outwardRing(h).reverse())]) {
        for (const A of lineFaces(line))
          if (A.length > 1.1)
            fbox(
              out,
              'limestone',
              A,
              0,
              A.length,
              range.eave - 0.28,
              range.eave + 0.025,
              -0.025,
              0.13,
              C.trim,
            );
      }
  }
  for (const { rings, plane } of range.roofs) {
    cap(
      out,
      'roof',
      rings,
      (p) => levelAt(plane, p),
      range.name === 'west terrace' ? C.lightRed : C.red,
    );
    for (const ring of rings) {
      const path = outwardRing(ring);
      for (const [i, a] of path.entries()) {
        const b = path[(i + 1) % path.length];
        const external = range.edges.some((r) =>
          r
            .slice(0, -1)
            .some((c, j) => strictlyOnEdge(c, r[j + 1], a) && strictlyOnEdge(c, r[j + 1], b)),
        );
        if (external)
          quad4(
            out,
            wall,
            xyz(a, range.eave - 0.08),
            xyz(b, range.eave - 0.08),
            xyz(b, levelAt(plane, b)),
            xyz(a, levelAt(plane, a)),
            tint,
          );
      }
    }
  }
}

function aperture(
  out,
  A,
  u,
  y,
  w,
  h,
  level,
  { slot = 'glass', head = 'round', tint = C.glass, d = 0.045, openArcade = false } = {},
) {
  opening(out, A, u, y, w, h, {
    head,
    glassSlot: slot,
    frameSlot: 'limestone',
    glass: tint,
    d,
    frame: C.trim,
    frameWidth: level === 3 || (level === 2 && (head === 'flat' || slot === 'timber')) ? 0.1 : 0,
    frameDepth: d + 0.13,
    sill: level >= 2 && slot === 'glass',
    mullions: level >= 2 && slot === 'glass' && !openArcade ? 1 : 0,
    transoms: level >= 3 && slot === 'glass' && !openArcade ? 1 : 0,
  });
}
function band(out, A, a, b, y, w = 0.22, d = 0.22) {
  fbox(out, 'limestone', A, a, b, y - w / 2, y + w / 2, -0.14, d, C.trim);
}

function mainFront(out, level) {
  const front = facade(F.origin, F.along);
  const bounds = [-9.56, 37.48],
    gate = 13.3;
  const gateW = 3.32,
    gateY = plazaHeight(point(gate, 0));
  aperture(out, front, gate, gateY, gateW, 5.75, level, { slot: 'timber', tint: C.wood, d: 0.44 });
  band(out, front, ...bounds, 10.47, 0.27);
  band(out, front, ...bounds, 15.28, 0.23);
  band(out, front, ...bounds, 21.56, 0.48, 0.42);
  if (level === 0) return;
  for (const sign of [-1, 1]) {
    const u = gate + sign * 1.88;
    fbox(out, 'limestone', front, u - 0.14, u + 0.14, gateY, gateY + 5.5, -0.09, 0.67, C.trim);
    if (level >= 2) {
      fbox(out, 'limestone', front, u - 0.39, u + 0.39, gateY, gateY + 0.51, 0.02, 0.82, C.stone);
      for (const y of [gateY + 1.42, gateY + 3.02, gateY + 4.25])
        fbox(out, 'limestone', front, u - 0.27, u + 0.27, y - 0.09, y + 0.09, 0.02, 0.76, C.trim);
    }
  }
  const ped = gateY + 6.04;
  band(out, front, gate - 2.18, gate + 2.18, ped, 0.33, 0.69);
  tri(
    out,
    'limestone',
    front.P(gate - 2.05, ped + 0.12, 0.59),
    front.P(gate + 2.05, ped + 0.12, 0.59),
    front.P(gate, ped + 1.53, 0.64),
    C.trim,
  );
  for (const [i, u] of [
    -7.15, -4.16, -1.02, 2.08, 5.2, 8.72, 12.02, 15.53, 18.67, 21.8, 24.9, 28.03, 31.13, 34.33,
  ].entries()) {
    const arcaded = u >= 18.3;
    aperture(out, front, u, 15.78, arcaded ? 2.36 : 1.71, 4.42, level, {
      head: 'round',
      tint: arcaded ? C.archGlass : C.glass,
    });
    if (Math.abs(u - gate) > 2.4) {
      aperture(out, front, u, 10.94, arcaded ? 2.32 : 1.38, 3.85, level, {
        head: arcaded ? 'round' : 'flat',
        tint: arcaded && i % 3 === 1 ? C.recess : C.glass,
      });
      aperture(out, front, u, 6.1, 0.95, 2.58, level, { head: 'flat', tint: C.archGlass });
    }
    if (level >= 2) band(out, front, u - 1.13, u + 1.13, 15.67, 0.18, 0.42);
  }
  if (level >= 2) {
    for (const u of [-9.3, -0.08, 9.98, 17.15, 25.95, 36.42])
      fbox(out, 'limestone', front, u - 0.11, u + 0.11, 10.64, 21.32, -0.09, 0.196, C.trim);
    for (let u = -8.8; u < 37.2; u += 0.68)
      fbox(out, 'limestone', front, u - 0.115, u + 0.115, 21.31, 21.66, 0.085, 0.44, C.trim);
    for (let u = 17.4; u < 36.25; u += 0.41)
      fbox(out, 'limestone', front, u - 0.065, u + 0.065, 10.57, 11.47, 0.12, 0.35, C.trim);
    band(out, front, 17.2, 36.6, 11.51, 0.13, 0.42);
  }
}

function courtArcades(out, level) {
  if (level === 0) return;
  const path = outwardRing(site.court).reverse();
  for (const A of lineFaces(path)) {
    if (A.length < 4.6) continue;
    const n = Math.max(2, Math.round(A.length / 3.65)),
      bay = A.length / n;
    for (const [y, w] of [
      [10.29, 0.23],
      [14.75, 0.22],
      [18.57, 0.26],
    ])
      band(out, A, 0.07, A.length - 0.07, y, w);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bay;
      aperture(out, A, u, ground + 0.3, bay * 0.76, 4.69, level, {
        head: 'round',
        tint: C.recess,
        d: 0.055,
        openArcade: true,
      });
      aperture(out, A, u, 10.76, bay * 0.63, 3.67, level, {
        head: 'round',
        tint: C.archGlass,
        d: 0.055,
      });
      aperture(out, A, u, 15.24, bay * 0.38, 2.85, level, {
        head: 'flat',
        tint: C.glass,
        d: 0.055,
      });
      if (level >= 2) {
        const pier = i * bay + 0.14;
        fbox(out, 'limestone', A, pier - 0.115, pier + 0.115, ground, 10.42, -0.1, 0.36, C.trim);
        fbox(
          out,
          'limestone',
          A,
          pier - 0.22,
          pier + 0.22,
          ground,
          ground + 0.28,
          -0.12,
          0.44,
          C.trim,
        );
      }
    }
  }
}

function marbleStairs(out, level) {
  const a = site.court[1],
    b = site.court[2];
  const side = wallFace(b, a);
  const center = facade(xz(side.P(side.length * 0.69, 0)), side.along);
  const stairTop = 10.66;
  const P = (u, y, d) => center.P(u, y, d);
  const n = [3, 7, 10, 13][level];
  fbox(out, 'limestone', center, -1.31, 1.31, ground, stairTop, -0.18, 2.5, C.trim);
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const t = i / n,
        N = (i + 1) / n,
        y = stairTop - (stairTop - ground) * t;
      const inner = (k) => 1.04 + 4.65 * k,
        offset = (k) => 1.07 + 3.42 * k * k;
      const q = [
        P(side * inner(t), y, offset(t)),
        P(side * inner(N), y, offset(N)),
        P(side * inner(N), y, offset(N) + 1.57),
        P(side * inner(t), y, offset(t) + 1.57),
      ];
      if (side > 0) q.reverse();
      quad4(out, 'limestone', ...q, C.cream);
      const lower = Math.max(ground, y - (stairTop - ground) / n);
      const p = q.map(([x, , z]) => [x, lower, z]);
      const [a, b] = side > 0 ? [1, 2] : [2, 1];
      const facing = [p[a], p[b], q[b], q[a]];
      quad4(out, 'limestone', ...facing, C.trim);
      if (level >= 1) {
        const d = offset(t) + 1.62,
          E = P(side * inner(t), y, d),
          G = P(side * inner(N), lower, offset(N) + 1.62);
        quad4(out, 'limestone', E, G, [G[0], G[1] + 0.8, G[2]], [E[0], E[1] + 0.8, E[2]], C.trim);
        quad4(out, 'limestone', G, E, [E[0], E[1] + 0.8, E[2]], [G[0], G[1] + 0.8, G[2]], C.trim);
      }
    }
  }
}

function gardenFront(out, level) {
  if (level === 0) return;
  const wing = site.ranges[1].rings.at(-1)[0];
  const edge = outwardRing(wing);
  const A = lineFaces(edge)
    .filter((a) => dot(a.normal, F.along) > 0.55)
    .sort((a, b) => b.length - a.length)[0];
  if (!A || A.length < 20) throw Error('Missing north garden façade');
  const n = 12,
    width = A.length / n;
  for (const y of [9.46, 14.42, 18.63]) band(out, A, 0, A.length, y, 0.26);
  for (let i = 0; i < n; i++) {
    const u = width * (i + 0.5);
    aperture(out, A, u, 5.25, width * 0.76, 4.16, level, {
      tint: C.recess,
      head: 'round',
      openArcade: true,
    });
    aperture(out, A, u, 10.02, width * 0.76, 3.91, level, { tint: C.archGlass, head: 'round' });
    aperture(out, A, u, 14.92, width * 0.64, 3.12, level, { tint: C.glass, head: 'flat' });
  }
  if (level < 2) return;
  for (const [u, v, dx, dz] of [
    [23, -57, 1.09, 5.9],
    [28.5, -43, 1.04, 5.2],
    [23.7, -48, 2, 0.84],
    [17.4, -64, 1.52, 0.95],
  ]) {
    const chin = point(u, v),
      ring = rink(u - dx, u + dx, v - dz, v + dz);
    extrude(out, 'detail', ring, 4.92, 6.11, C.hedge, { top: true });
    lathe(
      out,
      'detail',
      chin,
      [
        [5.72, 0.38, 0.38],
        [6.09, 0.79, 0.79],
        [6.84, 0.65, 0.65],
        [7.09, 0.11, 0.11],
      ],
      10,
      C.canopy,
      { capTop: true },
    );
  }
}

function cliffElevation(out, level) {
  const main = site.ranges[2];
  const wing = outwardRing(main.rings[0][0]);
  const A = lineFaces(wing)
    .filter((face) => dot(face.normal, F.along) < -0.61)
    .sort((a, b) => b.length - a.length)[0];
  for (const [y, w, d] of [
    [4.72, 0.23, 0.2],
    [10.71, 0.15, 0.17],
    [19.48, 0.28, 0.25],
  ])
    band(out, A, 0, A.length, y, w, d);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * A.length) / n;
    aperture(out, A, u, 12.1, 1.29, 2.45, level, { head: 'flat', tint: C.glass });
    if (i % 2 === 0)
      aperture(out, A, u, 6.09, 0.96, 2.41, level, { head: 'round', tint: C.recess });
    if (level >= 2) band(out, A, u - 0.81, u + 0.81, 12.05, 0.17, 0.22);
  }
}
function disc(out, A, u, y, r, depth, color, count) {
  const p = A.P(u, y, depth);
  for (let j = 0; j < count; j++) {
    const a = (Math.PI * 2 * j) / count,
      b = (Math.PI * 2 * (j + 1)) / count;
    tri(
      out,
      'detail',
      p,
      A.P(u + r * Math.cos(a), y + r * Math.sin(a), depth),
      A.P(u + r * Math.cos(b), y + r * Math.sin(b), depth),
      color,
    );
  }
}
function towerMass(out, tower, level, i) {
  for (const [ring, ...holes] of tower.rings) {
    const crown = i === 2 ? C.stone : C.sunlit;
    extrude(out, 'limestone', ring, tower.base, tower.top, i === 0 ? C.stone : C.sunlit, {
      holes,
      topSlot: 'base',
    });
    const edges = lineFaces(outwardRing(ring));
    for (const A of edges) {
      if (A.length < 0.09) continue;
      if (level === 0) {
        if (i < 2 && A.length > 5.6) {
          const u = A.length * 0.5;
          fbox(
            out,
            'limestone',
            A,
            u - 0.71,
            u + 0.71,
            tower.top - 0.03,
            tower.top + tower.merlon,
            -0.77,
            0.09,
            crown,
          );
        }
        continue;
      }
      fbox(out, 'limestone', A, 0, A.length, tower.top - 0.32, tower.top + 0.3, -0.23, 0.09, crown);
      if (A.length < 1.3) continue;
      const n = Math.max(1, Math.round(A.length / (level === 1 ? 2.98 : 2.07))),
        w = A.length / n;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * w;
        fbox(
          out,
          'limestone',
          A,
          u - w * 0.29,
          u + w * 0.29,
          tower.top + 0.22,
          tower.top + tower.merlon,
          -0.25,
          0.1,
          crown,
        );
      }
      if (level >= 2 && i !== 2 && A.length > 5.5) {
        band(out, A, 0, A.length, tower.top - 2.21, 0.36, 0.29);
        for (let j = 1; j <= Math.floor(A.length / 3.15); j++)
          aperture(out, A, j * 3.04 - 1.2, tower.top - 8.23, 0.84, 2.98, level, {
            tint: C.archGlass,
            head: 'round',
          });
      }
    }
    if (i === 0) {
      const face = edges
        .filter((a) => dot(a.normal, F.normal) > 0.5)
        .sort((a, b) => b.length - a.length)[0];
      if (level >= 1 && face) {
        const u = face.length * 0.55,
          y = tower.top - 4.56;
        disc(out, face, u, y, 0.87, 0.23, C.metal, 16);
        disc(out, face, u, y, 0.73, 0.25, C.cream, 16);
        fbox(out, 'detail', face, u - 0.05, u + 0.05, y - 0.12, y + 0.51, 0.25, 0.27, C.metal);
        fbox(out, 'detail', face, u - 0.4, u + 0.035, y - 0.035, y + 0.045, 0.25, 0.27, C.metal);
      }
      if (level >= 1) {
        const p = point(41.2, -18.5);
        lathe(
          out,
          'detail',
          p,
          [
            [tower.top, 0.09, 0.09],
            [38.42, 0.065, 0.065],
          ],
          8,
          C.metal,
          { capTop: true },
        );
        const H = facade(p, F.along),
          height = 38.0;
        quad4(
          out,
          'detail',
          H.P(0, height - 0.82),
          H.P(2.78, height - 1.14, 0.16),
          H.P(2.78, height - 0.25, 0.16),
          H.P(0, height + 0.09),
          C.redFlag,
        );
        quad4(
          out,
          'detail',
          H.P(0, height - 1.65),
          H.P(2.78, height - 1.95, 0.16),
          H.P(2.78, height - 1.14, 0.16),
          H.P(0, height - 0.82),
          C.whiteFlag,
        );
        quad4(
          out,
          'detail',
          H.P(2.78, height - 1.14, 0.16),
          H.P(0, height - 0.82),
          H.P(0, height + 0.09),
          H.P(2.78, height - 0.25, 0.16),
          C.redFlag,
        );
        quad4(
          out,
          'detail',
          H.P(2.78, height - 1.95, 0.16),
          H.P(0, height - 1.65),
          H.P(0, height - 0.82),
          H.P(2.78, height - 1.14, 0.16),
          C.whiteFlag,
        );
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  base(mesh, level);
  for (const range of site.ranges) rangeShell(mesh, range, level);
  for (const [i, t] of site.towers.entries()) towerMass(mesh, t, level, i);
  mainFront(mesh, level);
  courtArcades(mesh, level);
  marbleStairs(mesh, level);
  gardenFront(mesh, level);
  if (level >= 1) cliffElevation(mesh, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
