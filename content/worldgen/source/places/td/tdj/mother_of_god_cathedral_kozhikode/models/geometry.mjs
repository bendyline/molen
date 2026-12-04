import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: {
    slot: 'window',
    localRef: 'palette:#524d43',
    name: 'Dark cathedral glazing and doors',
    roughness: 0.69,
  },
};
const base = rgb('aa9f8b'),
  pale = rgb('e0d8c7'),
  rose = rgb('d2c5b5'),
  roseDark = rgb('bcae9e'),
  roof = rgb('a56f57'),
  gray = rgb('787565'),
  dark = rgb('5b5246'),
  lightGlass = rgb('76716b');
function B(out, part, x, z, y, w, d, h, color) {
  const center = x + site.axisCenterX;
  box(out, part, [center - w / 2, y, z - d / 2], [center + w / 2, y + h, z + d / 2], color);
}
function arches(out, x, z, bottom, half, straight, detail) {
  B(out, 'glass', x, z, bottom, half * 2, 0.14, straight, dark);
  if (!detail) {
    B(out, 'trim', x, z + 0.06, bottom + straight, half * 2.14, 0.17, 0.13, pale);
    return;
  }

  const top = bottom + straight;
  const n = 8;
  const rim = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [x + half * Math.cos(a), top + half * Math.sin(a), z + 0.09];
  });
  for (let i = 0; i < n; i++) {
    const y = Math.min(rim[i][1], rim[i + 1][1]);
    if (y > top + 0.04)
      B(
        out,
        'glass',
        (rim[i][0] + rim[i + 1][0]) / 2,
        z,
        top,
        Math.abs(rim[i][0] - rim[i + 1][0]) + 0.018,
        0.14,
        y - top,
        lightGlass,
      );
  }
  beamPath(out, 'trim', rim.map(([x, y, z]) => [x + site.axisCenterX, y, z]), 0.17, 0.15, pale);
  for (const dx of [-half, half])
    beam(out, 'trim', [x + dx + site.axisCenterX, bottom, z + 0.09], [x + dx + site.axisCenterX, top, z + 0.09], 0.16, 0.16, pale);
  if (detail) B(out, 'metal', x, z + 0.12, bottom, 0.07, 0.07, straight + half * 0.65, gray);
}
function tower(out, x, detail) {
  const z = 12.5;
  B(out, 'wall', x, z, 0.56, 5.4, 6.2, 21.58, rose);
  for (const dx of [-2.54, 2.54]) B(out, 'trim', x + dx, z + 3.15, 0.58, 0.32, 0.37, 21.53, pale);
  for (const y of [1.48, 8.8, 15.96, 21.56]) B(out, 'trim', x, z, y, 5.69, 6.49, 0.42, pale);
  const top = (y, w, d) => chamferedRectangle(x + site.axisCenterX, y, z, w, d, 0.29);
  loft(
    out,
    'wall',
    [top(22.02, 5.38, 6.3), top(24.05, 4.83, 5.64), top(24.78, 4.46, 5.04)],
    roseDark,
  );
  loft(out, 'roof', [top(24.7, 4.81, 5.37), top(26.81, 1.59, 1.8), top(27.65, 0.42, 0.53)], roof);
  for (const y of [3.2, 11.03, 17.32]) arches(out, x, z + 3.11, y, 0.9, 2.04, detail);
  B(out, 'metal', x, z, 27.55, 0.25, 0.23, 2.35, gray);
  B(out, 'metal', x, z, 28.7, 1.63, 0.23, 0.27, gray);
}
function foundation(out, detail) {
  const floor = .55;
  const edge = detail===0 ? site.coarseSamples.map(i=>site.foundation[i]) : site.foundation;
  for (let i=0;i<edge.length;i++) {
    const a=edge[i], b=edge[(i+1)%edge.length];
    const face=[a,[a[0],floor,a[2]],[b[0],floor,b[2]],b];
    quad(out,'base',face,normalFor(face[0],face[1],face[2]),base);
  }
  const triangles=earcut(site.outline.flat());
  for (let i=0;i<triangles.length;i+=3) {
    const vertices=triangles.slice(i,i+3).map(index=>[site.outline[index][0],floor,site.outline[index][1]]);
    out.addTriangle('base','palette:#ffffff',vertices,[0,1,0],[[0,0],[1,0],[0,1]],base);
  }
}

function rearWings(out) {
  for (const [left,right] of [[-14.39,-6.84],[11.43,17.80]]) {
    const center=(left+right)/2;
    B(out,'wall',center-site.axisCenterX,-12.63,.55,right-left,12.34,6.23,rose);
    const ridge=(height,width,depth)=>chamferedRectangle(center,height,-12.63,width,depth,.13);
    loft(out,'roof',[ridge(6.74,right-left+.18,12.60),ridge(8.52,.32,10.82)],roof);
  }
}

function nave(out, detail) {
  B(out, 'wall', 0, -2.33, 0.55, 18.4, 32.31, 13.57, rose);
  const roofRing = (y, w, d) => chamferedRectangle(site.axisCenterX, y, -2.28, w, d, 0.19);
  loft(out, 'roof', [roofRing(13.92, 19.53, 33.14), roofRing(20.25, 1.2, 28.7)], roof);
  const pierStations = detail ? [-15.2, -10.3, -5.4, -.5, 4.4, 9.3] : [-12, -.5, 9.3];
  for (const x of [-9.18, 9.18]) {
    if (detail) B(out, 'trim', x, -2.33, 13.57, 0.32, 32.3, 0.42, pale);
    for (const z of pierStations) {
      B(out, 'trim', x, z, 0.76, 0.52, 0.35, 12.74, pale);
      if (detail) B(out, 'glass', x, z + 2.21, 6.43, 0.15, 1.84, 4.9, lightGlass);
    }
  }
  B(out, 'wall', 0, 13.61, 0.55, 14.95, 5.15, 17.54, roseDark);
  const gable = (y, w) => chamferedRectangle(site.axisCenterX, y, 13.74, w, 5.2, 0.16);
  loft(out, 'wall', [gable(17.91, 14.95), gable(22.2, 0.62)], rose);
  arches(out, 0, 16.26, 11.4, 2.1, 3.27, detail);
  if (detail) {
    for (const x of [-4.38, 4.38]) {
      arches(out, x, 16.23, 11.52, 1.1, 3.08, detail > 1);
      arches(out, x, 16.25, 0.59, 1.45, 4.25, detail > 1);
    }
  }
  B(out, 'trim', 0, 17.92, 8.14, 14.4, 4.48, 0.48, pale);
  for (const x of [-6.21, -2.07, 2.07, 6.21]) {
    B(out, 'trim', x, 19.64, 0.55, 0.55, 0.52, 7.59, pale);
    B(out, 'base', x, 19.64, 0.53, 0.77, 0.74, 0.39, base);
    if (detail) B(out, 'trim', x, 19.64, 7.87, 0.79, 0.76, 0.32, pale);
  }
  arches(out, 0, 16.3, 0.59, 1.79, 5.41, detail);
  for (let i = 0; i < 3; i++)
    B(out, 'base', 0, 20.26 + i * .47, -.27, 13.86, .50, .82 - i * .225, base);
}
function build(out, detail) {
  foundation(out, detail);
  rearWings(out);
  nave(out, detail);
  tower(out, -7.39, detail);
  tower(out, 7.39, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
