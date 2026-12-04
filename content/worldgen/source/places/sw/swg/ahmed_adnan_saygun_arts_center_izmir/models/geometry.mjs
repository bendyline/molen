import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9 },
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87 },
  terrace: { graph: 'stone_limestone', slot: 'trim', roughness: 0.83 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.56, metallic: 0.16 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.57, metallic: 0.1 },
  glass: { localRef: 'palette:#64838e', name: 'cool daylight foyer glass', slot: 'window',
    roughness: 0.28, metallic: 0.16, baseColorFactor: [0.30,0.42,0.48,1] },
};
const c = {
  base:[0.64,0.60,0.53], wall:[0.83,0.77,0.66], light:[0.89,0.84,0.74], dusk:[0.66,0.64,0.57],
  pale:[0.73,0.76,0.72], metal:[0.61,0.64,0.64], glass:[0.42,0.55,0.58], dark:[0.34,0.40,0.39],
};
const floor = -6.0;
const curve = 2*Math.PI;

function face(out, role, pts, color, upward = false) {
  let normal = normalFor(pts[0],pts[1],pts[2]);
  if (upward && normal[1]<0) {
    pts=pts.toReversed();
    normal=normalFor(pts[0],pts[1],pts[2]);
  }
  if(pts.length===4)quad(out,role,pts,normal,color);
  else out.addTriangle(role,'palette:#ffffff',pts,normal,[[0,0],[1,0],[.5,1]],color);
}
function ring([x,z,rx,rz], y) {
  return (t, scale=1) => [x+Math.sin(t)*rx*scale,y,z+Math.cos(t)*rz*scale];
}
function disk(out, role, oval, y, detail, color) {
  const sides = [8,20,32,44][detail];
  const at = ring(oval,y);
  for(let i=0;i<sides;i++)face(out,role,[[oval[0],y,oval[1]],at(i*curve/sides),at((i+1)*curve/sides)],color,true);
}
function loft(out, role, oval, rows, detail, color, cap = false) {
  const sides = [8,20,32,44][detail];
  for(let j=1;j<rows.length;j++) {
    const [low,s0]=rows[j-1], [high,s1]=rows[j];
    const a=ring(oval,low), b=ring(oval,high);
    for(let i=0;i<sides;i++) {
      const t=i*curve/sides, u=(i+1)*curve/sides;
      face(out,role,[a(t,s0),a(u,s0),b(u,s1),b(t,s1)],color);
    }
  }
  if(cap) {
    const [top,scale]=rows.at(-1), [x,z,rx,rz]=oval;
    disk(out,role,[x,z,rx*scale,rz*scale],top,detail,color);
  }
}
function ledger(out, contour, triangles) {
  const at=([x,z],y)=>[x,y,z];
  const area=contour.reduce((sum,[x,z],i)=>{
    const [a,b]=contour[(i+1)%contour.length]; return sum+x*b-a*z;
  },0);
  for(let i=0;i<contour.length;i++) {
    const a=contour[i],b=contour[(i+1)%contour.length];
    const panel=[at(a,floor),at(b,floor),at(b,.48),at(a,.48)];
    face(out,'base',area>0?panel.toReversed():panel,c.base);
  }
  for(let i=0;i<triangles.length;i+=3) {
    const verts=triangles.slice(i,i+3).map(k=>at(contour[k],.48));
    face(out,'terrace',verts,c.wall,true);
  }
}
function windows(out, oval, low, high, factor, detail) {
  if(detail===0)return;
  const sides=[0,16,26,36][detail];
  const a=ring(oval,low), b=ring(oval,high);
  for(let i=0;i<sides;i++){
    const t=i*curve/sides, u=(i+.65)*curve/sides;
    const row=i%4===1?c.dark:c.glass;
    face(out,'glass',[a(t,factor),a(u,factor),b(u,factor),b(t,factor)],row);
  }
}
function halls(out, detail) {
  const main=[1.2,-38.65,28.45,29.25];
  const rear=[-3.22,-108.05,29.62,29.65];
  loft(out,'stone',main,[[.43,.99],[2.94,.99],[3.09,.90],[7.55,.90],[8.13,.78],[13.75,.78]],detail,c.wall,true);
  loft(out,'terrace',main,[[2.74,1.0],[3.12,1.0],[3.12,.90]],detail,c.light);
  loft(out,'terrace',main,[[7.46,.94],[7.93,.94],[7.93,.79]],detail,c.light);
  windows(out,main,4.0,6.25,.901,detail);
  windows(out,main,9.04,10.58,.783,detail);
  loft(out,'roof',main,[[13.75,.79],[14.16,.79],[14.48,.69],[16.64,.48],[17.85,.22],[17.92,.10]],detail,c.pale,true);
  loft(out,'trim',main,[[17.82,.105],[18.2,.105]],detail,c.metal,true);
  loft(out,'stone',rear,[[.43,.985],[2.42,.985],[2.68,.91],[4.41,.91],[4.69,.81],[8.45,.81],[8.9,.69],[11.5,.69]],detail,c.wall,true);
  loft(out,'terrace',rear,[[2.23,1],[2.48,1],[2.48,.91]],detail,c.light);
  loft(out,'terrace',rear,[[4.21,.92],[4.67,.92],[4.67,.80]],detail,c.light);
  windows(out,rear,5.38,7.08,.812,detail);
  loft(out,'roof',rear,[[11.08,.70],[11.55,.70],[12.31,.59],[13.52,.28],[13.72,.18]],detail,c.pale,true);
  box(out,'stone',[-22.85,.44,-151.26],[23.45,8.71,-120.1],c.wall);
  box(out,'roof',[-22.88,8.68,-151.32],[23.48,9.0,-120.0],c.metal);
  box(out,'stone',[-27.82,.43,-79.45],[23.41,7.05,-59.98],c.wall);
  box(out,'roof',[-27.89,6.94,-79.52],[23.49,7.32,-60.0],c.pale);
  if(detail>0){
    for(const x of [-17.3,-12.4,-7.4,-2.4,2.6,7.6,12.6,17.6]){
      box(out,'glass',[x-1.7,4.07,-151.38],[x+1.7,6.72,-151.23],c.glass);
    }
    for(const x of [-21,-13,-5,3,11,19]){
      box(out,'trim',[x-.035,7.314,-79.49],[x+.035,7.356,-60.05],c.dusk);
    }
  }
}
function gallery(out, detail) {
  box(out,'stone',[-15.51,.42,.04],[14.84,7.58,36.16],c.wall);
  box(out,'terrace',[-15.62,7.42,0],[14.94,8.17,36.30],c.light);
  box(out,'glass',[-12.51,2.2,36.10],[11.98,5.88,36.34],c.glass);
  box(out,'stone',[-6.76,.47,-10.55],[6.43,5.9,0.36],c.wall);
  box(out,'stone',[-3.75,.44,35.9],[5.23,5.78,55.7],c.wall);
  box(out,'roof',[-3.9,5.71,36.30],[5.42,6.25,55.87],c.metal);
  if(detail>0){
    for(const x of [-11,-7.3,-3.7,0,3.7,7.3,11]){
      box(out,'trim',[x-.075,2.18,36.26],[x+.075,5.89,36.43],c.pale);
    }
    for(const z of [5.3,10.8,16.3,21.8,27.3,32.8]){
      for(const x of [-15.56,14.91])box(out,'glass',[x-.08,3.24,z-1.84],[x+.08,5.39,z+1.84],c.glass);
    }
  }
}
function stairs(out, detail) {
  const stairs=plan.stairs;
  const start=stairs.innerZ, end=stairs.toeZ;
  const treadCount=[4,6,9,11][detail];
  for(let row=0;row<treadCount;row++) {
    const z=start+(end-start)*row/treadCount;
    const next=start+(end-start)*(row+1)/treadCount;
    const high=stairs.threshold-(stairs.threshold-stairs.toe)*(row+1)/treadCount;
    box(out,'base',[stairs.minX,floor,z],[stairs.maxX,high,next],c.base);
    if(detail>0)box(out,'terrace',[stairs.minX,high-.038,next-.078],[stairs.maxX,high+.015,next],c.light);
  }
}
function approach(out) {
  for (let i = 1; i < plan.approach.length; i++) {
    const a = plan.approach[i-1], b = plan.approach[i];
    for (let j = 1; j < a.length; j++) {
      face(out,'base',[a[j-1],b[j-1],b[j],a[j]],c.base,true);
    }
  }
}
function portico(out, detail) {
  const entrance=[2.41,64.85,11.12,10.73];
  const threshold=plan.stairs.threshold;
  loft(out,'base',entrance,[[floor,.96],[threshold,.96]],detail,c.base,true);
  loft(out,'roof',entrance,[[7.8,1.0],[8.23,1.00],[8.7,.95]],detail,c.metal,true);
  loft(out,'terrace',entrance,[[7.66,1.007],[7.88,1.007]],detail,c.light);
  const columns=[[-5.6,69.8],[-2.7,72.3],[1.2,73.2],[5.2,72.8],[9.4,70.5],[12.1,67.2]];
  for(const [x,z] of columns)tube(out,'trim',[x,threshold-.055,z],[x,7.88,z],.29,c.metal,[4,6,9,12][detail]);
  box(out,'glass',[-5.35,threshold,59.53],[9.75,6.48,60.0],c.glass);
  if(detail>0){
    for(const x of [-5.36,-2.3,.8,3.9,7,9.76])box(out,'trim',[x-.065,threshold,59.92],[x+.065,6.51,60.08],c.metal);
    for(const y of [threshold+.1,3.88,6.48])box(out,'trim',[-5.43,y-.065,59.94],[9.82,y+.065,60.10],c.metal);
  }
  stairs(out,detail);
  approach(out);
}
function model(out, detail) {
  const slab=detail===0?plan.skyline:plan.foundation;
  ledger(out,slab.outline,slab.triangles);
  halls(out,detail);
  gallery(out,detail);
  portico(out,detail);
}
export function buildSkyline(out){model(out,0);}
export function buildDistrict(out){model(out,1);}
export function buildStreet(out){model(out,2);}
export function buildCloseup(out){model(out,3);}
