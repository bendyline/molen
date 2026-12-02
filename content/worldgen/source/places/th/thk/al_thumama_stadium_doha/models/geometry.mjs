import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import controls from './site-controls.json' with {type:'json'};

export const surfaces={
  base:{slot:'foundation',graph:'concrete_panel',roughness:.89},
  stone:{slot:'wall',graph:'stone_sandstone',roughness:.86},
  floor:{slot:'foundation',graph:'concrete_plain',roughness:.9},
  roof:{slot:'roof',graph:'metal_standing_seam',roughness:.66},
  seats:{slot:'wall',graph:'metal_painted',roughness:.73},
  glass:{slot:'window',graph:'window_grid',roughness:.51},
  cloth:{slot:'wall',localRef:'palette:#f4f3ef',name:'White stadium textile cladding',roughness:.83,metallic:.02},
};
const colors=Object.fromEntries(Object.entries({
  base:'bcad92',stone:'d5c29e',shadow:'8a8780',stoneBlue:'bcb6aa',white:'f2f1e9',offwhite:'e8e7e1',
  roof:'e6e6e3',slate:'a5a6a6',cut:'8e9191',light:'f0ede4',seat:'456991',seatBlue:'527ea3',
  seatDark:'285076',seatGrey:'9aa7ad',hall:'46616a',glass:'5e7784',rib:'cfd5d4',paving:'c5c0b1',
}).map(([k,v])=>[k,rgb(v)]));
const {outer,inner,edge,entry,footing,roofHeight,fieldFloor}=controls;
const tau=Math.PI*2;
const cross=([x,z],[a,b])=>x*b-z*a;
const lerp=(a,b,t)=>a+(b-a)*t;
const up=[0,1,0],down=[0,-1,0];
const ray=a=>[Math.cos(a),Math.sin(a)];
const outward=a=>[Math.cos(a),0,Math.sin(a)];
const polar=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
const gradeRing=edge.map(([x,,z])=>[x,z]);
const grades=edge.map(([,y])=>y);

function readRay(ring,a) {
  const d=ray(a);
  for(let i=0;i<ring.length;i++){
    const from=ring[i],to=ring[(i+1)%ring.length],side=[to[0]-from[0],to[1]-from[1]];
    const den=cross(d,side);
    if(Math.abs(den)<1e-9)continue;
    const dist=cross(from,side)/den,t=cross(from,d)/den;
    if(dist>0&&t>=-1e-8&&t<=1+1e-8)return {dist,i,t:Math.max(0,Math.min(1,t))};
  }
  throw new Error('Stadium footprint should enclose its aperture centre');
}
function skin(out,s,arr,tint,direction){
  for(const indices of [[0,1,2],[0,2,3]]){
    const points=indices.map(i=>arr[i]);
    const n=normalFor(points[0],points[1],points[2]);
    const facing=n.reduce((sum,v,i)=>sum+v*direction[i],0)>=0?n:n.map(v=>-v);
    out.addTriangle(s,'procedural-stadium-surface',points,facing,[[0,0],[1,0],[1,1]],tint);
  }
}
function ribbon(out,s,a,b,r0,r1,y0,y1,tint,n){
  skin(out,s,[polar(a,r0(a),y0(a)),polar(b,r0(b),y0(b)),
    polar(b,r1(b),y1(b)),polar(a,r1(a),y1(a))],tint,n);
}
const fixed=x=>()=>x;
const footahead=a=>readRay(outer,a).dist;
const opening=a=>readRay(inner,a).dist;
function grade(a){
 const {i,t}=readRay(gradeRing,a);
 return lerp(grades[i],grades[(i+1)%grades.length],t);
}
const wrapped=v=>v<0?v+tau:v;
const shellRadius=a=>Math.min(115.0,footahead(a)-2.45);
function wallRadius(a,t){
 return shellRadius(a)-10.8*(1-t)*(1-t)-4.1*t*t;
}
const rimRadius=a=>wallRadius(a,1);
const floorLip=a=>Math.min(footahead(a)-.55,wallRadius(a,0)+2.3);
const groundLip=a=>grade(a)+.05;
const darkBase=7.45;
function podium(out,tier){
 const step=[22,42,60,82][tier];
 const angles=[...outer.map(([x,z])=>Math.atan2(z,x)),...Array.from({length:step},(_,i)=>i*tau/step)]
  .map(wrapped).sort((a,b)=>a-b).filter((a,i,t)=>i===0||a-t[i-1]>1e-7);
 for(let i=0;i<angles.length;i++){
  const a=angles[i],b=angles[(i+1)%angles.length]+(i===angles.length-1?tau:0);
  const n=outward((a+b)*.5);
  const edge=a=>footahead(a)-.14;
  const plinth=a=>Math.min(floorLip(a)+.02,edge(a)-.22);
  ribbon(out,'base',a,b,edge,edge,fixed(footing),groundLip,colors.base,n);
  ribbon(out,'floor',a,b,edge,plinth,groundLip,a=>grade(a)+.45,colors.paving,up);
  const doorAngle=Math.abs(Math.cos((a+b)*.5))<.19;
  ribbon(out,doorAngle?'glass':'stone',a,b,plinth,a=>wallRadius(a,0)-.15,a=>grade(a)+.42,
   fixed(darkBase),doorAngle?colors.hall:colors.stone,n);
  if(tier>=1){
   ribbon(out,'floor',a,b,plinth,a=>wallRadius(a,0),fixed(darkBase),fixed(darkBase+.08),colors.base,up);
   if(doorAngle)
    ribbon(out,'glass',a,b,a=>plinth(a)+.04,a=>plinth(a)+.04,a=>grade(a)+.55,fixed(5.10),colors.glass,n);
  }
 }
}

