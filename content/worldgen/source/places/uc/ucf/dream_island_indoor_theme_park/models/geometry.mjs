/** The mapped Dream Island hall, seven promenade skylights and west castle entrance. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  hall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
  glaze: {
    slot: 'window',
    localRef: 'palette:#85a8ba',
    name: 'blue promenade skylight glass',
    roughness: 0.25,
    metallic: 0.16,
  },
  tiles: { slot: 'roof', graph: 'metal_painted', roughness: 0.77, metallic: 0.11 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.13 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'vestibule and colored entrance glass',
    roughness: 0.37,
    metallic: 0.15,
  },
};

const paving = rgb('a39c8e');
const stone = rgb('d5bb96');
const lightStone = rgb('e7d4b5');
const pale = rgb('c5bba9');
const hallRoof = rgb('a7aba6');
const red = rgb('a84331');
const darkerRed = rgb('8d3e31');
const deepGlass = rgb('3a505a');
const steel = rgb('b2bcb7');
const skyGlass = rgb('507987');
const amber = [rgb('b89655'), rgb('74684b'), rgb('596c58'), rgb('52697b')];
const uv = [[0, 0], [1, 0], [0, 1]];
const roofHeight = 23.8;
const facade = 299.85;
const bottom = -5.5;

// Closed plan from the mapped 18 point main hall way, relative to the west entrance axis.
const hallOutline = [
  [-111.70, 299.90],
  [-209.05, 49.92],
  [-236.08, 60.10],
  [-262.25, 54.39],
  [-266.30, 42.57],
  [-275.34, 47.58],
  [-297.96, -5.06],
  [-306.46, -78.13],
  [-313.84, -152.51],
  [-306.13, -242.27],
  [-306.17, -267.38],
  [-237.82, -269.46],
  [-149.66, -238.83],
  [13.97, -182.36],
  [38.34, -76.40],
  [-34.22, -48.16],
  [111.64, 299.90],
];
// The seven blue modules (published count) by rule: stations evenly spaced along the mapped
// hall's principal axis from its rear to the back of the castle range (z 284), each centred on
// the local cross-section. Along-axis semi-axis 0.45 x station spacing; across-axis semi-axis
// from the published areas (8,000 m2 central dome at the widest section, the rest sharing the
// remaining 20,000 m2), capped at 0.35 x section width and shrunk to stay inside the outline;
// rise 0.3 x the smaller semi-axis.
const skylights = [
  [-260.29, -238.62, 31.5, 20.17, 1.142, 6.1],
  [-199.34, -167.01, 40.71, 26.06, 1.142, 7.8],
  [-141.15, -94.14, 40.71, 62.55, 1.142, 12.2],
  [-142.77, 6.07, 40.71, 26.06, 1.142, 7.8],
  [-89.13, 81.01, 40.71, 26.06, 1.142, 7.8],
  [-55.2, 164.97, 40.71, 26.06, 1.142, 7.8],
  [-21.27, 248.92, 34.9, 22.35, 1.142, 6.7],
];

function tri(out, slot, vertices, color) {
  out.addTriangle(slot, '', vertices, normalFor(...vertices), uv, color);
}

function face(out, slot, vertices, color) {
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
}

function roofCap(out, outline, height) {
  const indices = triangulate(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map(j => [outline[j][0], height, outline[j][1]]);
    tri(out, 'roof', normalFor(...p)[1] >= 0 ? p : p.reverse(), hallRoof);
  }
}

function enclosure(out, tier) {
  extrude(out, 'base', hallOutline, bottom, 0.9, paving, { top: false });
  extrude(out, 'hall', hallOutline, 0.9, roofHeight, pale, { top: false });
  roofCap(out, hallOutline, roofHeight);
  if (tier === 'skyline') return;
  const stride = tier === 'master' ? 27 : 55;
  for (let i = 1; i < hallOutline.length - 1; i++) {
    const [x, z] = hallOutline[i];
    const [a, b] = hallOutline[i + 1];
    const length = Math.hypot(a - x, b - z);
    if (length < 45) continue;
    const ux = (a - x) / length;
    const uz = (b - z) / length;
    for (let u = 8; u + 4.0 < length; u += stride) {
      const p = (s, y) => [x + ux * s - uz * 0.08, y, z + uz * s + ux * 0.08];
      face(out, 'glass', [p(u, 7.5), p(u + 4, 7.5), p(u + 4, 15), p(u, 15)], deepGlass);
    }
  }
}

function skylight(out, [cx, cz, rx, rz, angle, rise], tier) {
  const sides = { master: 36, district: 16, skyline: 8 }[tier];
  const bands = { master: 8, district: 4, skyline: 2 }[tier];
  const stations = [];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i <= bands; i++) {
    const f = (i / bands) * 1.49;
    const ring = radialRing(roofHeight + rise * Math.sin(f), rx * Math.cos(f), rz * Math.cos(f), sides);
    stations.push(ring.map(([x, y, z]) => [cx + cos * x - sin * z, y, cz + sin * x + cos * z]));
  }
  loft(out, 'glaze', stations, skyGlass, { cap: false });
  const top = stations.at(-1);
  const center = [cx, roofHeight + rise, cz];
  for (let i = 0; i < sides; i++) tri(out, 'glaze', [top[i], top[(i + 1) % sides], center], skyGlass);
  if (tier === 'skyline') return;
  const spacing = tier === 'master' ? 3 : 4;
  const offset = ([x, y, z], d) => {
    const r = Math.hypot(x - cx, z - cz);
    return [x - (z - cz) * d / r, y + 0.12, z + (x - cx) * d / r];
  };
  for (let k = 0; k < sides; k += spacing) {
    for (let i = 0; i < bands; i++) {
      const p = stations[i][k];
      const q = stations[i + 1][k];
      face(out, 'trim', [offset(p, -0.12), offset(p, 0.12), offset(q, 0.12), offset(q, -0.12)], steel);
    }
  }
}

function square(x, z, y, rx, rz) {
  return [[x-rx,y,z-rz],[x-rx,y,z+rz],[x+rx,y,z+rz],[x+rx,y,z-rz]];
}

function hip(out, x, z, rx, rz, y0, y1) {
  loft(out, 'tiles', [
    square(x,z,y0,rx,rz),
    square(x,z,y0 + (y1-y0)*0.26,rx*0.77,rz*0.77),
    square(x,z,y1,rx*0.13,rz*0.13),
  ], red);
}

function entryArch(out, x0, y0, width, spring, rise, z, steps, color, bands) {
  for (let i = 0; i < steps; i++) {
    const u = i / steps * 2 - 1;
    const v = (i + 1) / steps * 2 - 1;
    const x = x0 + u * width / 2;
    const a = x0 + v * width / 2;
    const h0 = spring + rise * Math.sqrt(Math.max(0, 1 - u*u));
    const h1 = spring + rise * Math.sqrt(Math.max(0, 1 - v*v));
    for (let j = 0; j < bands; j++) {
      const lo = j / bands;
      const hi = (j + 1) / bands;
      const y = (h, f) => y0 + (h-y0)*f;
      face(out, 'glass', [[x,y(h0,lo),z],[a,y(h1,lo),z],[a,y(h1,hi),z],[x,y(h0,hi),z]], color[(i + 3*j) % color.length]);
    }
    face(out, 'wall', [[x,h0,z+0.08],[a,h1,z+0.08],[a,h1+0.46,z+0.08],[x,h0+0.46,z+0.08]], lightStone);
  }
}

function castleTower(out, x, radius, y, top, tier) {
  const z = facade - 7.0;
  box(out, 'wall', [x-radius, 0.1, z-radius], [x+radius, y, z+radius], stone);
  box(out, 'wall', [x-radius-0.45, y-1.15, z-radius-0.45], [x+radius+0.45, y, z+radius+0.45], lightStone);
  hip(out, x, z, radius+0.6, radius+0.6, y, top);
  if (tier === 'skyline') return;
  const zp = z + radius + 0.015;
  entryArch(out, x, 6.0, radius * 0.46, y * 0.48, 1.25, zp, 4, [deepGlass], 1);
  for (const offset of [-radius*0.43, radius*0.43]) {
    const center = x + offset;
    box(out, 'wall', [center-0.62, y+1.05, zp-1.4], [center+0.62, y+3.15, zp-0.05], lightStone);
    hip(out, center, zp-0.63, 0.74, 0.65, y+3.15, y+4.4);
  }
}

function clockTower(out, tier) {
  const z = facade - 15.6;
  box(out, 'wall', [-4.2, 0, z-4.2], [4.2, 68.0, z+4.2], stone);
  box(out, 'wall', [-4.8, 65.9, z-4.8], [4.8, 68.1, z+4.8], lightStone);
  hip(out,0,z,4.38,4.38,68.1,72.4);
  box(out, 'trim', [-0.09, 72.2, z-0.09], [0.09, 75, z+0.09], steel);
  if (tier === 'skyline') return;
  const centers = [[0, 62.5, z+4.22],[0, 44.5, z+4.22]];
  for (const [cx, y, pz] of centers) {
    const points = Array.from({length:12}, (_,i)=>{
      const a=i*Math.PI/6;
      return [cx+1.49*Math.cos(a),y+1.49*Math.sin(a),pz];
    });
    for(let i=0;i<points.length;i++)
      tri(out,'glass',[[cx,y,pz],points[i],points[(i+1)%points.length]],deepGlass);
    box(out,'trim',[-0.08,y-0.10,pz+0.01],[0.09,y+1.12,pz+0.05],lightStone);
    box(out,'trim',[0,y-0.10,pz+0.01],[0.73,y+0.07,pz+0.05],lightStone);
  }
  face(out, 'tiles', [[0,72.5,z],[2.2,72.5,z],[1.73,74.8,z],[0,74.8,z]], darkerRed);
}

function castle(out, tier) {
  box(out, 'wall', [-110, 0, 284], [110, 19.8, facade], stone);
  box(out, 'wall', [-27.5, 0, 288], [27.5, 27.6, facade + 0.36], lightStone);
  hip(out, 0, facade-4.1, 27.8, 4.9, 27.6, 37.7);
  clockTower(out, tier);
  for (const [x, radius, shaft, top] of [
    [-101,5.0,25.4,34.4],[-80,5.05,25.9,34.9],[-56,3.9,21.4,29.9],[-36,4.7,32.3,44.3],
    [-16.3,6.1,42.5,57.3],[16.3,6.1,42.5,57.3],[36,4.7,32.3,44.3],[56,3.9,21.4,29.9],
    [80,5.05,25.9,34.9],[101,5.0,25.4,34.4],
  ]) {
    if (tier==='skyline' && Math.abs(x)===56) continue;
    castleTower(out, x, radius, shaft, top, tier);
  }
  const steps = tier === 'master' ? 14 : tier === 'district' ? 8 : 4;
  entryArch(out, 0, 0.65, 17.5, 17.3, 7.6, facade+0.41, steps, [deepGlass,...amber], tier==='master'?6:3);
  for (const x of [-25,25,-64,64,-90,90])
    entryArch(out, x, 1.13, 5.4, 10.9, 2.7, facade+0.40, tier==='skyline'?3:5, amber, tier==='skyline'?2:4);
  box(out, 'base', [-18, -0.45, facade], [18, 0.48, 304.8], paving);
  if(tier==='skyline')return;
  const count=tier==='master'?28:14;
  for(let i=0;i<count;i++){
    const x=-105+i*210/(count-1);
    if(Math.abs(x)<27)continue;
    box(out,'wall',[x-1.1,19.65,facade-0.74],[x+1.1,21.35,facade+0.12], lightStone);
  }
}

function dream(out, tier) {
  enclosure(out,tier);
  for(const pod of skylights) skylight(out,pod,tier);
  castle(out,tier);
}
export const buildModel = (out) => dream(out,'master');
export const buildDistrict = (out) => dream(out,'district');
export const buildSkyline = (out) => dream(out,'skyline');
