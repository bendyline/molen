import { createRequire } from 'node:module';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  rough: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.71 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};

const { axis, front, outline, parts, gradeGrid, entry } = site;
const limestone = rgb('c1b6a2'),
  buff = rgb('cbc0a8'),
  gray = rgb('a6a18e'),
  white = rgb('d6c9a9'),
  brick = rgb('ad8069'),
  tile = rgb('957465'),
  shadows = rgb('63594d'),
  glass = rgb('42555c'),
  wood = rgb('5b402b');
const tau = Math.PI * 2;
const tint = (c, x) => c.map((n) => n * x),
  mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j) =>
  0.61 * Math.sin(i * 5.381 + j * 8.93) + 0.39 * Math.cos(i * 8.44 - j * 2.176);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function roofHeight(u, v, part) {
  const slope =
    part.shed === 'north'
      ? (v - part.v0) / (part.v1 - part.v0)
      : part.shed === 'south'
        ? (part.v1 - v) / (part.v1 - part.v0)
        : 1 - Math.abs(v - part.ridge) / ((part.v1 - part.v0) * 0.5);
  return part.eaves + part.roof * Math.max(0, slope) + 0.018;
}

function roof(out, part, level, index) {
  for (const ring of part.roofPlanes) {
    const vertices = ring.map(([u, v]) => W(u, roofHeight(u, v, part), v));
    const faces = earcut(ring.flat());
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = faces.slice(i, i + 3).map((j) => vertices[j]);
      const normal = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      tri(
        out,
        'roof',
        a,
        normal > 0 ? b : c,
        normal > 0 ? c : b,
        tint(tile, 0.953 + 0.055 * noise(i, index)),
      );
    }
  }
  if (level === 0) return;
  for (const raw of part.rings) {
    const ring = outwardRing(raw);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      if (Math.abs(a[1] - b[1]) > 0.71 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.38) continue;
      const f = wallFace(XZ(a), XZ(b)),
        y = roofHeight(...a, part);
      if (Math.abs(y - roofHeight(...b, part)) > 0.46) continue;
      fbox(
        out,
        'timber',
        f,
        0,
        f.length,
        y - 0.17,
        y - 0.022,
        -0.091,
        0.17,
        tint(wood, 0.929 + 0.081 * noise(index, i)),
      );
      if (level === 3 && f.length > 2.8) {
        const n = Math.floor(f.length / 1.02);
        for (let k = 0; k < n; k++) {
          const d = ((k + 0.41) * f.length) / n;
          fbox(
            out,
            'timber',
            f,
            d - 0.078,
            d + 0.078,
            y - 0.235,
            y - 0.079,
            0.035,
            0.24,
            tint(wood, 1.05),
          );
        }
      }
    }
  }
}

const outside = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
function outsideDistance(p) {
  return Math.min(
    ...outside.map(([a, b]) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        d = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / d));
      return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
    }),
  );
}

function partWalls(out, part, level, index) {
  const tower = index === 4;
  const shell = part.skin === 'rough' ? gray : limestone;
  for (const poly of part.rings) {
    const boundary = outwardRing(poly);
    const ring = part.shed
      ? boundary
      : boundary.flatMap((a, i) => {
          const b = boundary[(i + 1) % boundary.length];
          const v = part.ridge;
          if ((a[1] - v) * (b[1] - v) >= -1e-8) return [a];
          return [a, [mix(a[0], b[0], (v - a[1]) / (b[1] - a[1])), v]];
        });
    for (let k = 0; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length];
      const f = wallFace(XZ(a), XZ(b)),
        d0 = roofHeight(...a, part) + 0.009,
        d1 = roofHeight(...b, part) + 0.009;
      const s = tint(shell, 0.955 + 0.091 * noise(k, index));
      if (level === 0) {
        quad4(
          out,
          tower ? 'brick' : part.skin,
          f.P(0, 8.39),
          f.P(f.length, 8.39),
          f.P(f.length, d1),
          f.P(0, d0),
          tower ? brick : s,
        );
        continue;
      }
      const split = tower ? 25.3 : index === 3 ? 16.34 : index === 7 ? 17.28 : part.eaves - 0.65;
      quad4(
        out,
        part.skin,
        f.P(0, 8.39),
        f.P(f.length, 8.39),
        f.P(f.length, split),
        f.P(0, split),
        s,
      );
      quad4(
        out,
        tower || index === 3 || index === 7 ? 'brick' : part.skin,
        f.P(0, split),
        f.P(f.length, split),
        f.P(f.length, d1),
        f.P(0, d0),
        tower || index === 3 || index === 7 ? tint(brick, 0.95 + 0.063 * noise(index, k)) : s,
      );
      if (tower) continue;
      const [x, , z] = f.P(f.length * 0.5, 0);
      if (f.length < 2.6 || outsideDistance([x, z]) > (index === 3 ? 9 : 0.25)) continue;
      const n = Math.max(
        1,
        Math.min(level === 0 ? 3 : 8, Math.floor(f.length / (index === 3 ? 5.0 : 5.1))),
      );
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * f.length) / n;
        const top = index === 3 ? 18.4 : part.eaves - (index === 2 ? 2.11 : 1.35);
        const windowHeight = index === 3 ? 2.35 : index === 6 ? 4.95 : 3.47;
        const width = Math.min(
          index === 3 ? 1.02 : index === 6 ? 1.12 : 1.38,
          (f.length / n) * 0.35,
        );
        opening(out, f, u, top - windowHeight, width, windowHeight, {
          head: index === 3 ? 'round' : 'pointed',
          d: 0.028,
          glassSlot: 'glass',
          glass: tint(glass, 0.906 + 0.1 * noise(i, k)),
          frameSlot: 'carved',
          frame: buff,
          frameWidth: level === 1 ? 0 : 0.15,
          frameDepth: 0.11,
          sill: level > 1,
          mullions: level > 1 && index !== 3 ? 1 : 0,
        });
      }
    }
  }
  roof(out, part, level, index);
}

