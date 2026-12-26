import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plinth: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.92 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.89 },
  lime: { graph: 'stone_limestone', slot: 'trim', roughness: 0.89 },
  roof: { graph: 'stone_sandstone', slot: 'roof', roughness: 0.91 },
  recess: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.91 },
};
const plinth = rgb('8f725a');
const red = rgb('b16f62');
const brick = rgb('a47e62');
const plaster = rgb('d9bda4');
const buff = rgb('c8a68a');
const stone = rgb('b29980');
const deep = rgb('4d382f');

const outline = [
  [-27.56, 19.84], [-27.59, -26.97], [-10.31, -26.99],
  [-10.34, -17.43], [24.12, -17.48], [24.19, 19.77],
];
const rect = (x0, z0, x1, z1) => [[x0,z0], [x1,z0], [x1,z1], [x0,z1]];
const courts = [rect(-20.7,-11.6,-5.1,8.4), rect(4.05,-8.7,17.29,8.87)];
const front = 24.186;
const portalZ = 3.46;
const entrance = [
  [-27.56, 19.84], [-27.59, -26.97], [-10.31, -26.99],
  [-10.34, -17.43], [24.12, -17.48], [24.156, 1.78], [17.29, 1.78],
  [17.29, -8.7], [4.05,-8.7], [4.05,8.87], [17.29,8.87],
  [17.29,5.14], [24.16,5.14], [24.19,19.77],
];

function slab(out, slot, outer, holes, low, high, color) {
  const rings = [outer, ...holes.map(ring => [...ring].reverse())];
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const [ax,az] = ring[i], [bx,bz] = ring[(i+1)%ring.length];
      const pts = [[bx,low,bz],[ax,low,az],[ax,high,az],[bx,high,bz]];
      quad(out, slot, pts, normalFor(...pts.slice(0,3)), color);
    }
  }
  const positions=rings.flat();
  const holeStarts=holes.map((_,i)=>outer.length+holes.slice(0,i).reduce((n,r)=>n+r.length,0));
  const indices=earcut(positions.flat(),holeStarts);
  for (let i=0;i<indices.length;i+=3) {
    const uv=indices.slice(i,i+3).map(index=>positions[index]);
    for (const y of [low,high]) {
      const points=uv.map(([x,z])=>[x,y,z]);
      const normal=[0,y===high?1:-1,0];
      if(normalFor(...points)[1]*normal[1]<0)points.reverse();
      out.addTriangle(slot,'palette:#ffffff',points,normal,points.map(p=>[p[0],p[2]]),color);
    }
  }
}

function moulding(out, ring, y, width, height, color) {
  beamPath(out, 'lime', ring.map(([x,z])=>[x,y,z]), width, height, color, true);
}

function recess(out, origin, axis, width, y, height, samples, color=deep) {
  const normal=[axis[1],0,-axis[0]];
  const point=(t, s, push=0)=>[origin[0]+axis[0]*t+normal[0]*push,s,origin[1]+axis[1]*t+normal[2]*push];
  const arch=Array.from({length:samples+1},(_,i)=>{
    const t=(i/samples-.5)*2;
    return [width*t/2,y+height*(.62+.38*(1-Math.pow(Math.abs(t),1.6)))];
  });
  const area=[point(-width/2,y),point(width/2,y),...arch.slice().reverse().map(([t,s])=>point(t,s))];
  if(normalFor(...area.slice(0,3)).reduce((sum,v,i)=>sum+v*normal[i],0)<0)area.reverse();
  out.addConvexPolygon('recess','palette:#ffffff',area,normal,p=>[p[0]+p[2],p[1]],color);
  for(let i=1;i<arch.length;i++){
    const [a,b]=arch[i-1], [c,d]=arch[i];
    const vertices=[point(a,b,.024),point(c,d,.024),point(c,d+.15,.024),point(a,b+.15,.024)];
    if(normalFor(...vertices.slice(0,3)).reduce((sum,v,j)=>sum+v*normal[j],0)<0)vertices.reverse();
    quad(out,'lime',vertices,normal,buff);
  }
}

