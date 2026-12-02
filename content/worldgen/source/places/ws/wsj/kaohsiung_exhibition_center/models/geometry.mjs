import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  concrete:{graph:'concrete_plain',slot:'foundation',roughness:.92},
  cladding:{graph:'metal_painted',slot:'wall',roughness:.72,metallic:.28},
  roof:{graph:'metal_painted',slot:'roof',roughness:.63,metallic:.3},
  trim:{graph:'metal_painted',slot:'trim',roughness:.59,metallic:.25},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.23,metallic:.19},
};
const metal=rgb('b8c2c4'),roof=rgb('aeb9bb'),frame=rgb('d8dede');
const gray=rgb('8f9998'),glass=rgb('66868a'),shadow=rgb('40585f'),paving=rgb('a6a7a1');
const outline=[[-113.96,46.03],[-118.02,12.78],[-117.41,1.90],[-116.39,-6.74],
 [-112.11,-18.09],[-105.05,-34.01],[-99.11,-50.91],[-92.55,-75.38],[83.08,-75.23],
 [87.32,-59.17],[99.12,-24.68],[103.98,-1.94],[106.45,17.55],[103.31,44.77],
 [98.62,54.79],[92.97,64.15],[-102.40,64.62],[-109.16,56.45]];

function edgesAt(z){
 const intersections=[];
 for(const [i,[ax,az]] of outline.entries()){
  const [bx,bz]=outline[(i+1)%outline.length];
  if(z<Math.min(az,bz)||z>Math.max(az,bz)||az===bz)continue;
  intersections.push(ax+(bx-ax)*(z-az)/(bz-az));
 }
 return [Math.min(...intersections),Math.max(...intersections)];
}
function roofPoint(t,z){
 const [min,max]=edgesAt(z);
 const x=min+(max-min)*t;
 const u=Math.max(0,Math.min(1,(x+118.02)/224.47));
 const wave=Math.sin(Math.PI*u);
 const doubleCrest=.82+.18*Math.cos((Math.abs(z)-27)*Math.PI/65);
 return [x,8+19*doubleCrest*Math.pow(wave,.83),z];
}
function panel(out,key,p,n,tint){
 const check=normalFor(...p.slice(0,3));
 if(check.reduce((sum,v,i)=>sum+v*n[i],0)<0)p.reverse();
 quad(out,key,p,normalFor(...p.slice(0,3)),tint);
}
function roofShell(out,tier){
 const steps=[6,10,18,24][tier];
 const low=-75.37,high=64.61;
 const zs=[...new Set([low,high,-27,27,-7,7,...outline.map(p=>p[1]).filter(z=>z>low&&z<high),
 ...Array.from({length:5+tier*3},(_,i)=>low+(high-low)*(i+1)/(6+tier*3))])].sort((a,b)=>a-b);
 for(let j=0;j<zs.length-1;j++){
  const z=zs[j],end=zs[j+1];
  for(let i=0;i<steps;i++){
   const left=i/steps,right=(i+1)/steps;
   const a=roofPoint(left,z),b=roofPoint(right,z),c=roofPoint(right,end),d=roofPoint(left,end);
   const skylight=tier>0&&((i+j*2)%9===3||i===Math.floor(steps/2));
   const tint=skylight?glass:(i+j)%7===0?metal:roof;
   const triangles=(i+j)%2===0?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]];
   for (const triangle of triangles) {
    if (normalFor(...triangle)[1] < 0) triangle.reverse();
    out.addTriangle(skylight?'glass':'roof','palette:#ffffff',triangle,normalFor(...triangle),
      triangle.map(p=>[p[0],p[2]]),tint);
   }
   if(tier>0&&z>-72&&end<62&&end-z>.24&&(tier>1||((i+j)%2===0))){
    const raised=p=>[p[0],p[1]+.075,p[2]];
    beam(out,'trim',raised((i+j)%2===0?a:b),raised((i+j)%2===0?c:d),.15,.16,frame);
    if(tier>1&&j%2===0)beam(out,'trim',raised(a),raised(b),.105,.145,frame);
   }
  }
 }
}

function clipAt(z,keepHigher){
 const ring=[];
 const inside=p=>keepHigher?p[1]>=z:p[1]<=z;
 for(const [i,a] of outline.entries()){
  const b=outline[(i+1)%outline.length];
  if(inside(a))ring.push(a);
  if(inside(a)!==inside(b))ring.push([a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z]);
 }
 return ring;
}
function footings(out,input){
 const ring=input.slice();
 let winding=ring.reduce((sum,p,i)=>sum+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0);
 if(winding<0)ring.reverse();
 for(const [i,[ax,az]] of ring.entries()){
  const [bx,bz]=ring[(i+1)%ring.length];
  const face=[[bx,-13.9,bz],[ax,-13.9,az],[ax,.2,az],[bx,.2,bz]];
  quad(out,'concrete',face,normalFor(...face.slice(0,3)),gray);
 }
 const tris=earcut(ring.flat());
 for(let i=0;i<tris.length;i+=3){
  const verts=tris.slice(i,i+3).map(j=>[ring[j][0],.2,ring[j][1]]);
  if(normalFor(...verts)[1]<0)verts.reverse();
  out.addTriangle('concrete','palette:#ffffff',verts,[0,1,0],verts.map(p=>[p[0],p[2]]),paving);
 }
}

