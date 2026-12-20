import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.99 },
  clay: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  limestone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.97 },
  carved: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  logs: { slot: 'trim', graph: 'wood_log', roughness: 0.97 },
  shade: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const { axis, front, shape: s } = site;
const ivory = rgb('e5dbc4'),
  ochre = rgb('bb9670'),
  pale = rgb('c5ae8d'),
  timber = rgb('986641');
const dark = rgb('4b413a'),
  stone = rgb('b5a594'),
  fawn = rgb('bbab96'),
  terra = rgb('954f3d');
const tint = (c, d) => c.map((x) => Math.min(1, Math.max(0, x + d)));
const W = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => W([u, 0, v]).filter((_, i) => i !== 1);
const ring = (p) => outwardRing(p.map(X));
const faces = (p) => p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));
const reverse = (F) =>
  wallFace(
    F.P(F.length, 0, 0).filter((_, i) => i !== 1),
    F.origin,
  );
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const sub = (a, b) => a.map((n, i) => n - b[i]);
const panel = (out, slot, F, a, b, y, h, d, tone) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), tone);
const triangle = (out, slot, F, a, b, c, d, tone) =>
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), tone);
const circle = (x, z, r, n) =>
  outwardRing(
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [x + r * Math.cos(a), z + r * Math.sin(a)];
    }),
  );

function gateMouth(out, tier, F, gate) {
  const { u, width: w, sill: y } = gate,
    a = u - w / 2,
    b = u + w / 2,
    h = y + 2.73,
    depth = -0.65;
  quad4(out, 'lime', F.P(a, h, 0), F.P(b, h, 0), F.P(b, h, depth), F.P(a, h, depth), ivory);
  quad4(out, 'stucco', F.P(a, y, depth), F.P(a, y, 0), F.P(a, h, 0), F.P(a, h, depth), pale);
  quad4(out, 'stucco', F.P(b, y, 0), F.P(b, y, depth), F.P(b, h, depth), F.P(b, h, 0), pale);
  fbox(out, 'limestone', F, a - 0.015, b + 0.02, y - 0.209, y + 0.014, depth, 0.108, stone);
  if (tier > 0) {
    for (const x of [a - 0.073, b + 0.073])
      fbox(out, 'limestone', F, x - 0.078, x + 0.078, y, h + 0.135, -0.126, 0.119, ivory);
    fbox(
      out,
      'logs',
      F,
      a - 0.067,
      b + 0.06,
      h - 0.018,
      h + 0.267,
      -0.23,
      0.174,
      tint(timber, -0.063),
    );
  }
}

function shell(out, tier, outer, holes) {
  extrude(out, 'roof', outer, s.roof - 0.211, s.roof, pale, {
    holes,
    topSlot: 'roof',
    topColor: rgb('c9c2b0'),
    bottom: true,
  });
  const map = s.outer.map(X),
    grade = (p) => s.plinth[map.findIndex((q) => q[0] === p[0] && q[1] === p[1])];
  const portals = [];
  for (const [i, F] of faces(outer).entries()) {
    const facing = dot(F.normal, front);
    const gate = s.gates.find((g) => (g.side === 'north' ? facing < -0.93 : facing > 0.93));
    const color = tint(ochre, ((i % 5) - 2) * 0.016);
    const lo = -1.37,
      hi = s.height;
    const wall = (a, b, lo, hi) => panel(out, 'stucco', F, a, b, lo, hi, 0, color);
    const skirt = (a, b) => {
      const u = grade(outer[i]),
        v = grade(outer[(i + 1) % outer.length]);
      const y = u + ((v - u) * a) / F.length,
        z = u + ((v - u) * b) / F.length;
      quad4(
        out,
        'limestone',
        F.P(a, y - 0.31, 0.018),
        F.P(b, z - 0.31, 0.018),
        F.P(b, z + 0.248, 0.017),
        F.P(a, y + 0.245, 0.017),
        stone,
      );
    };
    if (gate) {
      const u = F.length * gate.fraction,
        a = u - gate.width / 2,
        b = u + gate.width / 2;
      wall(0, a, lo, hi);
      wall(b, F.length, lo, hi);
      wall(a, b, gate.sill + 2.73, hi);
      wall(a, b, lo, gate.sill);
      skirt(0, a);
      skirt(b, F.length);
      gateMouth(out, tier, F, { ...gate, u });
      portals.push({ ...gate, F, u });
    } else {
      wall(0, F.length, lo, hi);
      skirt(0, F.length);
    }
    fbox(
      out,
      'clay',
      F,
      0,
      F.length,
      s.height - 0.135,
      s.height + 0.035,
      -0.153,
      0.008,
      tint(color, 0.061),
    );
    if (tier > 0) {
      const n = Math.floor(F.length / (tier === 1 ? 1.75 : 1.14));
      for (let j = 0; j < n; j++) {
        const x = (F.length * (j + 0.61)) / n,
          y = 3.71 + (j % 3) * 0.022;
        triangle(
          out,
          'shade',
          F,
          [x - 0.076, y],
          [x + 0.076, y],
          [x, y + 0.128],
          0.005,
          tint(dark, -0.04),
        );
        if (tier > 1 && j % 3 !== 1) {
          const z = 0.49 + ((i * 11 + j * 19) % 17) * 0.089;
          panel(
            out,
            'clay',
            F,
            x + 0.083,
            Math.min(F.length - 0.04, x + 0.319),
            z,
            z + 0.081,
            0.007,
            tint(ochre, 0.023),
          );
        }
      }
    }
  }
  return portals;
}

