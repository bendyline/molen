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

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.71 },
  grille: { slot: 'window', graph: 'terracotta_screen', roughness: 0.93, doubleSided: true },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.17 },
};

const g = site.grade;
const pale = rgb('d8d4c7');
const white = rgb('e7e2d5');
const plaster = rgb('807d71');
const limestone = rgb('b2ac9c');
const tile = rgb('975d49');
const blue = rgb('5d6885');
const iron = rgb('565749');
const shadow = rgb('5b5449');
const h = 6.63;
const at = ([x, z], y) => [x, y, z];

function railing(out, F, a, b, y, level) {
  const L = b - a;
  if (!level) {
    quad4(
      out,
      'trim',
      F.P(a, y - 0.17, 0.076),
      F.P(b, y - 0.17, 0.076),
      F.P(b, y + 0.11, 0.076),
      F.P(a, y + 0.11, 0.076),
      pale,
    );
    return;
  }
  fbox(out, 'trim', F, a, b, y - 0.17, y + 0.11, -0.29, 0.076, pale);
  if (L < 0.85) return;
  const n = Math.max(2, Math.round(L / (level >= 2 ? 0.77 : 1.42)));
  for (let i = 0; i < n; i++) {
    const u = a + (L * (i + 0.5)) / n;
    const w = Math.min(0.21, (L / n) * 0.31);
    const P = (v, H) => F.P(u + v, y + H, 0.062);
    quad4(out, 'white', P(-w, 0), P(w, 0), P(w * 0.81, 0.38), P(-w * 0.81, 0.38), white);
    tri(out, 'white', P(-w * 0.81, 0.38), P(w * 0.81, 0.38), P(0, 0.67), white);
    if (level >= 2) {
      fbox(out, 'trim', F, u - w, u + w, y - 0.012, y + 0.29, -0.12, 0.067, pale);
    }
  }
}

function arcade(out, level) {
  const A = site.arcade,
    F = wallFace(A.start, A.end);
  const n = level ? A.bays : 6;
  const step = F.length / n;
  const y0 = g + 0.22;
  const spring = g + 2.57;
  const eave = g + h + 0.04;
  const rise = level ? 2.18 : 2.28;
  const fill = spring + rise + 0.155;
  const d = A.depth;
  fbox(out, 'white', F, 0, F.length, fill, eave, -d - 0.09, 0, white, { bottom: level > 0 });
  fbox(out, 'trim', F, 0, F.length, g + 5.81, g + 6.04, -0.23, 0.15, pale);
  fbox(out, 'white', F, 0, F.length, y0, eave - 0.1, -d - 0.03, -d + 0.055, plaster);
  railing(out, F, 0, F.length, eave, level);
  for (let i = 0; i <= n; i++) {
    const u = i * step;
    const radius = level ? 0.28 : 0.38;
    const a = Math.max(0, u - radius),
      b = Math.min(F.length, u + radius);
    if (i !== 0 && i !== n && level >= 2) {
      const [x, , z] = F.P(u, 0, -0.36);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [y0, radius * 1.21, radius * 1.21],
          [y0 + 0.19, radius * 1.21, radius * 1.21],
          [y0 + 0.28, radius * 0.84, radius * 0.84],
          [spring - 0.23, radius * 0.87, radius * 0.87],
          [spring - 0.08, radius * 1.19, radius * 1.19],
          [spring, radius * 1.22, radius * 1.22],
        ],
        level === 3 ? 10 : 7,
        pale,
        { capTop: false },
      );
    } else {
      fbox(out, 'trim', F, a, b, y0, spring + 0.037, -0.65, -0.11, pale);
    }
    fbox(out, 'white', F, a, b, spring - 0.06, fill + 0.027, -0.72, 0.021, white);
    if (i === n) continue;
    const w = step * 0.5 - radius;
    const center = u + step * 0.5;
    const segments = [4, 7, 28, 42][level];
    const profile = (j) => {
      const t = j / segments,
        cosine = Math.cos(Math.PI * t),
        sine = Math.sin(Math.PI * t);
      const lobe = level >= 2 ? 0.102 * (1 - Math.cos(t * Math.PI * 14)) * sine : 0;
      return [center - w * cosine, spring + rise * sine - lobe];
    };
    for (let j = 1; j <= segments; j++) {
      const [a, Y] = profile(j - 1),
        [b, y] = profile(j);
      const U = F.P(a, Y, 0),
        V = F.P(b, y, 0);
      quad4(out, 'white', U, V, F.P(b, fill, 0), F.P(a, fill, 0), white);
      if (level) {
        quad4(out, 'trim', F.P(a, Y, -0.69), F.P(b, y, -0.69), V, U, pale);
      }
      if (level >= 2) {
        quad4(
          out,
          'trim',
          F.P(a, Y, 0.032),
          F.P(b, y, 0.032),
          F.P(b, y + 0.16, 0.032),
          F.P(a, Y + 0.16, 0.032),
          pale,
        );
      }
    }
    if (level >= 2 && i % 3 === 1) {
      const [x, , z] = F.P(0, 0, -d + 0.061);
      const back = facade([x, z], F.along);
      opening(out, back, center, y0 + 0.13, 1.48, 2.58, {
        head: 'pointed',
        glassSlot: 'grille',
        frameSlot: 'trim',
        glass: shadow,
        frame: limestone,
        frameWidth: 0.095,
        sill: false,
      });
    }
  }
}

