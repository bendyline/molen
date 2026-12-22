/** Vertically stacked Wyly Theatre and its raised silver tube skin. */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  siding: { graph: 'metal_painted', slot: 'wall', metallic: 0.43, roughness: 0.55 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.64 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wyly transparent stage level',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.25,
  },
};
const aluminum = [0.66, 0.69, 0.68],
  dark = [0.4, 0.43, 0.42],
  steel = [0.48, 0.52, 0.5];
const concrete = [0.52, 0.53, 0.48],
  glazing = [0.18, 0.28, 0.31],
  pale = [0.69, 0.69, 0.64];
const tint = (v, f) => v.map((x) => x * f);
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const center = [5.36, 0.66];
const pt = (side, x, y, z) => [center[0] + side[1] * x + side[0] * z, y, center[1] - side[0] * x + side[1] * z];
function surface(out, key, pts, n, color) {
  const p =
    normalFor(...pts.slice(0, 3)).reduce((sum, x, i) => sum + x * n[i], 0) >= 0
      ? pts
      : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function sheath(out, tier) {
  const width = 14.53,
    depth = 17.72;
  box(out, 'siding', pt(sides[0], -width, 9.48, -depth), pt(sides[0], width, 37.84, depth), dark);
  box(
    out,
    'siding',
    pt(sides[0], -width - .12, 37.84, -depth - .08),
    pt(sides[0], width + .12, 38.1, depth + .08),
    aluminum,
  );
  const n = [18, 44, 89][tier];
  for (let s = 0; s < sides.length; s++) {
    const side = sides[s],
      half = s % 2 === 0 ? width : depth,
      z = s % 2 === 0 ? depth : width;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = -half + 2 * half * t;
      const variation = Math.sin(i * 0.62 + s * 2.1) * 0.42 + 0.54 * Math.sin(i * 1.22 + 0.7);
      const top = 37.83 - 0.6 * (0.5 + 0.5 * Math.sin(t * 15.91 + s)) * (i % 8 === 0 ? 1 : 0.2);
      const cut = 1.28 + 0.82 * Math.abs(Math.sin(t * 14.35 + s + 0.32)) + 0.6 * Math.cos(i * 3.6);
      const foot =
        9.24 + cut + (t > 0.51 && t < 0.78 ? 1.8 * Math.sin(((t - 0.51) / 0.27) * Math.PI) : 0);
      const r = [0.11, 0.089, 0.076][tier] * (0.88 + 0.12 * (i % 4));
      tube(
        out,
        'siding',
        pt(side, x, foot, z + r * 0.78),
        pt(side, x, top, z + r * 0.78),
        r,
        tint(aluminum, 0.91 + 0.062 * ((i + s) % 4) + variation * 0.04),
        [3, 4, 5][tier],
      );
      if (tier === 2 && i % 5 === 1) {
        tube(
          out,
          'frame',
          pt(side, x + 0.094, 10.04, z + r * 0.82),
          pt(side, x + 0.094, foot + 0.13, z + r * 0.82),
          r * 0.68,
          steel,
          3,
        );
      }
    }
    if (tier === 0) continue;
    const arch = (x, y) => pt(side, x, y, z + 0.089);
    const dir = [side[0], 0, side[1]];
    surface(
      out,
      'frame',
      [arch(-half, 10.0), arch(half, 10.0), arch(half, 10.22), arch(-half, 10.22)],
      dir,
      steel,
    );
  }
}
const annex = [
  [-10.89, -9.68], [-9.56, 6.96], [-12.46, 7.04], [-12.5, 5.59],
  [-26.72, 5.87], [-26.46, -9.6],
];
const excavation = [[-8.92, 18.56], [18.57, 18.56], [24.3, 54.7], [-17.9, 54.7]];
function prism(out, slot, points, base, top, color) {
  const ring = points.slice();
  const signedArea = ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  if (signedArea < 0) ring.reverse();
  for (const [i, [ax, az]] of ring.entries()) {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const face = [[bx, base, bz], [ax, base, az], [ax, top, az], [bx, top, bz]];
    quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
  }
  const faces = earcut(ring.flat());
  for (let i = 0; i < faces.length; i += 3) {
    const pts = faces.slice(i, i + 3).map(k => [ring[k][0], top, ring[k][1]]);
    if (normalFor(...pts)[1] < 0) pts.reverse();
    out.addTriangle(slot, 'palette:#ffffff', pts, [0, 1, 0], pts.map(p => [p[0], p[2]]), color);
  }
}

