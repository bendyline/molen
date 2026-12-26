import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {letterAt} from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
 brick:{graph:'brick_flemish',slot:'wall',roughness:.91},
 cream:{graph:'plaster_lime',slot:'trim',roughness:.85},
 footing:{graph:'stone_ashlar',slot:'foundation',roughness:.93},
 roof:{graph:'tile_flat',slot:'roof',roughness:.86},
 metal:{graph:'metal_painted',slot:'trim',roughness:.64,metallic:.1},
 pane:{localRef:'palette:#485650',slot:'window',name:'recessed dark green shutters',roughness:.68,baseColorFactor:[.30,.35,.32,1]},
 sign:{localRef:'palette:#2d455f',slot:'trim',name:'navy entrance sign',roughness:.52,baseColorFactor:[.20,.31,.44,1]},
};
const c={brick:[.55,.27,.22],lighter:[.64,.35,.29],shadow:[.49,.27,.24],ochre:[.62,.45,.37],
 cream:[.92,.85,.69],inner:[.93,.91,.80],stone:[.76,.70,.61],mortar:[.79,.74,.64],
 dark:[.40,.48,.45],wood:[.50,.38,.31],roof:[.47,.46,.43],clay:[.64,.39,.29],
 slate:[.47,.51,.46],navy:[.39,.53,.66],white:[.91,.91,.84]};
