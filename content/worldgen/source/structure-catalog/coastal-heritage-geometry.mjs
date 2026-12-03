import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  wash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  cladding: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.88 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.89 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  slate: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
};

const colors = {
  stone: rgb('b49e7d'),
  brick: rgb('9c6050'),
  wash: rgb('d5c7ad'),
  cladding: rgb('d4d1c4'),
  timber: rgb('494c41'),
  tile: rgb('a97860'),
  slate: rgb('686968'),
};
const dark = rgb('42433b');
const trim = rgb('c6b299');
const timber = rgb('8e765e');
const point = ([x, z], y) => [x, y, z];
const edges = (ring) => outwardRing(ring).map((p, i, q) => wallFace(p, q[(i + 1) % q.length]));

function inclinedSink(target, { at, axis, angle }) {
  const [ax, az] = axis;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const rotate = ([x, y, z]) => {
    const a = x * ax + z * az;
    const b = x * -az + z * ax;
    const v = b * c + y * s;
    return [a * ax - v * az, y * c - b * s, a * az + v * ax];
  };
  return Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, normal, uv, color) =>
        target[method](
          slot,
          ref,
          points.map((p) => rotate(p.map((v, i) => v - at[i])).map((v, i) => v + at[i])),
          rotate(normal),
          uv,
          color,
        ),
    ]),
  );
}

function shutters(out, f, x, base, width, height, detail, trimSlot, head) {
  opening(out, f, x, base, width, height, {
    head,
    glassSlot: 'timber',
    glass: dark,
    frameSlot: trimSlot,
    frame: trim,
    frameWidth: detail > 1 ? 0.095 : 0.04,
    sill: detail > 1,
  });
}

function roof(out, b, detail) {
  const { panels, eaves, roofSlot } = b;
  for (const q of panels) {
    const r = outwardRing(q.ring);
    const yAt = ([x, z]) => q.plane[0] + x * q.plane[1] + z * q.plane[2];
    if (!out.addCap(roofSlot, '', r, [], yAt, [0, 1, 0], (p) => p, colors[roofSlot]))
      throw Error('Coastal roof triangulation failed');
    for (const f of edges(r)) {
      if (f.length < 0.09) continue;
      const A = f.origin;
      const [x, , z] = f.P(f.length, 0);
      const B = [x, z];
      const a = yAt(A);
      const c = yAt(B);
      if (q.fillEdges) {
        const outside = (p) =>
          b.ring.some((k, i) => {
            const d = b.ring[(i + 1) % b.ring.length];
            const v = [d[0] - k[0], d[1] - k[1]];
            const s = Math.hypot(...v);
            return (
              Math.abs(((p[0] - k[0]) * v[1] - (p[1] - k[1]) * v[0]) / s) < 0.012 &&
              Math.hypot(p[0] - k[0], p[1] - k[1]) <= s + 0.017
            );
          });
        if (!outside(A) || !outside(B) || !outside([(A[0] + B[0]) * 0.5, (A[1] + B[1]) * 0.5]))
          continue;
        if (Math.min(a, c) > eaves + 0.012)
          quad4(
            out,
            b.slot,
            point(A, eaves),
            point(B, eaves),
            point(B, c),
            point(A, a),
            colors[b.slot],
          );
        else if (a > eaves + 0.012)
          tri(out, b.slot, point(A, eaves), point(B, eaves), point(A, a), colors[b.slot]);
        else if (c > eaves + 0.012)
          tri(out, b.slot, point(A, eaves), point(B, eaves), point(B, c), colors[b.slot]);
      }
    }
  }
  if (detail && b.chimneys) {
    for (const c of b.chimneys) {
      extrude(out, b.slot, c.ring, eaves - 0.48, c.top, colors[b.slot]);
      extrude(out, 'stone', c.cap, c.top - 0.1, c.top + 0.16, trim);
    }
  }
  if (detail && b.dormers) {
    for (const d of b.dormers) {
      extrude(out, 'cladding', d.ring, d.base, d.base + 1.48, colors.cladding, { top: false });
      gableRoof(out, b.roofSlot, d.a, d.b, 1.79, d.base + 1.48, d.base + 1.98, colors[b.roofSlot], {
        overhang: 0.11,
        endSlot: 'cladding',
        endColor: colors.cladding,
      });
      const f = wallFace(d.ring[3], d.ring[2]);
      shutters(out, f, f.length * 0.5, d.base + 0.47, 0.88, 0.88, detail, 'cladding', 'flat');
    }
  }
}

