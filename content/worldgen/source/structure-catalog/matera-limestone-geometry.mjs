import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildPantalica, surfaces as cliffSurfaces } from './pantalica-limestone-geometry.mjs';

export const surfaces = {
  ...cliffSurfaces,
  lime: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.83 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
};

const stone = ['c0ab8c', 'cbb394', 'c7b293', 'b7a285', 'c6b99b'].map(rgb);
const tile = ['9e755e', 'a38068', 'a78b70', '987761'].map(rgb);
const shadow = rgb('564b3d');
const trim = rgb('bda78a');
const metal = rgb('42443a');
const point = ([x, z], y) => [x, y, z];
const edges = (ring) =>
  outwardRing(ring).map((a, i, points) => wallFace(a, points[(i + 1) % points.length]));

function roof(out, b, color) {
  if (b.roofPoint) {
    const r = outwardRing(b.ring);
    for (let i = 0; i < r.length; i++)
      tri(
        out,
        'tile',
        point(r[i], b.eaves),
        point(r[(i + 1) % r.length], b.eaves),
        point(b.roofPoint, b.eaves + b.rise),
        tile[b.color % tile.length],
      );
    return;
  }
  if (!b.panels.length) return;
  const yAt = ([x, z]) => {
    const t = x * b.normal[0] + z * b.normal[1];
    return b.eaves + b.rise * Math.max(0, 1 - Math.abs(t - b.ridge) / b.half);
  };
  for (const p of b.panels) {
    if (
      !out.addCap(
        'tile',
        '',
        outwardRing(p),
        [],
        yAt,
        [0, 1, 0],
        (c) => c,
        tile[b.color % tile.length],
      )
    )
      throw Error('Matera roof triangulation failed');
    for (const f of edges(p)) {
      const a = f.origin;
      const [x, , z] = f.P(f.length, 0, 0);
      const k = [x, z];
      const y = yAt(a);
      const h = yAt(k);
      if (Math.min(y, h) >= b.eaves + b.rise - 0.009) continue;
      if (y > b.eaves + 0.008 && h > b.eaves + 0.008)
        quad4(out, 'lime', point(a, b.eaves), point(k, b.eaves), point(k, h), point(a, y), color);
      else if (y > b.eaves + 0.008)
        tri(out, 'lime', point(a, b.eaves), point(k, b.eaves), point(a, y), color);
      else if (h > b.eaves + 0.008)
        tri(out, 'lime', point(a, b.eaves), point(k, b.eaves), point(k, h), color);
    }
  }
}

function circularOpening(out, f, u, y, r, detail) {
  const n = detail > 1 ? 24 : 12;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const b = ((i + 1) * 2 * Math.PI) / n;
    const at = (t, q, d) => f.P(u + Math.cos(t) * q, y + Math.sin(t) * q, d);
    quad4(
      out,
      'lime',
      at(a, r * 1.11, 0.09),
      at(b, r * 1.11, 0.09),
      at(b, r, 0.115),
      at(a, r, 0.115),
      trim,
    );
    tri(out, 'timber', f.P(u, y, 0.042), at(a, r, 0.043), at(b, r, 0.043), shadow);
    if (detail > 1 && i % 2 === 0)
      tri(out, 'lime', f.P(u, y, 0.082), at(a, r, 0.084), at(a + 0.08, r, 0.084), trim);
  }
}

function portal(out, f, u, y, w, h, detail, head = 'round') {
  opening(out, f, u, y, w, h, {
    head,
    glassSlot: 'timber',
    glass: shadow,
    frameSlot: 'lime',
    frame: trim,
    frameWidth: detail > 1 ? 0.17 : 0.08,
    sill: false,
  });
}

