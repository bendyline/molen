import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  quarry: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.93, metallic: 0 },
  plinth: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  coping: { graph: 'stone_limestone', slot: 'trim', roughness: 0.88, metallic: 0 },
  dome: { graph: 'metal_painted', slot: 'roof', roughness: 0.78, metallic: 0.17 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.42, metallic: 0.14 },
};
const stone = [0.43, 0.415, 0.397];
const dark = [0.41, 0.395, 0.37];
const plinth = [0.5, 0.47, 0.426];
const coping = [0.59, 0.54, 0.49];
const copper = [0.185, 0.16, 0.15];
const glass = [0.22, 0.24, 0.2];
const metal = [0.38, 0.36, 0.3];

function ring(y, radius, steps, centerZ) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (-2 * Math.PI * i) / steps;
    return [radius * Math.cos(angle), y, centerZ + radius * Math.sin(angle)];
  });
}

function surface(out, slot, points, tint, top = false) {
  if (top && normalFor(points[0], points[1], points[2])[1] < 0) points = [...points].reverse();
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, tint);
  else out.addTriangle(slot, 'palette:#ffffff', points, n, [[0, 0], [1, 0], [0, 1]], tint);
}

function fitFoundation(out) {
  const positions = site.foundation;
  for (const [i, a] of positions.entries()) {
    const b = positions[(i + 1) % positions.length];
    const rim = [[a[0], a[2], a[1]], [a[0], .06, a[1]], [b[0], .06, b[1]], [b[0], b[2], b[1]]];
    surface(out, 'plinth', rim, dark);
  }
}

function entranceApron(out) {
  const head = site.toeXs.map(x => [x, site.apronAtStair, site.apronFrom]);
  const toe = site.toeXs.map((x, i) => [x, site.toeHeights[i], site.apronTo]);
  const below = p => [p[0], p[1] - .45, p[2]];
  for (let i = 0; i < 2; i++) {
    surface(out, 'coping', [head[i], head[i + 1], toe[i]], coping, true);
    surface(out, 'coping', [head[i + 1], toe[i + 1], toe[i]], coping, true);
    surface(out, 'plinth', [toe[i], toe[i + 1], below(toe[i + 1]), below(toe[i])], dark);
  }
  surface(out, 'plinth', [head[0], toe[0], below(toe[0]), below(head[0])], dark);
  surface(out, 'plinth', [toe[2], head[2], below(head[2]), below(toe[2])], dark);
}

function museum(out, detail) {
  fitFoundation(out);
  entranceApron(out);
  box(out, 'plinth', [-14.68, 0, -21.5], [14.68, 0.63, 8.32], plinth);
  box(out, 'quarry', [-14.68, 0.63, -21.5], [14.68, 8.42, 8.32], stone);
  box(out, 'coping', [-14.75, 8.25, -21.57], [14.75, 8.58, 8.38], coping);
  box(out, 'quarry', [-13.28, 8.58, -20.09], [13.28, 9.12, 6.95], dark);
  box(out, 'plinth', [-6.09, 0, 8.3], [5.6, 0.64, 21.5], plinth);
  box(out, 'quarry', [-6.09, 0.64, 8.3], [5.6, 3.98, 21.5], dark);
  box(out, 'coping', [-6.16, 3.98, 8.25], [5.64, 4.32, 21.56], coping);
  const arch = [12, 24, 40][detail];
  loft(out,'coping',[ring(9.10,6.23,arch,-6.5),ring(9.26,6.14,arch,-6.5)],dark);
  loft(out,'dome',[ring(9.23,6.03,arch,-6.5),ring(15.14,1.56,arch,-6.5)],copper);
  loft(out,'frame',[ring(15.10,1.59,arch,-6.5),ring(15.36,1.48,arch,-6.5)],coping);
  if(detail===2){
    for(let i=1;i<9;i++){
      const y=9.23+5.91*i/9,r=6.03-4.47*i/9;
      loft(out,'dome',[ring(y-.039,r+.08,arch,-6.5),ring(y+.012,r+.034,arch,-6.5)],[.12,.11,.10],{cap:false});
    }
    box(out,'frame',[-.047,15.35,-6.55],[.047,17.62,-6.45],metal);
  }
  box(out, 'glass', [-1.54, 0.67, 21.5], [1.23, 3.58, 21.61], glass);
  if (detail > 0) {
    box(out, 'frame', [-0.21, 0.68, 21.61], [-0.13, 3.59, 21.66], metal);
    for (const [x, y, z] of [
      [-1.65, 0.65, 21.48],
      [1.27, 0.65, 21.48],
    ]) {
      box(out, 'coping', [x - 0.09, y, z], [x + 0.09, 3.68, z + 0.16], coping);
    }
    // Low glazed lights along the otherwise unbroken masonry.
    for (const side of [-1,1]) for(let i=0;i<5;i++) {
      const x=side*14.68,z=-11+i*1.91;
      box(out,'coping',[x-.94,.02,z-.82],[x+.94,.43,z+.82],dark);
      box(out,'glass',[x-.82,.428,z-.73],[x+.82,.49,z+.73],[.31,.43,.405]);
    }
  }
  box(out, 'plinth', [-3.5, 0, 20.8], [3.14, 0.28, 22.32], plinth);
  box(out, 'plinth', [-3.27, 0.28, 20.81], [2.92, 0.53, 21.95], plinth);
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildMaster = (out) => museum(out, 2);