function stepButtresses(out, level) {
  for (const index of [1, 2]) {
    const part = parts[index];
    for (const r of part.rings) {
      const ring = outwardRing(r);
      for (let j = 0; j < ring.length; j++) {
        const a = ring[j],
          b = ring[(j + 1) % ring.length];
        const f = wallFace(XZ(a), XZ(b));
        const [x, , z] = f.P(f.length * 0.5, 0);
        if (f.length < 6.3 || outsideDistance([x, z]) > 0.2 || Math.abs(a[1] - b[1]) > 1.7)
          continue;
        const n = Math.floor(f.length / 5.2);
        for (let i = 0; i <= n; i++) {
          const m = ((i + 0.32) * f.length) / (n + 0.6),
            u = mix(a[0], b[0], m / f.length),
            v = mix(a[1], b[1], m / f.length);
          const y = grade(u, v) - 0.31;
          fbox(
            out,
            'rough',
            f,
            m - 0.36,
            m + 0.36,
            y,
            8.74,
            -0.132,
            0.44,
            tint(gray, 0.96 + 0.08 * noise(i, j)),
          );
          if (level === 0) continue;
          fbox(out, 'ashlar', f, m - 0.28, m + 0.28, 8.72, 11.39, -0.133, 0.31, limestone);
          fbox(out, 'carved', f, m - 0.335, m + 0.335, 11.36, 11.49, -0.12, 0.37, buff);
          fbox(
            out,
            'ashlar',
            f,
            m - 0.22,
            m + 0.22,
            11.45,
            part.eaves - 0.21,
            -0.133,
            0.22,
            tint(limestone, 0.978),
          );
          fbox(
            out,
            'brick',
            f,
            m - 0.17,
            m + 0.17,
            part.eaves - 0.3,
            part.eaves + 1.91,
            -0.63,
            0.16,
            tint(brick, 1.03),
          );
        }
      }
    }
  }
}

function turret(out, u, v, radius, rows, sides, color, slot) {
  const ring = (y, r) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i * tau) / sides;
      return W(u + r * Math.sin(a), y, v + r * Math.cos(a));
    });
  const loops = rows.map(([y, r]) => ring(y, r * radius));
  for (let k = 0; k + 1 < loops.length; k++)
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      quad4(
        out,
        slot,
        loops[k][i],
        loops[k][j],
        loops[k + 1][j],
        loops[k + 1][i],
        tint(color, 0.965 + 0.069 * noise(i, k)),
      );
    }
  fan(out, slot, loops.at(-1), color);
  if (slot === 'roof') fan(out, slot, loops[0].toReversed(), tint(color, 0.92));
}