const at=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
function face(out,role,pts,color,up=false){
 let n=normalFor(pts[0],pts[1],pts[2]);
 if(up&&n[1]<0){pts=pts.toReversed();n=normalFor(pts[0],pts[1],pts[2]);}
 if(pts.length===4)quad(out,role,pts,n,color);
 else out.addTriangle(role,'palette:#ffffff',pts,n,[[0,0],[1,0],[.5,1]],color);
}
const outerArea=(ring)=>ring.reduce((n,[x,z],i)=>{
 const [a,b]=ring[(i+1)%ring.length];return n+x*b-a*z;
},0);
function skin(out,role,lo,hi,outerColor,innerColor,cap=false){
 for(const [index,ring] of plan.rings.entries()){
  const positive=outerArea(ring)>0;
  const reverse=index===0?positive:!positive;
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   const pts=[at(a,lo),at(b,lo),at(b,hi),at(a,hi)];
   face(out,index===0?role:'cream',reverse?pts.toReversed():pts,index===0?outerColor:innerColor);
  }
 }
 if(cap)for(let i=0;i<plan.triangles.length;i+=3){
  const corner=plan.triangles.slice(i,i+3).map(j=>at(plan.vertices[j],hi));
  face(out,role,corner,outerColor,true);
 }
}
function axes([nx,nz],x,z){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function rect(out,role,p,x0,x1,y0,y1,d,col){
 face(out,role,[p(x0,y0,d),p(x1,y0,d),p(x1,y1,d),p(x0,y1,d)],col);
}
function band(out,p,x0,x1,y0,y1,depth,col=c.cream){
 const front=depth+.032;
 rect(out,'cream',p,x0,x1,y0,y1,front,col);
 face(out,'cream',[p(x0,y1,depth),p(x1,y1,depth),p(x1,y1,front),p(x0,y1,front)],col,true);
}
function window(out,p,w,lo,hi,detail){
 rect(out,'cream',p,-w-.15,w+.15,lo-.13,hi+.10,.044,c.cream);
 rect(out,'pane',p,-w,w,lo,hi,.077,c.dark);
 if(detail===0)return;
 band(out,p,-w-.41,w+.41,hi+.19,hi+.33,.18,c.cream);
 band(out,p,-w-.22,w+.22,lo-.20,lo-.08,.09,c.stone);
 if(detail<2)return;
 const pieces=[-.57,0,.57];
 for(const part of pieces){
  const x=w*part;
  rect(out,'metal',p,x-.034,x+.034,lo,hi,.098,c.slate);
 }
 rect(out,'metal',p,-w,w,lo+(hi-lo)*.66,lo+(hi-lo)*.66+.039,.099,c.slate);
 if(detail===3){
  for(let k=1;k<8;k++){
   const y=lo+(hi-lo)*k/8;
   rect(out,'metal',p,-w*.98,-w*.06,y,y+.023,.103,c.slate);
   rect(out,'metal',p,w*.06,w*.98,y,y+.023,.103,c.slate);
  }
 }
}
function outerWindows(out,detail){
 const ring=plan.rings[0];
 const signed=outerArea(ring)>0?1:-1;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  if(l<7||i===10)continue;
  const n=Math.max(1,Math.round(l/(detail===1?9.1:6.6)));
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,[x,z]=mix(a,b,t);
   const p=axes([signed*dz/l,-signed*dx/l],x,z);
   window(out,p,1.18,2.23,4.17,detail);
   window(out,p,1.08,6.98,8.54,detail);
   if(detail>1){
    rect(out,'cream',p,-l*.33/n,l*.33/n,4.70,4.91,.105,c.cream);
    rect(out,'cream',p,-1.74,-1.54,.19,9.11,.069,c.mortar);
    rect(out,'cream',p,1.54,1.74,.19,9.11,.069,c.mortar);
   }
  }
 }
}
function courtyard(out,detail){
 const ring=plan.rings[1];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const dir=outerArea(ring)>0?1:-1;
  const [nx,nz]=[-dir*dz/l,dir*dx/l];
  const along=axes([nx,nz],...mix(a,b,.5));
  band(out,along,-l*.49,l*.49,9.31,9.51,.058,c.cream);
  if(detail===0)continue;
  const count=Math.max(2,Math.round(l/(detail===1?8.9:5.6)));
  for(let j=0;j<count;j++){
   const t=(j+.5)/count, [x,z]=mix(a,b,t);
   const p=axes([nx,nz],x,z);
   window(out,p,.93,1.76,3.83,detail);
   window(out,p,.83,6.63,8.35,detail);
   if(detail>1){
    for(const [y,w] of [[4.75,1.23],[5.14,.99],[5.54,.81]]){
     rect(out,'cream',p,-w,w,y,y+.11,.09,c.stone);
    }
   }
  }
 }
}
function entranceArch(out,p,detail){
 const panels=[6,10,16,20][detail];
 const at=(a,r,d)=>p(r*Math.sin(a),4.27+r*Math.cos(a),d);
 const r=3.18;
 rect(out,'pane',p,-r,r,.53,4.28,.115,c.wood);
 for(let i=0;i<panels;i++){
  const a=(-.5+i/panels)*Math.PI, b=(-.5+(i+1)/panels)*Math.PI;
  face(out,'pane',[p(0,4.27,.116),at(b,r,.116),at(a,r,.116)],c.wood);
  face(out,'cream',[at(a,r,.157),at(b,r,.157),at(b,r+.40,.213),at(a,r+.40,.213)],c.cream);
  if(detail>1){
   face(out,'brick',[at(a,r+.41,.172),at(b,r+.41,.172),at(b,r+.69,.183),at(a,r+.69,.183)],i%2===0?c.shadow:c.lighter);
  }
 }
 rect(out,'cream',p,-r-.40,-r,.48,4.27,.154,c.cream);
 rect(out,'cream',p,r,r+.40,.48,4.27,.154,c.cream);
 if(detail===0)return;
 for(const row of [.89,1.58,2.34,3.1,3.86]){
  rect(out,'metal',p,-2.94,2.94,row,row+.065,.143,c.slate);
 }
 for(const x of [-2.3,-1.54,-.77,0,.77,1.54,2.3]){
  const top=4.26+Math.sqrt(r*r-x*x);
  rect(out,'metal',p,x-.043,x+.043,.70,top-.1,.143,c.slate);
 }
}
function canopy(out,left,right,back,front,eave,ridge){
 const x=(left+right)/2,z=(back+front)/2;
 const pts=[[left,eave,front],[right,eave,front],[right,eave,back],[left,eave,back]];
 for(let i=0;i<pts.length;i++){
  face(out,'roof',[pts[i],pts[(i+1)%pts.length],[x,ridge,z]],c.clay,true);
 }
}
function nameplate(out,mid,z,detail){
 const p=axes([0,1],mid,z);
 rect(out,'sign',p,-5.51,5.51,10.22,11.78,.113,c.navy);
 const heading='ALLAHABAD MUSEUM';
 if(detail<2)return;
 const advance=.637,w=advance*heading.length;
 const row=6;
 for(let ix=0;ix<heading.length*row;ix++)for(let iy=0;iy<8;iy++){
  if(!letterAt(heading,(ix+.5)/row,(iy+.5)/8,.11))continue;
  const x=-w/2+ix*advance/row,y=10.58+iy*.081;
  rect(out,'cream',p,x,x+advance/row+.004,y,y+.084,.132,c.white);
 }
}
function portico(out,detail){
 const mid=-3.02,z=29.82;
 box(out,'brick',[-10.65,8.84,25.09],[4.56,11.89,z+.085],c.lighter);
 box(out,'cream',[-11.02,9.27,25.0],[4.90,9.50,z+.19],c.cream);
 box(out,'cream',[-10.99,11.89,24.99],[4.90,12.14,z+.19],c.cream);
 const p=axes([0,1],mid,z);
 entranceArch(out,p,detail);
 for(const x of [-9.75,3.71]){
  box(out,'brick',[x-1.17,10.71,26.07],[x+1.17,12.73,28.97],c.brick);
  box(out,'cream',[x-1.37,12.66,25.88],[x+1.37,12.91,29.15],c.cream);
  canopy(out,x-1.38,x+1.38,25.87,29.20,12.88,14.3);
  if(detail>0){
   window(out,axes([0,1],x,28.97),.63,11.23,12.34,detail);
   box(out,'cream',[x-1.05,4.44,z-.08],[x-.77,8.88,z+.16],c.cream);
   box(out,'cream',[x+.80,4.44,z-.08],[x+1.09,8.88,z+.16],c.cream);
  }
 }
 if(detail>0){
  const rear=[-3.02,25.25];
  canopy(out,rear[0]-2.50,rear[0]+2.47,22.44,28.92,11.87,13.64);
  nameplate(out,mid,z+.085,detail);
 }
}
function step(out,detail){
 const {edges,threshold,front}=plan.entry;
 const count=[3,4,6,6][detail];
 for(let i=1;i<edges.length;i++){
  const [x,z,y]=edges[i-1],[u,v,w]=edges[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const p=front+(z-front)*a,q=front+(v-front)*a;
   const n=front+(z-front)*b,m=front+(v-front)*b;
   const high=threshold+(y-threshold)*a,hi=threshold+(w-threshold)*a;
   const low=threshold+(y-threshold)*b,lo=threshold+(w-threshold)*b;
   face(out,'cream',[[x,high,p],[u,hi,q],[u,hi,m],[x,high,n]],c.cream,true);
   face(out,'footing',[[x,j===count-1?low-.4:low,n],[u,j===count-1?lo-.4:lo,m],[u,hi,m],[x,high,n]],c.stone);
   const base=Math.min(y,w)-.52;
   if(i===1)face(out,'footing',[[x,base,n],[x,base,p],[x,high,p],[x,high,n]],c.stone);
   if(i===edges.length-1)face(out,'footing',[[u,base,q],[u,base,m],[u,hi,m],[u,hi,q]],c.stone);
  }
 }
}
function build(out,detail){
 skin(out,'footing',plan.base,.22,c.stone,c.mortar);
 skin(out,'brick',.22,4.82,c.brick,c.inner);
 skin(out,'cream',4.82,5.09,c.cream,c.stone);
 skin(out,'brick',5.09,9.48,c.lighter,c.inner);
 skin(out,'roof',9.48,9.68,c.roof,c.stone,true);
 skin(out,'cream',9.68,10.04,c.cream,c.inner);
 if(detail>0)outerWindows(out,detail);
 courtyard(out,detail);
 portico(out,detail);
 step(out,detail);
}
export const buildSkyline=outward(out=>build(out,0), { grade: -2 });
export const buildDistrict=outward(out=>build(out,1), { grade: -2 });
export const buildStreet=outward(out=>build(out,2), { grade: -2 });
export const buildCloseup=outward(out=>build(out,3), { grade: -2 });