function entranceArch(out, detail) {
  const segments=detail>1?13:5, width=1.67, yTop=3.71;
  for(let i=0;i<segments;i++){
    const t1=i/segments*2-1,t2=(i+1)/segments*2-1;
    const z1=portalZ+t1*width,z2=portalZ+t2*width;
    const y1=1.96+.94*(1-Math.pow(Math.abs(t1),1.6));
    const y2=1.96+.94*(1-Math.pow(Math.abs(t2),1.6));
    const a=[front,y1,z1], b=[front,y2,z2];
    quad(out,'brick',[a,[front,yTop,z1],[front,yTop,z2],b],[1,0,0],red);
    const tunnel=[a,b,[17.29,y2,z2],[17.29,y1,z1]];
    quad(out,'brick',tunnel,normalFor(...tunnel.slice(0,3)),brick);
  }
}

function pavilion(out, x, z, detail) {
  box(out,'lime',[x-2.08,10.55,z-1.88],[x+2.08,10.9,z+1.88],buff);
  for(const dx of [-1.76,0,1.76]){
    for(const dz of [-1.53,1.53]){
      box(out,'lime',[x+dx-.16,10.89,z+dz-.16],[x+dx+.16,12.83,z+dz+.16],plaster);
    }
  }
  const rim=(y,r)=>radialRing(y,r,r*.9,detail===0?8:16,[x,z],Math.PI/8);
  loft(out,'roof',[rim(12.79,2.31),rim(13.04,2.29),rim(13.18,1.99),rim(13.58,1.73),
    rim(14.13,1.13),rim(14.34,.41),rim(14.56,.09)],stone);
}

