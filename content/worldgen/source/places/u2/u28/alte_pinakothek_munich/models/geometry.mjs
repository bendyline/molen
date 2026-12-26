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
 steps:[.72,.697,.647],joint:[.36,.376,.33],southDoor:[.17,.21,.2],portal:[.2,.33,.36],
};
const {shell,entry}=fit;
const {ring,eave}=shell;
// Top of the stone foot, level with the sills of the lower windows (photograph of the east front, 2018).
const foot=1.72;
// The pale repair of the south front covers bays 11 to 19 of 25, from the ground to the eaves (photograph of 2018).
const repaired=[47.3,90.9];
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
function shellWalls(out,detail){
 for(const [i,a] of ring.entries()){
  const b=next(ring,i);
  wall(out,'stone',a,b,shell.base,foot,c.darkSand);
  wall(out,'brick',a,b,foot,eave, i===8?c.original:i===2?c.north:c.west);
  const f=frame(b,a);
  for(const [lo,hi,col] of [[foot-.1,foot+.12,c.sand],[9.08,9.30,c.trim],[17.49,17.64,c.trim],[18.33,18.67,c.sand]])
   rect(out,'cornice',f.at,0,f.len,lo,hi,col,.07);
  // Courses of the stone foot; the repair of the south front has none.
  const spans=i===8?[[0,repaired[0]+1.7],[repaired[1]+.7,f.len]]:[[0,f.len]];
  if(detail>1)for(const h of [-.72,.5])for(const [u,v] of spans)rect(out,'stone',f.at,u,v,h-.04,h+.04,c.joint,.03);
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
  [x-10.02*w,6.12],[x-8.01*w,1.95],[x+7.11*w,1.95],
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
function southRepair(out,f,detail){
 const [a,b]=repaired;
 rect(out,'brick',f.at,a,b,9.2,eave-.34,c.repair,.037);
 rect(out,'brick',f.at,a+1.7,b+.7,-2.6,9.2,c.repair,.037);
 if(detail>1)for(let j=0;j<8;j++){
  const u=a+3.1+j*5.1;
  rect(out,'brick',f.at,u-.55,u+.65,8.1+(j%3)*.2,8.6+(j%3)*.2,c.seam,.052);
 }
 // Tall plain door in the middle bay.
 const m=f.len/2;
 rect(out,'iron',f.at,m-1.55,m+1.55,-2.2,5.6,c.southDoor,.13);
 if(detail>1)for(const u of [-.52,.52])rect(out,'iron',f.at,m+u-.05,m+u+.05,-2.2,5.6,c.iron,.16);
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
 southRepair(out,south,detail);
 repair(out,north,.52,detail,false);
 const n=detail===0?12:25;
 for(const [f,front] of [[north,true],[south,false]]){
  for(let i=0;i<n;i++){
   const u=(i+.5)*f.len/n;
   const near=Math.abs(u-f.len/2);
   const patch=front?near<11.3:u>repaired[0]&&u<repaired[1];
   if(front?near>5.3:near>2){
    windowArch(out,f.at,u,front?.78:.83,1.84,4.78,detail,patch);
    if(front&&detail>0)rect(out,'glazing',f.at,u-.57,u+.57,9.65,10.15,c.lowGlass,.092);
   }
   windowArch(out,f.at,u,front?.88:1.28,front?11.8:10.05,front?14.94:15.13,detail,patch);
   if(!front && i<n-1)pilaster(out,f.at,(i+1)*f.len/n,patch?.4:9.63,17.22,detail,patch);
  }
 }
}
function deckStrip(out,name,row,between,col){
 const [x,z,h]=row;
 const [X,Z,H]=between;
 face(out,name,[[x[0],h,z],[x[1],h,z],[X[1],H,Z],[X[0],H,Z]],col,true);
}
// Roof steps above the eaves, taken from the open LoD2 building model: the outer strips rise 0.8 m to a brick attic,
// the attic is 3.9 m high, and the glazed ridge stands 7.6 m above the eaves. The end blocks repeat the same steps.
const attic={foot:eave+.8,top:eave+4.7,glass:eave+6.1,ridge:eave+7.6,north:6.4,south:-7.3};
/** A hipped slab from one rectangle to a smaller one above it. */
function hips(out,name,[x0,x1,z0,z1],low,[X0,X1,Z0,Z1],high,col){
 const A=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],B=[[X0,Z0],[X1,Z0],[X1,Z1],[X0,Z1]];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  const p=[on(A[i],low),on(A[j],low),on(B[j],high),on(B[i],high)].filter((v,k,all)=>all.findIndex(q=>q.every((n,m)=>Math.abs(n-v[m])<1e-6))===k);
  face(out,name,p,i%2?c.copper:col,true);
 }
}
function flat(out,name,[x0,x1,z0,z1],y,col){face(out,name,[on([x0,z0],y),on([x1,z0],y),on([x1,z1],y),on([x0,z1],y)],col,true);}
function endBlock(out,x0,x1,north,south,detail){
 const z1=attic.north+6.8,z0=attic.south-6.9,m=(x0+x1)/2;
 for(const [lo,hi] of [[z1,north],[south,z0]]){
  const mz=(lo+hi)/2,hole=[m-2.9,m+2.9,mz-2.9,mz+2.9];
  hips(out,'copper',[x0,x1,lo,hi],eave+.02,hole,eave+1.3,c.cap);
  flat(out,'sky',hole,eave+1.3,c.glassSky);
 }
 for(const [a,b] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]]){
  wall(out,'brick',a,b,eave,attic.top,c.west);
  if(detail>0)wall(out,'cornice',a.map((v,i)=>v+(i?Math.sign(v)*.05:Math.sign(v-m)*.05)),b.map((v,i)=>v+(i?Math.sign(v)*.05:Math.sign(v-m)*.05)),attic.top-.55,attic.top,c.trim);
 }
 const inner=[x0+4,x1-4,z0+4,z1-4],ridge=[m,m,z0+7.7,z1-7.3];
 hips(out,'copper',[x0-.3,x1+.3,z0-.3,z1+.3],attic.top,inner,attic.glass,c.cap);
 hips(out,'sky',inner,attic.glass,ridge,attic.ridge,c.glassSky);
}
function roofs(out,detail){
 endBlock(out,59.4,75.25,26.6,-26.5,detail);
 endBlock(out,-76.05,-60.35,26.05,-27,detail);
 const x=[-60.4,59.45],mid=(attic.north+attic.south)/2;
 deckStrip(out,'copper',[x,14.25,eave+.02],[x,attic.north,attic.foot],c.cap);
 deckStrip(out,'copper',[x,-14.47,eave+.02],[x,attic.south,attic.foot],c.copper);
 for(const [z,s,col] of [[attic.north,1,c.north],[attic.south,-1,c.original]]){
  const a=[x[0],z],b=[x[1],z];
  if(s>0)wall(out,'brick',b,a,attic.foot-.05,attic.top,col);else wall(out,'brick',a,b,attic.foot-.05,attic.top,col);
  // The light repair brick of the south front continues in the attic above it.
  if(s<0)wall(out,'brick',[-31.9,z-.05],[11.7,z-.05],attic.foot,attic.top-.6,c.repair);
  if(detail>0){const q=z+s*.07;if(s>0)wall(out,'cornice',[x[1],q],[x[0],q],attic.top-.5,attic.top,c.trim);else wall(out,'cornice',[x[0],q],[x[1],q],attic.top-.5,attic.top,c.trim);}
  deckStrip(out,'copper',[x,z+s*.3,attic.top],[x,mid+s*2.9,attic.glass],s>0?c.cap:c.copper);
  deckStrip(out,'copper',[x,mid+s*2.9,attic.glass],[x,mid,attic.ridge],s>0?c.cap:c.copper);
 }
 // Seven glazed sections lie along the ridge; the ends and widths are read from the 2024 orthophoto.
 for(const [a,b] of [[45.5,59],[27.7,43.3],[13,24.1],[-11.9,9.4],[-26.8,-15],[-46,-29.5],[-60,-50]]){
  for(const s of [1,-1])deckStrip(out,'sky',[[a,b],mid+s*2.75,attic.glass+.13],[[a,b],mid+s*.12,attic.ridge+.0],c.glassSky);
  if(detail<2)continue;
  const n=Math.max(3,Math.round((b-a)/2.6));
  for(let i=0;i<=n;i++)for(const s of [1,-1])
   tube(out,'iron',[a+(b-a)*i/n,attic.glass+.15,mid+s*2.75],[a+(b-a)*i/n,attic.ridge+.03,mid+s*.12],.04,c.rail,4);
 }
}
function ends(out,detail){
 for(const [a,b,side] of [[ring[6],ring[5],-1],[ring[0],ring[11],1]]){
  const f=frame(a,b),m=f.len*.5;
  // The 2018 photograph of the east front fixes these bays: five tall arches in the middle, of which only the outer two
  // are glazed, one bricked arch in each wing, and five lunettes in the attic above.
  for(const u of [-20.3,-11.2,-5.4,5.4,10.9,20.3])windowArch(out,f.at,m+u,1.02,1.8,4.78,detail);
  for(const u of [-19.6,-5.15,0,5.15,19.6]){
   if(detail>0)arch(out,f.at,m+u,1.78,10.05,14.45,detail,'cornice',c.trim,.044);
   arch(out,f.at,m+u,1.58,10.2,14.45,detail,'brick',c.repair,.086);
  }
  for(const u of [-10.3,10.3])windowArch(out,f.at,m+u,1.58,10.2,14.45,detail);
  for(const u of [-10.3,-5.15,0,5.15,10.3]){
   if(detail>0)arch(out,f.at,m+u,1.86,eave+1.1,eave+1.2,detail,'cornice',c.trim,.12);
   arch(out,f.at,m+u,1.62,eave+1.24,eave+1.26,detail,'glazing',c.glass,.17);
  }
  if(detail>0)for(const u of [-7.7,-2.6,2.6,7.7])pilaster(out,f.at,m+u,9.57,17.37,detail,false);
  if(side>0){
   // The ground runs level along the west front, without steps to a door.
   windowArch(out,f.at,m,1.02,1.8,4.78,detail);
   continue;
  }
  // The Klenze portal: a 3 m wide double door with a fan light, a pale surround and a pediment.
  const y=entry.east.threshold;
  arch(out,f.at,m,1.95,y,4.6,detail,'cornice',c.trim,.16);
  arch(out,f.at,m,1.5,y+.026,4.6,detail,'glazing',c.portal,.195);
  face(out,'cornice',[[m-2.96,6.62],[m+2.96,6.62],[m,7.5]].map(([u,h])=>f.at(u,h,.153)),c.trim);
  if(detail>1){
   for(const q of [-1.42,0,1.42])rect(out,'iron',f.at,m+q-.045,m+q+.045,y+.08,4.6,c.iron,.217);
   for(const h of [1.2,1.88,2.56,3.24,3.92,4.6])rect(out,'iron',f.at,m-1.48,m+1.48,h-.024,h+.024,c.iron,.211);
  }
  if(detail>0)pilaster(out,f.at,m-2.2,y,6.6,detail,false);
  if(detail>0)pilaster(out,f.at,m+2.2,y,6.6,detail,false);
 }
 for(const [a,b] of [[ring[5],ring[4]],[ring[7],ring[6]],[ring[1],ring[0]],[ring[11],ring[10]]]){
  const f=frame(a,b);
  for(const t of [.25,.50,.75]){
   const u=f.len*t;
   windowArch(out,f.at,u,.84,1.84,4.78,detail);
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
 for(let j=1;j<toe.length;j++){
  const a=toe[j-1],b=toe[j];
  face(out,'stone',[[a[0],toe[0][1]-1.1,a[2]],[b[0],toe[0][1]-1.1,b[2]],b,a],c.sand);
 }
 for(const idx of [0,2]){
  const p=upper[idx],q=toe[idx],s=start[idx];
  const off=idx===0?-.15:.15;
  // Close the sides under the treads, down into the lawn.
  const sill=toe[idx][1]-1.1,side=[p,s,middle[idx],foot[idx],q];
  for(let k=1;k<side.length;k++){
   const a=side[k-1],b=side[k],under=k===2||k===4?.2:.01;
   const cheek=[[a[0],sill,a[2]],[b[0],sill,b[2]],[b[0],b[1]-.01,b[2]],[a[0],a[1]-under,a[2]]];
   face(out,'stone',idx===0?cheek:cheek.toReversed(),c.sand);
  }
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
 // The skirts go down into the lawn.
 const drop=1.6;
 const skirt=(a,b)=>face(out,'stone',[[a[0],a[1]-drop,a[2]],[b[0],b[1]-drop,b[2]],b,a],c.sand);
 skirt(start[2],start[0]);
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
 swept(out,landing,toe,detail,detail===0?3:12);
 // Close the sides and the front of the flight, down into the lawn.
 for(const i of [0,2]){
  const [p,q,t]=[start[i],landing[i],toe[i]],low=t[1]-1.1;
  for(const [a,b] of [[p,q],[q,t]]){
   const cheek=[[a[0],low,a[2]],[b[0],low,b[2]],[b[0],b[1]-.01,b[2]],[a[0],a[1]-(b===t?.18:.01),a[2]]];
   face(out,'stone',i===0?cheek:cheek.toReversed(),c.sand);
  }
 }
 for(let i=1;i<toe.length;i++){
  const [a,b]=[toe[i-1],toe[i]];
  face(out,'stone',[[a[0],a[1]-1.1,a[2]],[b[0],b[1]-1.1,b[2]],b,a],c.sand);
 }
}
function gallery(out,detail){
 shellWalls(out,detail);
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
