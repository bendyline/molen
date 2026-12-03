import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { passageRoof } from './suomenlinna-passage.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.56 },
};
const C = {
  cream: rgb('dbd2b9'),
  granite: rgb('c7b99b'),
  pavilion: rgb('d2be98'),
  stone: rgb('877d71'),
  rubble: rgb('97877c'),
  trim: rgb('ddd1b8'),
  roof: rgb('56595b'),
  iron: rgb('686c6a'),
  glass: rgb('596163'),
  wood: rgb('726c5c'),
};

function roofHeight(patch, [x, z]) {
  const [mid, U, V] = patch.plane;
  return mid + U * (x - patch.ridgePoint[0]) + V * (z - patch.ridgePoint[1]);
}
function roofPatches(out, range, level) {
  for (const patch of range.patches) {
    const ring = outwardRing(patch.outline),
      height = (p) => Math.max(range.eave, roofHeight(patch, p));
    if (!out.addCap('roof', 'palette:#ffffff', ring, [], height, [0, 1, 0], (p) => p, C.roof))
      throw new Error('Suomenlinna courtyard roof does not match its mapped wall');
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        A = height(a),
        B = height(b);
      const H = range.eave,
        max = patch.plane[0];
      if (Math.abs(A - max) < 0.0001 && Math.abs(B - max) < 0.0001) continue;
      const p = [a[0], H, a[1]],
        q = [b[0], H, b[1]],
        s = [b[0], B, b[1]],
        t = [a[0], A, a[1]];
      if (A - H < 0.0001 && B - H < 0.0001) continue;
      if (A - H < 0.0001) tri(out, 'plaster', p, q, s, C[range.wall]);
      else if (B - H < 0.0001) tri(out, 'plaster', p, q, t, C[range.wall]);
      else quad4(out, 'plaster', p, q, s, t, C[range.wall]);
    }
    if (level >= 2) roofSeams(out, patch, ring, height, level);
  }
}
function roofSeams(out, patch, ring, height, level) {
  const [, a, b] = patch.plane,
    S = Math.hypot(a, b);
  const axis = [b / S, -a / S],
    cross = [a / S, b / S],
    mid = patch.ridgePoint;
  const local = ring.map(([x, z]) => [
    (x - mid[0]) * axis[0] + (z - mid[1]) * axis[1],
    (x - mid[0]) * cross[0] + (z - mid[1]) * cross[1],
  ]);
  const bounds = local.map((p) => p[0]);
  const min = Math.min(...bounds),
    max = Math.max(...bounds);
  const n = Math.max(1, Math.round((max - min) / (level === 3 ? 0.65 : 1.3)));
  const P = (u, d) => {
    const p = [mid[0] + axis[0] * u + cross[0] * d, mid[1] + axis[1] * u + cross[1] * d];
    return [p[0], height(p) + 0.013, p[1]];
  };
  for (let i = 0; i < n; i++) {
    const u = min + ((max - min) * (i + 0.39)) / n;
    const cuts = local
      .flatMap((p, j) => {
        const q = local[(j + 1) % local.length];
        return p[0] > u === q[0] > u ? [] : [p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0])];
      })
      .sort((x, y) => x - y);
    for (let j = 0; j + 1 < cuts.length; j += 2)
      if (cuts[j + 1] - cuts[j] > 0.21)
        beam(out, 'roof', P(u, cuts[j] + 0.04), P(u, cuts[j + 1] - 0.04), 0.024, 0.017, C.iron);
  }
}

function pane(out, F, u, y, w, h, level, door = false) {
  const r = w / 2,
    slot = door ? 'wood' : 'glass',
    color = door ? C.wood : C.glass;
  if (level <= 2) {
    quad4(
      out,
      slot,
      F.P(u - r, y, 0.036),
      F.P(u + r, y, 0.036),
      F.P(u + r, y + h, 0.036),
      F.P(u - r, y + h, 0.036),
      color,
    );
    if (level >= 1)
      fbox(out, 'trim', F, u - r - 0.07, u + r + 0.07, y - 0.062, y + 0.014, 0.005, 0.128, C.trim);
    if (level === 2 && !door) {
      fbox(out, 'wood', F, u - 0.032, u + 0.032, y, y + h, 0.025, 0.083, C.wood);
      fbox(out, 'wood', F, u - r, u + r, y + h * 0.61, y + h * 0.61 + 0.052, 0.027, 0.083, C.wood);
    }
    return;
  }
  opening(out, F, u, y, w, h, {
    head: door ? 'round' : y < 1 ? 'tudor' : 'flat',
    glassSlot: slot,
    glass: color,
    frameSlot: 'trim',
    frame: door ? C.stone : C.trim,
    frameWidth: 0.089,
    frameDepth: 0.091,
    mullions: door ? 0 : 1,
    transoms: door ? 0 : level === 3 ? 2 : 1,
    mullionColor: C.wood,
    d: 0.034,
    sill: !door,
  });
}
function passageShell(out, range, site, level) {
  const passage = site.passage;
  const F = facade(passage.origin, passage.axis);
  const { grade, header } = passage;
  for (const [ring, ...holes] of passage.voidWalls)
    extrude(out, 'rubble', ring, range.foundation, grade + header, C.rubble, { holes, top: false });
  extrude(out, 'plaster', range.ring, grade + header, range.eave, C[range.wall], { top: false });
  const ends = passageRoof(out, F, passage, grade, [6, 8, 12, 18][level], {
    wall: 'rubble',
    vault: 'stone',
    wallColor: C.rubble,
    vaultColor: C.stone,
  });
  const [a, b] = ends(0),
    r = passage.width / 2;
  const P = (x, d) => F.P(x, grade, d);
  quad4(out, 'stone', P(a - 1.34, -r), P(a - 1.34, r), P(b + 1.34, r), P(b + 1.34, -r), C.stone);
  return F;
}

