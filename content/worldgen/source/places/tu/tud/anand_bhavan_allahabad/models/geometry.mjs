import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
  facade:{graph:'plaster_lime',slot:'wall',roughness:.83},
  stone:{graph:'stone_limestone',slot:'trim',roughness:.79},
  base:{graph:'stone_ashlar',slot:'foundation',roughness:.92},
  frame:{graph:'metal_painted',slot:'trim',roughness:.58,metallic:.11},
  dark:{localRef:'palette:#364747',name:'shadowed wood and glass',slot:'window',
    roughness:.62,baseColorFactor:[.22,.29,.30,1]},
};
const ivory=[.87,.84,.73], light=[.92,.91,.84], blue=[.51,.62,.64], darkBlue=[.37,.48,.51];
const yellow=[.89,.82,.64], shadow=[.48,.44,.37], dark=[.39,.51,.51], footer=[.69,.64,.54];
const at=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((n,i)=>n+t*(b[i]-n));
const radius=Math.PI*2;

function face(out,role,points,color,positiveY=false){
 let n=normalFor(points[0],points[1],points[2]);
 if(positiveY&&n[1]<0){points=points.toReversed();n=normalFor(points[0],points[1],points[2]);}
 if(points.length===4)quad(out,role,points,n,color);
 else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],color);
}
function slab(out,role,lo,hi,color){
 const ring=plan.outline;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  face(out,role,[at(b,lo),at(a,lo),at(a,hi),at(b,hi)],color);
 }
 for(let t=0;t<plan.triangles.length;t+=3){
  face(out,role,plan.triangles.slice(t,t+3).map(i=>at(ring[i],hi)),color,true);
 }
}
function sill(out,role,a,b,lo,hi,thickness,color){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(length<.065)return;
 const dx=(b[1]-a[1])*thickness/length,dz=(a[0]-b[0])*thickness/length;
 const p0=[a[0]-dx,a[1]-dz],p1=[a[0]+dx,a[1]+dz];
 const q0=[b[0]-dx,b[1]-dz],q1=[b[0]+dx,b[1]+dz];
 face(out,role,[at(p1,lo),at(q1,lo),at(q1,hi),at(p1,hi)],color);
 face(out,role,[at(q0,lo),at(p0,lo),at(p0,hi),at(q0,hi)],color);
 face(out,role,[at(p1,hi),at(q1,hi),at(q0,hi),at(p0,hi)],color,true);
}
function post(out,point,lo,hi,w,detail){
 const [x,z]=point;
 if(detail<2){
  box(out,'stone',[x-w*.32,lo,z-w*.32],[x+w*.32,hi,z+w*.32],blue);
  return;
 }
 box(out,'stone',[x-w*.59,lo,z-w*.59],[x+w*.59,lo+.12,z+w*.59],light);
 if(detail===3)box(out,'stone',[x-w*.45,lo+.12,z-w*.45],[x+w*.45,lo+.34,z+w*.45],ivory);
 tube(out,'stone',[x,lo+.30,z],[x,hi-.25,z],w*.34,blue,[4,5,8,8][detail]);
 box(out,'stone',[x-w*.51,hi-.29,z-w*.51],[x+w*.51,hi-.15,z+w*.51],ivory);
 box(out,'stone',[x-w*.65,hi-.16,z-w*.65],[x+w*.65,hi,z+w*.65],light);
}
function nodes(){
 const ring=plan.outline.map(p=>mix(p,[0,1.0],.033));
 const points=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3.1));
  for(let j=0;j<n;j++)points.push(mix(a,b,j/n));
 }
 return points;
}
function arch(out,a,b,spring,top,detail){
 const n=[4,3,6,8][detail];
 for(let i=0;i<n;i++){
  const t=i/n,u=(i+1)/n;
  const p=mix(a,b,.11+t*.78),q=mix(a,b,.11+u*.78);
  const py=spring+(top-spring)*Math.sin(t*Math.PI);
  const qy=spring+(top-spring)*Math.sin(u*Math.PI);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[1]-a[1])*.055/length,dz=(a[0]-b[0])*.055/length;
  const pt=(r,y,sign)=>[r[0]+sign*dx,y,r[1]+sign*dz];
  face(out,'stone',[pt(q,qy,1),pt(p,py,1),pt(p,top+.33,1),pt(q,top+.33,1)],light);
  if(detail>1){
   face(out,'stone',[pt(p,py,-1),pt(q,qy,-1),pt(q,top+.33,-1),pt(p,top+.33,-1)],ivory);
   face(out,'stone',[pt(p,py,1),pt(q,qy,1),pt(q,qy,-1),pt(p,py,-1)],blue);
  }
 }
}
function railBar(out,a,b,r,color){
 const [x,y,z]=a,[u,v,w]=b;
 const dx=u-x,dy=v-y,dz=w-z;
 const scale=r/(Math.hypot(dx,dy,dz)||1);
 const points=[[x-r*dy,y+dx*scale,z],[u-r*dy,v+dx*scale,w],[u+r*dy,v-dx*scale,w],[x+r*dy,y-dx*scale,z]];
 face(out,'frame',points,color);
 face(out,'frame',points.toReversed(),color);
}
function lattice(out,a,b,lo,hi,detail){
 sill(out,'stone',a,b,lo,lo+.085,.043,light);
 if(detail===1){
  sill(out,'stone',a,b,hi-.093,hi,.062,light);
  return;
 }
 sill(out,'stone',a,b,hi-.083,hi,.062,light);
 const n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/(detail===2?.66:.43)));
 for(let i=0;i<=n;i++){
  const p=mix(a,b,i/n);
  const atZ=Math.abs(a[0]-b[0])<.6;
  if(atZ){
   const [x,z]=p;
   const panel=[[x,lo,z-.025],[x,lo,z+.025],[x,hi,z+.025],[x,hi,z-.025]];
   face(out,'frame',panel,blue);
   face(out,'frame',panel.toReversed(),blue);
  }else railBar(out,at(p,lo+.055),at(p,hi-.05),.03,blue);
  if(detail<3||i===n||atZ)continue;
  const q=mix(a,b,(i+1)/n);
  const mid=(lo+hi)*.5;
  const cv=mix(p,q,.5);
  for(const sy of [-1,1]){
   railBar(out,at(p,mid),at(cv,mid+sy*.22),.023,light);
   railBar(out,at(cv,mid+sy*.22),at(q,mid),.023,light);
  }
 }
}
function glazing(out,detail){
 const tiers=[1.14,4.72];
 for(const y of tiers){
  for(const x of [-11.2,-7.7,-4.15,-.6,3.1,6.75,10.35]){
   for(const z of [-6.96,8.0]){
    if(detail>1)box(out,'stone',[x-1.0,y-.11,z-.115],[x+1.0,y+2.1,z+.12],ivory);
    box(out,'dark',[x-.82,y,z-.145],[x+.82,y+1.93,z+.15],dark);
    if(detail>1){
     for(const dx of [-.79,-.27,.27,.79])box(out,'frame',[x+dx-.047,y,z-.17],[x+dx+.047,y+1.96,z+.175],blue);
     box(out,'frame',[x-.81,y+1.26,z-.17],[x+.81,y+1.32,z+.175],blue);
    }
   }
  }
  if(detail<2)continue;
  for(const x of [-13.25,14.15])for(const z of [-5.2,-1.55,2.13,5.92]){
   box(out,'stone',[x-.105,y-.11,z-.88],[x+.104,y+2.11,z+.88],ivory);
   box(out,'dark',[x-.146,y,z-.72],[x+.146,y+1.95,z+.72],dark);
   box(out,'frame',[x-.155,y,z-.048],[x+.155,y+2.00,z+.048],blue);
  }
 }
}
function firstStorey(out,detail){
 slab(out,'base',plan.base,.16,footer);
 slab(out,'stone',.16,.5,ivory);
 box(out,'facade',[-13.24,.48,-6.99],[14.13,7.92,8.03],yellow);
 if(detail>0)glazing(out,detail);
 slab(out,'stone',3.50,3.80,blue);
 slab(out,'stone',3.80,3.99,light);
 slab(out,'stone',6.99,7.32,ivory);
 slab(out,'stone',7.32,7.53,light);
 slab(out,'facade',7.53,7.63,shadow);
 const pts=nodes();
 if(detail===0){
  for(let i=0;i<pts.length;i+=3)post(out,pts[i],.47,7.34,.53,detail);
  return;
 }
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length];
  post(out,a,.47,3.79,.52,detail);
  post(out,a,3.98,7.29,.47,detail);
  if(detail>1||a[1]>6){
   arch(out,a,b,2.63,3.42,detail);
   arch(out,a,b,6.15,6.96,detail);
  }
  const gate=a[0]>16.52&&b[0]>16.52&&Math.min(a[1],b[1])<3.9&&Math.max(a[1],b[1])>-.35;
  if(!gate&&detail>1)lattice(out,a,b,.51,1.12,detail);
  lattice(out,a,b,4.02,4.84,detail);
  if(detail>1)lattice(out,a,b,7.65,8.33,detail);
 }
}
function cap(out,role,center,rows,n,color){
 const ring=([r,y])=>Array.from({length:n},(_,i)=>[
  center[0]+r*Math.sin(i*radius/n),y,center[1]+r*Math.cos(i*radius/n),
 ]);
 const rings=rows.map(ring);
 for(let j=1;j<rings.length;j++){
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   face(out,role,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],color);
  }
 }
 for(let i=1;i<n-1;i++)face(out,role,[rings.at(-1)[0],rings.at(-1)[i],rings.at(-1)[i+1]],color,true);
}
function pavilion(out,detail){
 const center=[7.65,7.04];
 const size=[6,10,16,28][detail];
 cap(out,'stone',center,[[2.69,7.61],[2.69,7.88],[2.49,8.05]],size,light);
 const supports=Array.from({length:8},(_,i)=>[
  center[0]+2.03*Math.sin((i+.5)*radius/8),center[1]+2.03*Math.cos((i+.5)*radius/8),
 ]);
 for(let i=0;i<supports.length;i++){
  const a=supports[i],b=supports[(i+1)%supports.length];
  post(out,a,8.02,10.78,.42,detail);
  if(detail>0){
   arch(out,b,a,9.72,10.51,detail);
   lattice(out,b,a,8.07,8.77,detail);
  }
 }
 cap(out,'stone',center,[[2.56,10.69],[2.60,10.91],[2.44,11.09],[2.25,11.17]],size,light);
 cap(out,'facade',center,[[1.96,11.16],[2.10,11.55],[2.14,11.92],[1.98,12.35],[1.63,12.74],[1.14,13.12],[.59,13.39],[.31,13.61],[.18,13.80]],size,light);
 cap(out,'stone',center,[[.28,13.65],[.28,13.81],[.15,13.95],[.09,14.16],[.06,14.31]],size,light);
 if(detail===0)return;
 box(out,'facade',[-9.7,7.50,-4.5],[-5.9,8.79,-1.25],ivory);
 box(out,'stone',[-9.84,8.72,-4.66],[-5.76,8.94,-1.1],light);
}
function steps(out,detail){
 const {edges,innerX,threshold}=plan.approach;
 const count=[3,4,5,5][detail];
 for(let i=1;i<edges.length;i++){
  const [za,xa,ya]=edges[i-1], [zb,xb,yb]=edges[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const fa=innerX+(xa-innerX)*a,fb=innerX+(xb-innerX)*a;
   const ga=innerX+(xa-innerX)*b,gb=innerX+(xb-innerX)*b;
   const ha=threshold+(ya-threshold)*a,hb=threshold+(yb-threshold)*a;
   const qa=threshold+(ya-threshold)*b,qb=threshold+(yb-threshold)*b;
   face(out,'stone',[[fa,ha,za],[ga,ha,za],[gb,hb,zb],[fb,hb,zb]],ivory,true);
   face(out,'base',[[ga,j===count-1?qa-.38:qa,za],[ga,ha,za],[gb,hb,zb],[gb,j===count-1?qb-.38:qb,zb]],footer);
   const low=Math.min(ya,yb)-.55;
   if(i===1)face(out,'base',[[fa,low,za],[ga,low,za],[ga,ha,za],[fa,ha,za]],footer);
   if(i===edges.length-1)face(out,'base',[[gb,low,zb],[fb,low,zb],[fb,hb,zb],[gb,hb,zb]],footer);
  }
 }
}
function build(out,detail){
 firstStorey(out,detail);
 pavilion(out,detail);
 steps(out,detail);
}
export const buildSkyline=outward(out=>build(out,0));
export const buildDistrict=outward(out=>build(out,1));
export const buildStreet=outward(out=>build(out,2), { maxTriangles: 16000 });
export const buildCloseup=outward(out=>build(out,3));