function decoratedDoor(out, tier, F, u, floor, w) {
  const y = floor + 0.025,
    h = y + 2.26,
    a = u - w / 2,
    b = u + w / 2,
    d = -0.198;
  panel(out, 'carved', F, a, b, y, h, d, timber);
  for (const x of [a, b])
    fbox(out, 'lime', F, x - 0.092, x + 0.094, y - 0.024, h + 0.095, d, 0.051, ivory);
  fbox(out, 'lime', F, a - 0.094, b + 0.091, h, h + 0.096, d, 0.051, ivory);
  if (tier > 1) {
    for (let j = 1; j < 6; j++) {
      const x = a + (j * (b - a)) / 6;
      panel(
        out,
        'carved',
        F,
        x - 0.009,
        x + 0.008,
        y + 0.035,
        h - 0.035,
        d + 0.009,
        tint(timber, -0.061),
      );
      for (const v of [0.54, 1.11, 1.66]) {
        const z = y + v;
        triangle(
          out,
          'shade',
          F,
          [x - 0.026, z - 0.016],
          [x + 0.027, z - 0.016],
          [x, z + 0.034],
          d + 0.014,
          terra,
        );
      }
    }
    for (const v of [0.26, 1.02, 1.81])
      fbox(
        out,
        'carved',
        F,
        a + 0.016,
        b - 0.017,
        y + v,
        y + v + 0.059,
        d - 0.003,
        d + 0.036,
        tint(timber, -0.092),
      );
  }
}

