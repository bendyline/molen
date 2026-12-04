import { loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cleanRing, rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

function poly(out, slot, input, bottom, top, color) {
  const ring = cleanRing(input);
  const signedArea = ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  if (signedArea < 0) ring.reverse();
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % ring.length];
    const points = [
      [x1, bottom, z1],
      [x0, bottom, z0],
      [x0, top, z0],
      [x1, top, z1],
    ];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const xy = triangles.slice(i, i + 3).map((index) => ring[index]);
    for (const y of [bottom, top]) {
      const points = xy.map(([x, z]) => [x, y, z]);
      const ny = y === top ? 1 : -1;
      if (ny * normalFor(...points)[1] < 0) points.reverse();
      out.addTriangle(slot, 'palette:#ffffff', points, [0, ny, 0], xy, color);
    }
  }
}

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  gray: { graph: 'metal_painted', slot: 'wall', roughness: 0.61, metallic: 0.25 },
  white: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.28 },
  red: { graph: 'metal_painted', slot: 'roof', roughness: 0.61, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.25 },
};
const concrete = rgb('a7a7a3');
const silver = rgb('aeb5b8');
const light = rgb('d2d6d4');
const dark = rgb('686f71');
const glazing = rgb('3f575d');
const red = rgb('a6503b');

const base = [
  [22.69,13.85],[22.69,35.13],[16.41,34.92],[16.38,36.22],[12.74,36.22],
  [12.52,34.92],[-12.54,34.26],[-12.55,35.79],[-16.83,35.79],[-16.83,34.26],
  [-22.49,34.05],[-22.49,12.95],[-27.27,12.95],[-27.06,-12.20],[-22.48,-12.42],
  [-22.48,-33.30],[-15.95,-33.08],[-16.17,-34.38],[-12.13,-34.38],[-12.13,-33.08],
  [12.97,-32.86],[12.97,-34.38],[16.59,-34.17],[16.59,-32.86],[22.90,-32.86],
  [22.90,-11.55],[27.47,-11.55],[27.47,-8.29],[60.32,-8.29],[60.32,2.95],
  [27.47,3.38],[27.47,13.82],
];

function towerDeck(out, ring, y, r, detail, high) {
  const lower = y - (high ? 5.1 : 2.9);
  loft(out,'gray',[ring(lower,r*.91),ring(lower+.9,r),ring(y+.2,r)],dark);
  loft(out,'glass',[ring(lower+1.1,r*1.006),ring(y-.16,r*1.006)],glazing,{cap:false});
  if(high)
    loft(out,'white',[ring(y-2.08,r*1.01),ring(y-1.64,r*1.01)],light,{cap:false});
  loft(out,'white',[ring(y+.18,r*1.025),ring(y+.78,r*.97)],light);
  if(detail>0)
    loft(out,'white',[ring(lower+.62,r*.995),ring(lower+1.05,r*1.018)],light,{cap:false});
}

function build(out,detail) {
  // The retained service road crosses the podium's narrow east extension.
  // Separate the exterior volumes across the complete road corridor.
  const roadColumn = (z) => 36.37 + z * .02067;
  const west = (z) => [roadColumn(z) - 4.55, z];
  const east = (z) => [roadColumn(z) + 4.55, z];
  const westBase = [...base.slice(0, 28), west(-8.29), west(3.24), ...base.slice(30)];
  const eastAnnex = [east(-8.29), base[28], base[29], east(3.148)];
  for (const outline of [westBase, eastAnnex]) {
    poly(out, 'concrete', outline, -10.8, .3, concrete);
    poly(out, 'gray', outline, .27, 8.06, silver);
  }
  // The separate eastern footway ends on the retained annex boundary.
  box(out, 'concrete', [60.16, 3.55, -4.13], [61.13, 4.01, -1.21], concrete);
  quad(out, 'glass', [
    [60.35, 4.012, -4.03], [60.35, 6.59, -4.03],
    [60.35, 6.59, -1.31], [60.35, 4.012, -1.31],
  ], [1, 0, 0], glazing);
  poly(out,'white',[
    [-22.50,-18.08],[22.87,-17.66],[22.87,-11.54],[27.43,-11.54],[27.43,13.79],
    [22.68,13.79],[22.68,19.92],[-22.47,19.02],[-22.47,12.90],[-27.22,12.90],
    [-27.02,-12.16],[-22.50,-12.38],
  ],8.02,11.0,light);
  if (detail > 0) {
    for (const [from, to, count] of [
      [5, 6, detail > 1 ? 11 : 7],
      [19, 20, detail > 1 ? 11 : 7],
      [12, 13, 6],
      [30, 31, 3],
    ]) {
      const [ax, az] = base[from];
      const [bx, bz] = base[to];
      const length = Math.hypot(bx - ax, bz - az);
      const dx = (bx - ax) / length;
      const dz = (bz - az) / length;
      const normal = [dz, 0, -dx];
      for (let i = 1; i <= count; i++) {
        const s = length * i / (count + 1);
        const width = Math.min(1.75, length / (count + 1) * .77);
        const panel = (offset, y) => [
          ax + dx * (s + offset) + normal[0] * .025,
          y,
          az + dz * (s + offset) + normal[2] * .025,
        ];
        const points = [panel(-width / 2, 4.14), panel(-width / 2, 7.1),
          panel(width / 2, 7.1), panel(width / 2, 4.14)];
        if (normalFor(...points.slice(0, 3))[0] * normal[0]
            + normalFor(...points.slice(0, 3))[2] * normal[2] < 0) points.reverse();
        quad(out, 'glass', points, normal, glazing);
      }
    }
  }
  const sides=detail===0?8:16;
  const ring=(y,r)=>radialRing(y,r,r,sides,[0,0],Math.PI/16);
  const shaft = [
    [10.76, 9.25], [33, 9.25], [37.2, 7.8], [40, 7.22],
    [143.3, 6.5], [147.1, 6.41], [249.3, 4.5], [257.2, 4.5],
  ];
  loft(out, 'gray', shaft.map(([y, r]) => ring(y, r)), silver);
  towerDeck(out, ring, 146, 13.41, detail, false);
  towerDeck(out, ring, 252, 10.57, detail, true);
  if (detail > 0) {
    const at = (y) => {
      const index = shaft.findIndex(([value]) => value >= y);
      const [low, a] = shaft[index - 1];
      const [high, b] = shaft[index];
      return a + (b - a) * (y - low) / (high - low);
    };
    for (const y of [38.75, 43.6, 125.7, 160.45, 214.8, 230.8, 255.5]) {
      loft(out, 'white', [
        ring(y, at(y) - .02), ring(y + .1, at(y + .1) + .14),
        ring(y + .46, at(y + .46) + .14), ring(y + .56, at(y + .56) - .02),
      ], light, { cap: false });
    }
  }
  const mast = [
    [257.1,2.06],[277.8,1.87],[293.8,1.61],[317.8,1.32],
    [343.4,.98],[363.1,.72],[371.5,.52],
  ];
  for(let i=0;i<mast.length-1;i++){
    const [lo,a]=mast[i],[hi,b]=mast[i+1];
    loft(out,i%2?'red':'white',[ring(lo,a),ring(hi,b)],i%2?red:light);
  }
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
