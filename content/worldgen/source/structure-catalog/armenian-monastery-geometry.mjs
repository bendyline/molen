import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  spire,
  tower,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_basalt', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.97 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const masonry = ['948f80', '9b9585', 'a49a88'].map(rgb);
const cover = ['817e6c', '898070', '9c8271'].map(rgb);
const trim = rgb('a69d8b');
const shadow = rgb('514d43');
const edge = rgb('7c7568');
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const shift = (p, dir, s) => p.map((x, i) => x + dir[i] * s);
const footprintFaces = (outline) => {
  const ring = outwardRing(outline);
  return ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
};

function ridge(ring) {
  const [a, b, c, d] = ring;
  const longFirst = distance(a, b) + distance(c, d) > distance(a, d) + distance(b, c);
  return longFirst
    ? [midpoint(a, d), midpoint(b, c), (distance(a, d) + distance(b, c)) / 2]
    : [midpoint(a, b), midpoint(d, c), (distance(a, b) + distance(d, c)) / 2];
}

function slit(out, F, u, y, w, h, level, door = false) {
  if (level === 1) {
    const P = (x, j) => F.P(u + x, y + j, 0.027);
    const arc = roundArch(w / 2, 5)
      .reverse()
      .map(([v, k]) => P(v, h - w / 2 + k));
    fan(out, 'shade', [P(-w / 2, 0), P(w / 2, 0), ...arc], shadow);
    return;
  }
  opening(out, F, u, y, w, h, {
    head: 'round',
    glassSlot: 'shade',
    frameSlot: 'stone',
    frame: trim,
    glass: shadow,
    frameWidth: door ? 0.17 : 0.093,
    frameDepth: door ? 0.18 : 0.077,
    sill: !door,
  });
}

function arcadedWall(out, F, base, eave, color, level, bays) {
  const spacing = F.length / bays;
  const pier = spacing * 0.21;
  const r = (spacing - pier) / 2;
  const spring = base + Math.min(eave * 0.54, 3.13);
  const depth = Math.min(0.63, spacing * 0.25);
  for (let i = 0; i <= bays; i++) {
    const u = i * spacing;
    const a = Math.max(0, u - pier / 2),
      b = Math.min(F.length, u + pier / 2);
    fbox(out, 'masonry', F, a, b, base, spring, -depth, 0, color);
    if (level >= 2) {
      fbox(
        out,
        'stone',
        F,
        a - 0.04,
        b + 0.04,
        spring - 0.17,
        spring + 0.035,
        -depth - 0.04,
        0.08,
        trim,
      );
      fbox(out, 'stone', F, a - 0.025, b + 0.025, base, base + 0.21, -depth - 0.025, 0.065, edge);
    }
  }
  for (let i = 0; i < bays; i++) {
    const center = (i + 0.5) * spacing;
    const arc = roundArch(r, [3, 5, 8, 12][level]);
    const P = (u, y, d = 0) => F.P(center + u, y, d);
    for (let j = 0; j < arc.length - 1; j++) {
      const [u, v] = arc[j],
        [x, y] = arc[j + 1];
      const a = spring + v,
        b = spring + y,
        top = base + eave;
      quad4(out, 'masonry', P(u, a), P(x, b), P(x, top), P(u, top), color);
      quad4(
        out,
        'masonry',
        P(x, b, -depth),
        P(u, a, -depth),
        P(u, top, -depth),
        P(x, top, -depth),
        color,
      );
      quad4(out, 'stone', P(x, b), P(u, a), P(u, a, -depth), P(x, b, -depth), edge);
      if (level >= 2)
        quad4(
          out,
          'stone',
          P(u, a, 0.05),
          P(x, b, 0.05),
          P(x, b + 0.17, 0.05),
          P(u, a + 0.17, 0.05),
          trim,
        );
    }
    // Join the crowns to the vertical piers along both sides of each arch.
    for (const [a, b] of [
      [-spacing / 2, -r],
      [r, spacing / 2],
    ])
      fbox(out, 'masonry', F, center + a, center + b, spring, base + eave, -depth, 0, color);
  }
}