function deck(out, from, to, width, tier) {
  const [x0,y0,z0]=from, [x1,y1,z1]=to;
  const length=Math.hypot(x1-x0,z1-z0);
  const ux=(z1-z0)*width/(length*2), uz=(x0-x1)*width/(length*2);
  const a=[x0-ux,y0,z0-uz],b=[x1-ux,y1,z1-uz];
  const c=[x1+ux,y1,z1+uz],d=[x0+ux,y0,z0+uz];
  surface(out,'grade',[a,b,c,d],[0,1,0],pale);
  for (const [p,q] of [[a,b],[c,d]]) {
    const fx=q[0]-p[0],fz=q[2]-p[2];
    const face=[q,p,[p[0],-4.41,p[2]],[q[0],-4.41,q[2]]];
    surface(out,'grade',face,[fz,0,-fx],concrete);
    if(tier>0){
      const at=(p,offset)=>p.map((n,i)=>i===1?n+offset:n);
      tube(out,'frame',at(p,.88),at(q,.88),.026,steel,4);
      for(const t of [.02,.25,.5,.75,.98]){
        const foot=p.map((n,i)=>n+(q[i]-n)*t);
        tube(out,'frame',foot,at(foot,.88),.03,steel,4);
      }
    }
  }
}

function theater(out, tier) {
  box(out,'grade',[-9.3,-5.72,-17.19],[19.97,-4.28,18.66],concrete);
  box(out,'grade',[-9.3,-4.28,-17.19],[19.97,.46,17.06],concrete);
  box(out,'glass',[-5.9,-4.26,17.02],[15.1,.76,18.63],glazing);
  box(out,'grade',[-9.3,-4.29,17.0],[-5.9,.57,18.65],concrete);
  box(out,'grade',[15.1,-4.29,17.0],[19.97,.57,18.65],concrete);
  box(out,'glass',[-8.72,.49,-16.66],[19.44,9.4,18.03],glazing);
  box(out,'frame',[-9.21,9.10,-17.12],[19.93,9.52,18.44],steel);
  prism(out,'grade',annex,-1.55,.26,concrete);
  prism(out,'frame',annex,.22,8.64,steel);
  prism(out,'siding',annex,8.63,9.08,aluminum);
  prism(out,'grade',excavation,-5.6,-4.43,concrete);
  const upper=[-11.73,.12,53.19];
  const second=[17.31,-1.29,48.6];
  const third=[-9.27,-2.82,34.1];
  const fourth=[15.21,-3.88,26.14];
  deck(out,upper,second,3.48,tier);
  deck(out,second,third,3.54,tier);
  deck(out,third,fourth,3.40,tier);
  deck(out,fourth,[5.32,-4.27,19.83],3.94,tier);
  box(out,'grade',[3.22,-4.43,18.35],[7.42,-4.27,21.45],pale);
  box(out,'grade',[-13.73,-1.0,52.1],[-9.73,.12,55.11],pale);
  for(const [x,y,z] of [second,third,fourth]) {
    box(out,'grade',[x-1.84,-4.45,z-1.83],[x+1.84,y,z+1.83],pale);
  }
  box(out,'grade',[20.02,-4.39,53.36],[22.98,.045,55.16],pale);
  for (const [a,b] of [
    [excavation[0],excavation[3]],[excavation[1],excavation[2]],
  ]) {
    const outer=[a[0]<0?a[0]-.17:a[0]+.17,a[1]];
    const far=[b[0]<0?b[0]-.17:b[0]+.17,b[1]];
    prism(out,'grade',[a,b,far,outer],-4.47,.12,concrete);
  }
  const steps=tier===0?8:26;
  for(let i=0;i<steps;i++){
    const fraction=i/steps;
    const z0=19.27+fraction*34.2;
    const z1=19.27+(i+1)/steps*34.2;
    const x=16.05+fraction*4.2;
    box(out,'grade',[x,-4.43,z0],[x+2.6,-4.1+(i+1)/steps*4.22,z1],pale);
  }
  if (tier > 0) {
    for (let x=-8.1;x<19;x+=2.95){
      box(out,'frame',[x-.067,.48,18.04],[x+.067,9.12,18.19],steel);
    }
    for(const y of [4.3,8.16]){
      box(out,'frame',[-8.72,y,18.04],[19.44,y+.134,18.18],steel);
    }
    for(let x=-5.6;x<14.95;x+=2.9){
      box(out,'frame',[x-.064,-4.26,18.64],[x+.064,.65,18.74],steel);
    }
    for(const x of [3.7,5.3,6.9]){
      box(out,'frame',[x-.046,-4.26,18.66],[x+.046,-1.76,18.78],aluminum);
    }
    box(out,'frame',[3.7,-1.82,18.66],[6.9,-1.75,18.79],aluminum);
    for(const x of [-23.8,-21.2,-18.6,-16,-13.4]){
      box(out,'glass',[x-.94,1.25,5.73],[x+.94,7.34,5.9],glazing);
    }
  }
}
function build(out, tier) {
  theater(out, tier);
  sheath(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