function gateway(out,detail){
 const edge=portalZ;
 const panel=(z,w,y,h,x,d,tint)=>box(out,'lime',[x,y,z-w/2],[x+d,y+h,z+w/2],tint);
 const pink=rgb('dfaa90'),cream=rgb('e3cbb6'),green=rgb('486148');
 for(const s of [-1,1]){
  const z=edge+s*2.59;
  panel(z,1.8,-.94,7.92,24.135,.38,pink);
  panel(z,.32,7.43,4.94,24.14,.37,cream);
  panel(z,.61,11.78,.21,24.03,.59,stone);
  if(detail){
   panel(z,.93,4.25,1.51,24.48,.118,green);
   for(const y of [4.16,5.77])panel(z,1.12,y,.15,24.5,.18,cream);
   recess(out,[24.543,z],[0,1],.99,.64,2.21,6,brick);
   const cap=(y,r)=>radialRing(y,r,r,6,[24.32,z]);
   loft(out,'roof',[cap(11.96,.36),cap(12.29,.13),cap(12.51,.046)],deep);
  }
 }
 panel(edge,6.15,7.28,3.19,24.116,.23,pink);
 panel(edge,7.72,6.94,.26,24.078,1.04,brick);
 panel(edge,6.46,10.32,.26,24.101,.56,buff);
 if(!detail)return;
 for(let i=-2;i<=2;i++){
  const z=edge+i*.967;
  panel(z,.64,7.66,1.56,24.31,.16,green);
  recess(out,[24.385,z],[0,1],.72,9.25,.69,6,cream);
  if(detail>1)for(let j=0;j<5;j++)panel(z,.62,7.82+j*.26,.043,24.46,.061,deep);
 }
 // Faceted, scalloped plaster surround follows the existing through arch.
 for(let i=0;i<36;i++){
  const q=(k,h)=>{
   const t=k/18-1;
   return [24.21,1.98+1.05*(1-Math.pow(Math.abs(t),1.58))+.105*Math.abs(Math.sin(t*6*Math.PI))+h,edge+t*1.75];
  };
  quad(out,'lime',[q(i,0),q(i,.23),q(i+1,.23),q(i+1,0)],[1,0,0],cream);
 }
}
function build(out, detail) {
 gateway(out,detail);
  slab(out,'plinth',outline,[],-4.75,-.3,plinth);
  slab(out,'brick',entrance,[courts[0]],-.34,3.68,red);
  entranceArch(out,detail);
  slab(out,'brick',outline,courts,3.68,7.12,brick);
  slab(out,'lime',outline,courts,7.12,10.53,plaster);
  slab(out,'roof',outline,courts,10.53,10.68,stone);
  slab(out,'roof',courts[0],[],2.44,2.67,stone);
  slab(out,'roof',courts[1],[],.65,.9,stone);
  for (const [inner, outer, height] of [[24.05,24.8,.24],[24.8,25.37,.24]]) {
    box(out,'plinth',[inner,-1.4,portalZ-1.83],[outer,height,portalZ+1.83],stone);
  }

  // Split the last riser across the fall of the forecourt.
  for(const [a,b,low,high] of [[1.63,3.46,.052,-.234],[3.46,5.29,-.234,-.415]]){
   const point=(z,t,y)=>[25.91-.54*t,y,z];
   for(let j=0;j<3;j++){
    const t=j/3,u=(j+1)/3,level=y=>y+(.24-y)*u;
    const l=point(a,t,level(low)),r=point(b,t,level(high));
    quad(out,'plinth',[l,r,point(b,u,level(high)),point(a,u,level(low))],[0,1,0],stone);
    quad(out,'plinth',[point(a,t,-1.4),point(b,t,-1.4),r,l],[1,0,0],plinth);
    if(a===1.63)quad(out,'plinth',[point(a,t,-1.4),l,point(a,u,level(low)),point(a,u,-1.4)],[0,0,-1],plinth);
    if(b===5.29)quad(out,'plinth',[point(b,t,-1.4),r,point(b,u,level(high)),point(b,u,-1.4)],[0,0,1],plinth);
   }
  }
  for (const [inner, outer, height] of [[22.15,24.05,.24],[20.75,22.15,.39],
    [19.27,20.75,.54],[17.98,19.27,.70],[17.26,17.98,.90]]) {
    box(out,'roof',[inner,-.31,portalZ-1.59],[outer,height,portalZ+1.59],stone);
  }
  pavilion(out,20.65,13.67,detail);
  for(const y of [3.77,7.19,10.53])moulding(out,outline,y,.31,.17,buff);
  moulding(out,outline,10.95,.33,.54,plaster);
  for (const ring of courts)moulding(out,ring,10.91,.27,.46,buff);

  if(detail===0)return;
  const n=detail===1?6:11;
  for(const side of [
    {a:outline[4],b:outline[5],at:[-14.2,-9.1,-4.1,.63,6.62,11.15,16.1],axis:[0,1]},
    {a:outline[5],b:outline[0],at:[-21.6,-16.4,-11.2,-6.0,-.8,4.4,9.6,14.8,20.0],axis:[-1,0]},
  ]){
    for (const p of side.at) {
      const { a, b, axis } = side;
      const normalDimension = axis[0] ? 1 : 0;
      const along = 1 - normalDimension;
      const t = (p - a[along]) / (b[along] - a[along]);
      const origin = [0, 0];
      origin[along] = p;
      origin[normalDimension] = a[normalDimension] + (b[normalDimension] - a[normalDimension]) * t + .024;
      for(const [y,w,h] of [[4.22,1.94,1.94],[7.75,1.7,1.71]])recess(out,origin,side.axis,w,y,h,n);
    }
  }
  for (const ring of courts) {
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
      const nBays=Math.floor(len/3.3);
      for(let i=0;i<nBays;i++){
        const f=(i+.5)/nBays;
        const at=[a[0]+(b[0]-a[0])*f-dz*.035,a[1]+(b[1]-a[1])*f+dx*.035];
        for(const [y,h] of [[3.87,2.55],[7.18,2.62]])recess(out,at,[-dx,-dz],2.07,y,h,n);
      }
    }
  }
  for(const z of [11.15,16.1]){
    box(out,'lime',[24.12,7.52,z-1.13],[24.79,7.73,z+1.13],buff);
    box(out,'lime',[24.11,9.48,z-1.17],[24.81,9.68,z+1.17],plaster);
  }
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
