import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  breccia: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  oak: { slot: 'door', graph: 'wood_weatherboard', roughness: 0.93 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.83, metallic: 0.16 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const colors = {
  body: 'd6cab2',
  wall: 'e0d4b9',
  plinth: 'c3b89e',
  roof: '655e58',
  shed: '706760',
  molding: 'dfd0b6',
  coral: 'bb937a',
  coralShadow: '8d6d5d',
  shadow: '423f38',
  glazing: '363c3b',
  door: '4c3128',
  reveal: '6a5b4b',
  metal: '6d665c',
};
for (const key of Object.keys(colors)) colors[key] = rgb(colors[key]);
const body = plan.body,
  court = plan.inner.slice(0, -1);
const alignedCourt = [...court.slice(1), court[0]];
const blend = (a, b, t) => a.map((u, i) => u + (b[i] - u) * t);
const p = ([x, z], y) => [x, y, z];
const scaleRing = (ring, center, factor) => ring.map((x) => blend(center, x, factor));
const bodyRoof = 24.1;
const towerTop = 26.0;
const { local: entry, faceNormal: e } = plan.entrance;
const portal = facade(entry, [e[1], -e[0]]);
const landing = 2.58;

function roofStrip(out, outer, inner, y0, y1, tone) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    quad4(out, 'slate', p(outer[j], y0), p(outer[i], y0), p(inner[i], y1), p(inner[j], y1), tone);
  }
}
function circle(center, r, count, phase = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = phase + (2 * Math.PI * i) / count;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  });
}
function castle(out, lod) {
  const shell = withFootprintCaps(out);
  extrude(shell, 'limestone', body, -1.66, bodyRoof - 0.14, colors.body, {
    holes: [court],
    topSlot: 'slate',
    topColor: colors.roof,
  });
  const roofTop = scaleRing(body, [0, 0], 0.986);
  const nearCourt = scaleRing(alignedCourt, [0, 0], 1.05);
  if (lod === 0) {
    roofStrip(out, roofTop, nearCourt, bodyRoof - 0.08, bodyRoof + 0.48, colors.roof);
  } else {
    const ridge = roofTop.map((a, i) => blend(a, nearCourt[i], 0.5));
    roofStrip(out, roofTop, ridge, bodyRoof - 0.08, bodyRoof + 0.86, colors.roof);
    roofStrip(out, ridge, nearCourt, bodyRoof + 0.86, bodyRoof + 0.38, colors.shed);
    const parapet = scaleRing(court, [0, 0], 1.075);
    extrude(shell, 'limestone', parapet, bodyRoof - 0.26, bodyRoof + 0.92, colors.wall, {
      holes: [court],
    });
    extrude(
      shell,
      'ashlar',
      scaleRing(body, [0, 0], 0.999),
      bodyRoof - 0.38,
      bodyRoof - 0.13,
      colors.molding,
      { holes: [scaleRing(body, [0, 0], 0.98)] },
    );
  }
  for (let i = 0; i < plan.towers.length; i++) {
    const { ring, center, roofOpening } = plan.towers[i];
    const skirt = plan.terrariumGrades.towerBases[i] + 0.91;
    extrude(shell, 'ashlar', ring, Math.min(skirt - 1.6, -2.6), skirt, colors.plinth);
    const upper = scaleRing(ring, center, 0.997);
    const hatch =
      lod > 0 ? circle(center, roofOpening === 'oculus' ? 0.8 : 1.03, [0, 8, 12, 18][lod]) : null;
    extrude(
      shell,
      'limestone',
      upper,
      skirt - 0.05,
      lod === 0 ? towerTop : towerTop - 0.31,
      colors.wall,
      { topSlot: 'slate', topColor: colors.roof },
    );
    if (lod === 0) continue;
    extrude(shell, 'slate', upper, towerTop - 0.32, towerTop, colors.roof, { holes: [hatch] });
    const inset = scaleRing(hatch, center, 0.79);
    extrude(shell, 'ashlar', hatch, towerTop - 0.22, towerTop + 0.2, colors.molding, {
      holes: [inset],
    });
    if (roofOpening === 'stair') {
      const H = facade(center, [1, 0]);
      fbox(
        out,
        'ashlar',
        H,
        -0.63,
        0.63,
        towerTop + 0.07,
        towerTop + 0.5,
        -0.82,
        0.02,
        colors.plinth,
      );
      fbox(out, 'slate', H, -0.67, 0.67, towerTop + 0.5, towerTop + 0.62, -0.88, 0.08, colors.shed);
    }
    const rim = outwardRing(upper);
    for (let k = 0; k < rim.length; k++) {
      const f = wallFace(rim[k], rim[(k + 1) % rim.length]);
      const dot = f.normal[0] * center[0] + f.normal[1] * center[1];
      if (dot < 21.0) continue;
      const u = f.length * (k % 2 ? 0.52 : 0.47),
        lo = 8.0 + (i % 3) * 0.62;
      fbox(out, 'recess', f, u - 0.09, u + 0.09, lo, lo + 1.28, 0.009, 0.018, colors.shadow);
      if (lod > 1) {
        fbox(out, 'recess', f, u - 0.095, u + 0.095, 17.2, 18.56, 0.009, 0.021, colors.shadow);
        fbox(out, 'ashlar', f, u - 0.22, u + 0.22, lo - 0.1, lo, 0.019, 0.14, colors.plinth);
      }
    }
  }
}
function ornamentalWindow(out, f, u, y, width, height, lod, triple = false) {
  const arches = triple ? 3 : 2;
  opening(out, f, u, y, width, height, {
    head: 'pointed',
    rise: width * 0.58,
    glassSlot: 'recess',
    frameSlot: 'breccia',
    glass: colors.glazing,
    frame: colors.molding,
    frameWidth: lod < 2 ? 0 : 0.145,
    frameDepth: 0.23,
  });
  if (lod < 2) return;
  const gap = (width - 0.19) / arches;
  for (let j = 0; j < arches; j++) {
    const x = u - width * 0.5 + 0.1 + (j + 0.5) * gap;
    opening(out, f, x, y + 0.1, gap * 0.81, height * 0.59, {
      head: 'pointed',
      rise: gap * 0.39,
      glassSlot: 'recess',
      frameSlot: 'ashlar',
      d: 0.052,
      glass: colors.shadow,
      frame: colors.wall,
      frameWidth: 0.068,
      frameDepth: 0.155,
      sill: false,
    });
  }
  for (let j = 1; j < arches; j++) {
    const x = u - width * 0.5 + 0.1 + j * gap;
    fbox(
      out,
      'breccia',
      f,
      x - 0.055,
      x + 0.055,
      y + 0.055,
      y + height * 0.6,
      0.08,
      0.23,
      colors.molding,
    );
  }
  if (lod > 2) {
    const hub = f.P(u, y + height * 0.76, 0.195);
    const rosette = Array.from({ length: 12 }, (_, j) => {
      const az = (j * Math.PI) / 6;
      return f.P(u + Math.cos(az) * 0.19, y + height * 0.76 + Math.sin(az) * 0.19, 0.195);
    });
    beamPath(out, 'ashlar', rosette, 0.036, 0.032, colors.molding, true);
    for (let j = 0; j < 4; j++)
      beam(out, 'ashlar', hub, rosette[j * 3], 0.026, 0.026, colors.molding);
  }
}
function openings(out, lod) {
  if (lod === 0) return;
  for (let i = 0; i < body.length; i++) {
    const f = wallFace(body[(i + 1) % 8], body[i]);
    const u = f.length * 0.5;
    ornamentalWindow(out, f, u, 14.91, i === 6 ? 2.7 : 1.78, i === 6 ? 3.5 : 2.9, lod, i === 6);
    if (i !== 2)
      opening(out, f, u, 5.34, 1.15, 2.42, {
        head: 'pointed',
        rise: 0.56,
        glassSlot: 'recess',
        frameSlot: 'ashlar',
        frame: colors.molding,
        glass: colors.shadow,
        frameWidth: lod > 1 ? 0.12 : 0,
        frameDepth: 0.17,
        sill: false,
      });
    const c = wallFace(court[i], court[(i + 1) % 8]);
    const center = c.length * 0.5;
    opening(out, c, center, 1.05, i % 2 ? 1.94 : 1.74, 3.82, {
      head: 'pointed',
      rise: 0.79,
      glassSlot: 'oak',
      glass: colors.door,
      frameSlot: 'breccia',
      frame: colors.coral,
      frameWidth: lod > 1 ? 0.15 : 0,
      sill: false,
    });
    if (lod >= 2) {
      opening(out, c, center, 11.6, 1.52, 2.58, {
        head: 'pointed',
        rise: 0.7,
        glassSlot: 'recess',
        glass: colors.shadow,
        frameSlot: 'breccia',
        frame: colors.coral,
        frameWidth: 0.135,
      });
      fbox(out, 'ashlar', c, 0.1, c.length - 0.1, 10.72, 10.96, 0.006, 0.095, colors.plinth);
    }
  }
}
function portalStonework(out, lod) {
  const sill = landing + 0.1;
  const arch = pointedArch(1.365, 1.51, lod < 2 ? 3 : 8);
  const spring = sill + 3.75;
  const corners = [[-1.365, sill], ...arch.map(([x, y]) => [x, spring + y]), [1.365, sill]];
  opening(out, portal, 0, sill, 2.72, 5.25, {
    head: 'pointed',
    rise: 1.5,
    glassSlot: 'recess',
    frameSlot: 'breccia',
    glass: colors.reveal,
    frame: colors.coral,
    frameWidth: lod === 0 ? 0.19 : 0.28,
    frameDepth: 0.6,
    sill: false,
    d: 0.052,
  });
  fbox(out, 'oak', portal, -1.08, 1.08, sill, sill + 3.43, 0.065, 0.112, colors.door);
  for (let j = 0; j + 1 < corners.length; j++) {
    const [a, b] = corners[j],
      [x, y] = corners[j + 1];
    quad4(
      out,
      'breccia',
      portal.P(x, y, 0.59),
      portal.P(a, b, 0.59),
      portal.P(a, b, 0.052),
      portal.P(x, y, 0.052),
      colors.coralShadow,
    );
  }
  for (const unit of [-1, 1]) {
    const u = unit * 2.11;
    fbox(out, 'breccia', portal, u - 0.32, u + 0.32, sill - 0.23, 10.68, 0.07, 0.66, colors.coral);
    fbox(
      out,
      'ashlar',
      portal,
      u - 0.42,
      u + 0.42,
      sill - 0.16,
      sill + 0.28,
      0.051,
      0.76,
      colors.molding,
    );
    if (lod > 0) {
      fbox(out, 'breccia', portal, u - 0.46, u + 0.46, 10.45, 10.84, 0.05, 0.79, colors.molding);
      fbox(out, 'breccia', portal, u - 0.43, u + 0.43, 10.14, 10.38, 0.055, 0.7, colors.coral);
    }
  }
  fbox(out, 'breccia', portal, -2.72, 2.72, 10.76, 11.14, 0.07, 0.73, colors.coral);
  tri(
    out,
    'limestone',
    portal.P(-2.55, 11.15, 0.31),
    portal.P(2.55, 11.15, 0.31),
    portal.P(0, 13.47, 0.31),
    colors.molding,
  );
  const pediment = [
    [-2.64, 11.18],
    [0, 13.52],
    [2.64, 11.18],
  ];
  for (const [d, w, tone] of [
    [0.56, 0.19, 'coral'],
    [0.7, 0.1, 'molding'],
    [0.42, 0.13, 'molding'],
  ])
    beamPath(
      out,
      'breccia',
      pediment.map(([u, y]) => portal.P(u, y, d)),
      w,
      w,
      colors[tone],
    );
  if (lod > 1)
    for (let j = 1; j < 14; j++) {
      const x = -2.56 + j * 0.366;
      fbox(out, 'breccia', portal, x - 0.057, x + 0.057, 10.86, 11.05, 0.69, 0.81, colors.molding);
    }
}
function stair(out, lod) {
  const shell = withFootprintCaps(out);
  const [l, r] = plan.steps.map((o) => o.points);
  const apron = [...l.slice(0, 2), r[1], r[0]];
  extrude(shell, 'ashlar', apron, -0.85, landing, colors.plinth);
  const lintel = [
    portal.P(-1.85, 0, 0),
    portal.P(1.85, 0, 0),
    l[0].toSpliced(1, 0, 0),
    r[0].toSpliced(1, 0, 0),
  ].map(([x, , z]) => [x, z]);
  extrude(shell, 'ashlar', lintel, -0.71, landing + 0.025, colors.plinth);
  for (const way of plan.steps) {
    const [start, base] = way.points.slice(1);
    const delta = base.map((x, j) => x - start[j]),
      length = Math.hypot(...delta);
    const cross = [-delta[1] / length, delta[0] / length];
    const steps = lod === 0 ? 3 : lod === 1 ? 6 : way.count;
    const half = 0.56;
    const point = (t, side) => blend(start, base, t).map((x, j) => x + cross[j] * side * half);
    const y = (t) => landing + (way.toeHeight + 0.04 - landing) * t;
    for (let i = 0; i < steps; i++) {
      const a = i / steps,
        b = (i + 1) / steps;
      const ring = [point(a, -1), point(a, 1), point(b, 1), point(b, -1)];
      extrude(
        shell,
        'ashlar',
        ring,
        Math.min(-0.5, way.toeHeight - 0.45),
        y(a),
        i % 2 ? colors.plinth : colors.molding,
      );
    }
    if (lod < 1) continue;
    for (const side of [-1, 1]) {
      beam(
        out,
        'rail',
        p(point(0, side), y(0) + 0.98),
        p(point(1, side), y(1) + 0.98),
        0.058,
        0.052,
        colors.metal,
      );
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        beam(
          out,
          'rail',
          p(point(t, side), y(t) + 0.04),
          p(point(t, side), y(t) + 0.99),
          0.042,
          0.052,
          colors.metal,
        );
      }
    }
  }
}
function build(out, lod) {
  castle(out, lod);
  openings(out, lod);
  portalStonework(out, lod);
  stair(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