function structure(out, mesh, row, level) {
  const { ring, grade, foundation, eave, role, tone } = row;
  const color = masonry[tone];
  const faces = footprintFaces(ring);
  const open = role === 'arcadedGavit' || role === 'portico';
  if (level >= 1 || open)
    extrude(mesh, 'stone', ring, foundation, grade + 0.18, edge, { top: open });
  if (open) {
    const front = faces.reduce((a, b) =>
      (role === 'portico' ? b.length > a.length : b.normal[0] < a.normal[0]) ? b : a,
    );
    for (const F of faces) {
      if (F === front)
        arcadedWall(out, F, grade, eave, color, level, role === 'portico' && level >= 1 ? 4 : 3);
      else
        fbox(
          out,
          'masonry',
          F,
          0,
          F.length,
          grade,
          grade + eave,
          role === 'portico' ? -0.25 : -0.48,
          0,
          color,
        );
    }
  } else {
    extrude(mesh, 'masonry', ring, level ? grade + 0.164 : foundation, grade + eave, color, {
      top: false,
    });
  }
  if (level >= 1) {
    for (const F of faces) {
      if (role === 'belfry' && F.length > 4.5) {
        slit(out, F, F.length * 0.5, grade + eave * 0.59, 0.67, eave * 0.22, level);
        if (F.normal[0] < 0.04 && F.normal[1] < 0.04)
          slit(out, F, F.length * 0.5, grade + 0.2, 1.4, 2.55, level, true);
      }
      if (!open && F.length > 3.7 && role !== 'belfry') {
        const long = F.length > 11;
        const church = role === 'church';
        if (church && F.normal[0] > 0.65) {
          for (const u of [0.31, 0.69])
            slit(out, F, F.length * u, grade + eave * 0.48, 0.71, eave * 0.24, level);
          slit(out, F, F.length * 0.5, grade + eave * 0.69, 0.51, eave * 0.22, level);
        } else if (church || role === 'hall' || role === 'chapel') {
          for (const u of long ? [0.24, 0.75] : [0.5])
            slit(out, F, F.length * u, grade + eave * 0.5, 0.56, eave * 0.26, level);
        }
        if (F.normal[0] < -0.82 && F.length > 4.5)
          slit(
            out,
            F,
            F.length * 0.5,
            grade + 0.19,
            role === 'gavit' ? 1.53 : 1.17,
            Math.min(2.88, eave * 0.62),
            level,
            true,
          );
      }
    }
    if (level >= 2)
      ribbon(out, 'stone', ring, grade + eave - 0.21, grade + eave - 0.035, trim, {
        offset: 0.07,
        inset: 0.03,
        minLength: 0.36,
      });
    if (role === 'belfry')
      ribbon(out, 'stone', ring, grade + eave - 0.66, grade + eave - 0.42, trim, {
        offset: 0.12,
        inset: 0.02,
        minLength: 0.5,
      });
  }
}

function roof(out, mesh, row, level) {
  const { ring, grade, eave, rise, role, tone, mainIndices, center } = row;
  const y = grade + eave;
  if (role === 'rotunda') {
    tower(mesh, 'stone', center, row.radius * 0.97, level < 2 ? 12 : 18, y - 0.08, y + 0.16, trim, {
      top: false,
    });
    lathe(
      out,
      'roof',
      center,
      [
        [y + 0.15, row.radius, row.radius],
        [y + row.cone, row.radius * 0.3, row.radius * 0.3],
      ],
      level < 2 ? 12 : 24,
      cover[tone],
    );
    return;
  }
  const quad = mainIndices ? mainIndices.map((i) => ring[i]) : ring;
  const [a, b, w] = ridge(quad);
  gableRoof(out, 'roof', a, b, w, y, y + rise, cover[tone], {
    overhang: role === 'tomb' ? 0.105 : 0.21,
    endSlot: 'masonry',
    endColor: masonry[tone],
  });
  if (mainIndices) {
    const [A, B, W] = ridge(ring.slice(2, 6));
    gableRoof(out, 'roof', A, B, W, y - 0.04, y + rise * 0.58, cover[tone], {
      overhang: 0.19,
      endSlot: 'masonry',
      endColor: masonry[tone],
    });
  }
  if (row.transverse) {
    const F = wallFace(a, b);
    const P = (u, d) => {
      const [x, , z] = F.P(u, 0, d);
      return [x, z];
    };
    const depth = w * 0.52;
    const axis = F.length * 0.54;
    gableRoof(
      out,
      'roof',
      P(axis, -depth),
      P(axis, depth),
      Math.min(w * 0.65, F.length * 0.54),
      y + 0.14,
      y + rise * 1.14,
      cover[tone],
      { overhang: 0.075, endSlot: 'masonry', endColor: masonry[tone] },
    );
  }
}

