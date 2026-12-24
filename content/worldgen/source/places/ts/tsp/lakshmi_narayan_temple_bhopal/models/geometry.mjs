import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  ochre:{ graph:'plaster_lime', slot:'wall', roughness:.91 },
  red:{ graph:'stone_sandstone', slot:'trim', roughness:.87 },
  cream:{ graph:'stone_limestone', slot:'trim', roughness:.85 },
  footing:{ graph:'stone_ashlar', slot:'foundation', roughness:.94 },
  stair:{ graph:'stone_limestone', slot:'foundation', roughness:.91 },
  recess:{ localRef:'palette:#4c382b', name:'shaded openings', slot:'window', roughness:.87,baseColorFactor:[.36,.28,.22,1] },
  metal:{ graph:'metal_painted', slot:'trim', roughness:.68, metallic:.28 },
};
const c={
  ochre:[.93,.73,.32], light:[1,.82,.46], shadow:[.73,.56,.27],
  red:[.72,.38,.28], border:[.85,.50,.34], deep:[.52,.27,.23],
  cream:[.96,.87,.68], base:[.73,.66,.49], stairs:[.73,.67,.59],
  glass:[.27,.23,.19], gold:[.68,.54,.35],
};
const tau=Math.PI*2;
const at=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function face(out,role,points,color,up=false){
 let normal=normalFor(points[0],points[1],points[2]);
 if(up&&normal[1]<0){points=points.toReversed();normal=normalFor(points[0],points[1],points[2]);}
 if(points.length===4)quad(out,role,points,normal,color);
 else out.addTriangle(role,'palette:#ffffff',points,normal,[[0,0],[1,0],[.5,1]],color);
}
function shell(out,part,role,low,high,color,cap=true){
 const {ring,tri}=part;
 const signed=ring.reduce((sum,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length];
  return sum+x*v-u*z;
 },0);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const loop=[at(b,low),at(a,low),at(a,high),at(b,high)];
  face(out,role,signed>0?loop:loop.toReversed(),color);
 }
 if(cap)for(let i=0;i<tri.length;i+=3)face(out,role,tri.slice(i,i+3).map(i=>at(ring[i],high)),color,true);
}
function square(x,z,r,y){
 return [[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z-r]];
}
function tiers(out,x,z,profile,role,col){
 for(let i=1;i<profile.length;i++){
  const [y0,r0]=profile[i-1],[y1,r1]=profile[i];
  const lo=square(x,z,r0,y0),hi=square(x,z,r1,y1);
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   face(out,role,[lo[j],lo[k],hi[k],hi[j]],j===1||j===2?col.map(v=>v*.91):col);
  }
 }
 const [y,r]=profile.at(-1);
 face(out,role,square(x,z,r,y),col,true);
}
function frame(x,z,nx=0,nz=1){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function span(p,u){return (x,y,d)=>p(u+x,y,d);}
function strip(out,p,u0,u1,y0,y1,role,col,d=.065){
 face(out,role,[p(u0,y0,d),p(u1,y0,d),p(u1,y1,d),p(u0,y1,d)],col);
}
function arch(out,p,width,lo,y,rise,detail){
 const n=[4,6,8,12][detail];
 const outline=i=>{
  const a=Math.PI*i/n;
  return [-width*Math.cos(a),y+rise*Math.sin(a)];
 };
 const thick=.12;
 strip(out,p,-width,width,lo,y,'recess',c.glass,.041);
 for(let i=1;i<=n;i++){
  const [a,b]=outline(i-1),[u,v]=outline(i);
  face(out,'recess',[p(0,y-.005,.041),p(u,v,.041),p(a,b,.041)],c.glass);
  face(out,'cream',[p(a,b,.080),p(u,v,.080),p(u*(1+thick/width),v+thick*Math.sin(Math.PI*i/n),.112),p(a*(1+thick/width),b+thick*Math.sin(Math.PI*(i-1)/n),.112)],c.cream);
 }
 for(const side of [-1,1]){
  const outer=(width+thick)*side,inner=width*side;
  strip(out,p,Math.min(outer,inner),Math.max(outer,inner),lo,y,'red',c.border,.089);
 }
}
function column(out,p,y0,y1,thick,detail){
 const pos=p(0,0,0);
 const b=(role,w,lo,hi,color)=>box(out,role,[pos[0]-w,lo,pos[2]-w],[pos[0]+w,hi,pos[2]+w],color);
 b('ochre',thick,y0,y1,c.light);
 b('red',thick+.10,y0,y0+.21,c.red);
 b('cream',thick+.067,y1-.35,y1-.19,c.cream);
 b('red',thick+.13,y1-.19,y1+.015,c.border);
 if(detail>1)for(const u of [-.36,.36]) strip(out,p,-thick*.1+u,thick*.1+u,y0+.23,y1-.36,'cream',c.cream,thick+.007);
}
function vOffset(p,u,d){
 return (x,y,depth)=>p(x+u,y,d+(depth??0));
}
function porch(out,p,width,low,high,depth,detail){
 const u=width/2;
 const bounds=d=>[p(-u,low,d),p(u,low,d)];
 for(const t of [-.81,.81]) column(out,vOffset(p,u*t,0),low,high,.33,detail);
 const a=p(-u,high+.02,.13),b=p(u,high+.02,.13);
 const c0=p(-u,high+.02,-depth),d=p(u,high+.02,-depth);
 const peak=p(0,high+1.78,.13),ridge=p(0,high+1.78,-depth);
 face(out,'red',[a,b,peak],c.red);
 face(out,'red',[a,peak,ridge,c0],c.red,true);
 face(out,'red',[peak,b,d,ridge],c.deep,true);
 strip(out,p,-u,u,high-.19,high+.08,'cream',c.cream,.16);
 if(detail>0){
  tube(out,'cream',a,peak,.087,c.cream,4);
  tube(out,'cream',peak,b,.087,c.cream,4);
  const pi=p(0,high+1.12,.145);
  tube(out,'red',p(0,high+.48,.147),pi,.10,c.border,4);
 }
 const [l,r]=bounds(.04);
 face(out,'stair',[l,r,p(u,low,-depth),p(-u,low,-depth)],c.stairs,true);
}
function dome(out,x,z,profile,detail,role,color){
 const count=[6,8,12,16][detail];
 const rings=profile.map(([y,r])=>Array.from({length:count},(_,i)=>[
  x+Math.sin(tau*i/count)*r,y,z+Math.cos(tau*i/count)*r,
 ]));
 for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
  const k=(i+1)%count;
  face(out,role,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],color);
 }
 const last=rings.at(-1);
 for(let i=1;i<count-1;i++)face(out,role,[last[0],last[i],last[i+1]],color,true);
}
function shikhara(out,x,z,y,r,h,detail,main){
 if(detail===0&&!main){
  tiers(out,x,z,[[y,r],[y+.17,r*1.025],[y+h*.45,r*.77],[y+h*.82,r*.36],[y+h,.09]],'red',c.red);
  return;
 }
 const envelope=[[0,1],[.055,1.05],[.101,1.02],[.14,.96],[.29,.89],[.43,.79],
  [.57,.67],[.7,.53],[.81,.39],[.89,.26],[.935,.19],[.96,.19]];
 tiers(out,x,z,envelope.map(([v,u])=>[y+v*h,r*u]),'ochre',c.light);
 const bandCount=main?[2,6,8,10][detail]:[1,3,5,6][detail];
 for(let i=0;i<bandCount;i++){
  const t=(i+.8)/(bandCount+1.45)*.84;
  const k=envelope.findIndex(([v])=>v>t);
  const [a,b]=envelope[k-1],[d,e]=envelope[k];
  const w=(b+(e-b)*(t-a)/(d-a))*r;
  const dY=main?.14:.09;
  tiers(out,x,z,[[y+t*h,w+.11],[y+t*h+dY,w+.12],[y+t*h+dY*1.43,w-.006]],'cream',c.cream);
 }
 if(detail>0&&main){
  for(const [nx,nz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   let prev;
   for(const [v,u] of envelope.slice(1,-1)){
    const w=r*u;
    const p=frame(x+nx*(w+.035),z+nz*(w+.035),nx,nz);
    const now=[p(-w*.36,y+v*h,.02),p(w*.36,y+v*h,.02)];
    if(prev)face(out,'ochre',[prev[0],prev[1],now[1],now[0]],c.deep);
    prev=now;
   }
  }
 }
 dome(out,x,z,[[y+h*.95,r*.16],[y+h*.974,r*.21],[y+h*.993,r*.16],[y+h,r*.11]],detail,'cream',c.cream);
 dome(out,x,z,[[y+h,r*.05],[y+h+.18,r*.047],[y+h+.29,r*.08],[y+h+.44,r*.06],[y+h+.62,.05]],detail,'metal',c.gold);
}
function stepRun(out,fit,count,rotate=false){
 const {threshold,start,edges}=fit;
 const point=([x,y,z])=>rotate?[-z,y,x]:[x,y,z];
 const draw=(role,points,color,up=false)=>face(out,role,points.map(point),color,up);
 for(let i=1;i<edges.length;i++){
  const [x,z,y]=edges[i-1],[u,v,w]=edges[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const A=mix([x,threshold,start],[x,y,z],a),B=mix([u,threshold,start],[u,w,v],a);
   const D=mix([u,threshold,start],[u,w,v],b),E=mix([x,threshold,start],[x,y,z],b);
   const topD=[D[0],B[1],D[2]],topE=[E[0],A[1],E[2]];
   draw('stair',[A,B,topD,topE],c.stairs,true);
   draw('footing',[j===count-1?[x,E[1]-.32,E[2]]:E,j===count-1?[u,D[1]-.32,D[2]]:D,topD,topE],c.base);
   const bottom=Math.min(y,w)-.45;
   if(i===1)draw('footing',[[x,bottom,A[2]],[x,bottom,E[2]],topE,A],c.base);
   if(i===edges.length-1)draw('footing',[[u,bottom,D[2]],[u,bottom,B[2]],B,topD],c.base);
  }
 }
}
function northWalk(out){
 // Use the opposite end of the same rotated step frame.
 const {start,threshold,edges}=plan.north;
 stepRun(out,{start:-start,threshold,edges:edges.map(([z,x,y])=>[z,-x,y])},6,true);
}
function wallFeatures(out,detail){
 const p=frame(0,20.655);
 arch(out,p,1.50,1.00,3.75,1.23,detail);
 const porchFrame=frame(0,22.69);
 porch(out,porchFrame,4.48,plan.step.threshold,5.80,2.62,detail);
 for(const side of detail===0?[]:[-1,1]){
  const sidePort=frame(side*(side<0?12.01:15.12),side<0?2.26:3.40,side,0);
  porch(out,sidePort,side<0?3.62:5.52,.94,4.95,side<0?1.20:4.69,detail);
  const door=frame(side*11.205,side<0?2.25:3.45,side,0);
  arch(out,door,1.04,1.15,3.13,.88,detail);
 }
 if(detail===0)return;
 // Project the window and wall bands directly onto the surveyed stepped lower hall shell.
 const ring=plan.body.ring;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
  if(len<2.3)continue;
  const p=frame((x+u)/2,(z+v)/2,dz/len,-dx/len);
  const half=len*.5;
  const n=Math.max(1,Math.round(len/3.1));
  for(const [y,h,role,col] of [[1.47,.17,'red',c.border],[4.94,.16,'cream',c.cream],[5.79,.21,'red',c.deep],[6.24,.16,'cream',c.cream]]){
   strip(out,p,-half+.011,half-.011,y,y+h,role,col,.063);
  }
  if(len<3.1)continue;
  for(let j=0;j<n;j++){
   const offset=(j+.5)*len/n-half;
   const bay=span(p,offset);
   const [bayX,,bayZ]=bay(0,0);
   const eastDoor=Math.abs(bayZ-20.66)<.07&&Math.abs(bayX)<2.1;
   const southDoor=Math.abs(bayX+11.2)<.32&&Math.abs(bayZ-2.25)<1.90;
   const northDoor=Math.abs(bayX-11.2)<.32&&Math.abs(bayZ-3.45)<1.90;
   if(eastDoor||southDoor||northDoor)continue;
   arch(out,bay,.49,2.05,3.78,.55,detail);
   if(detail>1){
    strip(out,bay,-.68,.68,1.95,2.06,'red',c.red,.073);
    strip(out,bay,-.69,-.59,2.07,4.22,'red',c.border,.091);
    strip(out,bay,.59,.69,2.07,4.22,'red',c.border,.091);
   }
  }
 }
}
function temple(out,detail){
 if(detail===0){
  shell(out,plan.whole,'footing',plan.base,.79,c.base,false);
  shell(out,plan.whole,'red',.79,.88,c.red);
 }else{
  shell(out,plan.whole,'footing',plan.base,plan.base+.065,c.base);
  for(const part of plan.plinth){
   shell(out,part,'footing',plan.base+.065,.79,c.base,false);
   shell(out,part,'red',.79,.88,c.red);
  }
 }
 shell(out,plan.body,'ochre',.87,6.47,c.ochre);
 shell(out,plan.body,'red',6.47,6.73,c.red);
 box(out,'ochre',[-8.36,6.72,-17.02],[8.12,8.74,13.55],c.light);
 box(out,'red',[-8.62,8.62,-17.28],[8.38,8.95,13.81],c.red);
 box(out,'cream',[-8.70,8.95,-17.36],[8.46,9.13,13.89],c.cream);
 box(out,'ochre',[-6.35,6.64,-21.02],[5.42,10.62,-9.49],c.shadow);
 tiers(out,-.39,-15.40,[[10.29,5.23],[10.52,5.47],[11.2,5.08],[11.5,4.92]],'cream',c.cream);
 shikhara(out,-.39,-15.4,11.5,4.64,13.06,detail,true);
 for(const [x,z] of [[-6.66,-5.39],[6.26,-5.39],[-6.66,10.35],[6.26,10.35]]){
  tiers(out,x,z,[[9.13,1.44],[9.32,1.59],[9.95,1.40]],'ochre',c.light);
  shikhara(out,x,z,9.95,1.41,3.31,detail,false);
 }
 if(detail>1){
  for(const [side,a,b,z] of [[-1,-8.38,8.15,13.58],[1,-8.36,8.12,-17.04]]){
   const p=frame(0,z,0,-side);
   for(let i=0;i<12;i++){
    const x=a+(i+.5)*(b-a)/12;
    strip(out,p,x-.15,x+.15,7.04,8.4,'red',c.border);
   }
  }
 }
 wallFeatures(out,detail);
 stepRun(out,plan.step,[3,5,8,8][detail]);
 if(detail>0){
  stepRun(out,plan.south,[0,5,14,16][detail],true);
  northWalk(out);
 }
}
export const buildSkyline=out=>temple(out,0);
export const buildDistrict=out=>temple(out,1);
export const buildStreet=out=>temple(out,2);
export const buildCloseup=out=>temple(out,3);