function roomRoofs(out, level) {
  for (const p of site.roofParts) {
    const y = g + h + 0.037;
    const peak = Math.min(2.61, Math.max(1.15, p.width * 0.4));
    const elev = ([x, z]) => {
      const d = (x - p.center[0]) * p.cross[0] + (z - p.center[1]) * p.cross[1];
      return y + peak * Math.max(0.02, 1 - (2 * Math.abs(d)) / p.width);
    };
    for (const r of p.panels) {
      if (!out.addCap('roof', 'palette:#ffffff', r, [], elev, [0, 1, 0], (q) => q, tile))
        throw Error(`Cannot close roof ${p.way}`);
    }
    const ring = outwardRing(p.ring);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      quad4(out, 'white', at(a, y), at(b, y), at(b, elev(b)), at(a, elev(a)), pale);
    }
  }
  for (const p of site.annexes) {
    if (!level || (level === 1 && p.ring.length > 16)) continue;
    if (!p.gallerySafe) {
      extrude(out, 'white', p.ring, g + 0.18, g + p.top, pale);
      continue;
    }
    for (const [r, ...holes] of p.gallerySafe) {
      extrude(out, 'white', r, g + 0.18, g + Math.min(p.top, h), pale, { holes, top: p.top <= h });
    }
    if (p.top > h) extrude(out, 'white', p.ring, g + h - 0.01, g + p.top, pale);
  }
  for (const p of site.domeParts) {
    const r = p.radius;
    if (!level && r < 2) continue;
    const base = g + p.base;
    lathe(
      out,
      'white',
      p.center,
      [
        [base - 1.48, r, r],
        [base + 0.25, r, r],
        [base + r * 0.62, r * 0.91, r * 0.91],
        [base + r * 0.91, r * 0.66, r * 0.66],
        [base + r * 1.12, 0, 0],
      ],
      level >= 2 ? 16 : 8,
      white,
      { capTop: false },
    );
  }
  if (level) extrude(out, 'white', site.bridgeRoof, g + h - 0.1, g + h + 0.29, pale);
}

function tower(out, level) {
  const m = site.minaret;
  const F = facade(m.center, m.axis);
  const roof = g + m.roof;
  extrude(out, 'white', m.ring, g + 0.24, roof, pale);
  const r = outwardRing(m.ring);
  for (let i = 0; i < r.length; i++) {
    const S = wallFace(r[i], r[(i + 1) % r.length]);
    if (S.length < 1.08) continue;
    const L = S.length;
    if (level) fbox(out, 'trim', S, 0, L, roof - 0.96, roof - 0.77, -0.06, 0.14, pale);
    const y = roof - 0.68;
    quad4(
      out,
      'mosaic',
      S.P(0.085, y, 0.053),
      S.P(L - 0.085, y, 0.053),
      S.P(L - 0.085, roof - 0.14, 0.053),
      S.P(0.085, roof - 0.14, 0.053),
      blue,
    );
    railing(out, S, 0, L, roof, level);
    if (level >= 2 && L > 2) {
      opening(out, S, L * 0.5, roof - 9.29, Math.min(1.23, L * 0.38), 3.53, {
        head: 'pointed',
        glassSlot: 'grille',
        glass: limestone,
        frameSlot: 'trim',
        frame: pale,
        frameWidth: 0.092,
        sill: false,
      });
    }
  }
  fbox(out, 'white', F, -1.43, 1.43, roof - 0.04, roof + 3.12, -1.39, 1.39, white);
  fbox(out, 'mosaic', F, -1.47, 1.47, roof + 0.57, roof + 2.72, -1.41, 1.41, blue);
  if (level >= 2) {
    const corners = [
      [-1.47, -1.41],
      [1.47, -1.41],
      [1.47, 1.41],
      [-1.47, 1.41],
    ].map(([u, v]) => F.P(u, 0, v).filter((_, i) => i !== 1));
    const panels = outwardRing(corners);
    for (let i = 0; i < panels.length; i++) {
      const f = wallFace(panels[i], panels[(i + 1) % panels.length]);
      fbox(
        out,
        'white',
        f,
        f.length * 0.31,
        f.length * 0.69,
        roof + 0.62,
        roof + 2.68,
        0.01,
        0.055,
        white,
      );
    }
  }
  fbox(out, 'trim', F, -1.55, 1.55, roof + 2.89, roof + 3.23, -1.49, 1.49, pale);
  lathe(
    out,
    'white',
    m.center,
    [
      [roof + 3.2, 1.43, 1.43],
      [roof + 3.56, 1.37, 1.37],
      [roof + 4.06, 1.04, 1.04],
      [roof + 4.44, 0.55, 0.55],
      [roof + 4.6, 0.17, 0.17],
    ],
    level >= 2 ? 16 : 8,
    white,
  );
  for (const [y, w] of level
    ? [
        [4.61, 0.27],
        [5.21, 0.334],
        [5.91, 0.24],
      ]
    : []) {
    lathe(
      out,
      'iron',
      m.center,
      [
        [roof + y, 0.119, 0.119],
        [roof + y + 0.15, w, w],
        [roof + y + 0.3, 0.119, 0.119],
      ],
      8,
      iron,
    );
  }
  fbox(out, 'iron', F, -0.053, 0.053, roof + 4.57, g + m.top, -0.053, 0.053, iron, {
    bottom: true,
  });
}

function build(out, level) {
  const model = withFootprintCaps(out);
  extrude(model, 'stone', site.outline, site.foundation, g + 0.24, limestone);
  for (const [ring, ...holes] of site.body)
    extrude(model, 'white', ring, g + 0.21, g + h, pale, { holes });
  roomRoofs(model, level);
  tower(model, level);
  arcade(model, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
