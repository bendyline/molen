import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 1 },
  shade: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const C = {
  stone: rgb('b8a587'),
  trim: rgb('c4b195'),
  shadow: rgb('635947'),
  platform: rgb('b2ad9b'),
  basin: rgb('a79d8a'),
  joint: rgb('998a75'),
};
const tones = ['c2ae92', 'b6a185', 'baab93', 'b19b7e', 'b9a88a'].map(rgb);
const y = (h) => site.grade + h;
const midpoint = (r) => r.reduce((a, p) => a.map((n, i) => n + p[i] / r.length), [0, 0]);
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const cap = (mesh, slot, r, holes, h, color) => {
  if (
    !mesh.addCap(
      slot,
      'palette:#ffffff',
      r,
      holes,
      () => y(h),
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Debod stone or terrace cap could not be triangulated');
};

function courseEdge(out, ring, base, top, slot, color) {
  for (const W of courtyardWalls(ring))
    fbox(out, slot, W, 0.01, W.length - 0.011, y(base), y(top), -0.024, 0.076, color);
}

function gate(out, mesh, g, d) {
  for (const element of g.elements) {
    const r = outwardRing(element.outline),
      center = midpoint(r);
    const tapered = (p, h) =>
      p.map(
        (x, i) =>
          center[i] + (x - center[i]) * (element.low > 0 ? 1.1 : 1 - (0.057 * h) / element.top),
      );
    const layers =
      d && element.low === 0
        ? [0, 0.61, 1.17, 1.71, 2.24, 2.81, 3.36, 3.93, 4.4, 4.78, element.top]
        : [element.low, element.top];
    for (let j = 1; j < layers.length; j++) {
      const a = layers[j - 1],
        b = layers[j];
      for (let i = 0; i < r.length; i++) {
        const p = r[i],
          q = r[(i + 1) % r.length],
          pos = (r, h) => {
            const [x, z] = tapered(r, h);
            return [x, y(h), z];
          };
        quad4(
          out,
          'sandstone',
          pos(p, a),
          pos(q, a),
          pos(q, b),
          pos(p, b),
          d ? tones[(i + 2 * j) % tones.length] : C.stone,
        );
      }
    }
    cap(
      mesh,
      'stone',
      r.map((p) => tapered(p, element.top)),
      [],
      element.top,
      C.trim,
    );
    if (element.low > 0) {
      const under = r.map((p) => tapered(p, element.low)).reverse(),
        [a, b, c, d] = under.map(([x, z]) => [x, y(element.low), z]);
      quad4(out, 'sandstone', a, b, c, d, C.stone);
    }
    if (d > 1) {
      const ledge = r.map((p) => p.map((v, i) => center[i] + (v - center[i]) * 1.036));
      extrude(mesh, 'stone', ledge, y(element.top - 0.213), y(element.top + 0.032), C.trim);
    }
  }
}

function temple(out, mesh, d) {
  const roof = 8.0,
    s = site.temple,
    frontNodes = new Set(site.outline.slice(6, 9).map((p) => p.join(',')));
  const outer = outwardRing(s),
    front = wallFace(site.outline[6], site.outline[8]);
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i],
      b = outer[(i + 1) % outer.length];
    if (frontNodes.has(a.join(',')) && frontNodes.has(b.join(','))) continue;
    const W = wallFace(a, b);
    const y0 = site.foundation,
      h = y(roof);
    quad4(out, 'sandstone', W.P(0, y0), W.P(W.length, y0), W.P(W.length, h), W.P(0, h), C.stone);
    if (d)
      for (const level of [0.62, 1.78, 2.93, 4.17, 5.46, 6.63, 7.45]) {
        fbox(
          out,
          'sandstone',
          W,
          0.02,
          W.length - 0.03,
          y(level),
          y(level + 0.041),
          0.006,
          0.022,
          C.joint,
        );
      }
  }
  cap(mesh, 'stone', outer, site.holes, roof, C.trim);
  cap(mesh, 'paving', outer, [], 0.44, C.platform);
  for (const h of site.holes) {
    // The two mapped light slots stay open above their recessed stone bottoms.
    const ring = outwardRing(h).reverse();
    for (let i = 0; i < ring.length; i++) {
      const W = wallFace(ring[i], ring[(i + 1) % ring.length]);
      quad4(
        out,
        'sandstone',
        W.P(0, y(4.13)),
        W.P(W.length, y(4.13)),
        W.P(W.length, y(roof)),
        W.P(0, y(roof)),
        C.stone,
      );
    }
    cap(mesh, 'stone', h, [], 4.12, C.shadow);
  }
  extrude(mesh, 'sandstone', site.annex, site.foundation, y(5.17), tones[1], {
    topSlot: 'stone',
    topColor: C.trim,
  });
  const m = front.length * 0.5;
  fbox(out, 'sandstone', front, 0, front.length, y(6.64), y(8.025), -1.96, 0.035, C.stone);
  for (const [b, t, k] of [
    [6.69, 6.89, 0.14],
    [7.53, 7.74, 0.27],
    [7.8, 8.04, 0.34],
  ])
    fbox(out, 'stone', front, -0.11, front.length + 0.11, y(b), y(t), -0.43, k, C.trim);
  const bays = [0.045, 0.24, 0.42, 0.58, 0.76, 0.955].map((x) => front.length * x);
  for (let j = 1; j < bays.length - 1; j++) {
    const u = bays[j],
      [x, , z] = front.P(u, 0, -0.21);
    lathe(
      out,
      'stone',
      [x, z],
      [
        [y(0.41), 0.4, 0.4],
        [y(0.82), 0.39, 0.39],
        [y(1.11), 0.31, 0.31],
        [y(5.84), 0.253, 0.253],
        [y(5.99), 0.34, 0.34],
        [y(6.21), 0.45, 0.45],
        [y(6.51), 0.63, 0.63],
        [y(6.71), 0.56, 0.56],
      ],
      d > 1 ? 16 : d ? 10 : 7,
      C.trim,
      { capBottom: true },
    );
    if (d === 3) {
      for (let petal = 0; petal < 12; petal++) {
        const a = (petal * Math.PI) / 6;
        const point = (h, r, dw) => [x + r * Math.cos(a + dw), y(h), z + r * Math.sin(a + dw)];
        quad4(
          out,
          'stone',
          point(6.2, 0.461, -0.058),
          point(6.47, 0.631, -0.108),
          point(6.47, 0.631, 0.108),
          point(6.2, 0.461, 0.058),
          C.stone,
        );
      }
    }
  }
  for (const [a, b] of [
    [0, bays[0] + 0.23],
    [bays.at(-1) - 0.23, front.length],
  ])
    fbox(out, 'sandstone', front, a, b, site.foundation, y(8), -0.68, 0, C.stone);
  for (let j = 0; j < bays.length - 1; j++) {
    if (j === 2) continue;
    fbox(
      out,
      'sandstone',
      front,
      bays[j] + 0.09,
      bays[j + 1] - 0.09,
      y(0.36),
      y(2.31),
      -0.49,
      0.01,
      tones[j % tones.length],
    );
  }
  const rear = facade([front.P(0, 0, -2.31)[0], front.P(0, 0, -2.31)[2]], front.along);
  fbox(out, 'sandstone', rear, 0, front.length, y(0.43), y(8), -0.47, 0, C.stone);
  if (d)
    opening(out, rear, m, y(0.48), 1.49, 3.83, {
      head: 'flat',
      glassSlot: 'shade',
      glass: C.shadow,
      frameSlot: 'stone',
      frame: C.trim,
      frameWidth: d > 1 ? 0.184 : 0,
      sill: false,
    });
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'paving',
      front,
      m - 1.26 - i * 0.15,
      m + 1.26 + i * 0.15,
      y(0),
      y(0.44 - i * 0.12),
      i * 0.23,
      (i + 1) * 0.23,
      C.platform,
    );
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'paving', site.platform, site.foundation, y(0), C.platform);
  extrude(mesh, 'gravel', site.basin, site.foundation, y(-0.43), C.basin);
  if (d) courseEdge(out, site.basin, -0.14, 0.029, 'paving', C.platform);
  temple(out, mesh, d);
  for (const g of site.gates) gate(out, mesh, g, d);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