function towerDetail(out, level) {
  const [u, v] = [9.165, -14.14];
  const sides = [6, 9, 17, 25][level];
  turret(
    out,
    u,
    v,
    1.78,
    level === 0
      ? [
          [18.42, 1.05],
          [25.32, 1],
        ]
      : [
          [18.42, 1.05],
          [24.39, 1.02],
          [25.32, 1],
        ],
    sides,
    tint(limestone, 0.97),
    'ashlar',
  );
  turret(
    out,
    u,
    v,
    1.81,
    level === 0
      ? [
          [24.99, 1],
          [40.17, 1.065],
          [41.19, 1.055],
        ]
      : [
          [24.99, 1],
          [31.92, 1],
          [36.24, 1.035],
          [39.85, 1.04],
          [40.17, 1.065],
          [41.19, 1.055],
        ],
    sides,
    brick,
    'brick',
  );
  const N = level === 0 ? 4 : level === 1 ? 6 : 8;
  for (let i = 0; i < N; i++) {
    const a = (i * tau) / N,
      d = [Math.cos(a), Math.sin(a)];
    const f = facade(XZ([u + d[0] * 1.855, v + d[1] * 1.855]), XZ([d[1], -d[0]]));
    fbox(
      out,
      'brick',
      f,
      -0.32,
      0.32,
      41.14,
      41.8,
      -0.225,
      0.067,
      tint(brick, 0.962 + 0.061 * noise(i, 22)),
    );
    if (level > 0 && i % 2 === 0)
      opening(out, f, 0, 37.95, 0.47, 0.95, {
        head: 'round',
        d: 0.07,
        glassSlot: 'glass',
        glass: shadows,
        frameSlot: 'carved',
        frame: gray,
        frameWidth: level > 1 ? 0.055 : 0,
        frameDepth: 0.075,
        sill: false,
      });
  }
  const main = parts[4];
  if (level > 0) {
    for (const ring of main.rings.map(outwardRing))
      for (let j = 0; j < ring.length; j++) {
        const f = wallFace(XZ(ring[j]), XZ(ring[(j + 1) % ring.length]));
        if (f.length < 3.0) continue;
        fbox(out, 'carved', f, 0, f.length, 19.07, 19.42, -0.052, 0.19, buff);
        fbox(out, 'carved', f, 0, f.length, 24.8, 25.31, -0.11, 0.21, white);
        const n = level === 0 ? 1 : Math.max(1, Math.round(f.length / 1.34));
        for (let i = 0; i < n; i++) {
          const p = ((i + 0.5) * f.length) / n;
          if (level > 0) {
            opening(out, f, p, 19.57, Math.min((f.length / n) * 0.69, 1.04), 4.11, {
              head: 'round',
              d: 0.027,
              glassSlot: 'carved',
              glass: tint(limestone, 0.79 + 0.041 * noise(i, j)),
              frameSlot: 'carved',
              frame: white,
              frameWidth: level === 1 ? 0 : 0.124,
              frameDepth: 0.19,
              sill: false,
            });
            if (level > 1)
              fbox(out, 'carved', f, p - 0.079, p + 0.079, 19.39, 19.78, -0.012, 0.21, white);
          }
        }
        const windows = f.length > 5.2 ? 2 : 1;
        for (let k = 0; k < windows; k++) {
          const p = ((k + 0.5) * f.length) / windows;
          opening(out, f, p, 27.29, 1.05, 2.49, {
            head: 'round',
            d: 0.056,
            glassSlot: 'glass',
            glass: shadows,
            frameSlot: 'brick',
            frame: brick,
            frameWidth: level > 1 ? 0.14 : 0,
            frameDepth: 0.1,
            sill: false,
          });
          if (level > 1)
            opening(out, f, p, 9.26, Math.min(1.61, f.length * 0.32), 5.52, {
              head: 'round',
              d: 0.029,
              glassSlot: 'ashlar',
              glass: tint(limestone, 0.86),
              frameSlot: 'carved',
              frame: buff,
              frameWidth: 0.17,
              frameDepth: 0.16,
              sill: false,
            });
        }
      }
  }
  turret(
    out,
    21.48,
    17.21,
    1.44,
    level === 0
      ? [
          [12.3, 1.02],
          [26.93, 1],
        ]
      : [
          [12.3, 1.02],
          [21.54, 1.0],
          [25.11, 0.99],
          [26.93, 1],
        ],
    sides,
    tint(brick, 1.02),
    'brick',
  );
  turret(
    out,
    21.48,
    17.21,
    1.5,
    [
      [26.93, 1],
      [27.56, 0.83],
      [30.05, 0.061],
    ],
    sides,
    tint(tile, 0.81),
    'roof',
  );
}

function entrance(out, level) {
  const [u, v] = entry,
    y = grade(u, v) + 0.082;
  const f = facade(
    XZ([u, v]),
    axis.map((n) => -n),
  );
  opening(out, f, 0, y, 2.14, 4.1, {
    head: 'round',
    d: 0.083,
    glassSlot: 'timber',
    glass: wood,
    frameSlot: 'carved',
    frame: white,
    frameWidth: level === 0 ? 0 : 0.31,
    frameDepth: 0.32,
    sill: false,
  });
  if (level === 0) return;
  for (const z of [-1.55, 1.55])
    fbox(out, 'ashlar', f, z - 0.14, z + 0.14, y - 0.03, y + 4.17, -0.03, 0.21, limestone);
  fbox(out, 'carved', f, -1.45, 1.45, y - 0.085, y + 0.075, -0.22, 0.55, buff);
  if (level > 1) {
    for (const x of [-0.47, 0.0, 0.49])
      fbox(
        out,
        'timber',
        f,
        x - 0.021,
        x + 0.021,
        y + 0.06,
        y + 2.84,
        0.107,
        0.141,
        tint(wood, 1.1),
      );
    opening(out, f, 0, y + 4.43, 0.64, 0.83, {
      head: 'round',
      d: 0.052,
      glassSlot: 'ashlar',
      glass: tint(gray, 0.81),
      frameSlot: 'carved',
      frame: buff,
      frameWidth: 0.1,
      frameDepth: 0.078,
      sill: false,
    });
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  extrude(out, 'rough', outline, -2.8, 8.41, tint(limestone, 0.97), { bottom: false });
  for (const [i, part] of parts.entries()) partWalls(out, part, level, i);
  stepButtresses(out, level);
  towerDetail(out, level);
  entrance(out, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
