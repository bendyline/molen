/** Original exterior of the Museum of Art Pudong, built over its mapped museum perimeter. */
import { ShapeUtils, Vector2 } from 'three';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-outline.json' with { type: 'json' };

export const museumSurfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.76, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  terrace: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.57, metallic: 0.4 },
  mirror: {
    slot: 'window',
    localRef: 'palette:#fdffff',
    name: 'mirror-gallery glazing',
    roughness: 0.19,
    metallic: 0.61,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'lobby and roof glazing',
    roughness: 0.3,
    metallic: 0.25,
  },
};

const pale = rgb('e8e5db');
const white = rgb('ebe8e0');
const granite = rgb('d2cfc5');
const stoneReveal = rgb('c3c3ba');
const roofGrey = rgb('abaea9');
const recess = rgb('77878b');
const darkGlass = rgb('697b84');
const metal = rgb('a8adaa');
const upperMirror = [rgb('446573'), rgb('3c5b67'), rgb('506f76')];
const lowerMirror = [rgb('354f61'), rgb('385764'), rgb('3d5662')];
const outline = site.nativeOutline;
const indices = ShapeUtils.triangulateShape(
  outline.map(([x, z]) => new Vector2(x, z)),
  [],
);
const roofLevel = 27.6;

function planar(out, slot, plane, y, normal, color) {
  for (const ids of indices) {
    const points = ids.map((index) => [plane[index][0], y, plane[index][1]]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normal,
      points.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function edge(a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const width = Math.hypot(dx, dz);
  return { a, dx, dz, width, normal: [dz / width, 0, -dx / width] };
}

function point(e, t, y, offset) {
  return [e.a[0] + e.dx * t + e.normal[0] * offset, y, e.a[1] + e.dz * t + e.normal[2] * offset];
}

function panel(out, slot, e, lo, hi, bottom, top, color, offset = 0) {
  quad(
    out,
    slot,
    [
      point(e, lo, bottom, offset),
      point(e, lo, top, offset),
      point(e, hi, top, offset),
      point(e, hi, bottom, offset),
    ],
    e.normal,
    color,
  );
}

function recessOpening(out, e, left, right, bottom, top, glass, depth) {
  panel(out, 'stone', e, 0, left, bottom, top, pale);
  panel(out, 'stone', e, right, 1, bottom, top, white);
  if (glass) panel(out, 'glass', e, left, right, bottom, top, glass, -depth);
  const [bl, br, ir, il] = [
    point(e, left, bottom, 0),
    point(e, right, bottom, 0),
    point(e, right, bottom, -depth),
    point(e, left, bottom, -depth),
  ];
  const upper = (p) => [p[0], top, p[2]];
  quad(out, 'stone', [bl, br, ir, il], [0, 1, 0], stoneReveal);
  quad(out, 'stone', [upper(bl), upper(br), upper(ir), upper(il)], [0, -1, 0], stoneReveal);
  const side = [e.dx / e.width, 0, e.dz / e.width];
  quad(out, 'stone', [bl, il, upper(il), upper(bl)], side, stoneReveal);
  quad(
    out,
    'stone',
    [br, ir, upper(ir), upper(br)],
    side.map((v) => -v),
    stoneReveal,
  );
}

function mirrorHall(out, e, bottom, top, tints, detail) {
  const left = 0.035,
    right = 0.982,
    depth = 0.83;
  recessOpening(out, e, left, right, bottom, top, null, depth);
  const count = detail === 2 ? 18 : detail ? 9 : 1;
  for (let bay = 0; bay < count; bay++) {
    const a = left + ((right - left) * bay) / count;
    const b = left + ((right - left) * (bay + 1)) / count;
    panel(out, 'mirror', e, a, b, bottom, top, tints[bay % tints.length], -depth);
    if (bay && detail) {
      const w = 0.055 / e.width;
      panel(out, 'trim', e, a - w / 2, a + w / 2, bottom, top, metal, -depth + 0.024);
    }
  }
}

function walls(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const e = edge(outline[i], outline[(i + 1) % outline.length]);
    if (i === outline.length - 1) {
      // West elevation: two stacked mirror halls, set into a restrained pale frame.
      panel(out, 'stone', e, 0, 1, 0, 4.8, white);
      mirrorHall(out, e, 4.8, 10.8, lowerMirror, detail);
      panel(out, 'stone', e, 0, 1, 10.8, 12.65, white);
      mirrorHall(out, e, 12.65, 23.65, upperMirror, detail);
      panel(out, 'stone', e, 0, 1, 23.65, roofLevel, white);
    } else if (i === 3) {
      // The east elevation is about 500 pixels across in the open photograph.
      // Parameterize from its north corner, which is on the right of the view.
      panel(out,'stone',e,0,1,0,roofLevel,white);
      const openings=[
        [.09,.56,0,4.7],[.83,.94,.1,8.5],[.83,.94,10.4,18.6],
        [.12,.23,6.9,8.6],[.32,.43,13,17.8],[.24,.38,19.6,21.6],
        [.49,.54,6.6,11.5],[.45,.52,20.1,25],[.69,.7,6.9,27.3],
      ];
      for(const [left,right,bottom,top] of openings){
        panel(out,'glass',e,left,right,bottom,top,bottom<1?darkGlass:recess,.05);
        if(detail){
         const bays=Math.round((right-left)*e.width/2.5);
         for(let j=1;j<bays;j++){const at=left+j*(right-left)/bays;panel(out,'trim',e,at-.001,at+.001,bottom,top,metal,.09)}
        }
      }
    } else if (i === 12) {
      panel(out, 'stone', e, 0, 1, 0, 4.8, pale);
      recessOpening(out, e, 0.11, 0.88, 4.8, 8.2, darkGlass, 0.76);
      panel(out, 'stone', e, 0, 1, 8.2, roofLevel, white);
    } else if (i === 0 || i === 4 || i === 9) {
      // Plaza-side entrance and framed views sit behind deep stone returns.
      const [b, t] = i === 0 ? [0, 9.3] : i === 4 ? [0, 5.4] : [8, 14.1];
      if (b > 0) panel(out, 'stone', e, 0, 1, 0, b, pale);
      recessOpening(out, e, 0.09, i === 4 ? 0.74 : 0.83, b, t, i === 0 ? recess : darkGlass, 0.95);
      panel(out, 'stone', e, 0, 1, t, roofLevel, white);
      if (detail) {
        const count = detail === 2 ? 9 : 4;
        for (let j = 1; j < count; j++) {
          const abscissa = 0.102 + (j * (i === 4 ? 0.622 : 0.71)) / count;
          panel(out, 'trim', e, abscissa - 0.001, abscissa + 0.001, b, t, metal, -0.91);
        }
      }
    } else {
      panel(out, 'stone', e, 0, 1, 0, roofLevel, i % 3 ? pale : white);
    }
    panel(out, 'foundation', e, 0, 1, -1.15, 0.39, granite, 0.013);
  }
}

function rooftop(out) {
  planar(out, 'terrace', outline, roofLevel, [0, 1, 0], granite);
  planar(out, 'foundation', outline, -1.15, [0, -1, 0], granite);
  // The tall square shaft at the northeast corner is attached to the museum.
  // The separate riverside signal tower is outside the building way.
  const east=edge(outline[3],outline[4]),side=12;
  const corners=[point(east,.01,roofLevel,0),point(east,.01+side/east.width,roofLevel,0),point(east,.01+side/east.width,roofLevel,-side),point(east,.01,roofLevel,-side)];
  for(let i=0;i<4;i++){
    const strip=([x,,z])=>[x,z];
    panel(out,'stone',edge(strip(corners[i]),strip(corners[(i+1)%4])),0,1,roofLevel,46,white);
  }
  quad(out,'roof',corners.map(([x,,z])=>[x,46,z]),[0,1,0],roofGrey);
  // Low glazed rooftop rooms and a light-baffled roof volume estimated as centered boxes.
  box(out, 'roof', [-20, roofLevel, -13], [-2, 29.45, 14], roofGrey);
  box(out, 'stone', [-1, roofLevel, -15], [20, 28.65, 1.8], pale);
  box(out, 'glass', [4, roofLevel, 11.5], [23, 29.45, 23.2], recess);
  box(out, 'roof', [3.7, 29.42, 11.15], [23.3, 29.8, 23.56], roofGrey);
  for (let j = 0; j < 4; j++) {
    const z = -9 + 3.2 * j;
    box(out, 'glass', [-18, 29.45, z], [-7, 29.95, z + 0.9], darkGlass);
    box(out, 'trim', [-18, 29.95, z + 0.76], [-7, 30, z + 0.95], metal);
  }
  const parapet = outline.map(([x, z]) => [x * 0.988, z * 0.988]);
  for (let i = 0; i < outline.length; i++) {
    const next = (i + 1) % outline.length;
    const outer = edge(outline[i], outline[next]);
    const inner = edge(parapet[next], parapet[i]);
    panel(out, 'stone', outer, 0, 1, roofLevel, 28.38, white);
    panel(out, 'stone', inner, 0, 1, roofLevel, 28.38, white);
    quad(
      out,
      'stone',
      [
        point(outer, 0, 28.38, 0),
        point(outer, 1, 28.38, 0),
        point(inner, 0, 28.38, 0),
        point(inner, 1, 28.38, 0),
      ],
      [0, 1, 0],
      white,
    );
  }
}

function riverBridge(out, detail) {
  // From the center of the mapped notch, point toward the waterfront path
  // between the two nearest cycleway nodes. Round to a 3:4 direction.
  const dx = 0.6;
  const dz = Math.sqrt(1 - dx * dx);
  const length = 53;
  const halfWidth = 3.5;
  const point = (along, cross, y) => [
    28.5 + along * dx - cross * dz,
    y,
    35.7 + along * dz + cross * dx,
  ];
  const yStart = 4.8;
  const yEnd = 2.9;
  function span(slot, start, end, left, right, topStart, topEnd, bottomStart, bottomEnd, color) {
    const a = point(start, left, topStart);
    const b = point(end, left, topEnd);
    const c = point(end, right, topEnd);
    const d = point(start, right, topStart);
    const e = point(start, left, bottomStart);
    const f = point(end, left, bottomEnd);
    const g = point(end, right, bottomEnd);
    const h = point(start, right, bottomStart);
    for (const p of [
      [d, c, b, a],
      [e, f, g, h],
      [a, b, f, e],
      [b, c, g, f],
      [c, d, h, g],
      [d, a, e, h],
    ]) {
      quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
    }
  }
  span('stone', 0, length, -halfWidth, halfWidth, yStart, yEnd, yStart - 0.55, yEnd - 0.55, white);
  for (const edge of [-halfWidth, halfWidth - 0.24]) {
    span(
      'stone',
      0.8,
      length,
      edge,
      edge + 0.24,
      yStart + 1.02,
      yEnd + 0.99,
      yStart - 0.03,
      yEnd - 0.03,
      pale,
    );
  }
  for (const along of [18, 37]) {
    const [x, , z] = point(along, 0, 0);
    const top = yStart + ((yEnd - yStart) * along) / length - 0.45;
    box(out, 'foundation', [x - 0.85, -2, z - 0.85], [x + 0.85, top, z + 0.85], granite);
  }
  const steps = detail === 2 ? 30 : detail ? 10 : 4;
  for (let i = 0; i < steps; i++) {
    const start = length + (11.2 * i) / steps;
    const end = length + (11.2 * (i + 1)) / steps;
    const y = yEnd - ((yEnd + 2.4) * i) / steps;
    span('foundation', start, end, -halfWidth, halfWidth, y, y, -2.95, -2.95, granite);
  }
}

export function buildMuseum(out, detail = 2) {
  walls(out, detail);
  rooftop(out);
  riverBridge(out, detail);
}
export const buildSkyline = (out) => buildMuseum(out, 0);
export const buildDistrict = (out) => buildMuseum(out, 1);