function volume(out, b, detail) {
  const { ring, base, eaves, slot, floors, doorY, balcony } = b;
  extrude(out, slot, ring, base, eaves, colors[slot], {
    top: b.panels.length === 0,
    holes: b.holes,
  });
  roof(out, b, detail);
  for (const f of edges(ring)) {
    const l = f.length;
    if (l < 1.9) continue;
    const front = f.normal[0] * b.front[0] + f.normal[1] * b.front[1] > 0.79;
    if (front && balcony) {
      fbox(out, 'timber', f, 0.1, l - 0.1, doorY + 2.67, doorY + 2.89, 0.01, balcony.depth, timber);
      fbox(out, 'timber', f, 0.1, l - 0.1, eaves - 0.24, eaves - 0.1, 0.01, balcony.depth, timber);
      fbox(
        out,
        'timber',
        f,
        0.1,
        l - 0.1,
        doorY + 3.78,
        doorY + 3.86,
        balcony.depth - 0.12,
        balcony.depth,
        timber,
      );
      const count = Math.max(2, Math.round(l / (detail > 1 ? 2.35 : 4.5)));
      for (let i = 0; i <= count; i++) {
        const u = 0.18 + ((l - 0.36) * i) / count;
        fbox(
          out,
          'timber',
          f,
          u - 0.062,
          u + 0.062,
          doorY + 0.04,
          eaves - 0.11,
          balcony.depth - 0.13,
          balcony.depth,
          timber,
        );
      }
    }
    if (!detail && !front) continue;
    const bays = Math.max(1, Math.round(l / (detail > 1 ? b.spacing : b.spacing * 1.45)));
    for (let j = 0; j < bays; j++) {
      const u = (l * (j + 0.5)) / bays;
      if (front && j === Math.floor(bays / 2))
        shutters(
          out,
          f,
          u,
          doorY + 0.045,
          Math.min(l * 0.35, 1.71),
          Math.min(2.76, Math.max(1.3, eaves - doorY - 0.4)),
          detail,
          'stone',
          detail ? b.portal : 'flat',
        );
      else if (detail)
        shutters(
          out,
          f,
          u,
          doorY + 0.85,
          Math.min((l / bays) * 0.48, 1.36),
          Math.min(1.77, eaves - doorY - 1.05),
          detail,
          'stone',
          'flat',
        );
      if (floors > 1 && eaves - doorY > 4.25 && (detail || front))
        shutters(
          out,
          f,
          u,
          eaves - 2.28,
          Math.min((l / bays) * 0.49, 1.28),
          1.55,
          detail,
          'stone',
          'flat',
        );
    }
    if (detail > 1 && floors > 1)
      fbox(out, 'stone', f, 0.025, l - 0.025, doorY + 2.91, doorY + 3.04, 0.003, 0.124, trim);
  }
}

function defences(out, walls, detail) {
  for (const { a, b, width, base, top, slot, parapet } of walls) {
    const f = wallFace(a, b);
    fbox(out, slot, f, 0, f.length, base, top, -width / 2, width / 2, colors[slot]);
    if (detail)
      fbox(
        out,
        'stone',
        f,
        0,
        f.length,
        top - 0.105,
        top + 0.16,
        -width * 0.52,
        width * 0.52,
        trim,
      );
    if (parapet) {
      const count = Math.max(1, Math.round(f.length / (detail ? 3.45 : 9.8)));
      for (let i = 0; i < count; i++) {
        const u = ((i + 0.5) * f.length) / count;
        const w = (f.length / count) * 0.42;
        fbox(out, slot, f, u - w, u + w, top, top + parapet, -width * 0.2, width / 2, colors[slot]);
      }
    }
  }
}

export function buildCoastalHeritage(target, s, detail) {
  const out = withFootprintCaps(target);
  for (const b of s.ranges)
    volume(b.tilt ? withFootprintCaps(inclinedSink(target, b.tilt)) : out, b, detail);
  defences(out, s.walls, detail);
  for (const c of s.columns) {
    const sides = detail > 1 ? 12 : 8;
    tower(out, 'stone', c.at, c.r * 1.34, sides, c.base, c.base + 0.26, trim);
    tower(out, 'stone', c.at, c.r, sides, c.base + 0.25, c.top - 0.29, colors.stone);
    tower(out, 'stone', c.at, c.r * 1.16, sides, c.top - 0.29, c.top, trim);
  }
  for (const q of s.platforms)
    extrude(out, q.slot, q.ring, q.base, q.top, q.slot === 'timber' ? timber : colors[q.slot], {
      holes: q.holes,
    });
}
