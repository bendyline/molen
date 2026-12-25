import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  stone:{graph:'stone_sandstone',slot:'foundation',roughness:.92},
  plaster:{graph:'concrete_plain',slot:'wall',roughness:.89},
  tile:{graph:'slate',slot:'roof',roughness:.85},
  trim:{graph:'metal_painted',slot:'trim',roughness:.67,metallic:.13},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.32},
};
const cream=rgb('d1c3ad');
const stone=rgb('9a9180');
const brick=rgb('944c3b');
const darkBrick=rgb('7c4437');
const shade=rgb('544b3d');
const glass=rgb('466264');

const outline=[
 [13.57,10.82],[-16.25,9.40],[-16.44,6.25],[-21.88,6.52],[-21.81,-5.98],
 [-16.59,-6.43],[-16.19,-9.88],[16.60,-9.88],[16.86,3.66],[13.50,3.67],
];
/** The outline moved outward by `reach`, corner by corner. */
function grown(reach){
 return outline.map(([x,z],i)=>{
  const [ax,az]=outline[(i+outline.length-1)%outline.length],[bx,bz]=outline[(i+1)%outline.length];
  const a=Math.hypot(x-ax,z-az),b=Math.hypot(bx-x,bz-z);
  // Along this ring the outside lies at (dz, -dx).
  const [n,m]=[[(z-az)/a,(ax-x)/a],[(bz-z)/b,(x-bx)/b]];
  const share=reach/(1+n[0]*m[0]+n[1]*m[1]);
  return [x+(n[0]+m[0])*share,z+(n[1]+m[1])*share];
 });
}
function prism(out,slot,input,bottom,top,color){
 const ring=input.slice();
 const signedArea=ring.reduce((sum,p,i)=>sum+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0);
 if(signedArea<0)ring.reverse();
 for(const [i,[ax,az]] of ring.entries()){
  const [bx,bz]=ring[(i+1)%ring.length];
  const points=[[bx,bottom,bz],[ax,bottom,az],[ax,top,az],[bx,top,bz]];
  quad(out,slot,points,normalFor(...points.slice(0,3)),color);
 }
 const indices=earcut(ring.flat());
 for(let i=0;i<indices.length;i+=3){
  const points=indices.slice(i,i+3).map(j=>[ring[j][0],top,ring[j][1]]);
  if(normalFor(...points)[1]<0)points.reverse();
  out.addTriangle(slot,'palette:#ffffff',points,[0,1,0],points.map(p=>[p[0],p[2]]),color);
 }
}

function roof(out,x,z,w,d,y,rise,tall,color){
  const ring=(a,b,c)=>[[x-a,c,z-b],[x-a,c,z+b],[x+a,c,z+b],[x+a,c,z-b]];
  loft(out,'tile',[
    ring(w,d,y-.20),ring(w,d,y),ring(w*.79,d*.76,y+rise*.29),
    ring(w*(tall?.43:.29),d*(tall?.39:.22),y+rise*.47),
    ring(w*(tall?.20:.11),d*.045,y+rise),
  ],color);
}
function window(out,a,b,t,y,h,w){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
 const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
 const n=[dz,0,-dx];
 const at=(d,y,push=0)=>[x+dx*d+n[0]*push,y,z+dz*d+n[2]*push];
 const panel=[at(-w/2,y,.05),at(-w/2,y+h,.05),at(w/2,y+h,.05),at(w/2,y,.05)];
 if(normalFor(...panel.slice(0,3)).reduce((s,v,i)=>s+v*n[i],0)<0)panel.reverse();
 quad(out,'glass',panel,n,glass);
 const lintel=[at(-w/2-.14,y+h-.05,.1),at(w/2+.14,y+h-.05,.1),at(w/2+.14,y+h+.11,.1),at(-w/2-.14,y+h+.11,.1)];
 if(normalFor(...lintel.slice(0,3)).reduce((s,v,i)=>s+v*n[i],0)<0)lintel.reverse();
 quad(out,'trim',lintel,n,shade);
}
function build(out,detail){
 prism(out,'stone',grown(.05),-4.35,.43,stone);
 prism(out,'plaster',outline,.4,5.6,cream);
 prism(out,'plaster',grown(.07),2.95,3.13,rgb('bcab8f'));
 // Eaves a hand outside the walls; the two side bays have lower roofs of their own.
 roof(out,-1.35,.42,15.35,10.5,5.71,5.64,true,brick);
 roof(out,-19.10,.27,3.05,6.5,5.71,2.5,false,darkBrick);
 roof(out,14.55,-3.1,2.6,7.05,5.71,2.5,false,darkBrick);
 // Front edge slopes slightly in plan. Align the doorway to that actual edge.
 window(out,outline[0],outline[1],.455,.45,2.89,4.68);
 box(out,'stone',[-3.45,-.79,9.8],[3.46,.43,11.15],stone);
 for(const x of [-2.95,2.95]){
  box(out,'plaster',[x-.19,.43,10.57],[x+.19,3.72,10.96],cream);
  box(out,'stone',[x-.28,.43,10.47],[x+.28,.71,11.05],stone);
 }
 roof(out,0,10.38,3.79,.93,3.62,1.5,false,darkBrick);
 for(let i=0;i<3;i++) {
  const z=11.14+i*.66;
  box(out,'stone',[-3.43,-.78,z],[3.44,.322-i*.127,z+.67],stone);
 }
 if(detail===0)return;
 for(const [start,end,count] of [[0,1,9],[3,4,4],[6,7,10],[7,8,4]]){
  for(let i=0;i<count;i++){
   const t=(i+.58)/(count+.16);
   if(start===0&&t>.32&&t<.68)continue;
   for(const y of [1.18,3.79])window(out,outline[start],outline[end],t,y,1.39,1.63);
  }
 }
 for(const x of [-1.3,0,1.3]){
  const z=10.17+x*.0476;
  box(out,'trim',[x-.037,.46,z+.034],[x+.037,3.35,z+.093],shade);
 }
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