function walls(out,ring,tier){
 let winding=ring.reduce((sum,p,i)=>sum+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0);
 if(winding<0)ring=[...ring].reverse();
 for(const [i,a] of ring.entries()){
  const b=ring[(i+1)%ring.length];
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const n=[(b[1]-a[1])/len,0,(a[0]-b[0])/len];
  const at=(t,y)=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t];
  const count=Math.max(1,Math.ceil(len/(tier===0?28:tier===1?13:7)));
  const edgeHeight=t=>{
   const p=at(t,0);
   const [min,max]=edgesAt(p[2]);
   const u=max-min>1e-6?Math.max(0,Math.min(1,(p[0]-min)/(max-min))):0;
   return Math.max(7.94,roofPoint(u,p[2])[1]-.13);
  };
  for(let j=0;j<count;j++){
   const start=j/count,end=(j+1)/count;
   const aTop=edgeHeight(start),bTop=edgeHeight(end);
   const glassFace=i%5!==2||a[0]>0;
   const g0=Math.min(6.4,aTop-.2),g1=Math.min(6.4,bTop-.2);
   panel(out,glassFace?'glass':'cladding',[at(start,.25),at(end,.25),at(end,g1),at(start,g0)],n,glassFace?(j%4===2?shadow:glass):metal);
   panel(out,'cladding',[at(start,g0),at(end,g1),at(end,bTop),at(start,aTop)],n,metal);
   if(tier>0)beam(out,'trim',at(start,.23),at(start,g0),.125,.135,frame);
  }
 }
}

// These exterior toes follow the retained harbor footway and the city-side verge.
const publicStreet = [
  { x: -139.8, y: .31, z: -6.78, halfWidth: 2.5, crossfall: .134 },
  { x: -128, y: .22, z: -5.8, halfWidth: 2.9 },
  { x: -116.0, y: .22, z: -2.4, halfWidth: 4.6 },
  { x: -112, y: .21, z: 0, halfWidth: 7.02 },
  { x: 78, y: -.48, z: 0, halfWidth: 7.02 },
  { x: 100, y: -.78, z: 0, halfWidth: 7.02 },
  { x: 106, y: -1.13, z: 0, halfWidth: 5.2 },
  { x: 122.9, y: -1.855, z: 0, halfWidth: 3.1 },
];

function passage(out, tier){
  const side = (station, direction, floor = station.y + direction * (station.crossfall ?? 0)) =>
    [station.x, floor, station.z + direction * station.halfWidth];
  for (let i = 1; i < publicStreet.length; i++) {
    const a = publicStreet[i - 1];
    const b = publicStreet[i];
    panel(out, 'concrete', [side(a,-1), side(b,-1), side(b,1), side(a,1)], [0,1,0], paving);
    for (const direction of [-1,1]) {
      panel(out, 'concrete', [side(a,direction,-10.5), side(b,direction,-10.5),
        side(b,direction), side(a,direction)], [0,0,direction], gray);
      if (tier > 0 && i < 4) {
        const railFoot = (station) => {
          const [x,y,z] = side(station,direction);
          return [x,y,z-direction*.14];
        };
        const start = railFoot(a);
        const end = railFoot(b);
        const top = (p) => [p[0],p[1]+1.02,p[2]];
        beam(out,'trim',top(start),top(end),.052,.052,frame);
        const spans = Math.ceil((b.x-a.x)/3.75);
        for (let j = 0; j < spans; j++) {
          const post = start.map((v,axis)=>v+(end[axis]-v)*(j+.25)/spans);
          beam(out,'trim',post,top(post),.043,.043,frame);
        }
      }
    }
    if (i === 1) {
      panel(out, 'concrete', [side(a,-1,-10.5), side(a,1,-10.5),
        side(a,1), side(a,-1)], [-1,0,0], gray);
    }
    if (i === publicStreet.length - 1) {
      panel(out, 'concrete', [side(b,1,-10.5), side(b,-1,-10.5),
        side(b,-1), side(b,1)], [1,0,0], gray);
    }
  }
}

function build(out,tier){
 for(const ring of [clipAt(-7.0,false),clipAt(7.0,true)]){
  footings(out,ring);
  walls(out,ring,tier);
 }
 passage(out,tier);
 roofShell(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
