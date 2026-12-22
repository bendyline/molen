import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
 brick:{graph:'brick_flemish',slot:'wall',roughness:.89},
 stone:{graph:'stone_limestone',slot:'foundation',roughness:.9},
 concrete:{graph:'concrete_panel',slot:'trim',roughness:.85},
 roof:{graph:'slate',slot:'roof',roughness:.85,baseColorFactor:[.68,.70,.70,1]},
 metal:{graph:'metal_painted',slot:'trim',roughness:.70},
 glass:{localRef:'palette:#72949a',name:'pale blue-green frontage glazing',slot:'window',roughness:.4,baseColorFactor:[.53,.67,.72,1]},
 innerGlass:{localRef:'palette:#415055',name:'historic deep-set glazing',slot:'window',roughness:.55,baseColorFactor:[.45,.53,.55,1]},
};
const c={
 brick:[.86,.51,.391],warm:[.91,.565,.415],masonry:[.763,.436,.35],repair:[.88,.55,.423],
 sandstone:[.799,.749,.652],base:[.561,.554,.525],side:[.668,.655,.605],roof:[.42,.457,.465],
 slate:[.357,.377,.38],steel:[.613,.657,.655],dark:[.38,.422,.416],
 glass:[.523,.665,.689],light:[.67,.751,.724],pane:[.495,.598,.618],
 deep:[.339,.415,.43],paving:[.682,.665,.632],upper:[.68,.749,.754],
};
const {shell,entry}=plan;
const [outer,inner]=shell.rings;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const next=(r,i)=>r[(i+1)%r.length];
const at=([x,z],y)=>[x,y,z];
function face(out,role,points,colour,up=false){
 let n=normalFor(...points.slice(0,3));
 if(up&&n[1]<0){
  points=points.toReversed();
  n=normalFor(...points.slice(0,3));
 }
 if(points.length===4)quad(out,role,points,n,colour);
 else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],colour);
}
function wall(out,role,a,b,l,h,col){
 face(out,role,[at(b,l),at(a,l),at(a,h),at(b,h)],col);
}
function vertical(a,b){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 return {len,p:(u,y,d=0)=>[a[0]+u*dx-dz*d,y,a[1]+u*dz+dx*d]};
}
function rectangle(out,role,p,a,b,lo,hi,col,d=.051){
 face(out,role,[p(a,lo,d),p(b,lo,d),p(b,hi,d),p(a,hi,d)],col);
}
function pane(out,p,center,w,lo,hi,detail,rounded=false){
 const col=detail===0?c.deep:c.pane;
 if(!rounded){
  rectangle(out,'concrete',p,center-w-.102,center+w+.102,lo-.092,hi+.082,c.sandstone,.028);
  rectangle(out,'innerGlass',p,center-w,center+w,lo,hi,col,.063);
 }else{
  const r=w,points=[[center-r,lo],[center+r,lo],[center+r,hi-r]];
  const n=detail===1?5:8;
  for(let i=1;i<=n;i++){
   const a=i*Math.PI/n;
   points.push([center+Math.cos(a)*r,hi-r+Math.sin(a)*r]);
  }
  for(let i=1;i<points.length-1;i++){
   face(out,'innerGlass',[points[0],points[i],points[i+1]].map(([x,y])=>p(x,y,.068)),col);
  }
 }
 if(detail>1){
  rectangle(out,'metal',p,center-.031,center+.031,lo+.005,hi-(rounded?.17:.03),c.dark,.081);
  rectangle(out,'concrete',p,center-w-.16,center+w+.16,lo-.125,lo-.053,c.sandstone,.095);
 }
 if(detail>2){
  const cross=lo+(hi-lo)*.62;
  rectangle(out,'metal',p,center-w+.032,center+w-.031,cross-.024,cross+.024,c.dark,.102);
 }
}
function rigidShell(out,detail){
 for(const [i,a] of outer.entries()){
  const b=next(outer,i);
  if(i===4)continue;
  const f=vertical(b,a),col=(i===6||i===11||i===13)?c.masonry:(i%3===0?c.warm:c.brick);
  wall(out,'stone',a,b,shell.bottom,.49,c.base);
  wall(out,'brick',a,b,.49,shell.deck,col);
  if(Math.abs(i-shell.partyWall)<=1)continue;
  rectangle(out,'concrete',f.p,0,f.len,12.69,13.22,c.side,.037);
  if(detail>0)rectangle(out,'concrete',f.p,0,f.len,4.33,4.47,c.sandstone,.047);
  if(f.len<6.5)continue;
  const n=Math.max(2,Math.floor(f.len/(detail===0?6.3:3.4)));
  for(let k=1;k<=n;k++){
   const mid=(k-.5)*f.len/n,autumn=i>=8&&i<14;
   pane(out,f.p,mid,.72,2.01,4.07,detail,false);
   pane(out,f.p,mid,detail>1?.77:.74,6.18,8.68,detail,detail>0&&autumn);
   if(detail>0)pane(out,f.p,mid,.73,9.61,11.96,detail,false);
  }
 }
 for(const [i,a] of inner.entries()){
  const b=next(inner,i),f=vertical(b,a);
  wall(out,'stone',a,b,shell.bottom,1.02,c.base);
  wall(out,'brick',a,b,1.02,shell.deck,i%2===0?c.warm:c.masonry);
  if(detail>0){
   rectangle(out,'concrete',f.p,0,f.len,12.68,13.22,c.side,.038);
   const n=Math.max(3,Math.floor(f.len/3.3));
   for(let k=1;k<=n;k++){
    const u=(k-.5)/n*f.len;
    pane(out,f.p,u,.69,3.05,5.09,detail);
    pane(out,f.p,u,.68,7.17,9.52,detail);
   }
  }
 }
 const cells=shell.rings.flat();
 for(let i=0;i<shell.triangles.length;i+=3){
  const points=shell.triangles.slice(i,i+3).map(k=>at(cells[k],shell.deck));
  face(out,'roof',points,c.roof,true);
 }
}
function front(out,detail){
 const [L,R]=[outer[5][0],outer[4][0]],z=entry.front,m=entry.center,h=entry.bayWidth/2;
 const p=(x,y,d=0)=>[x,y,z+d];
 const low=entry.threshold,top=12.96;
 const stripe=[L,m-h,m+h,R];
 for(const i of [0,2]){
  const [a,b]=[stripe[i],stripe[i+1]];
  rectangle(out,'stone',p,a,b,shell.bottom,.68,c.base,0);
  rectangle(out,'brick',p,a,b,.68,shell.deck,c.warm,0);
  const n=detail===0?2:3;
  for(let k=0;k<n;k++){
   const x=a+(b-a)*(k+.5)/n;
   pane(out,p,x,1.03,1.59,4.19,detail);
   pane(out,p,x,.84,6.3,8.93,detail);
   if(detail>0)pane(out,p,x,.85,9.55,11.94,detail);
  }
 }
 rectangle(out,'stone',p,m-h,m+h,shell.bottom,low,c.base,0);
 rectangle(out,'concrete',p,L,R,12.98,14,c.side,.046);
 rectangle(out,'metal',p,m-h-.19,m+h+.19,low,top,c.dark,.056);
 const n=detail===0?7:11;
 for(let i=0;i<n;i++){
  const a=m-h+2*h*i/n,b=m-h+2*h*(i+1)/n;
  const tone=i%4===0?c.light:i%2===0?c.glass:c.pane;
  rectangle(out,'glass',p,a+.066,b-.066,low+.07,4.14,tone,.092);
  rectangle(out,'glass',p,a+.066,b-.066,4.27,8.57,i%3===0?c.upper:c.glass,.096);
  rectangle(out,'glass',p,a+.066,b-.066,8.68,top-.11,c.upper,.098);
  if(detail>0)rectangle(out,'metal',p,a-.029,a+.039,low+.08,top-.02,c.steel,.14);
  if(detail>1)rectangle(out,'metal',p,(a+b)/2-.028,(a+b)/2+.026,low+.08,4.14,c.steel,.151);
 }
 for(const y of [low+.045,4.14,8.57,top-.075]){
  rectangle(out,'metal',p,m-h,m+h,y,y+.101,c.steel,.163);
 }
 for(const x of [m-2.73,m-1.35,m,m+1.35,m+2.73]){
  rectangle(out,'metal',p,x-.046,x+.046,low+.038,3.27,c.steel,.18);
 }
 rectangle(out,'metal',p,m-2.73,m+2.73,3.21,3.34,c.dark,.173);
 if(detail>1)for(const x of [m-.18,m+.18]){
  rectangle(out,'metal',p,x-.032,x+.036,low+.99,low+1.35,c.steel,.194);
 }
 if(detail>2)for(const x of [m-2.55,m+2.55]){
  for(const y of [low+.27,2.34])
   rectangle(out,'metal',p,x-.074,x+.074,y,y+.18,c.dark,.192);
 }
 const toe=entry.toe.map(([x,z,y])=>[x,y+.034,z]);
 const start=toe.map(([x])=>[x,low,z+.15]);
 for(let i=1;i<toe.length;i++){
  face(out,'stone',[start[i-1],start[i],toe[i],toe[i-1]],c.paving,true);
 }
 const seam=entry.sidewalk.map(([x],i)=>i===1?toe[1]:mix(toe[1],toe[i],2.6/5.6));
 const sidewalk=entry.sidewalk.map(([x,z,y])=>[x,y-.014,z]);
 for(let i=1;i<sidewalk.length;i++){
  face(out,'stone',[seam[i-1],seam[i],sidewalk[i],sidewalk[i-1]],c.paving,true);
 }
 for(const i of [0,2]){
  const a=start[i],b=toe[i],points=[[a[0],a[1]-.42,a[2]],[b[0],b[1]-.42,b[2]],b,a];
  face(out,'stone',i===0?points.toReversed():points,c.side);
  const d=seam[i],e=sidewalk[i];
  const edge=[[d[0],d[1]-.42,d[2]],[e[0],e[1]-.42,e[2]],e,d];
  face(out,'stone',i===0?edge.toReversed():edge,c.side);
 }
}
function roofDetails(out,detail){
 // A low perimeter cap leaves the four-sided courtyard fully open.
 for(const r of [outer,inner]){
  for(const [i,a] of r.entries()){
   const b=next(r,i);
   const f=vertical(b,a);
   wall(out,'concrete',a,b,shell.deck-.16,13.55,c.side);
   if(r!==outer||Math.abs(i-shell.partyWall)>1)rectangle(out,'metal',f.p,0,f.len,13.49,13.57,c.dark,.039);
  }
 }
 if(detail===0)return;
 for(const [x,z,w,d] of [[-13.81,-24.7,4.62,3.2],[21.7,-16.8,2.19,2.34],[-12.1,15.2,2.8,2.4]]){
  const r=[[x+w,z+d],[x-w,z+d],[x-w,z-d],[x+w,z-d]];
  for(const [i,a] of r.entries()){
   wall(out,'concrete',a,next(r,i),13.23,13.75,c.side);
  }
  face(out,'roof',r.map(a=>at(a,13.75)),c.slate,true);
 }
}
function museum(out,detail){
 rigidShell(out,detail);
 front(out,detail);
 roofDetails(out,detail);
}
export const buildSkyline=outward(out=>museum(out,0));
export const buildDistrict=outward(out=>museum(out,1));
export const buildStreet=outward(out=>museum(out,2));
export const buildCloseup=outward(out=>museum(out,3));