function wallPoint(a,v,shift=0){
 return polar(a,wallRadius(a,v)+shift,lerp(darkBase,roofHeight,v));
}
function membrane(out,tier){
 const p=[26,42,80,120][tier],rows=[1,3,6,9][tier];
 for(let i=0;i<p;i++){
  const from=tau*i/p,to=tau*(i+1)/p,a=(from+to)*.5,n=outward(a);
  for(let r=0;r<rows;r++){
   const lo=r/rows,hi=(r+1)/rows,mid=(lo+hi)*.5;
   const color=(r%3===0||i%7===1)?colors.white:colors.offwhite;
   if(tier<2) {
    skin(out,'cloth',[wallPoint(from,lo),wallPoint(to,lo),wallPoint(to,hi),wallPoint(from,hi)],color,n);
    if(tier===1&&r===1)
     skin(out,'roof',[wallPoint(lerp(from,to,.33),mid-.036,.05),wallPoint(lerp(from,to,.67),mid-.036,.05),
      wallPoint(lerp(from,to,.67),mid+.036,.05),wallPoint(lerp(from,to,.33),mid+.036,.05)],colors.slate,n);
    continue;
   }
   const w=((i+r)%5===0?.25:.16),h=(hi-lo)*((r%3===0)?.29:.22);
   const socket=[wallPoint(a,mid-h),wallPoint(lerp(from,to,.5+w),mid),wallPoint(a,mid+h),wallPoint(lerp(from,to,.5-w),mid)];
   const corners=[wallPoint(from,lo),wallPoint(to,lo),wallPoint(to,hi),wallPoint(from,hi)];
   for(let j=0;j<4;j++){
    const k=(j+1)%4;
    skin(out,'cloth',[corners[j],corners[k],socket[k],socket[j]],color,n);
   }
   // Recessed translucent patch gives the woven diamond its physical depth.
   const d=[wallPoint(a,mid-h,-.19),wallPoint(lerp(from,to,.5+w),mid,-.19),
     wallPoint(a,mid+h,-.19),wallPoint(lerp(from,to,.5-w),mid,-.19)];
   skin(out,'cloth',d,r%4===0?colors.cut:colors.slate,n);
  }
 }
}

