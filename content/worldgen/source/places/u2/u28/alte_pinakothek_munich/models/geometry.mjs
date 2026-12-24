import fit from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
 brick:{graph:'brick_longformat',slot:'wall',roughness:.9},
 stone:{graph:'stone_sandstone_raw',slot:'foundation',roughness:.93},
 cornice:{graph:'stone_limestone',slot:'trim',roughness:.87},
 copper:{graph:'metal_copper',slot:'roof',roughness:.79,baseColorFactor:[.62,.64,.62,1]},
 iron:{graph:'metal_painted',slot:'trim',roughness:.82},
 glazing:{localRef:'palette:#566067',name:'historic dark glazing',slot:'window',baseColorFactor:[.5,.55,.58,1],roughness:.47},
 sky:{localRef:'palette:#86a3ad',name:'roof lantern glazing',slot:'window',baseColorFactor:[.63,.76,.79,1],roughness:.5},
 oak:{localRef:'palette:#50382a',name:'wood entrance doors',slot:'door',baseColorFactor:[.57,.47,.37,1],roughness:.83},
};
const c={
 original:[.94,.746,.492],west:[.872,.66,.427],north:[.96,.765,.535],repair:[.882,.697,.574],
 seam:[.887,.674,.531],sand:[.567,.582,.518],darkSand:[.487,.506,.452],trim:[.756,.749,.656],
 copper:[.299,.371,.354],cap:[.367,.429,.407],iron:[.293,.317,.3],glass:[.385,.438,.464],
 lowGlass:[.315,.355,.367],glassSky:[.513,.652,.68],rail:[.413,.432,.435],door:[.46,.346,.274],
 steps:[.72,.697,.647],
};
const {shell,entry}=fit;
const {ring,eave}=shell;
const next=(r,i)=>r[(i+1)%r.length];
const on=([x,z],h)=>[x,h,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=([a,b])=>{const n=Math.hypot(a,b);return [a/n,b/n];};
function face(out,name,points,col,up=false){
 let n=normalFor(...points.slice(0,3));
 if(up&&n[1]<0){
  points=points.toReversed();
  n=normalFor(...points.slice(0,3));
 }
 if(points.length===4)quad(out,name,points,n,col);
 else out.addTriangle(name,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],col);
}
function wall(out,name,a,b,y,h,col){
 face(out,name,[on(b,y),on(a,y),on(a,h),on(b,h)],col);
}
function frame(a,b){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),[x,z]=unit([b[0]-a[0],b[1]-a[1]]);
 return {len,at:(u,y,d=0)=>[a[0]+x*u-z*d,y,a[1]+z*u+x*d]};
}
function rect(out,name,p,a,b,l,h,col,d=.061){
 face(out,name,[p(a,l,d),p(b,l,d),p(b,h,d),p(a,h,d)],col);
}
function arch(out,p,u,r,low,spring,detail,role='glazing',col=c.glass,depth=.091){
 const points=[[u-r,low],[u+r,low],[u+r,spring]];
 const segments=detail===0?3:detail===1?5:10;
 for(let i=1;i<=segments;i++){
  const a=i*Math.PI/segments;
  points.push([u+r*Math.cos(a),spring+r*Math.sin(a)]);
 }
 points.push([u-r,low]);
 for(let i=1;i<points.length-2;i++)face(out,role,
  [points[0],points[i],points[i+1]].map(([x,y])=>p(x,y,depth)),col);
}
function windowArch(out,f,x,w,lo,sp,detail,plain=false){
 if(detail===0){arch(out,f,x,w,lo,sp,detail);return;}
 if(!plain){
  arch(out,f,x,w+.127,lo-.118,sp,detail,'cornice',c.trim,.044);
 }else arch(out,f,x,w+.075,lo-.057,sp,detail,'iron',c.iron,.041);
 arch(out,f,x,w,lo,sp,detail,'glazing',c.glass,.086);
 if(detail>1){
  rect(out,'iron',f,x-.039,x+.039,lo,sp+w-.16,c.iron,.106);
  rect(out,'iron',f,x-w,x+w,sp-.044,sp+.04,c.iron,.111);
  if(!plain)rect(out,'cornice',f,x-w-.192,x+w+.192,lo-.166,lo-.055,c.trim,.126);
 }
}
function shellWalls(out){
 for(const [i,a] of ring.entries()){
  const b=next(ring,i);
  wall(out,'stone',a,b,shell.base,3.45,c.darkSand);
  wall(out,'brick',a,b,3.45,eave, i===8?c.original:i===2?c.north:c.west);
  const f=frame(b,a);
  for(const [lo,hi,col] of [[3.39,3.60,c.sand],[9.08,9.30,c.trim],[17.49,17.64,c.trim],[18.33,18.67,c.sand]])
   rect(out,'cornice',f.at,0,f.len,lo,hi,col,.034);
 }
 for(let i=0;i<shell.triangles.length;i+=3){
  const points=shell.triangles.slice(i,i+3).map(j=>on(ring[j],eave));
  face(out,'copper',points,c.copper,true);
 }
}
function repair(out,f,w,detail,strong){
 const x=f.len/2-.35;
 const points=[
  [x-22.6*w,eave-.33],[x-22.05*w,15.98],[x-20.81*w,14.69],
  [x-17.82*w,12.6],[x-16.09*w,10.69],[x-13.74*w,8.05],
  [x-10.02*w,6.12],[x-8.01*w,3.62],[x+7.11*w,3.62],
  [x+11.86*w,5.99],[x+13.25*w,6.18],[x+15.9*w,9.91],
  [x+19.1*w,11.76],[x+18.83*w,13.06],[x+21.45*w,15.14],[x+22.3*w,eave-.34],
 ];
 const upper=[x,18.26],col=strong?c.repair:c.seam;
 for(let i=1;i<points.length;i++)
  face(out,'brick',[upper,points[i-1],points[i]].map(([u,y])=>f.at(u,y,.037)),col);
 if(detail>1){
  for(let j=0;j<8;j++){
   const u=x-16.8*w+j*4.7*w;
   rect(out,'brick',f.at,u-.55,u+.65,13.94+(j%3)*.41,14.22+(j%3)*.41,c.seam,.052);
  }
 }
}
function pilaster(out,p,u,lo,hi,detail,plain){
 if(plain){
  rect(out,'iron',p,u-.06,u+.06,lo,hi,c.iron,.127);
  return;
 }
 rect(out,'cornice',p,u-.202,u+.202,lo+.27,hi-.27,c.sand,.115);
 rect(out,'cornice',p,u-.334,u+.334,lo,lo+.27,c.trim,.121);
 rect(out,'cornice',p,u-.35,u+.35,hi-.31,hi,c.trim,.127);
 if(detail>2){
  for(const u2 of [-.118,0,.118])rect(out,'stone',p,u+u2-.023,u+u2+.022,lo+.28,hi-.32,c.sand,.138);
 }
}
function mainFacades(out,detail){
 const north=frame(ring[3],ring[2]);
 const south=frame(ring[9],ring[8]);
 repair(out,south,1,detail,true);
 repair(out,north,.52,detail,false);
 const n=detail===0?12:25;
 for(const [f,front] of [[north,true],[south,false]]){
  for(let i=0;i<n;i++){
   const u=(i+.5)*f.len/n;
   const near=Math.abs(u-f.len/2);
   const patch=near<(front?11.3:22.1);
   if(!front||near>5.3){
    windowArch(out,f.at,u,front?.78:.83,4.19,6.49,detail,patch);
    if(front&&detail>0)rect(out,'glazing',f.at,u-.57,u+.57,9.65,10.15,c.lowGlass,.092);
   }
   windowArch(out,f.at,u,front?.88:1.28,front?11.8:10.05,front?14.94:15.13,detail,patch);
   if(!front && i<n-1)pilaster(out,f.at,(i+1)*f.len/n,9.63,17.22,detail,patch);
  }
 }
}
function boxedRoof(out,span,roof,detail){
 const [a,b,c1,d]=span;
 const north=mix(a,b,.5),south=mix(d,c1,.5);
 face(out,'copper',[on(a,eave+.015),on(north,roof),on(south,roof),on(d,eave+.015)],c.copper,true);
 face(out,'copper',[on(north,roof),on(b,eave+.015),on(c1,eave+.015),on(south,roof)],c.cap,true);
 face(out,'brick',[on(b,eave),on(a,eave),on(north,roof)],c.north);
 face(out,'brick',[on(d,eave),on(c1,eave),on(south,roof)],c.west);
 if(detail>0){
  for(const [p,q,y] of [[a,north,roof],[b,north,roof],[d,south,roof],[c1,south,roof]]){
   tube(out,'cornice',on(p,eave+.035),on(q,y+.025),.083,c.trim,5);
  }
 }
}
function deckStrip(out,name,row,between,col){
 const [x,z,h]=row;
 const [X,Z,H]=between;
 face(out,name,[[x[0],h,z],[x[1],h,z],[X[1],H,Z],[X[0],H,Z]],col,true);
}
function roofs(out,detail){
 boxedRoof(out,ring.slice(4,8),22.24,detail);
 boxedRoof(out,[ring[0],ring[1],ring[10],ring[11]],22.12,detail);
 const x=[-60.25,59.15];
 const lower=[x,14.234,eave+.021],ridge=[x,5.79,22.42];
 deckStrip(out,'copper',lower,ridge,c.cap);
 deckStrip(out,'copper',[x,-14.427,eave+.008],[x,-5.79,22.42],c.copper);
 deckStrip(out,'copper',ridge,[x,-5.79,22.42],c.copper);
 const n=11;
 for(let i=0;i<n;i++){
  const m=-51.93+i*10.36,z=.13,d=2.55,w=3.96;
  const at=(u,h,v)=>[m+u,h,z+v];
  const zones=[
   [at(-w,22.36,d),at(w,22.36,d),at(w,24.24,d),at(-w,24.24,d)],
   [at(w,22.36,-d),at(-w,22.36,-d),at(-w,24.24,-d),at(w,24.24,-d)],
   [at(-w,24.24,d),at(w,24.24,d),at(w,25,0),at(-w,25,0)],
   [at(w,24.24,-d),at(-w,24.24,-d),at(-w,25,0),at(w,25,0)],
  ];
  zones.slice(0,2).forEach(q=>face(out,'sky',q,c.glassSky));
  zones.slice(2).forEach(q=>face(out,'sky',q,c.glassSky,true));
  for(const s of [-1,1]){
   const panel=[at(s*w,22.36,-d),at(s*w,22.36,d),at(s*w,24.24,d),at(s*w,24.24,-d)];
   face(out,'copper',s<0?panel:panel.toReversed(),c.cap);
   const pt=[at(s*w,24.24,-d),at(s*w,24.24,d),at(s*w,25,0)];
   face(out,'copper',s<0?pt:pt.toReversed(),c.cap);
  }
  if(detail>0){
   tube(out,'iron',at(-w,24.983,0),at(w,24.983,0),.017,c.rail,5);
   for(const t of detail>1?[-2.64,-1.32,0,1.32,2.64]:[-2.14,0,2.14]){
    for(const s of [-1,1])tube(out,'iron',at(t,24.979,0),at(t,24.233,s*d),.021,c.rail,4);
   }
  }
 }
}
function ends(out,detail){
 for(const [a,b,side] of [[ring[6],ring[5],-1],[ring[0],ring[11],1]]){
  const f=frame(a,b),m=f.len*.5;
  for(const u of [m-21.3,m-15.14,m-9.12,m+8.93,m+15.04,m+21.23]){
   if(side<0)windowArch(out,f.at,u,1.09,-.58,2.01,detail);
   else windowArch(out,f.at,u,.86,4.33,6.88,detail);
   windowArch(out,f.at,u,1.03,11.58,14.36,detail);
   if(detail>0)pilaster(out,f.at,u+2.19,9.57,17.37,detail,false);
  }
  arch(out,f.at,m,4.57,11.55,11.72,detail,'cornice',c.trim,.074);
  arch(out,f.at,m,4.25,11.72,11.81,detail,'glazing',c.glass,.131);
  if(detail>0){
   for(const x of [-2.34,-1.18,0,1.18,2.34])rect(out,'iron',f.at,m+x-.05,m+x+.05,11.72,15.06,c.iron,.144);
  }
  const y=side<0?entry.east.threshold:1.3;
  arch(out,f.at,m,2.43,y,3.28,detail,'cornice',c.trim,.16);
  arch(out,f.at,m,2.02,y+.026,3.23,detail,side<0?'glazing':'oak',side<0?c.glass:c.door,.195);
  if(side<0){
   // The extant Klenze portal has divided blue glazing, a pale pediment and a banded plinth.
   face(out,'cornice',[[m-2.96,5.23],[m+2.96,5.23],[m,6.02]].map(([u,h])=>f.at(u,h,.153)),c.trim);
   if(detail>1){
    for(const [lo,hi] of [[-2.48,-2.39],[-1.71,-1.62],[-.95,-.86]]){
     for(const [left,right] of [[.18,m-2.64],[m+2.64,f.len-.18]])
      rect(out,'cornice',f.at,left,right,lo,hi,c.sand,.077);
    }
    for(const q of [-1.16,0,1.16])rect(out,'iron',f.at,m+q-.045,m+q+.045,y+.08,3.05,c.iron,.217);
    for(const h of [-1.41,-.36,.71,1.78,2.91])rect(out,'iron',f.at,m-1.98,m+1.98,h-.024,h+.024,c.iron,.211);
   }
  }
  if(detail>0)pilaster(out,f.at,m-2.86,y,8.4,detail,false);
  if(detail>0)pilaster(out,f.at,m+2.86,y,8.4,detail,false);
 }
 for(const [a,b] of [[ring[5],ring[4]],[ring[7],ring[6]],[ring[1],ring[0]],[ring[11],ring[10]]]){
  const f=frame(a,b);
  for(const t of [.25,.50,.75]){
   const u=f.len*t;
   windowArch(out,f.at,u,.84,4.17,6.44,detail);
   windowArch(out,f.at,u,1.15,10.97,14.37,detail);
  }
 }
}
function northPortal(out,detail){
 const {center,threshold,wall}=entry.north;
 const at=(u,y,d=0)=>[center+u,y,wall+d];
 for(const c0 of [-3.42,0,3.42]){
  arch(out,at,c0,1.52,threshold-.07,5.88,detail,'cornice',c.sand,.126);
  arch(out,at,c0,1.31,threshold,5.8,detail,'oak',c.door,.164);
  arch(out,at,c0,1.10,threshold+1.22,5.7,detail,'glazing',c.lowGlass,.189);
  if(detail>1)rect(out,'iron',at,c0-.047,c0+.047,threshold+.52,6.62,c.iron,.206);
 }
 if(detail>0)rect(out,'cornice',at,-5.32,5.32,8.03,8.28,c.trim,.161);
}
function swept(out,a,b,detail,steps,easeNose=false){
 for(let j=1;j<a.length;j++){
  const l=a[j-1],r=a[j],d=b[j-1],e=b[j];
  for(let k=0;k<steps;k++){
   const t=k/steps,s=(k+1)/steps,L=mix(l,d,t),R=mix(r,e,t),D=mix(l,d,s),E=mix(r,e,s);
   let prev=[L[0],D[1],L[2]],next=[R[0],E[1],R[2]];
   if(easeNose&&L[1]-D[1]>.046&&R[1]-E[1]>.046){
    // Match the historic direction and tread count, easing only the nose.
    const offset=.14/Math.hypot(D[0]-L[0],D[2]-L[2]);
    const left=mix(prev,D,offset),right=mix(next,E,offset);
    face(out,'cornice',[L,R,right,left],c.steps,true);
    prev=left;next=right;
   } else if(Math.abs(L[1]-D[1])+Math.abs(R[1]-E[1])>.002){
    face(out,'stone',[R,L,prev,next],c.darkSand);
   }
   face(out,'cornice',[prev,next,E,D],c.steps,true);
   if(k===steps-1&&detail>0)face(out,'stone',[E,D,[D[0],D[1]-.36,D[2]],[E[0],E[1]-.36,E[2]]],c.sand);
  }
 }
}
function northStairs(out,detail){
 const {north}=entry;
 const threshold=north.threshold;
 const toe=north.toe.map(([x,z,y])=>[x,y+.035,z]);
 const level=(h,z)=>toe.map(([x])=>[x,h,z]);
 const upper=level(threshold,north.wall+.04),start=level(threshold,north.endLanding);
 const middle=level(threshold-.39,19.24),foot=level(threshold-.39,20.38);
 swept(out,upper,start,detail,1);
 swept(out,start,middle,detail,detail===0?1:3,true);
 swept(out,middle,foot,detail,1);
 swept(out,foot,toe,detail,detail===0?3:7,true);
 for(const idx of [0,2]){
  const p=upper[idx],q=toe[idx],s=start[idx];
  const off=idx===0?-.15:.15;
  face(out,'cornice',[[p[0]+off,p[1]-.48,p[2]],[p[0]+off,p[1]-.48,s[2]],[p[0]+off,p[1]+.063,s[2]],[p[0]+off,p[1]+.063,p[2]]],c.sand);
  if(detail>0){
   const high=[s[0],s[1]+.925,s[2]],low=[q[0],q[1]+.888,q[2]-.11];
   tube(out,'iron',high,low,.032,c.rail,6);
   for(const t of detail>1?[.03,.35,.61,.88]:[.03,.88]){
    const top=mix(high,low,t);
    tube(out,'iron',[top[0],top[1]-.91,top[2]],top,.022,c.rail,4);
   }
  }
 }
}
function ramp(out,detail){
 const {ramp:q}=entry;
 const start=q.toe.map(([x,z,y])=>[x,y+.035,z]);
 const [x,z]=q.knee, [X,Z]=q.finish;
 const w=q.width*.5;
 const y0=start[1][1],length=Math.hypot(start[1][0]-x,start[1][2]-z),tail=Math.hypot(X-x,Z-z);
 const y=y0+(q.threshold-y0)*length/(length+tail);
 const N=[x-w,y,z-w],S=[x+w,y,z+w],E=[x+w,y,z-w],W=[x-w,y,z+w];
 face(out,'cornice',[start[0],start[2],S,W],c.steps,true);
 face(out,'cornice',[W,S,E,N],c.steps,true);
 face(out,'cornice',[N,[X,q.threshold,Z-w],[X,q.threshold,Z+w],S],c.steps,true);
 const skirt=(a,b)=>face(out,'stone',[[a[0],a[1]-.58,a[2]],[b[0],b[1]-.58,b[2]],b,a],c.sand);
 skirt(start[0],W);
 skirt(S,start[2]);
 skirt(W,N);
 skirt(N,[X,q.threshold,Z-w]);
 skirt([X,q.threshold,Z+w],S);
 if(detail>0){
  const h=.92;
  const trace=[[start[0][0],start[0][1]+h,start[0][2]],[N[0],N[1]+h,N[2]],[X,q.threshold+h,Z-w]];
  for(let i=1;i<trace.length;i++){
   tube(out,'iron',trace[i-1],trace[i],.037,c.rail,6);
   for(const d of [0,.28,.57,.83]){
    const high=mix(trace[i-1],trace[i],d),low=[high[0],high[1]-h,high[2]];
    tube(out,'iron',low,high,.024,c.rail,4);
   }
  }
 }
}
function eastStairs(out,detail){
 const {east:e}=entry, x=e.wallAtCenter;
 const start=e.toe.map(([,z])=>[x,e.threshold,z]);
 const landing=start.map(([x,y,z])=>[x-.76,y,z]);
 const toe=e.toe.map(([x,z,y])=>[x,y+.035,z]);
 swept(out,start,landing,detail,1);
 swept(out,landing,toe,detail,detail===0?2:6);
}
function gallery(out,detail){
 shellWalls(out);
 roofs(out,detail);
 mainFacades(out,detail);
 ends(out,detail);
 northPortal(out,detail);
 northStairs(out,detail);
 ramp(out,detail);
 eastStairs(out,detail);
}
export const buildSkyline=out=>gallery(out,0);
export const buildDistrict=out=>gallery(out,1);
export const buildStreet=out=>gallery(out,2);
export const buildCloseup=out=>gallery(out,3);
