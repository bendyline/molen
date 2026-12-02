import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'stone_limestone', slot: 'foundation', roughness: .92 },
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: .86 },
  roof: { graph: 'membrane', slot: 'roof', roughness: .93 },
  coping: { graph: 'stone_limestone', slot: 'trim', roughness: .85 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: .65, metallic: .22 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: .28, metallic: .21 },
};
const honey = rgb('beab86');
const lowerStone = rgb('a6a398');
const cream = rgb('d7ceba');
const dark = rgb('536365');
const darkBlue = rgb('4c606a');
const roofGray = rgb('888982');
const oliveTrim = rgb('70675a');
// Way 150276000, in a single continuous local frame after joining four retained fragments.
const envelope = [
  [-42.3913,-7.3666],[-42.2027,-9.6298],[-41.2597,-11.8931],[-40.5053,-12.8361],
  [-30.5093,-19.6258],[-31.0751,-20.3802],[-28.8118,-21.8891],[-22.9651,-25.6611],
  [-22.5879,-24.7181],[6.8342,-43.9557],[18.3391,-26.0384],[13.4354,-22.8321],
  [14.3784,-21.3233],[13.8126,-21.1347],[32.6729,8.4761],[41.7259,21.867],
  [-6.5566,43.9336],[-9.0085,44.4994],[-10.5173,44.3108],[-12.9691,43.1792],
  [-14.478,41.6703],[-24.2853,24.5074],[-25.0398,25.0732],[-32.7725,11.871],
  [-31.8295,11.3052],[-32.3953,10.3621],[-41.6369,-5.292],
];
const transposed = (points, center, factor) =>
  points.map((p) => p.map((n, axis) => center[axis] + factor * (n - center[axis])));

function plane(out, name, points, wanted, color) {
  const toward = normalFor(...points.slice(0, 3));
  if (toward.reduce((sum, n, i) => sum + n*wanted[i], 0) < 0) points.reverse();
  quad(out, name, points, normalFor(...points.slice(0, 3)), color);
}

function flatRoof(out, ring, y, color = roofGray, direction = 1) {
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const triangle = triangles.slice(i,i+3).map((index) => [ring[index][0],y,ring[index][1]]);
    if (normalFor(...triangle)[1] * direction < 0) triangle.reverse();
    out.addTriangle('roof','palette:#ffffff',triangle,[0,direction,0],triangle.map(([x,,z]) => [x,z]),color);
  }
}

function bands(out,ring,y0,y1,floors,tier) {
  const course = (y1-y0)/floors;
  for (const [i,[x,z]] of ring.entries()) {
    const [bx,bz] = ring[(i+1)%ring.length];
    const dx=bx-x, dz=bz-z;
    const length=Math.hypot(dx,dz);
    const normal=[dz/length,0,-dx/length];
    const at=(t,y,push=0)=>[x+dx*t+normal[0]*push,y,z+dz*t+normal[2]*push];
    const wall=(slot, lower, upper, tint, from=0, to=1, push=0) => plane(out,slot,[
      at(from,lower,push),at(to,lower,push),at(to,upper,push),at(from,upper,push),
    ],normal,tint);
    for(let j=0;j<floors;j++){
      const y=y0+j*course;
      if(tier===0){
        wall('brick',y,y+course,honey);
        continue;
      }
      const sill=y+course*.45;
      const head=y+course*.91;
      wall('brick',y,sill-.13,honey);
      wall('coping',sill-.13,sill,cream,0,1,.025);
      wall('window',sill,head,j===0?darkBlue:dark);
      wall('brick',head,y+course,honey);
      if(tier>=2) {
        const count=Math.ceil(length/3.15);
        for(let k=1;k<count;k++){
          const t=k/count;
          beam(out,'metal',at(t,sill,.04),at(t,head,.04),.055,.075,oliveTrim);
        }
      }
    }
  }
}

function basement(out,ring,low,high) {
  for(const [i,[ax,az]] of ring.entries()){
    const [bx,bz]=ring[(i+1)%ring.length];
    const edge=[bz-az,0,ax-bx];
    plane(out,'foundation',[[ax,low,az],[bx,low,bz],[bx,high,bz],[ax,high,az]],edge,lowerStone);
  }
}
function drum(center,rx,rz,facets) {
  return Array.from({length:facets},(_,i)=>{
    const angle=i*2*Math.PI/facets;
    return [center[0]+rx*Math.cos(angle),center[1]+rz*Math.sin(angle)];
  });
}
function canopySlabs(out) {
  for (const { y, rings } of attachedCanopies) {
    for (const ring of rings) {
      basement(out,ring,y-.30,y);
      flatRoof(out,ring,y,cream);
      flatRoof(out,ring,y-.30,cream,-1);
    }
  }
}