function crown(out, mesh, row, level, open) {
  const { center, grade, eave, rise, radius, drum, cone, tone, body } = row;
  const base = grade + (open ? eave + rise - 0.24 : body);
  const top = base + drum;
  const sectors = level < 2 ? 8 : 12;
  const rotation = Math.PI / sectors;
  if (open) {
    const [a, b, width] = ridge(row.ring);
    const at = row.ring.length === 4 ? Math.min(width, distance(a, b)) / 2 : radius * 1.34;
    tower(
      mesh,
      'stone',
      center,
      Math.min(at, radius * 1.11),
      sectors,
      base - 0.15,
      base + 0.32,
      trim,
    );
    for (let i = 0; i < sectors; i++) {
      const angle = rotation + (i * 2 * Math.PI) / sectors;
      const post = shift(center, [Math.cos(angle), Math.sin(angle)], radius * 0.75);
      tower(mesh, 'stone', post, level < 2 ? 0.22 : 0.18, 4, base + 0.24, top - 0.14, trim, {
        top: false,
      });
    }
  } else {
    const ring = tower(mesh, 'masonry', center, radius, sectors, base - 0.08, top, masonry[tone], {
      top: false,
      rotation,
    });
    if (level >= 1) {
      for (let i = 0; i < ring.length; i += 2) {
        const F = wallFace(ring[(i + 1) % ring.length], ring[i]);
        slit(
          out,
          F,
          F.length * 0.5,
          base + drum * 0.27,
          Math.min(F.length * 0.42, 0.67),
          drum * 0.54,
          level,
        );
      }
    }
  }
  const count = [8, 12, 20, 32][level];
  tower(mesh, 'stone', center, radius * 1.02, count, top - 0.18, top + 0.04, trim, { top: false });
  spire(out, 'roof', center, radius * 1.06, count, top + 0.034, cone, cover[tone], { rotation });
  if (level >= 2)
    for (let i = 0; i < count; i++) {
      const a = rotation + (i * 2 * Math.PI) / count;
      const A = shift(center, [Math.cos(a - 0.012), Math.sin(a - 0.012)], radius * 1.069);
      const B = shift(center, [Math.cos(a + 0.012), Math.sin(a + 0.012)], radius * 1.069);
      const capRadius = radius * 1.069 * 0.024;
      const C = shift(center, [Math.cos(a - 0.012), Math.sin(a - 0.012)], capRadius);
      const D = shift(center, [Math.cos(a + 0.012), Math.sin(a + 0.012)], capRadius);
      quad4(
        out,
        'roof',
        [B[0], top + 0.085, B[1]],
        [A[0], top + 0.085, A[1]],
        [C[0], top + cone * 0.976, C[1]],
        [D[0], top + cone * 0.976, D[1]],
        edge,
      );
    }
  const F = wallFace([center[0] - 0.6, center[1]], [center[0] + 0.6, center[1]]);
  const h = top + cone;
  fbox(out, 'stone', F, 0.55, 0.65, h - 0.13, h + 0.68, -0.045, 0.045, edge);
  fbox(out, 'stone', F, 0.36, 0.84, h + 0.36, h + 0.43, -0.042, 0.042, edge);
}

export function drawArmenianMonastery(out, site, level) {
  const mesh = withFootprintCaps(out);
  for (const row of site.parts) {
    structure(out, mesh, row, level);
    if (row.role === 'belfry') {
      const { center, radius, grade, eave, rise } = row;
      tower(
        mesh,
        'masonry',
        center,
        radius * 1.24,
        level === 0 ? 4 : 8,
        grade + eave - 0.03,
        grade + eave + rise - 0.17,
        masonry[row.tone],
        { rotation: Math.PI / 4 },
      );
      crown(out, mesh, row, level, true);
    } else {
      roof(out, mesh, row, level);
      if (row.role === 'church' || (row.radius && row.role === 'chapel'))
        crown(out, mesh, { body: row.eave + row.rise * 0.63, ...row }, level, false);
    }
  }
}