function court(out, tier, inner, portals) {
  const edge = faces(inner),
    floor = s.floor,
    roof = s.roof;
  const backRim = inner.map((p, i) => {
    const a = edge.at(i - 1).normal,
      b = edge[i].normal,
      normal = a.map((x, j) => x + b[j]);
    const d = 2.01 / dot(normal, b);
    return p.map((x, j) => x + normal[j] * d);
  });
  extrude(out, 'limestone', backRim, floor - 0.224, floor, stone, {
    topSlot: 'roof',
    topColor: fawn,
  });
  for (const [i, F] of edge.entries()) {
    const G = reverse(F),
      rear = reverse(wallFace(backRim[i], backRim[(i + 1) % backRim.length]));
    const n = Math.max(3, Math.round(F.length / (tier === 0 ? 4.33 : 2.45)));
    for (let j = 0; j <= n; j++) {
      if (j === n && i > 0) continue;
      const u = (F.length * (j + 0.21)) / (n + 0.42),
        [x, , z] = G.P(u, floor, -0.143);
      const footing = circle(x, z, 0.168, tier === 0 ? 4 : 8);
      extrude(out, 'lime', footing, floor, roof - 0.221, ivory);
      if (tier > 0)
        fbox(out, 'lime', G, u - 0.257, u + 0.253, roof - 0.403, roof - 0.226, -0.34, 0.084, ivory);
    }
    const cuts = [];
    for (const { F: portal, u, width, sill } of portals) {
      const direction = portal.normal.map((x) => -x),
        start = portal.P(u, 0, 0).filter((_, i) => i !== 1);
      const align = dot(direction, rear.normal);
      if (align < 0.87) continue;
      const t = dot(sub(rear.origin, start), rear.normal) / align;
      if (t < 1 || t > 12) continue;
      const point = start.map((x, j) => x + t * direction[j]),
        loc = dot(sub(point, rear.origin), rear.along);
      const a = Math.max(0, loc - width * 0.79),
        b = Math.min(rear.length, loc + width * 0.79);
      if (b - a > width * 0.56) {
        cuts.push({ a, b, entry: true });
        const floorPath = [
          portal.P(u - width * 0.49, 0, -0.01),
          portal.P(u + width * 0.49, 0, -0.01),
          portal.P(u + width * 0.44, 0, -t - 0.14),
          portal.P(u - width * 0.44, 0, -t - 0.14),
        ].map((p) => p.filter((_, i) => i !== 1));
        extrude(out, 'limestone', floorPath, floor - 0.23, floor + 0.008, stone, {
          topSlot: 'lime',
          topColor: tint(ivory, -0.065),
        });
        const left = u - width * 0.49,
          right = u + width * 0.49,
          back = -t - 0.061,
          top = sill + 2.712;
        quad4(
          out,
          'stucco',
          portal.P(left, floor, -0.012),
          portal.P(left, floor, back),
          portal.P(left, top, back),
          portal.P(left, top, -0.012),
          ochre,
        );
        quad4(
          out,
          'stucco',
          portal.P(right, floor, back),
          portal.P(right, floor, -0.012),
          portal.P(right, top, -0.012),
          portal.P(right, top, back),
          tint(ochre, -0.035),
        );
        quad4(
          out,
          'logs',
          portal.P(right, top, -0.012),
          portal.P(left, top, -0.012),
          portal.P(left, top, back),
          portal.P(right, top, back),
          timber,
        );
        if (tier > 1)
          for (let d = -0.31; d > back + 0.15; d -= tier === 2 ? 0.57 : 0.36)
            fbox(
              out,
              'logs',
              portal,
              left,
              right,
              top - 0.046,
              top + 0.003,
              d - 0.063,
              d + 0.062,
              tint(timber, -0.048),
            );
      }
    }
    if (tier > 0)
      for (const q of [0.168, 0.405, 0.64, 0.872]) {
        const x = rear.length * q,
          a = x - 0.498,
          b = x + 0.498;
        if (cuts.some((c) => c.b > a - 0.26 && c.a < b + 0.26)) continue;
        cuts.push({ a, b, entry: false });
      }
    let cursor = 0;
    const wall = (a, b, y, h) =>
      panel(out, 'stucco', rear, a, b, y, h, 0, tint(ochre, 0.034 - (i % 4) * 0.013));
    for (const { a, b, entry } of cuts.toSorted((a, b) => a.a - b.a)) {
      if (a > cursor + 0.004) wall(cursor, a, floor, roof - 0.12);
      wall(a, b, floor + (entry ? 2.735 : 2.285), roof - 0.12);
      if (!entry) decoratedDoor(out, tier, rear, (a + b) / 2, floor, b - a);
      cursor = b;
    }
    if (cursor < rear.length - 0.004) wall(cursor, rear.length, floor, roof - 0.12);
    if (tier > 0) {
      fbox(
        out,
        'logs',
        G,
        0.09,
        F.length - 0.09,
        roof - 0.331,
        roof - 0.216,
        -0.212,
        -0.018,
        timber,
      );
      const space = tier === 1 ? 0.75 : tier === 2 ? 0.38 : 0.259;
      for (let a = 0.17; a < F.length - 0.14; a += space) {
        fbox(
          out,
          'logs',
          G,
          a - 0.037,
          a + 0.037,
          roof - 0.301,
          roof - 0.195,
          -2.02,
          -0.021,
          tint(timber, (((i + Math.floor(a)) % 5) - 2) * 0.017),
        );
        if (tier > 1 && Math.floor(a * 8) % 5 < 2) {
          const u = Math.min(rear.length - 0.18, a + 0.31);
          triangle(
            out,
            'shade',
            rear,
            [u - 0.071, 2.91],
            [u + 0.071, 2.91],
            [u, 3.024],
            0.008,
            dark,
          );
        }
      }
    }
  }
  const [x, z] = X(s.well),
    n = tier === 0 ? 8 : tier === 1 ? 12 : 16;
  const foot = circle(x, z, 0.572, n),
    outerRim = circle(x, z, 0.527, n),
    cavity = circle(x, z, 0.333, n);
  extrude(out, 'limestone', foot, floor - 0.02, floor + 0.176, stone, { holes: [cavity] });
  extrude(out, 'lime', outerRim, floor + 0.157, floor + 0.624, tint(ivory, -0.047), {
    holes: [cavity],
  });
  extrude(out, 'shade', cavity, floor + 0.109, floor + 0.164, dark);
  if (tier > 1) {
    extrude(out, 'limestone', circle(x, z, 0.552, n), floor + 0.558, floor + 0.65, ivory, {
      holes: [cavity],
    });
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink),
    outside = ring(s.outer),
    inner = ring(s.court);
  const portals = shell(out, tier, outside, [inner]);
  court(out, tier, inner, portals);
}
export const buildSkyline = layered(outward((out) => build(out, 0)));
export const buildDistrict = layered(outward((out) => build(out, 1)));
export const buildStreet = layered(outward((out) => build(out, 2)));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