function elevation(out, b, detail) {
  const color = stone[b.color % stone.length];
  extrude(out, 'lime', b.ring, b.base, b.eaves, color, {
    top: b.panels.length === 0 && !b.roofPoint,
    holes: b.holes,
  });
  roof(out, b, color);
  for (const f of edges(b.ring)) {
    const l = f.length;
    if (l < (b.kind === 'house' ? 2.7 : 1.4)) continue;
    const front = f.normal[0] * b.front[0] + f.normal[1] * b.front[1] > 0.79;
    const y = b.doorGrade;
    if (b.kind === 'house') {
      if (detail >= 1 && front) portal(out, f, l / 2, y, Math.min(1.35, l * 0.38), 2.08, detail);
      if (detail >= 2 && b.eaves - y > 4.2) {
        const bays = Math.max(1, Math.round(l / 3.24));
        for (let j = 0; j < bays; j++)
          portal(out, f, (l * (j + 0.5)) / bays, b.eaves - 2.02, 0.68, 1.19, detail, 'flat');
      }
      continue;
    }
    if (b.kind === 'tower') {
      const tiers = Math.max(2, Math.round((b.eaves - y) / 13));
      for (let j = 0; j < tiers; j++) {
        const upper = b.eaves - (j + 0.31) * ((b.eaves - y) / (tiers + 1.2));
        const twin = j === 0 && l > 4.3;
        const w = l * (twin ? 0.23 : 0.37);
        const h = Math.min(l * 0.66, 4.36);
        for (const f0 of twin && detail ? [0.34, 0.66] : [0.5])
          portal(out, f, l * f0, upper - h, w, h, detail, detail ? 'round' : 'flat');
        if (detail)
          fbox(out, 'lime', f, 0, l, upper - h - 0.47, upper - h - 0.21, -0.07, 0.19, trim);
      }
      continue;
    }
    if (front && l > 3.7 && b.frontLength * 0.54 < l) {
      const count = b.kind === 'triple' ? 3 : 1;
      for (let j = 0; j < count; j++) {
        const u = (l * (j + 0.5)) / count;
        portal(
          out,
          f,
          u,
          y,
          Math.min(l * (count === 3 ? 0.18 : 0.36), 3.1),
          Math.min((b.eaves - y) * 0.53, 5),
          detail,
        );
      }
      if (b.rose)
        circularOpening(
          out,
          f,
          l * 0.5,
          b.eaves - Math.min(1.63, (b.eaves - y) * 0.18),
          Math.min(l * 0.16, 2.08),
          detail,
        );
      for (const u of [0.15, l - 0.46])
        fbox(out, 'lime', f, u, u + 0.29, y, b.eaves, -0.03, 0.25, trim);
    } else if (l > 3.3 && detail) {
      const spacing = b.kind === 'convent' ? (detail > 1 ? 3.2 : 5.7) : 4.35;
      const n = Math.max(1, Math.round(l / spacing));
      for (let j = 0; j < n; j++)
        portal(
          out,
          f,
          (l * (j + 0.5)) / n,
          b.eaves - 3.48,
          Math.min((l / n) * 0.51, 1.76),
          2.25,
          detail,
        );
    }
    if (detail && l > 3)
      fbox(out, 'lime', f, 0.05, l - 0.05, b.eaves - 0.32, b.eaves - 0.08, -0.02, 0.17, trim);
  }
}

function cliffDetails(out, s, detail) {
  for (const door of s.access) {
    const f = wallFace(door.a, door.b);
    const l = f.length;
    const u = l / 2;
    if (door.grille) {
      for (let i = 0; i <= (detail > 1 ? 8 : 3); i++) {
        const n = detail > 1 ? 8 : 3;
        const x = u + door.width * (i / n - 0.5);
        fbox(
          out,
          'iron',
          f,
          x - 0.025,
          x + 0.025,
          door.y + 0.05,
          door.y + door.height - 0.05,
          0.05,
          0.11,
          metal,
        );
      }
      fbox(
        out,
        'iron',
        f,
        u - door.width / 2,
        u + door.width / 2,
        door.y + 0.82,
        door.y + 0.87,
        0.04,
        0.12,
        metal,
      );
    }
    for (let i = 0; i < door.steps; i++)
      fbox(
        out,
        'lime',
        f,
        u - door.width * 0.71,
        u + door.width * 0.71,
        door.y - 0.41 - i * 0.153,
        door.y - i * 0.15 - 0.018,
        i * 0.285,
        (i + 1) * 0.3,
        trim,
      );
  }
}

export function buildMatera(target, s, detail) {
  const out = withFootprintCaps(target);
  if (s.face) {
    buildPantalica(target, s, detail);
    cliffDetails(out, s, detail);
  }
  for (const b of s.buildings) elevation(out, b, detail);
  for (const terrace of s.terraces)
    extrude(out, 'rock', terrace.ring, terrace.base, terrace.top, stone[3], { top: false });
}