function roofProfile(a,t){
 const radius=lerp(rimRadius(a),opening(a),t);
 return polar(a,radius,roofHeight-8.35*t*t-.55*Math.sin(Math.PI*t));
}
function roofing(out,tier){
 const sections=[26,40,80,120][tier],depth=[2,4,6,9][tier];
 for(let i=0;i<sections;i++){
  const a=i*tau/sections,b=(i+1)*tau/sections,mid=(a+b)*.5;
  for(let j=0;j<depth;j++){
   const lo=j/depth,hi=(j+1)/depth;
   const color=(i%6===2&&j%5===1)?colors.offwhite:colors.roof;
   const p=[roofProfile(a,lo),roofProfile(b,lo),roofProfile(b,hi),roofProfile(a,hi)];
   skin(out,'roof',p,color,up);
   if(tier>=1){
    const under=p.map(([x,y,z])=>[x,y-.73,z]);
    skin(out,'roof',under,colors.light,down);
   }
  }
  const edge0=roofProfile(a,1),edge1=roofProfile(b,1);
  const reduce=([x,y,z])=>[x,y-.84,z];
  skin(out,'roof',[edge0,edge1,reduce(edge1),reduce(edge0)],colors.rib,outward(mid).map(v=>-v));
  if(tier>=2 && i%(sections/40)===0){
   const aa=a+.006;
   for(let j=0;j<depth;j++){
    const lo=j/depth,hi=(j+1)/depth;
    const beam=(theta,t)=>{const [x,y,z]=roofProfile(theta,t);return [x,y-1.3,z];};
    skin(out,'seats',[beam(a,lo),beam(aa,lo),beam(aa,hi),beam(a,hi)],colors.rib,down);
    skin(out,'roof',[beam(a,lo),beam(a,hi),reduce(roofProfile(a,hi)),reduce(roofProfile(a,lo))],
     colors.light,[-Math.sin(a),0,Math.cos(a)]);
   }
  }
 }
}

const courtEdge=a=>Math.min(39.62/Math.max(1e-9,Math.abs(Math.cos(a))),59.5/Math.max(1e-9,Math.abs(Math.sin(a))));
const lowerStart=a=>courtEdge(a)+6.1;
const seatingEnd=a=>shellRadius(a)-9.2;
function stands(out,tier){
 const slots=[20,34,50,70][tier],rows=[2,6,14,22][tier];
 const corners=[[-39.62,-59.5],[-39.62,59.5],[39.62,-59.5],[39.62,59.5]];
 const bearings=[...corners.map(([x,z])=>wrapped(Math.atan2(z,x))),...Array.from({length:slots},(_,i)=>i*tau/slots)].sort((a,b)=>a-b);
 for(let i=0;i<bearings.length;i++){
  const a=bearings[i],b=bearings[i+1]??tau,mid=(a+b)*.5;
  const n=outward(mid).map(v=>-v);
  ribbon(out,'floor',a,b,courtEdge,lowerStart,fixed(fieldFloor+.025),fixed(fieldFloor+.14),colors.paving,up);
  ribbon(out,'base',a,b,lowerStart,lowerStart,fixed(fieldFloor+.06),fixed(fieldFloor+.93),colors.stoneBlue,n);
  for(let j=0;j<rows;j++){
   const lo=j/rows,hi=(j+1)/rows;
   const step=t=>a=>lerp(lowerStart(a),seatingEnd(a),t);
   const y=t=>lerp(fieldFloor+.93,23.2,Math.pow(t,1.13));
   const aisle=i%9===2;
   const section=[colors.seat,colors.seatBlue,colors.seatDark,colors.seatBlue][Math.floor(i/3)%4];
   ribbon(out,aisle?'floor':'seats',a,b,step(lo),step(hi),fixed(y(lo)),fixed(y(lo)),aisle?colors.paving:section,up);
   ribbon(out,'base',a,b,step(hi),step(hi),fixed(y(lo)),fixed(y(hi)),colors.seatGrey,n);
  }
  ribbon(out,'floor',a,b,seatingEnd,a=>seatingEnd(a)+3.42,fixed(23.2),fixed(23.25),colors.paving,up);
 }
}

function eventEntries(out,tier){
  for(let g=0;g<2;g++){
   const row=entry.slice(g*5,g*5+5);
   const landingY=6.4,dz=g===0?-12:12;
   for(let i=0;i<row.length-1;i++){
    const a=row[i],b=row[i+1];
    const d=[a[0]*.97,landingY,a[2]+dz],c=[b[0]*.97,landingY,b[2]+dz];
    skin(out,'floor',[a,b,c,d],colors.paving,up);
    if(tier>=2){
     const ledge=([x,y,z])=>[x,y-.54,z];
     if(i===0)skin(out,'base',[a,d,ledge(d),ledge(a)],colors.base,[-1,0,0]);
     if(i===row.length-2)skin(out,'base',[b,c,ledge(c),ledge(b)],colors.base,[1,0,0]);
    }
   }
  }
}
function build(out,tier){
 podium(out,tier);
 stands(out,tier);
 membrane(out,tier);
 roofing(out,tier);
 eventEntries(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