function publicEntrance(out,tier) {
  const [fromX,fromZ] = [-14.478,41.6703];
  const [toX,toZ] = [-24.2853,24.5074];
  const length = Math.hypot(toX-fromX,toZ-fromZ);
  const tangent = [(toX-fromX)/length,(toZ-fromZ)/length];
  const outward = [tangent[1],-tangent[0]];
  const point = (t,y,d) => [
    fromX+tangent[0]*t+outward[0]*d,y,fromZ+tangent[1]*t+outward[1]*d,
  ];
  const front = [outward[0],0,outward[1]];
  const threshold = [2.13, 2.06, 1.98, 1.81, 1.62];
  const toe = [2.064, 1.984, 1.892, 1.718, 1.518];
  const span = [5.02, 7.1, 9.15, 11.2, 13.28];
  for (let index = 0; index < span.length - 1; index++) {
    const x0=span[index], x1=span[index+1];
    const y0=threshold[index], y1=threshold[index+1];
    const h0=toe[index], h1=toe[index+1];
    plane(out,'window',[point(x0+.06,y0,.068),point(x1-.06,y1,.068),
      point(x1-.06,4.19,.068),point(x0+.06,4.19,.068)],front,darkBlue);
    plane(out,'coping',[point(x0,y0,.018),point(x1,y1,.018),
      point(x1,h1,2.35),point(x0,h0,2.35)],[0,1,0],lowerStone);
    plane(out,'foundation',[point(x0,h0,2.35),point(x1,h1,2.35),
      point(x1,.72,2.35),point(x0,.72,2.35)],front,lowerStone);
    if (tier > 0){
      beam(out,'metal',point(x0+.025,y0,.13),point(x0+.025,4.24,.13),.105,.14,cream);
      beam(out,'metal',point(x0,4.23,.13),point(x1,4.23,.13),.078,.13,cream);
    }
  }
  if (tier > 0)
    beam(out,'metal',point(span[4]-.026,threshold[4],.13),point(span[4]-.026,4.24,.13),.105,.14,cream);
  for (const end of [0,span.length-1]){
    const x=span[end];
    const outward=tangent.map(value=>value*(end===0?-1:1));
    plane(out,'foundation',[point(x,.72,.018),point(x,.72,2.35),
      point(x,toe[end],2.35),point(x,threshold[end],.018)],[outward[0],0,outward[1]],lowerStone);
  }
}

function build(out,tier) {
  basement(out,envelope,-6.2,1.22);
  bands(out,envelope,1.22,20.88,5,tier);
  flatRoof(out,envelope,20.88);
  canopySlabs(out);
  publicEntrance(out,tier);
  const setback=transposed(envelope,[0,0],.83);
  bands(out,setback,20.86,23.0,1,tier);
  flatRoof(out,setback,23);
  const facets=[8,12,16,24][tier];
  const cylinder=drum([-9.2,31.7],7.0,6.25,facets);
  bands(out,cylinder,20.75,30.6,3,tier);
  flatRoof(out,cylinder,30.6);
  const deck=drum([-9.2,31.7],4.45,4.3,facets);
  bands(out,deck,30.58,33.35,1,tier);
  flatRoof(out,deck,33.35);
  const cap=drum([-9.2,31.7],2.21,2.15,facets);
  basement(out,cap,33.34,34.15);
  flatRoof(out,cap,34.15);
  beam(out,'metal',[-9.2,34.13,31.7],[-9.2,35.6,31.7],.16,.16,oliveTrim);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
/* attached canopy controls */
const attachedCanopies = [
  { y: 4.64, rings: [
    [[-32.7725,-23.0207],[-28.8118,-25.6611],[-28.8118,-25.5077],[-24.6626,-28.113],[-22.9651,-25.6611],[-31.0751,-20.3802]]
  ] },
  { y: 4.64, rings: [
    [[-23.5309,-26.4156],[5.8912,-45.4645],[6.8342,-43.9557],[-22.5879,-24.7181]]
  ] },
  { y: 4.64, rings: [
    [[-44.8431,-6.9894],[-44.6545,-9.4412],[-44.2773,-10.9501],[-42.9571,-13.2133],[-40.6939,-15.2879],[-31.4523,-21.1347],[-30.5093,-19.6258],[-40.5053,-12.8361],[-41.2597,-11.8931],[-42.2027,-9.6298],[-42.3913,-7.3666],[-41.6369,-5.292],[-31.8295,11.3052],[-34.2813,12.6254],[-44.0887,-4.1603]]
  ] },
  { y: 4.85, rings: [
    [[-34.0927,16.9633],[-30.8865,15.0772],[-28.8118,18.6607],[-28.8118,18.7079],[-27.1144,21.6784],[-28.8118,22.6768],[-28.8118,22.81],[-30.3207,23.5644]]
  ] },
  { y: 5.08, rings: [
    [[-26.5486,25.8276],[-24.2853,24.5074],[-14.478,41.6703],[-12.9691,43.1792],[-11.4603,44.1222],[-9.0085,44.4994],[-6.5566,43.9336],[6.2684,38.0869],[7.0229,39.5957],[-6.9338,46.1968],[-8.254,47.1398],[-10.5173,46.9512],[-12.7805,46.3854],[-14.2894,45.4424],[-16.1754,43.5564]]
  ] }
];