function buildRange(out, site, range, level) {
  const G = site.grade,
    ring = outwardRing(range.ring),
    eave = range.eave;
  const lowStorey = range.wall === 'cream' ? G + 0.43 : G + 2.93;
  const hasPassage = site.passage && range.id === 1258416259;
  const tunnel = hasPassage ? passageShell(out, range, site, level) : null;
  if (!hasPassage) {
    extrude(
      out,
      range.wall === 'cream' ? 'stone' : 'rubble',
      ring,
      range.foundation,
      lowStorey,
      range.wall === 'cream' ? C.stone : C.rubble,
      { top: false },
    );
    extrude(out, 'plaster', ring, lowStorey, eave, C[range.wall], { top: false });
  }
  ribbon(out, 'trim', ring, G + 3.23, G + 3.41, C.trim, {
    offset: 0.077,
    inset: 0.016,
    minLength: 0.62,
  });
  ribbon(out, 'trim', ring, eave - 0.36, eave - 0.21, C.trim, {
    offset: 0.083,
    inset: 0.016,
    minLength: 0.62,
  });
  ribbon(out, 'trim', ring, eave - 0.17, eave + 0.025, C.trim, {
    offset: 0.125,
    inset: 0.016,
    minLength: 0.62,
  });
  const fronts = new Set(range.inner.map((p) => p.join(',')));
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const front = fronts.has(a.join(',')) && fronts.has(b.join(','));
    if (F.length <= 1.8) continue;
    const crossesPassage = (u) => {
      if (!tunnel) return false;
      const [x, , z] = F.P(u, 0);
      const dx = x - tunnel.origin[0],
        dz = z - tunnel.origin[1];
      return (
        Math.abs(dx * tunnel.normal[0] + dz * tunnel.normal[1]) < 1.66 &&
        Math.abs(dx * tunnel.along[0] + dz * tunnel.along[1]) < site.passage.clip[1] + 0.6
      );
    };
    const count = Math.max(1, Math.round(F.length / (front ? 2.85 : 4.13)));
    for (let j = 0; j < count; j++) {
      const u = (F.length * (j + 0.5)) / count,
        door = front && (i + j) % 7 === 3;
      if (!crossesPassage(u))
        pane(
          out,
          F,
          u,
          door ? G + 0.45 : G + 0.89,
          door ? 1.14 : 1.03,
          door ? 2.28 : 1.57,
          level,
          door,
        );
      pane(out, F, u, G + 3.96, 1.07, 1.63, level);
      if (range.wall === 'pavilion') pane(out, F, u, G + 6.71, 0.96, 1.39, level);
    }
    if (level >= 2 && F.length > 6.8 && !crossesPassage(0.24))
      beam(
        out,
        'iron',
        F.P(0.24, G + 0.42, 0.105),
        F.P(0.24, eave - 0.18, 0.105),
        0.063,
        0.059,
        C.iron,
      );
  }
  roofPatches(out, range, level);
  const patch = range.patches[0];
  const [, a, b] = patch.plane;
  const F = facade(patch.ridgePoint, [b, -a]);
  for (const [u, d] of range.chimneys) {
    const H = patch.plane[0] - 0.44;
    fbox(out, 'rubble', F, u - 0.32, u + 0.32, H, H + 1.31, d - 0.32, d + 0.32, C.stone);
    if (level > 0)
      fbox(out, 'stone', F, u - 0.4, u + 0.4, H + 1.16, H + 1.34, d - 0.37, d + 0.37, C.stone);
  }
}
export function buildCourtyardRange(builder, site, level) {
  const out = withFootprintCaps(builder);
  for (const range of site.ranges) buildRange(out, site, range, level);
}
