import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {box} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {sphere,beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {face,ring,palette,surface,edge,panel,arch} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces={wall:surface('wall','plaster_lime'),stone:surface('trim','stone_limestone_raw'),metal:surface('trim','metal_painted'),roof:surface('roof','metal_painted'),wood:surface('door','wood_plain')};
const c=palette({wall:'f0e6ce',trim:'eee9dd',relief:'b9b9aa',foot:'b8b4a5',metal:'4f594f',roof:'74786e',dark:'62655e'});
const B=(o,s,x0,y0,z0,x1,y1,z1,col)=>box(o,s,[x0,y0,z0],[x1,y1,z1],col);
const W=11.57,D=4.38,R=3.3,S=9.4,TOP=22.05;
function cylinder(o,x,z,ys,tier,col=c.trim){ring(o,'stone',[x,z],tier===0&&ys.length>3?[ys[0],ys[3],ys[ys.length-1]]:ys,[5,8,12,16][tier],col);}
function facade(z,sign){return {normal:[0,0,sign],p:(x,y,offset=0)=>[x,y,z+offset*sign]};}
function trim(o,w,x0,x1,y0,y1,depth,col=c.trim){panel(o,'stone',w,x0,x1,y0,y1,depth,col);}
function reliefPerson(o,w,x,y,h,tier,pose=0){
 const q=(a,b,d)=>w.p(a,b,d);const normal=w.normal;
 face(o,'stone',[q(x-.2*h,y,.07),q(x+.2*h,y,.07),q(x+.14*h,y+.64*h,.16),q(x-.12*h,y+.64*h,.16)],normal,c.relief);
 if(tier>=2){sphere(o,'stone',q(x,y+.83*h,.17),[.13*h,.16*h,.09*h],c.relief,6,4);beam(o,'stone',q(x-.1*h,y+.6*h,.16),q(x-.32*h,y+(.32+.15*pose)*h,.12),.1*h,.08*h,c.relief);beam(o,'stone',q(x+.1*h,y+.61*h,.16),q(x+.31*h,y+(.35-.1*pose)*h,.12),.1*h,.08*h,c.relief);}
}
function reliefPanel(o,w,x0,x1,y0,y1,tier,people){
 panel(o,'stone',w,x0,x1,y0,y1,.025,c.relief);
 for(const[a,b,l,h]of [[x0-.1,x1+.1,y0-.1,y0+.045],[x0-.1,x1+.1,y1-.04,y1+.1],[x0-.1,x0+.04,y0,y1],[x1-.04,x1+.1,y0,y1]])trim(o,w,a,b,l,h,.12);
 if(tier>=2)for(let i=0;i<people;i++)reliefPerson(o,{...w,p:(x,y,d)=>w.p(x,y,d+.05)},x0+(i+.5)*(x1-x0)/people,y0+.15,(y1-y0)*(.71+.06*(i%2)),tier,(i%3)-1);
}
function medallion(o,w,x,y,tier){
 const n=[8,10,16,20][tier],a=[];
 for(let i=0;i<n;i++){const t=i*2*Math.PI/n;a.push(w.p(x+Math.cos(t)*.94,y+Math.sin(t)*.94,.045));}
 face(o,'stone',a,w.normal,c.relief);
 for(let i=0;i<n;i++){const t=i*2*Math.PI/n,u=(i+1)*2*Math.PI/n;face(o,'stone',[w.p(x+Math.cos(t)*.94,y+Math.sin(t)*.94,.08),w.p(x+Math.cos(u)*.94,y+Math.sin(u)*.94,.08),w.p(x+Math.cos(u)*1.07,y+Math.sin(u)*1.07,.14),w.p(x+Math.cos(t)*1.07,y+Math.sin(t)*1.07,.14)],w.normal,c.trim);}
 if(tier>=2)reliefPerson(o,w,x,y-.77,1.55,tier,1);
}
function figure(o,x,z,tier){
 B(o,'stone',x-.36,16.17,z-.35,x+.36,16.35,z+.35,c.foot);
 cylinder(o,x,z,[[16.35,.34],[17.6,.23],[17.9,.26]],tier,c.relief);
 sphere(o,'stone',[x,18.18,z],[.2,.27,.2],c.relief,tier<2?6:8,4);
 if(tier>=1){beam(o,'stone',[x-.18,17.6,z],[x-.39,16.8,z+.08],.17,.18,c.relief);beam(o,'stone',[x+.18,17.6,z],[x+.43,17.0,z+.12],.17,.18,c.relief);}
}
function shutter(o,w,x,y,width,height,tier){
 panel(o,'wood',w,x-width/2,x+width/2,y,y+height,.035,c.metal);
 if(tier>=1){for(const dx of[-width/2,width/2])trim(o,w,x+dx-.035,x+dx+.035,y,y+height,.065,c.foot);trim(o,w,x-width/2,x+width/2,y-.05,y+.03,.085,c.foot);}
 if(tier>=3)for(let yy=y+.1;yy<y+height;yy+=.15)panel(o,'wood',w,x-width/2+.05,x+width/2-.05,yy,yy+.025,.06,c.dark);
}
function build(o,tier){
 // Independent side masses leave the native north/south path physically open.
 for(const side of[-1,1]){
  const lo=side<0?-W:R,hi=side<0?-R:W;
  B(o,'wall',lo,-.55,-D,hi,14.1,D,c.wall);
  B(o,'stone',lo-.08,-.48,-D-.08,hi+.08,.26,D+.08,c.foot);
 }
 const N=[8,12,20,28][tier];
 for(let i=0;i<N;i++){
  const a=Math.PI*i/N,b=Math.PI*(i+1)/N,x0=R*Math.cos(a),x1=R*Math.cos(b),y0=S+R*Math.sin(a),y1=S+R*Math.sin(b);
  for(const sign of[-1,1])face(o,'wall',[[x0,y0,sign*D],[x1,y1,sign*D],[x1,14.1,sign*D],[x0,14.1,sign*D]],[0,0,sign],c.wall);
  // Barrel soffit. Its normal faces the open passage.
  face(o,'wall',[[x0,y0,-D],[x0,y0,D],[x1,y1,D],[x1,y1,-D]],[-Math.cos((a+b)/2),-Math.sin((a+b)/2),0],c.trim);
 }
 B(o,'wall',-W,14.1,-D,W,21.75,D,c.wall);
 // Continuous stepped entablature, plus projected blocks over every column.
 B(o,'wall',-W-.25,14.1,-D-.25,W+.25,15.97,D+.25,c.wall);
 for(const[y0,y1,pad]of[[13.95,14.2,.12],[14.3,14.51,.24],[15.25,15.48,.4],[15.7,16.0,.67],[21.55,21.72,.15]])B(o,'stone',-W-pad,y0,-D-pad,W+pad,y1,D+pad,c.trim);
 B(o,'roof',-W+.2,21.76,-D+.2,W-.2,21.81,D-.2,c.roof);
 for(const side of[-1,1]){B(o,'stone',-W-.5,21.9,side*D-.25,W+.5,22.05,side*D+.25,c.trim);B(o,'stone',side*W-.25,21.9,-D+.25,side*W+.25,22.05,D-.25,c.trim);}
 for(const side of[-1,1]){
  const w=facade(side*D,side);
  for(const x of[-10.05,-4.25,4.2,10.05]){
   B(o,'wall',x-.87,-.5,Math.min(side*D,side*6.6),x+.87,tier===0?3.14:3.05,Math.max(side*D,side*6.6),c.wall);
   B(o,'stone',x-.93,.0,side*5.55-.98,x+.93,.28,side*5.55+.98,c.foot);
   if(tier>0)B(o,'stone',x-.94,2.93,side*5.55-.98,x+.94,3.14,side*5.55+.98,c.trim);
   cylinder(o,x,side*5.6,[[3.14,.67],[3.38,.67],[3.51,.56],[3.63,.54],[13.27,.45],[13.37,.59],[13.92,.7]],tier);
   B(o,'stone',x-.74,13.93,side*5.6-.74,x+.74,14.15,side*5.6+.74,c.trim);
   if(tier>=2)for(let k=0;k<8;k++){const a=k*Math.PI/4;beam(o,'stone',[x+.51*Math.cos(a),13.38,side*5.6+.51*Math.sin(a)],[x+.7*Math.cos(a),13.85,side*5.6+.7*Math.sin(a)],.15,.17,c.relief);}
   B(o,'wall',x-.79,14.12,Math.min(side*D,side*6.09),x+.79,15.97,Math.max(side*D,side*6.09),c.wall);
   for(const[y0,y1,pad]of(tier===0?[[15.7,16,.99]]:[[14.1,14.3,.79],[14.3,14.51,.86],[15.25,15.48,.99],[15.7,16,.99]]))B(o,'stone',x-pad,y0,side*5.3-pad,x+pad,y1,side*5.3+pad,c.trim);
  }
  // Four statues in total, one on each inner column on the two main elevations.
  for(const x of[-4.25,4.2])if(tier>=1)figure(o,x,side*5.3,tier);
  if(tier>=1)for(const x of[-7.1,7.1]){medallion(o,w,x,6.45,tier);reliefPanel(o,w,x-1.89,x+1.89,10.9,13.25,tier,4);}
  for(const [l,r]of[[-W,-R],[R,W]])trim(o,w,l,r,9.64,9.82,.09);
  // Arch rim above spring, open throughout.
  for(let i=0;i<N;i++){const a=i*Math.PI/N,b=(i+1)*Math.PI/N;face(o,'stone',[w.p(R*Math.cos(a),S+R*Math.sin(a),.045),w.p(R*Math.cos(b),S+R*Math.sin(b),.045),w.p((R+.3)*Math.cos(b),S+(R+.3)*Math.sin(b),.14),w.p((R+.3)*Math.cos(a),S+(R+.3)*Math.sin(a),.14)],w.normal,c.trim);}
  if(side>0&&tier>=1){reliefPanel(o,w,-3.6,3.6,17.0,19.1,tier,10);for(const x of[-7.4,7.4])reliefPanel(o,w,x-1.85,x+1.85,17.0,19.1,tier,5);}
  else if(side<0){if(tier===0)panel(o,'wood',w,-7.9,8.85,17.2,19.65,.035,c.metal);else for(const x of[-7.3,-4.2,-1.05,2.05,5.2,8.25])shutter(o,w,x,17.2,1.23,2.45,tier);}
  trim(o,w,-9.8,9.8,19.65,19.78,.06);
  for(const x of[-10.8,10.8])B(o,'wall',x-.6,16,side*D-.28,x+.6,22.1,side*D+.28,c.wall);
 }
 // Side windows and the accessible doors inside the passage; these are panels, not fake holes.
 for(const side of[-1,1]){
  const w=edge([side*W,side*D],[side*W,-side*D],-1);
  for(const y of(tier===0?[17.15]:[1.1,8.4,12.4,17.15]))for(const u of[2.2,6.4])shutter(o,w,u,y,.95,y>16?2.3:1.25,tier);
  const inner=edge([side*R,-side*D],[side*R,side*D],-1);
  arch(o,inner,D,0.05,5.7,1.22,1.22,.02,tier,{inner:c.wall,trim:c.trim,width:.13},{inner:'wall',trim:'stone'});
  shutter(o,inner,D,.05,1.35,4.4,tier);
 }
 // The photographed 81 coffer field: nine bands around the arch and nine along its depth.
 if(tier>=2)for(let j=0;j<9;j++)for(let k=0;k<9;k++){
  const a=(j+.12)*Math.PI/9,b=(j+.88)*Math.PI/9,z0=-D+(k+.13)*2*D/9,z1=-D+(k+.87)*2*D/9,r=R-.035;
  const p=(t,z,rad=r)=>[Math.cos(t)*rad,S+Math.sin(t)*rad,z];
  const n=[-Math.cos((a+b)/2),-Math.sin((a+b)/2),0];
  for(const[t,u,v,q]of[[a,a+.025,z0,z1],[b-.025,b,z0,z1],[a,b,z0,z0+.075],[a,b,z1-.075,z1]])face(o,'stone',[p(t,v),p(t,q),p(u,q),p(u,v)],n,c.relief);
  if(tier>=3)sphere(o,'stone',p((a+b)/2,(z0+z1)/2,R-.04),[.085,.085,.085],c.trim,5,4);
 }
}
export const buildSkyline=o=>build(o,0);
export const buildDistrict=o=>build(o,1);
export const buildStreet=o=>build(o,2);
export const buildCloseup=o=>build(o,3);
export const buildMaster=buildCloseup;
export const reconstruction={height:22.1,facadeWidth:23.14,coreDepth:8.76,columnEnvelopeDepth:13.44,openingWidth:6.6,springHeight:9.4,archTop:12.7,method:'Footprint from the exact PMTiles building. Above-ground ratios and minor details reconstructed from ordinary south/north daylight photographs; archive 5m height rejected. Sculptural scenes use original simplified medium-fi relief figures rather than scanned replicas.'};
